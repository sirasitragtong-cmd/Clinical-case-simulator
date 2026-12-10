import test from "node:test";
import assert from "node:assert/strict";
import { provision, validateTarget } from "./provision.mjs";

function fixture(user = {}, initial) {
  const account = {uid: "verified-user", email: "verified@example.test", emailVerified: true, disabled: false, ...user};
  const auth = {getUser: async uid => { assert.equal(uid, account.uid); return account; }};
  let value = initial;
  let writeCount = 0;
  const ref = {path: "mcs_roles/" + account.uid};
  const db = {
    collection(name) {
      assert.equal(name, "mcs_roles");
      return {doc(uid) { assert.equal(uid, account.uid); return ref; }};
    },
    runTransaction(fn) {
      return fn({
        get: async target => {
          assert.equal(target, ref);
          return {exists: value !== undefined, get: name => value?.[name]};
        },
        create: (target, data) => { assert.equal(target, ref); assert.equal(value, undefined); value = data; writeCount++; },
        update: (target, data) => { assert.equal(target, ref); assert.ok(value); value = {...value, ...data}; writeCount++; }
      });
    }
  };
  return {run: (action, email = account.email) => provision(action, account.uid, email, auth, db),
    read: () => value, writes: () => writeCount};
}

test("grant and revoke only the named UID and tolerate retries and regrant", async () => {
  const f = fixture();
  await f.run("grant"); await f.run("grant");
  assert.deepEqual(f.read(), {role: "admin"}); assert.equal(f.writes(), 1);
  await f.run("revoke"); await f.run("revoke");
  assert.deepEqual(f.read(), {role: "revoked"}); assert.equal(f.writes(), 2);
  await f.run("grant"); assert.equal(f.read().role, "admin");
});
test("grant requires independently confirmed identity and active verified email", async () => {
  for (const user of [{emailVerified: false}, {disabled: true}]) {
    const f = fixture(user);
    await assert.rejects(f.run("grant"), /verification/); assert.equal(f.writes(), 0);
  }
  const f = fixture();
  await assert.rejects(f.run("grant", "wrong@example.test"), /same Firebase account/);
  assert.equal(f.writes(), 0);
});
test("unrelated roles survive, claim grants are not duplicated and revocation discloses residual claim", async () => {
  const unknown = fixture({}, {role: "teacher", metadata: 1});
  await assert.rejects(unknown.run("grant")); await assert.rejects(unknown.run("revoke"));
  assert.deepEqual(unknown.read(), {role: "teacher", metadata: 1});
  const claim = fixture({customClaims:{mcsAdmin: true}}, {role:"admin", metadata: 1});
  assert.match(await claim.run("grant"), /already has/); assert.equal(claim.writes(), 0);
  assert.match(await claim.run("revoke"), /still active/);
  assert.deepEqual(claim.read(), {role:"revoked", metadata: 1});
});
test("do not turn a UID into a nested document path", () => {
  for (const uid of ["a/b", "", "..", ".", "__reserved__", "x".repeat(129)]) {
    assert.throws(() => validateTarget("grant", uid, "x@example.test"));
  }
});
