import path from "node:path";
import { pathToFileURL } from "node:url";

// An operator invokes this tool outside the browser. The project and collection
// are fixed so a default CLI project can never redirect a role grant.
const projectId = "web-soap-a7b43";

export function validateTarget(action, uid, expectedEmail) {
  if (!["grant", "revoke"].includes(action) || !uid || !expectedEmail) {
    throw new Error("Usage: node provision.mjs grant|revoke FIREBASE_UID VERIFIED_EMAIL");
  }
  if (uid.length > 128 || /[\/\u0000-\u001f]/.test(uid) || uid === "." || uid === ".." || /^__.*__$/.test(uid)) {
    throw new Error("Invalid Firebase UID or Firestore document ID.");
  }
  if (!/^[^\s@]+@[^\s@]+$/.test(expectedEmail)) throw new Error("Supply the expected account email.");
}

export async function provision(action, uid, expectedEmail, auth, db) {
  validateTarget(action, uid, expectedEmail);
  const account = await auth.getUser(uid);
  if (account.uid !== uid || account.email?.toLowerCase() !== expectedEmail.toLowerCase()) {
    throw new Error("UID and expected email do not identify the same Firebase account.");
  }
  if (action === "grant" && (account.disabled || account.emailVerified !== true)) {
    throw new Error("Enable the account and complete email verification through the account owner before granting.");
  }
  const hasClaim = account.customClaims?.mcsAdmin === true;
  if (action === "grant" && hasClaim) return "Account already has an MCS admin claim. No additional grant was written.";
  const ref = db.collection("mcs_roles").doc(uid);
  const result = await db.runTransaction(async transaction => {
    const snap = await transaction.get(ref);
    if (action === "grant") {
      if (snap.exists && snap.get("role") === "admin") return "UID role was already granted.";
      if (snap.exists) {
        if (snap.get("role") !== "revoked") throw new Error("An MCS role already exists with a different value. Review it before changing it.");
        transaction.update(ref, {role: "admin"});
      } else {
        transaction.create(ref, {role: "admin"});
      }
      return "Granted MCS announcement administration to the verified UID.";
    }
    if (!snap.exists || snap.get("role") === "revoked") return "No MCS UID grant was present.";
    if (snap.get("role") !== "admin") throw new Error("Existing role is not an MCS admin grant.");
    transaction.update(ref, {role: "revoked"});
    return "Revoked the MCS UID grant.";
  });
  if (action === "revoke" && hasClaim) {
    return result + " A separate mcsAdmin custom claim is still active. Its issuer must remove it and ensure existing tokens expire.";
  }
  return result;
}

async function main() {
  const [action, uid, email, ...extra] = process.argv.slice(2);
  if (extra.length) throw new Error("Unexpected arguments.");
  validateTarget(action, uid, email);
  const { initializeApp, applicationDefault, deleteApp } = await import("firebase-admin/app");
  const { getAuth } = await import("firebase-admin/auth");
  const { getFirestore } = await import("firebase-admin/firestore");
  const app = initializeApp({projectId, credential: applicationDefault()});
  try {
    console.log(await provision(action, uid, email, getAuth(app), getFirestore(app)));
  } finally {
    await deleteApp(app);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => {
    // SDK errors can contain request details. Only report the error class/code.
    console.error(error.code ? "Provisioning failed (" + error.code + ")." : error.message);
    process.exitCode = 1;
  });
}
