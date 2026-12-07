export function readLocationState() {
  const params = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const folderId = params.get("folder");
  const query = params.get("q") || "";
  const marks = params.get("marks") === "1";
  const recent = params.get("recent") === "1";
  const calendar = params.get("calendar") === "1";
  const library = !calendar && (params.get("library") === "1" || Boolean(folderId) || Boolean(query.trim()) || marks || recent);
  return { calendar, library, folderId, query, marks, recent };
}

export function writeLocationState({ calendar = false, library = false, folderId, query, marks = false, recent = false }, mode) {
  const url = new URL(window.location.href);
  url.searchParams.delete("calendar");
  url.searchParams.delete("library");
  url.searchParams.delete("folder");
  url.searchParams.delete("q");
  url.searchParams.delete("marks");
  url.searchParams.delete("recent");
  if (calendar) {
    url.searchParams.set("calendar", "1");
  } else if (library) {
    url.searchParams.set("library", "1");
    if (folderId) url.searchParams.set("folder", folderId);
    const trimmed = String(query || "").trim();
    if (trimmed) url.searchParams.set("q", trimmed);
    if (marks) url.searchParams.set("marks", "1");
    if (recent) url.searchParams.set("recent", "1");
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next === current) return;
  const state = { calendar, library, folderId: folderId || null, query: String(query || "").trim() };
  if (mode === "push") window.history.pushState(state, "", next);
  else window.history.replaceState(state, "", next);
}
