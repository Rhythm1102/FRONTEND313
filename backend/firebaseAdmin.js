import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync } from "node:fs";

// Read Firebase service account credentials
const serviceAccount = JSON.parse(
    readFileSync(
        new URL("./config/serviceAccountKey.json", import.meta.url),
        "utf8"
    )
);

// Initialize Firebase Admin
initializeApp({
    credential: cert(serviceAccount)
});

// Connect to Firestore
export const db = getFirestore();