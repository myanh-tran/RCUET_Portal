import { SORT_KEY } from "./config.js";
import { describeFile, extensionOf } from "./files.js";

export const SORT_OPTIONS = [
  { id: "name-asc", label: "Tên A → Z" },
  { id: "name-desc", label: "Tên Z → A" },
  { id: "type-asc", label: "Loại A → Z" },
  { id: "type-desc", label: "Loại Z → A" },
  { id: "date-asc", label: "Ngày cũ nhất" },
  { id: "date-desc", label: "Ngày mới nhất" },
  { id: "size-asc", label: "Dung lượng nhỏ" },
  { id: "size-desc", label: "Dung lượng lớn" },
];

const SORT_COLUMNS = new Set(["name", "type", "size", "date"]);

const NAME = { numeric: true, sensitivity: "base" };

function byName(left, right) {
  return String(left.name || "").localeCompare(String(right.name || ""), "vi", NAME);
}

function timeOf(item) {
  const time = new Date(item?.modifiedTime || "").getTime();
  return Number.isNaN(time) ? null : time;
}

function typeOf(item) {
  const kind = describeFile(item);
  if (!kind || kind.id === "other") {
    const ext = extensionOf(item?.name);
    return ext ? ext.toUpperCase() : null;
  }
  return kind.label;
}

function compareNumber(left, right, direction, tie) {
  if (left == null && right == null) return tie();
  if (left == null) return 1;
  if (right == null) return -1;
  const diff = direction === "desc" ? right - left : left - right;
  return diff || tie();
}

function compareText(left, right, direction, tie) {
  if (!left && !right) return tie();
  if (!left) return 1;
  if (!right) return -1;
  const diff = String(left).localeCompare(String(right), "vi", NAME);
  const signed = direction === "desc" ? -diff : diff;
  return signed || tie();
}

export function columnOfSort(mode) {
  const column = String(mode || "").split("-")[0];
  return SORT_COLUMNS.has(column) ? column : "name";
}

export function toggleSort(mode, column) {
  if (!SORT_COLUMNS.has(column)) return mode || "name-asc";
  if (columnOfSort(mode) !== column) return `${column}-asc`;
  return String(mode).endsWith("-desc") ? `${column}-asc` : `${column}-desc`;
}

export function readSort(storage = globalThis.localStorage) {
  try {
    const value = storage?.getItem(SORT_KEY);
    return SORT_OPTIONS.some((option) => option.id === value) ? value : "name-asc";
  } catch {
    return "name-asc";
  }
}

export function writeSort(value, storage = globalThis.localStorage) {
  if (!SORT_OPTIONS.some((option) => option.id === value)) return;
  try {
    storage?.setItem(SORT_KEY, value);
  } catch {
    /* The chosen order still applies for this visit. */
  }
}

export function sortItems(items, mode = "name-asc") {
  const list = Array.isArray(items) ? items.slice() : [];
  const column = columnOfSort(mode);
  const direction = String(mode).endsWith("-desc") ? "desc" : "asc";
  list.sort((left, right) => {
    const tie = () => byName(left, right);
    if (column === "type") return compareText(typeOf(left), typeOf(right), direction, tie);
    if (column === "date") return compareNumber(timeOf(left), timeOf(right), direction, tie);
    if (column === "size") {
      const leftSize = typeof left.size === "number" ? left.size : null;
      const rightSize = typeof right.size === "number" ? right.size : null;
      return compareNumber(leftSize, rightSize, direction, tie);
    }
    return direction === "desc" ? byName(right, left) : byName(left, right);
  });
  return list;
}

export const DOWNLOAD_FILE_LIMIT = 20;
export const DOWNLOAD_BYTE_LIMIT = 200 * 1024 * 1024;

export function selectionWarning(files) {
  const count = files.length;
  const known = files.reduce((sum, file) => sum + (typeof file.size === "number" ? file.size : 0), 0);
  const missingSize = files.some((file) => typeof file.size !== "number");
  if (count > DOWNLOAD_FILE_LIMIT) return `Đã chọn ${count} file. Nên tải tối đa ${DOWNLOAD_FILE_LIMIT} file mỗi lần.`;
  if (!missingSize && known > DOWNLOAD_BYTE_LIMIT) return "Tổng dung lượng lớn. Bản ZIP có thể tải lâu hoặc thất bại.";
  return "";
}
