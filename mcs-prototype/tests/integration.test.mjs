import assert from 'node:assert/strict';
import { randomBytes, pbkdf2Sync } from 'node:crypto';
import test from 'node:test';
import { mkdtemp, unlink, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import worker from '../src/worker.js';
import { database } from '../scripts/sqlite.mjs';
import { initializedD1, testClient } from './d1-fixture.mjs';

const success = (result, note) => {
  assert.ok(result.status >= 200 && result.status < 300, note + ' (HTTP ' + result.status + ': ' + JSON.stringify(result.body) + ')');
  return result.body;
};
const rejected = (result, note) => assert.ok(result.status >= 400 && result.status < 500, note + ' (HTTP ' + result.status + ')');

function createRoom(t) {
  const adminPassword = randomBytes(24).toString('base64url');
  const salt = randomBytes(16);
  const digest = pbkdf2Sync(adminPassword, salt, 100000, 32, 'sha256');
  const env = {
    DB: initializedD1(), ADMIN_LOGIN: 'qa-owner',
    ADMIN_PASSWORD_HASH: ['pbkdf2', '100000', salt.toString('base64url'), digest.toString('base64url')].join('$')
  };
  t.after(() => env.DB.close());
  return { env, client: () => testClient(worker, env), adminPassword };
}

async function register(room, login, role = 'student') {
  const api = room.client();
  const password = randomBytes(20).toString('base64url');
  const user = success(await api('/api/auth/register', { login, password, name: login }), 'register ' + login).user;
  assert.equal(user.role, 'student');
  if (role !== 'student') {
    if (!room.owner) {
      room.owner = room.client();
      success(await room.owner('/api/auth/login', { login: room.env.ADMIN_LOGIN, password: room.adminPassword }), 'owner authenticates');
    }
    success(await room.owner('/api/staff/roles', { id: user.id, role, reason: 'Assign independent test role' }), 'owner grants role');
    assert.equal(success(await api('/api/me'), 'role refresh').user.role, role);
  }
  return { api, user, login, password };
}

function authoredItem(extra = {}) {
  // Invented software-workflow content, kept inside this ephemeral test DB.
  return {
    title: 'QA review workflow', disease: 'orientation', skill: 'navigation', format: 'mcq',
    content: {
      prompt: 'Which control opens the practice page?',
      options: [
        { id: 'a', text: 'Training', rationale: 'The Training control opens practice.' },
        { id: 'b', text: 'Profile', rationale: 'Profile opens account information.' },
        { id: 'c', text: 'Settings', rationale: 'Settings opens preferences.' }
      ],
      correct: 'a', maxPoints: 10, timeSeconds: 90, safetyAssessed: false
    },
    sourceUrl: 'https://example.org/qa-orientation', section: 'Section 1', rights: true,
    synthetic: false, ...extra
  };
}

test('T01/T18 signed-in identity, guest/member isolation, configured owner access and logout', async t => {
  const room = createRoom(t);
  const anonymous = room.client();
  assert.equal(success(await anonymous('/api/me'), 'guest visitor').user, null);
  const member = await register(room, 'learner-one');
  assert.equal(success(await member.api('/api/me'), 'member me').user.id, member.user.id);
  rejected(await member.api('/api/staff/classes', { name: 'Unprivileged classroom' }), 'student cannot create classes');
  success(await member.api('/api/auth/logout', {}), 'logout');
  assert.equal(success(await member.api('/api/me'), 'logged out visitor').user, null);
  const signedIn = success(await member.api('/api/auth/login', { login: member.login, password: member.password }), 'member login').user;
  assert.equal(signedIn.id, member.user.id);
  const owner = success(await anonymous('/api/auth/login', { login: room.env.ADMIN_LOGIN, password: room.adminPassword }), 'owner credential accepted').user;
  assert.equal(owner.role, 'super');
});

test('T03/T05/T09/T21/T27/T30 first-time orientation, locked state, private attempt and clinical gate', async t => {
  const room = createRoom(t);
  const { api } = await register(room, 'learner-two');
  const { api: another } = await register(room, 'learner-three');
  rejected(await api('/api/attempts', { mode: 'training', format: 'mcq', count: 1, requestId: 'empty-clinical' }), 'empty expert-reviewed question bank');
  const start = { mode: 'orientation', format: 'mixed', requestId: 'orientation-test' };
  const active = success(await api('/api/attempts', start), 'start nonclinical orientation');
  assert.equal(active.status, 'active');
  assert.equal(active.report, null);
  assert.equal(success(await api('/api/attempts', start), 'retry same start').id, active.id);
  const path = '/api/attempts/' + active.id;
  rejected(await another(path), 'own attempt only');
  let view = active;
  const traversed = [];
  while (!view.readyToSubmit) {
    assert.ok(traversed.length < 8, 'bounded orientation');
    assert.ok(view.question.options?.length, 'question is answerable');
    assert.equal(view.question.correct, undefined);
    assert.equal(view.question.options[0].rationale, undefined);
    traversed.push(view.step);
    view = success(await api(path + '/answer', { step: view.step, optionId: view.question.options[0].id, action: 'confirm' }), 'confirm current orientation step');
  }
  assert.ok(traversed.length >= 2, 'multi-step orientation');
  const result = success(await api(path + '/submit', {}), 'submit orientation');
  assert.equal(result.status, 'submitted');
  assert.ok(result.report);
  assert.equal(success(await api(path + '/submit', {}), 'idempotent repeated finalization').status, 'submitted');
  const rows = room.env.DB.prepare('SELECT xp, units, eligible FROM learn_attempts WHERE id=?').bind(active.id).first();
  assert.deepEqual(rows, { xp: 0, units: 0, eligible: 0 }, 'orientation excluded from assessed progression');
});

test('T04/T15/T16/T18/T30 classroom join and independent publication unlock the learner item', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 11, 10, 6) });
  const room = createRoom(t);
  const { api: teacher } = await register(room, 'case-author', 'teacher');
  const { api: reviewer } = await register(room, 'case-reviewer', 'academic');
  const { api: student } = await register(room, 'trainee');
  const synthetic = success(await teacher('/api/staff/questions', authoredItem({ synthetic: true })), 'allow private synthetic draft');
  rejected(await teacher('/api/staff/submit', { id: synthetic.id, scope: 'central', consent: true }), 'synthetic fixture cannot enter live publication');
  const classroom = success(await teacher('/api/staff/classes', { name: 'QA class', description: 'QA local class' }), 'teacher creates classroom');
  assert.ok(classroom.code);
  success(await student('/api/classes/join', { code: classroom.code }), 'student joins classroom');
  const draft = success(await teacher('/api/staff/questions', authoredItem()), 'private author draft');
  assert.ok(draft.id);
  const options = { mode: 'training', format: 'mcq', count: 1, requestId: 'before-review' };
  rejected(await student('/api/attempts', options), 'draft cannot be assigned');
  success(await teacher('/api/staff/submit', { id: draft.id, scope: 'central', consent: true }), 'submit voluntary central contribution');
  const decision = { id: draft.id, decision: 'approve', reason: 'QA author and source verified in test dataset.', qualified: true, checked: true };
  rejected(await teacher('/api/staff/review', decision), 'author cannot approve own draft');
  success(await reviewer('/api/staff/review', decision), 'independent academic reviewer');
  const attempt = success(await student('/api/attempts', { ...options, requestId: 'after-review' }), 'reviewed question now available');
  assert.equal(attempt.question.prompt, authoredItem().content.prompt);
  assert.equal(attempt.question.correct, undefined);
  const path = '/api/attempts/' + attempt.id;
  const waiting = success(await student(path + '/answer', { step: attempt.step, optionId: 'a', action: 'confirm' }), 'answer reviewed question');
  assert.ok(waiting.readyToSubmit);
  const report = success(await student(path + '/submit', {}), 'score reviewed answer');
  assert.ok(report.report);
  const entry = room.env.DB.prepare('SELECT score_bp, xp FROM learn_attempts WHERE id=?').bind(attempt.id).first();
  assert.equal(entry.score_bp, 10000);
  assert.ok(entry.xp > 0);

  const eventItem = success(await teacher('/api/staff/questions', authoredItem({ title: 'QA sealed class item' })), 'author fresh event version');
  success(await teacher('/api/staff/submit', { id: eventItem.id, scope: 'private', consent: false }), 'submit restricted class content');
  success(await reviewer('/api/staff/review', { ...decision, id: eventItem.id }), 'independent class content approval');
  const now = Date.now();
  const event = success(await teacher('/api/staff/events', {
    title: 'Classroom workflow assessment', scope: 'classroom', classId: classroom.id,
    arena: 'skill', startsAt: now - 5000, endsAt: now + 180000,
    seconds: 60, questionIds: [eventItem.id]
  }), 'host class event');
  const eventView = success(await student('/api/attempts', { mode: 'competition', eventId: event.id, requestId: 'classroom-event' }), 'enter class event');
  const eventPath = '/api/attempts/' + eventView.id;
  assert.equal(eventView.report, null);
  assert.ok(eventView.deadline > now);
  assert.equal(success(await student(eventPath), 'resume event').deadline, eventView.deadline);
  success(await student(eventPath + '/answer', { step: eventView.step, optionId: 'a', action: 'confirm' }), 'lock competition answer');
  const sealed = success(await student(eventPath + '/submit', {}), 'submit event');
  assert.equal(sealed.report, null);
  assert.equal(sealed.sealed, true);
  // Real server-time paths with a deterministic clock and a sealed event.
  t.mock.timers.setTime(now + 200000);
  assert.ok(success(await student(eventPath), 'released personal result').report);
  const board = success(await student('/api/leaderboard?eventId=' + event.id), 'released class ranking');
  assert.ok(board.rows.some(row => row.rank === 1));
  const results = success(await teacher('/api/staff/results?id=' + event.id), 'teacher sees class results');
  assert.equal(results.results.length, 1);
});

test('T28 local SQLite backup can be restored and used for authentication and attempt recovery', async t => {
  const room = createRoom(t);
  const member = await register(room, 'recovery-learner');
  const attempt = success(await member.api('/api/attempts', { mode: 'orientation', format: 'mixed', requestId: 'backup-orientation' }), 'create pre-backup attempt');
  const dir = await mkdtemp(join(tmpdir(), 'mcs-restore-'));
  const target = join(dir, 'backup.sqlite');
  const backup = room.env.DB.prepare('VACUUM INTO ?').bind(target);
  backup.run();
  const restored = database(target);
  try {
    assert.equal(restored.prepare('PRAGMA integrity_check').first('integrity_check'), 'ok');
    const visitor = testClient(worker, { ...room.env, DB: restored });
    success(await visitor('/api/auth/login', { login: member.login, password: member.password }), 'login after restore');
    const resumed = success(await visitor('/api/attempts/' + attempt.id), 'resume after restore');
    assert.deepEqual([resumed.id, resumed.step, resumed.status], [attempt.id, attempt.step, 'active']);
  } finally {
    restored.close();
    await unlink(target);
    await rmdir(dir);
  }
});

test('T29 bounded local workload of 12 concurrent simulated guest journeys', async t => {
  const room = createRoom(t);
  const latencies = [];
  await Promise.all(Array.from({ length: 12 }, async (_, index) => {
    const browser = room.client();
    async function measure(path, payload) {
      const started = performance.now();
      const response = await browser(path, payload);
      latencies.push(performance.now() - started);
      return success(response, path);
    }
    await measure('/api/auth/guest', {});
    const attempt = await measure('/api/attempts', {
      mode: 'orientation', format: 'mcq', requestId: 'load-' + index
    });
    const endpoint = '/api/attempts/' + attempt.id;
    await measure(endpoint + '/answer', { action: 'confirm', step: attempt.step, optionId: attempt.question.options[0].id });
    const result = await measure(endpoint + '/submit', {});
    assert.equal(result.status, 'submitted');
  }));
  latencies.sort((a, b) => a - b);
  t.diagnostic('In-process Worker + local SQLite: 12 concurrent synthetic guests, ' + latencies.length + ' successful requests, p95 ' + latencies[Math.ceil(latencies.length * 0.95) - 1].toFixed(1) + ' ms. Hosting/network latency excluded.');
});
