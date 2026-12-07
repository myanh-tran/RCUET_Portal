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
  return {
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  };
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
