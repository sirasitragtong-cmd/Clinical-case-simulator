import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, pbkdf2Sync } from 'node:crypto';
import worker from '../src/worker.js';
import { initializedD1, testClient } from './d1-fixture.mjs';

const adminLogin = '/api/auth/admin-login';
const standardLogin = '/api/auth/login';
const randomPassword = () => randomBytes(24).toString('base64url');

// Each client has its own cookie jar. Only the server database is shared.
function deployment(t) {
  const password = randomPassword();
  const salt = randomBytes(16);
  const digest = pbkdf2Sync(password, salt, 100000, 32, 'sha256');
  const env = {
    DB: initializedD1(),
    ADMIN_LOGIN: 'mcs-owner',
    ADMIN_PASSWORD_HASH: ['pbkdf2', 100000, salt.toString('base64url'), digest.toString('base64url')].join('$')
  };
  t.after(() => env.DB.close());
  return {
    env,
    owner: { login: env.ADMIN_LOGIN, password },
    client: () => testClient(worker, env)
  };
}

function ok(response) {
  assert.ok(response.status >= 200 && response.status < 300, 'Expected success. HTTP ' + response.status);
  return response.body;
}

async function signup(site, login) {
  const api = site.client();
  const credentials = { login, password: randomPassword() };
  const user = ok(await api('/api/auth/register', { ...credentials, name: login })).user;
  assert.equal(user.role, 'student');
  return { api, user, credentials };
}

test('shared admin sign-in: one persistent owner, isolated sessions, password change revokes previous sessions', async t => {
  const site = deployment(t);
  const desktop = site.client();
  const phone = site.client();
  const visitor = site.client();
  assert.equal(ok(await visitor('/api/me')).user, null);

  const firstLogin = await desktop(adminLogin, site.owner);
  const me = ok(firstLogin).user;
  assert.equal(me.role, 'super');
  const cookie = firstLogin.headers.get('set-cookie');
  assert.match(cookie, /^__Host-mcs_session=/);
  assert.match(cookie, /; HttpOnly(?:;|$)/);
  assert.match(cookie, /; Secure(?:;|$)/);
  assert.match(cookie, /; Path=\/(?:;|$)/);
  assert.doesNotMatch(cookie, /; Domain=/i);

  assert.equal(ok(await phone(adminLogin, site.owner)).user.id, me.id);
  assert.equal(site.env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE role='super'").first('n'), 1);
  assert.equal(site.env.DB.prepare('SELECT COUNT(*) AS n FROM sessions WHERE user_id=?').bind(me.id).first('n'), 2);
  ok(await desktop('/api/auth/logout', {}));
  assert.equal(ok(await desktop('/api/me')).user, null);
  assert.equal(ok(await phone('/api/me')).user.id, me.id);

  ok(await desktop(standardLogin, site.owner));
  const replacement = randomPassword();
  ok(await phone('/api/auth/password', { currentPassword: site.owner.password, password: replacement }));
  assert.equal(ok(await desktop('/api/me')).user, null);
  assert.equal((await desktop(adminLogin, site.owner)).status, 401);
  assert.equal(ok(await desktop(adminLogin, { login: site.owner.login, password: replacement })).user.id, me.id);
  assert.equal(ok(await phone('/api/me')).user.id, me.id);
  assert.equal(ok(await visitor('/api/me')).user, null);
});

test('staff portal accepts administrator roles, regular sign-in accepts teachers and students', async t => {
  const site = deployment(t);
  const owner = site.client();
  const visitor = site.client();
  ok(await owner(adminLogin, site.owner));
  const wrongPassword = await visitor(adminLogin, { login: site.owner.login, password: randomPassword() });
  assert.equal(wrongPassword.status, 401);
  for (const role of ['teacher', 'system', 'academic', 'student']) {
    const { api, user, credentials } = await signup(site, 'qa-' + role);
    if (role !== 'student') {
      ok(await owner('/api/staff/roles', { id: user.id, role, reason: 'Assign role in test deployment' }));
    }
    assert.equal(ok(await api('/api/me')).user.role, role);
    ok(await api('/api/auth/logout', {}));

    if (role === 'teacher' || role === 'student') {
      const rejected = await visitor(adminLogin, credentials);
      assert.equal(rejected.status, 401);
      assert.deepEqual(rejected.body, wrongPassword.body);
      assert.equal(rejected.headers.get('set-cookie'), null);
      assert.equal(ok(await visitor('/api/me')).user, null);
      assert.equal(ok(await api(standardLogin, credentials)).user.role, role);
      // A failed account switch must preserve an existing session on this device.
      const preserved = await owner(adminLogin, credentials);
      assert.equal(preserved.status, 401);
      assert.equal(preserved.headers.get('set-cookie'), null);
      assert.equal(ok(await owner('/api/me')).user.role, 'super');
    } else {
      assert.equal(ok(await api(adminLogin, credentials)).user.role, role);
      ok(await api('/api/staff'));
      ok(await owner('/api/staff/roles', { id: user.id, role: 'student', reason: 'Revoke test role' }));
      assert.equal(ok(await api('/api/me')).user.role, 'student');
      assert.equal((await api('/api/staff')).status, 403);
      assert.equal((await visitor(adminLogin, credentials)).status, 401);
    }
  }
  assert.equal((await owner('/api/admin/activate', { code: 'unused-demo-value' })).status, 403);
});
