import { isJunkFile } from "./files.js";
import { cleanName, searchKey } from "./text.js";
import { downloadUrl, folderUrl, previewUrl, trustedGoogleUrl, viewUrl } from "./urls.js";

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function readSize(value) {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
    const size = Number(value);
    return size >= 0 ? size : null;
  }
  return null;
}

function isNode(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readModified(file) {
  // The live Apps Script catalog does not send a per-file date yet.
  // When it adds modifiedTime (ISO string from Drive's modifiedTime), this stores it.
  const raw = file.modifiedTime ?? file.updatedAt ?? file.modifiedDate ?? null;
  if (typeof raw === "number" && Number.isFinite(raw)) return new Date(raw).toISOString();
  if (typeof raw === "string" && raw.trim() && !Number.isNaN(Date.parse(raw))) return new Date(raw).toISOString();
  return null;
}

function normalizeFile(file) {
  if (!isNode(file) || typeof file.id !== "string" || !file.id) return null;
  if (isJunkFile(file.name) || isJunkFile(cleanName(file.name))) return null;
  const fallbackView = viewUrl(file.id);
  const fallbackPreview = previewUrl(file.id);
  const fallbackDownload = downloadUrl(file.id);
  return {
    id: file.id,
    name: cleanName(file.name) || "Tệp không tên",
    mimeType: typeof file.mimeType === "string" ? file.mimeType : "",
    size: readSize(file.size),
    modifiedTime: readModified(file),
    viewUrl: trustedGoogleUrl(file.viewUrl || file.url, fallbackView),
    previewUrl: trustedGoogleUrl(file.previewUrl, fallbackPreview),
    downloadUrl: trustedGoogleUrl(file.downloadUrl, fallbackDownload),
  };
}

function normalizeNode(node) {
  if (!isNode(node) || typeof node.id !== "string" || !node.id) return null;
  return {
    id: node.id,
    name: cleanName(node.name) || "Thư mục không tên",
    url: trustedGoogleUrl(node.url, folderUrl(node.id)),
    folders: asArray(node.folders).map(normalizeNode).filter(Boolean),
    files: asArray(node.files).map(normalizeFile).filter(Boolean),
  };
}

export function normalizeCatalog(payload) {
  if (!isNode(payload)) return null;
  const source = isNode(payload.data) && (payload.data.id || payload.data.name) ? payload.data : payload;
  const tree = normalizeNode(source);
  if (!tree) return null;
  return {
    sourceUpdatedAt: typeof payload.updatedAt === "string" ? payload.updatedAt : null,
    tree,
  };
}

export function findFolder(tree, id) {
  if (!tree) return null;
  if (!id || id === tree.id) return tree;
  const stack = [...tree.folders];
  while (stack.length) {
    const node = stack.pop();
    if (node.id === id) return node;
    for (let index = node.folders.length - 1; index >= 0; index -= 1) {
      stack.push(node.folders[index]);
    }
  }
  return null;
}

export function findPath(tree, id) {
  if (!tree) return [];
  const path = [];
  function visit(node) {
    path.push(node);
    if (node.id === id) return true;
    for (const child of node.folders) {
      if (visit(child)) return true;
    }
    path.pop();
    return false;
  }
  if (!id) return [tree];
  if (visit(tree)) return path.slice();
  return [tree];
}

function summarizeInto(node, summaryById) {
  let folders = 0;
  let files = node.files.length;
  for (const child of node.folders) {
    folders += 1;
    const inner = summarizeInto(child, summaryById);
    folders += inner.folders;
    files += inner.files;
  }
  const summary = { folders, files };
  summaryById.set(node.id, summary);
  return summary;
}

export function indexCatalog(tree) {
  const files = [];
  const folders = [];
  const summaryById = new Map();
  const byId = new Map();
  summarizeInto(tree, summaryById);

  function walk(node, ancestors) {
    byId.set(node.id, node);
    folders.push({
      id: node.id,
      name: node.name,
      url: node.url,
      path: ancestors,
      summary: summaryById.get(node.id),
      isRoot: ancestors.length === 0,
    });
    const path = [...ancestors, { id: node.id, name: node.name }];
    for (const file of node.files) {
      files.push({ ...file, folderId: node.id, path });
    }
    for (const child of node.folders) walk(child, path);
  }

  walk(tree, []);
  return { files, folders, summaryById, byId };
}

function matchesQuery(text, key, compact) {
  const folded = searchKey(text);
  if (!folded) return false;
  if (folded.includes(key)) return true;
  if (!key.includes(" ") && compact.length >= 3) {
    return folded.replace(/ /g, "").includes(compact);
  }
  return false;
}

function nameScore(name, key) {
  const folded = searchKey(name);
  if (folded.startsWith(key)) return 0;
  if (folded.includes(key)) return 1;
  return 2;
}

function searchablePath(path) {
  return path
    .slice(1)
    .map((item) => item.name)
    .join(" ");
}

function byRelevance(left, right) {
  return left.score - right.score || left.name.localeCompare(right.name, "vi", { numeric: true, sensitivity: "base" });
}

export function searchCatalog(index, rawQuery) {
  const key = searchKey(rawQuery);
  const compact = key.replace(/ /g, "");
  if (!key) return { folders: [], files: [], query: String(rawQuery || "").trim() };

  const folders = index.folders
    .filter((folder) => !folder.isRoot && matchesQuery(folder.name, key, compact))
    .map((folder) => ({ ...folder, score: nameScore(folder.name, key) }))
    .sort(byRelevance);

  const files = index.files
    .filter((file) => matchesQuery(file.name, key, compact) || matchesQuery(searchablePath(file.path), key, compact))
    .map((file) => ({ ...file, score: nameScore(file.name, key) }))
    .sort(byRelevance);

  return { folders, files, query: String(rawQuery || "").trim() };
}
