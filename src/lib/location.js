export function readLocationState() {
  const params = new URLSearchParams(window.location.search);
  return {
    folderId: params.get("folder"),
    query: params.get("q") || "",
  };
}

export function writeLocationState({ folderId, query }, mode) {
  const url = new URL(window.location.href);
  if (folderId) url.searchParams.set("folder", folderId);
  else url.searchParams.delete("folder");
  const trimmed = String(query || "").trim();
  if (trimmed) url.searchParams.set("q", query);
  else url.searchParams.delete("q");
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next === current) return;
  if (mode === "push") window.history.pushState({ folderId, query: trimmed }, "", next);
  else window.history.replaceState({ folderId, query: trimmed }, "", next);
}
