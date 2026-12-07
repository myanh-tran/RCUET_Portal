export const DRIVE_READONLY_SCOPE = "https://www.googleapis.com/auth/drive.readonly";

export const DRIVE_ACCESS_NOTE =
  "Chỉ tài khoản Gmail VNU (đã được duyệt quyền Drive CLB) mới xem được các tài liệu bị khóa.";

export function isFirebaseConfigured(env = import.meta.env) {
  return Boolean(
    env?.VITE_FIREBASE_API_KEY &&
      env?.VITE_FIREBASE_AUTH_DOMAIN &&
      env?.VITE_FIREBASE_PROJECT_ID &&
      env?.VITE_FIREBASE_APP_ID,
  );
}

export function firebaseConfigFrom(env = import.meta.env) {
  const config = {
    apiKey: env?.VITE_FIREBASE_API_KEY,
    authDomain: env?.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env?.VITE_FIREBASE_PROJECT_ID,
    appId: env?.VITE_FIREBASE_APP_ID,
  };
  if (env?.VITE_FIREBASE_STORAGE_BUCKET) config.storageBucket = env.VITE_FIREBASE_STORAGE_BUCKET;
  if (env?.VITE_FIREBASE_MESSAGING_SENDER_ID) config.messagingSenderId = env.VITE_FIREBASE_MESSAGING_SENDER_ID;
  if (env?.VITE_FIREBASE_MEASUREMENT_ID) config.measurementId = env.VITE_FIREBASE_MEASUREMENT_ID;
  return config;
}

const TOKEN_KEY = "rcuet-google-drive-token";
const TOKEN_TTL_MS = 50 * 60 * 1000;

export function saveDriveToken(token, storage = sessionStorage, now = Date.now()) {
  if (!token) return;
  storage.setItem(TOKEN_KEY, JSON.stringify({ token, expiresAt: now + TOKEN_TTL_MS }));
}

export function readDriveToken(storage = sessionStorage, now = Date.now()) {
  try {
    const parsed = JSON.parse(storage.getItem(TOKEN_KEY) || "");
    if (!parsed?.token || typeof parsed.expiresAt !== "number" || parsed.expiresAt <= now) return "";
    return parsed.token;
  } catch {
    return "";
  }
}

export function clearDriveToken(storage = sessionStorage) {
  storage.removeItem(TOKEN_KEY);
}

export function signInFailureMessage(reason) {
  const code = reason?.code || "";
  const message = String(reason?.message || "");
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return "";
  if (code === "auth/popup-blocked") return "Trình duyệt đã chặn cửa sổ đăng nhập. Hãy cho phép popup rồi thử lại.";
  if (code === "auth/unauthorized-domain") {
    return "Domain này chưa được phép. Thêm nó vào Firebase Authentication → Settings → Authorized domains.";
  }
  if (code === "auth/operation-not-allowed") {
    return "Chưa bật đăng nhập Google. Vào Firebase Console → Authentication → Sign-in method → Google.";
  }
  if (code === "auth/configuration-not-found" || message.includes("CONFIGURATION_NOT_FOUND")) {
    return "Firebase Authentication chưa được bật cho project này. Vào Firebase Console → Authentication → Get started, rồi bật nhà cung cấp Google.";
  }
  return "Không đăng nhập được. Nếu thấy cảnh báo unverified app, bấm Advanced rồi tiếp tục.";
}
