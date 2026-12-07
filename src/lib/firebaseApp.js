import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { firebaseConfigFrom, isFirebaseConfigured } from "./firebaseConfig.js";

let auth;

export function getFirebaseAuth() {
  if (!isFirebaseConfigured()) return null;
  if (!auth) {
    const app = getApps()[0] || initializeApp(firebaseConfigFrom());
    auth = getAuth(app);
    auth.languageCode = "vi";
  }
  return auth;
}
