const DRIVE_API = "https://www.googleapis.com/drive/v3/files";

export function usesNativeGoogleEditor(mimeType) {
  const mime = String(mimeType || "").toLowerCase();
  return mime.includes("google-apps.document") || mime.includes("google-apps.spreadsheet") || mime.includes("google-apps.presentation");
}

export function canPreviewWithDriveToken(kind, mimeType) {
  if (usesNativeGoogleEditor(mimeType)) return true;
  return ["pdf", "image", "video", "audio", "text", "code"].includes(kind?.id);
}

export function driveAuthorizedUrl(id, mimeType) {
  const encoded = encodeURIComponent(id);
  if (usesNativeGoogleEditor(mimeType)) {
    return `${DRIVE_API}/${encoded}/export?mimeType=${encodeURIComponent("application/pdf")}`;
  }
  return `${DRIVE_API}/${encoded}?alt=media`;
}

export async function fetchAuthorizedDriveFile(id, mimeType, token) {
  const response = await fetch(driveAuthorizedUrl(id, mimeType), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) {
    const error = new Error("expired");
    error.code = "expired";
    throw error;
  }
  if (response.status === 403 || response.status === 404) {
    const error = new Error("forbidden");
    error.code = "forbidden";
    throw error;
  }
  if (!response.ok) {
    const error = new Error("failed");
    error.code = "failed";
    throw error;
  }
  return response.blob();
}
