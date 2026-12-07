export const RECENTS_KEY = "rcuet-recents-v1";
export const RECENT_LIMIT = 30;

function isEntry(value) {
  return Boolean(value) && (value.kind === "folder" || value.kind === "file") && typeof value.id === "string" && value.id;
}

export function parseRecents(raw) {
  try {
    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed?.items) ? parsed.items : [];
    const seen = new Set();
    const next = [];
    for (const item of items) {
      if (!isEntry(item) || seen.has(item.id)) continue;
      seen.add(item.id);
      next.push({
        id: item.id,
        kind: item.kind,
        savedAt: typeof item.savedAt === "number" ? item.savedAt : 0,
      });
    }
    return next.slice(0, RECENT_LIMIT);
  } catch {
    return [];
  }
}

export function serializeRecents(items) {
  return JSON.stringify({ version: 1, items: items.slice(0, RECENT_LIMIT) });
}

export function touchRecent(items, entry, savedAt = Date.now()) {
  if (!isEntry(entry)) return items;
  const rest = items.filter((item) => item.id !== entry.id);
  return [{ id: entry.id, kind: entry.kind, savedAt }, ...rest].slice(0, RECENT_LIMIT);
}

export function removeRecent(items, id) {
  return items.filter((item) => item.id !== id);
}

export function readRecents(storage = globalThis.localStorage) {
  try {
    return parseRecents(storage?.getItem(RECENTS_KEY));
  } catch {
    return [];
  }
}

export function writeRecents(items, storage = globalThis.localStorage) {
  try {
    storage?.setItem(RECENTS_KEY, serializeRecents(items));
    return true;
  } catch {
    return false;
  }
}

export function resolveRecents(items, index) {
  const folders = new Map((index?.folders || []).map((folder) => [folder.id, folder]));
  const files = new Map((index?.files || []).map((file) => [file.id, file]));
  return items.map((item) => {
    if (item.kind === "folder") {
      const folder = folders.get(item.id);
      if (!folder) return { ...item, missing: true, name: "Thư mục không còn trên Drive", path: [] };
      return {
        ...item,
        missing: false,
        name: folder.name,
        path: [...folder.path, { id: folder.id, name: folder.name }],
      };
    }
    const file = files.get(item.id);
    if (!file) return { ...item, missing: true, name: "Tài liệu không còn trên Drive", path: [] };
    return { ...item, missing: false, name: file.name, path: file.path, file };
  });
}

export function formatRelativeTime(timestamp, now = Date.now()) {
  if (typeof timestamp !== "number" || !Number.isFinite(timestamp)) return "";
  const delta = Math.max(0, now - timestamp);
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (delta < minute) return "Vừa xong";
  if (delta < hour) return `${Math.floor(delta / minute)} phút trước`;
  if (delta < day) return `${Math.floor(delta / hour)} giờ trước`;
  const days = Math.floor(delta / day);
  if (days < 7) return `${days} ngày trước`;
  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(timestamp));
}
