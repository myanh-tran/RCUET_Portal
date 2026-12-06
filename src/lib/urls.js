const TRUSTED_HOSTS = new Set(["drive.google.com", "docs.google.com"]);

export function trustedGoogleUrl(value, fallback) {
  if (typeof value !== "string" || !value.trim()) return fallback;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return fallback;
    if (!TRUSTED_HOSTS.has(url.hostname)) return fallback;
    return url.href;
  } catch {
    return fallback;
  }
}

export function folderUrl(id) {
  return `https://drive.google.com/drive/folders/${encodeURIComponent(id)}`;
}

export function viewUrl(id) {
  return `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;
}

export function previewUrl(id) {
  return `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`;
}

export function downloadUrl(id) {
  return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
}
