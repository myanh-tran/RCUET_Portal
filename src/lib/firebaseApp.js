import { initializeApp, getApps } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { firebaseConfigFrom, isFirebaseConfigured } from "./firebaseConfig.js";

// `npm run dev:emulator` sets this; the app then talks only to the local Firebase Emulator.
const USE_EMULATORS = import.meta.env?.VITE_FIREBASE_EMULATORS === "1";

let auth;
let db;

export function getFirebaseAuth() {
  if (!isFirebaseConfigured()) return null;
  if (!auth) {
    const app = getApps()[0] || initializeApp(firebaseConfigFrom());
    auth = getAuth(app);
    auth.languageCode = "vi";
    if (USE_EMULATORS) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  }
  return auth;
}

export function getFirebaseDb() {
  const current = getFirebaseAuth();
  if (!current) return null;
  if (!db) {
    db = getFirestore(current.app);
    if (USE_EMULATORS) connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
  return db;
}
