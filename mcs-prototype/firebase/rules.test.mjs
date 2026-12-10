import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, setDoc, deleteDoc, serverTimestamp, Timestamp } from "firebase/firestore";

const rules = await readFile(new URL("./firestore.rules", import.meta.url), "utf8");
const exercises = JSON.parse(await readFile(new URL("../src/reading-exercises.json", import.meta.url), "utf8")).map(row => row.id);
let app;
function db(uid, extras = {}, provider = "password") {
  return app.authenticatedContext(uid, {email_verified: true, firebase: {sign_in_provider: provider}, ...extras}).firestore();
}
const ann = client => doc(client, "mcs_announcements/current");
const role = (client, uid) => doc(client, "mcs_roles", uid);
const reading = (client, uid, id) => doc(client, "mcs_profiles", uid, "reading", id);
const message = uid => ({title: "แจ้งผู้เรียน", body: "เปิดแบบฝึกอ่านชุดใหม่", authorUid: uid, updatedAt: serverTimestamp()});
before(async () => {
  if (!process.env.FIRESTORE_EMULATOR_HOST) throw new Error("Run npm run test:rules to launch the local emulator.");
  app = await initializeTestEnvironment({projectId:"demo-mcs-rules", firestore:{rules}});
  await app.withSecurityRulesDisabled(async context => {
    const f = context.firestore();
    await setDoc(role(f, "admin"), {role:"admin"});
    await setDoc(role(f, "unverified"), {role:"admin"});
  });
});
after(async () => { if (app) await app.cleanup(); });

test("own role lookup is allowed, self-elevation, role lists and delegated reads are denied", async () => {
  const learner = db("learner"), admin = db("admin");
  await assertSucceeds(getDoc(role(learner, "learner")));
  await assertFails(getDoc(role(learner, "admin")));
  await assertFails(getDocs(collection(admin, "mcs_roles")));
  await assertFails(setDoc(role(learner,"learner"), {role:"admin"}));
  await assertFails(setDoc(role(admin,"anyone"), {role:"admin"}));
  await assertFails(deleteDoc(role(admin,"admin")));
});
test("announcement writes require verified role or boolean claim and enforce the complete shape", async () => {
  const learner = db("learner"), admin = db("admin"), unverified = db("unverified", {email_verified:false});
  const claim = db("claimed", {mcsAdmin:true}), wrongType = db("stringclaim",{mcsAdmin:"true"});
  await assertFails(setDoc(ann(learner), message("learner")));
  await assertFails(setDoc(ann(wrongType), message("stringclaim")));
  await assertFails(setDoc(ann(unverified), message("unverified")));
  const googleAdmin = db("admin", {}, "google.com");
  const googleClaim = db("googleClaim",{mcsAdmin:true}, "google.com");
  await assertFails(setDoc(ann(googleAdmin), message("admin")));
  await assertFails(setDoc(ann(googleClaim), message("googleClaim")));
  await assertFails(deleteDoc(ann(googleAdmin)));
  const unverifiedClaim = db("claim2",{mcsAdmin:true,email_verified:false});
  await assertFails(setDoc(ann(unverifiedClaim), message("claim2")));
  await assertSucceeds(setDoc(ann(claim), message("claimed")));
  await assertSucceeds(getDoc(ann(learner)));
  await assertSucceeds(getDoc(ann(googleAdmin)));
  await assertFails(getDoc(ann(app.unauthenticatedContext().firestore())));
  await assertFails(getDocs(collection(learner, "mcs_announcements")));
  await assertSucceeds(setDoc(ann(admin), message("admin")));
  for (const extra of [{authorUid:"elsewhere"}, {title:""}, {title:"x".repeat(121)}, {body:""}, {body:"x".repeat(2001)}, {extra:1}, {updatedAt:Timestamp.fromMillis(1)}]) {
    await assertFails(setDoc(ann(admin), {...message("admin"), ...extra}));
  }
  await assertFails(setDoc(doc(admin,"mcs_announcements","other"),message("admin")));
  await assertFails(deleteDoc(ann(learner)));
  await assertSucceeds(deleteDoc(ann(admin)));
});
test("eight creates are private and immutable; administrators cannot read someone else's completions", async () => {
  const own = db("reader"), other = db("reader2"), admin = db("admin"), guest = db("guest",{}, "anonymous");
  const completed = () => ({completedAt:serverTimestamp()});
  assert.equal(exercises.length,8);
  for (const id of exercises) {
    const ref = reading(own, "reader", id);
    await assertSucceeds(setDoc(ref, completed()));
    await assertSucceeds(getDoc(ref));
    await assertFails(setDoc(ref, completed()));
    await assertFails(deleteDoc(ref));
    await assertFails(getDoc(reading(admin,"reader",id)));
  }
  await assertSucceeds(getDocs(collection(own,"mcs_profiles","reader","reading")));
  await assertFails(getDocs(collection(other,"mcs_profiles","reader","reading")));
  await assertFails(setDoc(reading(other,"reader",exercises[0]),completed()));
  await assertFails(setDoc(reading(guest,"guest",exercises[0]),completed()));
  await assertFails(setDoc(reading(other,"reader2","unknown"),completed()));
  await assertFails(setDoc(reading(other,"reader2",exercises[0]),{completedAt:Timestamp.fromMillis(1)}));
  await assertFails(setDoc(reading(other,"reader2",exercises[0]),{...completed(),score:7}));
  const googleLearner = db("googleReader", {}, "google.com");
  await assertSucceeds(setDoc(reading(googleLearner,"googleReader",exercises[0]),completed()));
  await assertSucceeds(getDoc(reading(googleLearner,"googleReader",exercises[0])));
});
test("legacy attempts keep their existing read, verified-shape create and immutable record behavior", async () => {
  const own = db("legacy"), other = db("legacy2"), guest = db("legacyGuest",{}, "anonymous");
  const record = {uid:"legacy",caseId:"education",finalScore:0,maxScore:1,completedSteps:0,totalSteps:1,isFatal:false,completedAt:serverTimestamp()};
  const ref = doc(own,"user_attempts","legacy-1");
  await assertSucceeds(setDoc(ref,record));
  await assertSucceeds(getDoc(doc(other,"user_attempts","legacy-1")));
  await assertSucceeds(getDoc(doc(guest,"user_attempts","legacy-1")));
  await assertFails(setDoc(ref,record)); await assertFails(deleteDoc(ref));
  await assertFails(setDoc(doc(guest,"user_attempts","g"),{...record, uid:"legacyGuest"}));
  await assertFails(setDoc(doc(other,"user_attempts","wrong"),record));
  await assertFails(setDoc(doc(other,"unrelated","record"),{value:1}));
});

test("clinical v2 completions are separate from reading and immutable for each of the eight exercises", async () => {
  const uid = "clinicalLearner";
  const owner = db(uid, {}, "google.com");
  const records = collection(owner, "mcs_profiles", uid, "clinical_v2");
  const completion = () => ({completedAt: serverTimestamp()});
  const previous = reading(owner, uid, exercises[0]);
  await assertSucceeds(setDoc(previous, completion()));
  assert.equal((await assertSucceeds(getDocs(records))).size, 0);

  for (const id of exercises) {
    const ref = doc(records, id);
    assert.equal((await assertSucceeds(getDoc(ref))).exists(), false);
    await assertSucceeds(setDoc(ref, completion()));
    const saved = await assertSucceeds(getDoc(ref));
    assert.deepEqual(Object.keys(saved.data()), ["completedAt"]);
    assert.ok(saved.data().completedAt instanceof Timestamp);
    await assertFails(setDoc(ref, completion()));
    await assertFails(deleteDoc(ref));
  }
  assert.deepEqual((await assertSucceeds(getDocs(records))).docs.map(row => row.id).sort(), [...exercises].sort());
  assert.equal((await assertSucceeds(getDocs(collection(owner, "mcs_profiles", uid, "reading")))).size, 1);
});

test("clinical v2 rejects forged data, unknown IDs, anonymous sessions and cross-account access", async () => {
  const uid = "clinicalPrivacy";
  const owner = db(uid);
  const ref = client => doc(client, "mcs_profiles", uid, "clinical_v2", exercises[0]);
  const list = client => collection(client, "mcs_profiles", uid, "clinical_v2");
  const completion = () => ({completedAt: serverTimestamp()});
  const unknown = doc(list(owner), "unrecognized-exercise");
  await assertFails(getDoc(unknown));
  await assertFails(setDoc(unknown, completion()));
  for (const body of [{}, {completedAt: Timestamp.fromMillis(1)}, {...completion(), score: 1}]) {
    await assertFails(setDoc(ref(owner), body));
  }
  // Every denied create here targets an absent document, exercising the create rule.
  const outsiders = [db("differentLearner"), db("admin"), db(uid, {}, "anonymous"), app.unauthenticatedContext().firestore()];
  for (const client of outsiders) await assertFails(setDoc(ref(client), completion()));
  await assertSucceeds(setDoc(ref(owner), completion()));
  for (const client of outsiders) {
    await assertFails(getDoc(ref(client)));
    await assertFails(getDocs(list(client)));
    await assertFails(deleteDoc(ref(client)));
  }
});
