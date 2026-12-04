import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import {
  initializeApp,
  cert,
  getApps
} from "firebase-admin/app";

import {
  getFirestore,
  FieldValue
} from "firebase-admin/firestore";

import { getAuth } from "firebase-admin/auth";

// Read Firebase service account key
const serviceAccountPath = fileURLToPath(
  new URL("./serviceAccountKey.json", import.meta.url)
);

const serviceAccount = JSON.parse(
  readFileSync(serviceAccountPath, "utf8")
);

// Initialize Firebase
const app = getApps().length > 0
  ? getApps()[0]
  : initializeApp({
      credential: cert(serviceAccount)
    });

// Connect to Firebase services
const db = getFirestore(app);
const auth = getAuth(app);

// Export services for server.js
export { app, db, auth, FieldValue };