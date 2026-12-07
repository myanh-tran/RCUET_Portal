import { useCallback, useEffect, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { DRIVE_READONLY_SCOPE, clearDriveToken, isFirebaseConfigured, readDriveToken, saveDriveToken } from "../lib/firebaseConfig.js";
import { getFirebaseAuth } from "../lib/firebaseApp.js";

export function useGoogleAuth() {
  const configured = isFirebaseConfigured();
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!configured);
  const [accessToken, setAccessToken] = useState(() => (typeof sessionStorage === "undefined" ? "" : readDriveToken()));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (next) => {
      setUser(next);
      setReady(true);
      if (!next) {
        clearDriveToken();
        setAccessToken("");
      }
    });
  }, []);

  const signIn = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setError("Chưa cấu hình Firebase. Thêm biến VITE_FIREBASE_* rồi chạy lại.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope(DRIVE_READONLY_SCOPE);
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        saveDriveToken(credential.accessToken);
        setAccessToken(credential.accessToken);
      } else {
        setError("Google không trả quyền xem Drive. Hãy đăng nhập lại và chấp nhận quyền đọc Drive.");
      }
    } catch (reason) {
      const code = reason?.code || "";
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        setError("Không đăng nhập được. Nếu thấy cảnh báo unverified app, bấm Advanced rồi tiếp tục.");
      }
    } finally {
      setBusy(false);
    }
  }, []);

  const logOut = useCallback(async () => {
    const auth = getFirebaseAuth();
    clearDriveToken();
    setAccessToken("");
    if (auth) await signOut(auth);
  }, []);

  return { configured, ready, user, accessToken, error, busy, signIn, logOut };
}
