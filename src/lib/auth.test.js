import assert from "node:assert/strict";
import test from "node:test";
import { canPreviewWithDriveToken, driveAuthorizedUrl, usesNativeGoogleEditor } from "./driveAccess.js";
import { clearDriveToken, firebaseConfigFrom, isFirebaseConfigured, readDriveToken, saveDriveToken, signInFailureMessage } from "./firebaseConfig.js";

test("detects firebase configuration without treating blanks as ready", () => {
  assert.equal(
    isFirebaseConfigured({
      VITE_FIREBASE_API_KEY: "key",
      VITE_FIREBASE_AUTH_DOMAIN: "app.firebaseapp.com",
      VITE_FIREBASE_PROJECT_ID: "app",
      VITE_FIREBASE_APP_ID: "1:app",
    }),
    true,
  );
  assert.equal(isFirebaseConfigured({ VITE_FIREBASE_API_KEY: "key" }), false);
});

test("explains a firebase project that has not enabled authentication", () => {
  assert.match(signInFailureMessage({ code: "auth/configuration-not-found" }), /Authentication chưa được bật/);
  assert.equal(signInFailureMessage({ code: "auth/popup-closed-by-user" }), "");
  assert.match(signInFailureMessage({ code: "auth/operation-not-allowed" }), /Sign-in method/);
});

test("maps every firebase web setting the portal reads", () => {
  assert.deepEqual(
    firebaseConfigFrom({
      VITE_FIREBASE_API_KEY: "key",
      VITE_FIREBASE_AUTH_DOMAIN: "app.firebaseapp.com",
      VITE_FIREBASE_PROJECT_ID: "app",
      VITE_FIREBASE_STORAGE_BUCKET: "app.firebasestorage.app",
      VITE_FIREBASE_MESSAGING_SENDER_ID: "123",
      VITE_FIREBASE_APP_ID: "1:app",
      VITE_FIREBASE_MEASUREMENT_ID: "G-TEST",
    }),
    {
      apiKey: "key",
      authDomain: "app.firebaseapp.com",
      projectId: "app",
      storageBucket: "app.firebasestorage.app",
      messagingSenderId: "123",
      appId: "1:app",
      measurementId: "G-TEST",
    },
  );
});

test("stores a drive token until it expires", () => {
  const memory = new Map();
  const storage = {
    setItem(key, value) {
      memory.set(key, value);
    },
    getItem(key) {
      return memory.get(key) ?? null;
    },
    removeItem(key) {
      memory.delete(key);
    },
  };
  saveDriveToken("secret", storage, 1_000);
  assert.equal(readDriveToken(storage, 1_000 + 60_000), "secret");
  assert.equal(readDriveToken(storage, 1_000 + 51 * 60_000), "");
  clearDriveToken(storage);
  assert.equal(readDriveToken(storage, 1_000), "");
});

test("builds an authorized download or pdf export url", () => {
  assert.equal(usesNativeGoogleEditor("application/vnd.google-apps.document"), true);
  assert.equal(
    driveAuthorizedUrl("abc", "application/vnd.google-apps.document"),
    "https://www.googleapis.com/drive/v3/files/abc/export?mimeType=application%2Fpdf",
  );
  assert.equal(driveAuthorizedUrl("abc", "application/pdf"), "https://www.googleapis.com/drive/v3/files/abc?alt=media");
  assert.equal(canPreviewWithDriveToken({ id: "pdf" }, "application/pdf"), true);
  assert.equal(canPreviewWithDriveToken({ id: "archive" }, "application/zip"), false);
});
