/**
 * Trusted administrative provisioning script (server-side only).
 * Usage:
 *   node scripts/provision-admin.mjs <email> <password> "<Full Name>" [admin|superadmin]
 *
 * Requires FIREBASE_PROJECT_ID / NEXT_PUBLIC_FIREBASE_PROJECT_ID,
 * FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY (or Emulator env vars).
 */
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const [, , emailArg, passwordArg, nameArg, roleArg] = process.argv;

if (!emailArg || !passwordArg || !nameArg) {
  console.error(
    'Usage: node scripts/provision-admin.mjs <email> <password> "<Full Name>" [admin|superadmin]',
  );
  process.exit(1);
}

const role = roleArg === "superadmin" ? "superadmin" : "admin";
const projectId =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;

if (!getApps().length) {
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    initializeApp({ projectId: projectId || "demo-csuite" });
  } else {
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
    if (!projectId || !clientEmail || !privateKey) {
      console.error(
        "Missing Firebase Admin credentials in environment variables.",
      );
      process.exit(1);
    }
    initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
  }
}

const auth = getAuth();
const db = getFirestore();

async function run() {
  let user;
  try {
    user = await auth.getUserByEmail(emailArg);
    console.log(`Found existing Firebase Auth user ${user.uid} (${emailArg})`);
  } catch {
    user = await auth.createUser({
      email: emailArg,
      password: passwordArg,
      displayName: nameArg,
    });
    console.log(`Created Firebase Auth user ${user.uid} (${emailArg})`);
  }

  await db.doc(`admins/${user.uid}`).set(
    {
      uid: user.uid,
      name: nameArg,
      email: emailArg.toLowerCase(),
      role,
      createdAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  console.log(`Provisioned admins/${user.uid} with role "${role}".`);
}

run().catch((err) => {
  console.error("Provisioning failed:", err);
  process.exit(1);
});
