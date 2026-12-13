'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

const client = readFileSync('js/firebase-service.js', 'utf8');
const owner = { uid: 'owner', isAnonymous: false };
const guest = { uid: 'guest', isAnonymous: true };
const attempt = { caseId: 'exercise', finalScore: 1, maxScore: 2, completedSteps: 2, totalSteps: 2 };

function setup(user, read = async () => ({ docs: [] })) {
    const calls = [];
    const auth = {
        currentUser: user,
        async setPersistence(mode) { assert.equal(mode, 'local'); },
        onAuthStateChanged(fn) { queueMicrotask(() => fn(this.currentUser)); return () => {}; },
        async signInAnonymously() { this.currentUser = guest; return { user: guest }; },
        async signOut() { this.currentUser = null; }
    };
    const db = {
        collection(name) { calls.push(['collection', name]); return this; },
        where(...args) { calls.push(['where', ...args]); return this; },
        limit(n) { calls.push(['limit', n]); return this; },
        get() { calls.push(['get']); return read(); },
        async add(row) { calls.push(['add', row]); return { id: 'saved' }; }
    };
    const firebase = { apps: [{}], auth: () => auth, firestore: () => db };
    firebase.auth.Auth = { Persistence: { LOCAL: 'local' } };
    firebase.firestore.FieldValue = { serverTimestamp: () => 'server-time' };
    const window = {};
    vm.runInNewContext(client, { firebase, window, setTimeout() {} });
    return { ...window, auth, calls };
}

function doc(id, uid, seconds) {
    return { id, data: () => ({ uid, completedAt: { seconds } }) };
}

function unavailable(result, reason) {
    assert.equal(result.ok, false);
    assert.equal(result.reason, reason);
    assert.equal(result.rows.length, 0);
}

test('history requests only the current UID, keeps newest first and discards foreign rows', async () => {
    const { DBService, calls } = setup(owner, async () => ({
        docs: [doc('first', 'owner', 1), doc('unrelated', 'other', 3), doc('last', 'owner', 2)]
    }));
    const result = await DBService.getMyAttempts();
    assert.deepEqual(calls, [
        ['collection', 'user_attempts'], ['where', 'uid', '==', 'owner'], ['limit', 200], ['get']
    ]);
    assert.equal(result.ok, true);
    assert.deepEqual(Array.from(result.rows, row => row.id), ['last', 'first']);
});

test('an account switch, sign-out or guest transition during a read discards the previous history', async () => {
    for (const next of [{ uid: 'other', isAnonymous: false }, null, guest]) {
        const response = Promise.withResolvers();
        const { DBService, auth, calls } = setup(owner, () => response.promise);
        const pending = DBService.getMyAttempts();
        assert.deepEqual(calls.at(-1), ['get']);
        auth.currentUser = next;
        response.resolve({ docs: [doc('private', 'owner', 1)] });
        unavailable(await pending, 'account-changed');
    }
});

test('guest login and logout work without any personal attempt reads or writes', async () => {
    const { DBService, AuthService, authReadyPromise, calls } = setup(null);
    assert.equal(await authReadyPromise, null);
    unavailable(await DBService.getMyAttempts(), 'signed-out');
    assert.equal(await DBService.saveCaseAttempt({ ...attempt, uid: owner.uid }), null);
    assert.equal(await AuthService.loginAnonymously(), guest);
    unavailable(await DBService.getMyAttempts(), 'guest');
    assert.equal(await DBService.saveCaseAttempt(attempt), null);
    await AuthService.logout();
    assert.equal(AuthService.getCurrentUser(), null);
    assert.deepEqual(calls, []);
});

test('Training leaderboard and cohort analytics stay paused without a Firestore request', async () => {
    for (const user of [owner, guest, null]) {
        const { DBService, calls } = setup(user);
        unavailable(await DBService.getLeaderboard(20), 'summary-unavailable');
        unavailable(await DBService.getAllAttempts(1000), 'summary-unavailable');
        assert.deepEqual(calls, []);
    }
});

test('only the authenticated owner can save and caller-supplied identity is ignored', async () => {
    const { DBService, calls } = setup(owner);
    assert.equal(await DBService.saveCaseAttempt({ ...attempt, uid: 'other' }), null);
    assert.deepEqual(calls, []);
    const ref = await DBService.saveCaseAttempt({
        ...attempt, displayName: 'other', userEmail: 'other@example.invalid', durationSec: 20
    });
    assert.equal(ref.id, 'saved');
    assert.deepEqual(calls[0], ['collection', 'user_attempts']);
    const [op, row] = calls[1];
    assert.equal(op, 'add');
    assert.equal(row.uid, 'owner');
    assert.equal(row.displayName, '');
    assert.equal(row.userEmail, '');
    assert.equal(row.durationSec, 20);
    assert.equal(row.completedAt, 'server-time');
});

test('denied history does not retry with a wider query or report an empty success', async () => {
    const { DBService, calls } = setup(owner, async () => {
        throw Object.assign(new Error('denied'), { code: 'permission-denied' });
    });
    unavailable(await DBService.getMyAttempts(), 'permission-denied');
    assert.deepEqual(calls, [
        ['collection', 'user_attempts'], ['where', 'uid', '==', 'owner'], ['limit', 200], ['get']
    ]);
});
