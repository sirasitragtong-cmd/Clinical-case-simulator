'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

const spark = readFileSync('clinical-practice/spark.js', 'utf8');
const topic = { id: 'synthetic' };

function setup(requiresGuest) {
    const account = { uid: 'member' };
    const anonymous = { uid: 'guest', isAnonymous: true };
    const uid = requiresGuest ? anonymous.uid : account.uid;
    const records = new Map();
    const collection = 'results6/' + uid + '/completed';
    const completion = collection + '/' + topic.id;
    const reads = [];
    const at = { toMillis: () => Date.now() };
    const review = { questions: [1, 2].map(() => ({ options: [{ key: 'a', correct: true }] })) };
    const data = { ...topic, questions: [1, 2].map(() => ({ options: [{ key: 'a' }, { key: 'b' }] })) };
    records.set('cases6/' + topic.id, { body: JSON.stringify(data) });
    records.set('reviews6/' + topic.id, { body: JSON.stringify(review) });
    const snapshot = path => ({ exists: records.has(path), data: () => records.get(path) });
    const db = {
        doc(path) {
            return { path, async get(options) {
                assert.equal(options.source, 'server');
                reads.push(path);
                return snapshot(path);
            } };
        },
        collection(path) {
            return { async get(options) {
                assert.equal(options.source, 'server');
                reads.push(path);
                assert.equal(path, collection);
                return { docs: records.has(completion) ? [{ ...snapshot(completion), id: topic.id }] : [] };
            } };
        },
        runTransaction(fn) {
            return fn({
                async get(ref) {
                    assert.equal(ref.path, completion);
                    return snapshot(ref.path);
                },
                set(ref, row) {
                    assert.equal(ref.path, completion);
                    assert.ok(!records.has(ref.path));
                    records.set(ref.path, row);
                }
            });
        }
    };
    const auth = { currentUser: requiresGuest ? null : account };
    const guestAuth = {
        async setPersistence(value) { assert.equal(value, 'session'); },
        async signInAnonymously() { return { user: anonymous }; }
    };
    const firebase = {
        apps: [{ name: 'mcs-guest', auth: () => guestAuth, firestore: () => db }],
        auth: { Auth: { Persistence: { SESSION: 'session' } } },
        firestore: { FieldValue: { serverTimestamp: () => at } }
    };
    const app = { auth: () => auth, firestore: () => db };
    const window = { mcsDatabaseReady: async () => app };
    vm.runInNewContext(spark, { window, firebase });
    return { api: window.MCSSpark, uid, auth, records, reads, collection, completion };
}

for (const guest of [false, true]) {
    test('Training first result, review and progress stay scoped to the ' + (guest ? 'guest' : 'member'), async () => {
        const { api, uid, auth, records, reads, collection, completion } = setup(guest);
        const run = await api.openCase(topic.id);
        const answers = ['a', 'b'];
        assert.equal((await run.finish(answers)).first, true);
        assert.equal((await run.finish(['a', 'a'])).first, false);
        assert.deepEqual(records.get(completion).answers, answers);
        const history = await api.history([topic]);
        assert.equal(history.items.length, 1);
        assert.deepEqual(Array.from(history.items[0].earned), [true, false]);
        assert.equal(history.items[0].matches(['a', 'b']), true);
        assert.equal(history.items[0].matches(['a', 'a']), false);
        assert.equal(history.items[0].matches(['a']), false);
        assert.equal(history.xp, 12);
        assert.deepEqual(reads, [
            'cases6/synthetic', 'reviews6/synthetic', 'reviews6/synthetic',
            'integratedRuns5/' + uid, collection, 'reviews6/synthetic'
        ]);
        assert.equal(auth.currentUser?.uid, guest ? undefined : uid);
    });
}

test('Training does not submit a previous account’s open exercise after switching accounts', async () => {
    const { api, auth, records, completion } = setup(false);
    const run = await api.openCase(topic.id);
    auth.currentUser = { uid: 'another' };
    await assert.rejects(run.finish(['a', 'b']), /changed/);
    assert.equal(records.has(completion), false);
});
