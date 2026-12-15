export function readLocationState() {
  const params = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const folderId = params.get("folder");
  const query = params.get("q") || "";
  const marks = params.get("marks") === "1";
  const recent = params.get("recent") === "1";
  const study = params.get("study") === "1";
  const shrine = !study && params.get("shrine") === "1";
  const calendar = !study && !shrine && params.get("calendar") === "1";
  const core = !study && !shrine && !calendar && params.get("core") === "1";
  const library = !study && !shrine && !calendar && !core && (params.get("library") === "1" || Boolean(folderId) || Boolean(query.trim()) || marks || recent);
  return { study, shrine, calendar, core, library, folderId, query, marks, recent };
}

export function writeLocationState({ study = false, shrine = false, calendar = false, core = false, library = false, folderId, query, marks = false, recent = false }, mode) {
  const url = new URL(window.location.href);
  url.searchParams.delete("shrine");
  url.searchParams.delete("study");
  url.searchParams.delete("calendar");
  url.searchParams.delete("core");
  url.searchParams.delete("library");
  url.searchParams.delete("folder");
  url.searchParams.delete("q");
  url.searchParams.delete("marks");
  url.searchParams.delete("recent");
  if (study) {
    url.searchParams.set("study", "1");
  } else if (shrine) {
    url.searchParams.set("shrine", "1");
  } else if (calendar) {
    url.searchParams.set("calendar", "1");
  } else if (core) {
    url.searchParams.set("core", "1");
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
  const state = { study, shrine, calendar, core, library, folderId: folderId || null, query: String(query || "").trim() };
  if (mode === "push") window.history.pushState(state, "", next);
  else window.history.replaceState(state, "", next);
}
