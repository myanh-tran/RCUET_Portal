import { searchKey } from "./text.js";

export const BOOKMARKS_KEY = "rcuet-bookmarks-v1";

function isEntry(value) {
  return Boolean(value) && (value.kind === "folder" || value.kind === "file") && typeof value.id === "string" && value.id;
}

export function parseBookmarks(raw) {
  try {
    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed?.items) ? parsed.items : Array.isArray(parsed) ? parsed : [];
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
    return next;
  } catch {
    return [];
  }
}

export function serializeBookmarks(items) {
  return JSON.stringify({ version: 1, items });
}

export function isBookmarked(items, id) {
  return items.some((item) => item.id === id);
}

export function toggleBookmark(items, entry, savedAt = Date.now()) {
  if (!isEntry(entry)) return items;
  if (isBookmarked(items, entry.id)) return items.filter((item) => item.id !== entry.id);
  return [{ id: entry.id, kind: entry.kind, savedAt }, ...items];
}

export function readBookmarks(storage = globalThis.localStorage) {
  try {
    return parseBookmarks(storage?.getItem(BOOKMARKS_KEY));
  } catch {
    return [];
  }
}

export function writeBookmarks(items, storage = globalThis.localStorage) {
  try {
    storage?.setItem(BOOKMARKS_KEY, serializeBookmarks(items));
    return true;
  } catch {
    return false;
  }
}

export function resolveBookmarks(items, index) {
  const folders = new Map((index?.folders || []).map((folder) => [folder.id, folder]));
  const files = new Map((index?.files || []).map((file) => [file.id, file]));
  return items.map((item) => {
    if (item.kind === "folder") {
      const folder = folders.get(item.id);
      if (!folder) {
        return { ...item, missing: true, name: "Thư mục không còn trên Drive", path: [] };
      }
      return {
        ...item,
        missing: false,
        name: folder.name,
        path: [...folder.path, { id: folder.id, name: folder.name }],
        summary: folder.summary,
      };
    }
    const file = files.get(item.id);
    if (!file) {
      return { ...item, missing: true, name: "Tài liệu không còn trên Drive", path: [] };
    }
    return { ...item, missing: false, name: file.name, path: file.path, file };
  });
}

export function filterBookmarks(items, query) {
  const key = searchKey(query);
  if (!key) return items;
  return items.filter((item) => {
    const path = (item.path || []).map((crumb) => crumb.name).join(" ");
    return searchKey(`${item.name} ${path}`).includes(key);
  });
}
