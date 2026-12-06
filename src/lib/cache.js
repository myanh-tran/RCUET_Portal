import { CACHE_KEY } from "./config.js";
import { normalizeCatalog } from "./catalog.js";

export function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const catalog = normalizeCatalog({
      data: parsed?.tree,
      updatedAt: parsed?.sourceUpdatedAt,
    });
    if (!catalog) return null;
    return {
      tree: catalog.tree,
      sourceUpdatedAt: catalog.sourceUpdatedAt,
      savedAt: typeof parsed?.savedAt === "number" ? parsed.savedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function writeCache(entry) {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        version: 1,
        savedAt: entry.savedAt,
        sourceUpdatedAt: entry.sourceUpdatedAt,
        tree: entry.tree,
      }),
    );
    return true;
  } catch {
    return false;
  }
}
