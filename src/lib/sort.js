import { SORT_KEY } from "./config.js";

export const SORT_OPTIONS = [
  { id: "name-asc", label: "Tên A → Z" },
  { id: "name-desc", label: "Tên Z → A" },
  { id: "date-desc", label: "Ngày mới nhất" },
  { id: "date-asc", label: "Ngày cũ nhất" },
  { id: "size-desc", label: "Dung lượng lớn" },
  { id: "size-asc", label: "Dung lượng nhỏ" },
];

const NAME = { numeric: true, sensitivity: "base" };

function byName(left, right) {
  return String(left.name || "").localeCompare(String(right.name || ""), "vi", NAME);
}

function timeOf(item) {
  const time = new Date(item?.modifiedTime || "").getTime();
  return Number.isNaN(time) ? null : time;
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
  list.sort((left, right) => {
    if (mode === "name-desc") return byName(right, left) || 0;
    if (mode === "date-desc" || mode === "date-asc") {
      const leftTime = timeOf(left);
      const rightTime = timeOf(right);
      if (leftTime == null && rightTime == null) return byName(left, right);
      if (leftTime == null) return 1;
      if (rightTime == null) return -1;
      const diff = mode === "date-desc" ? rightTime - leftTime : leftTime - rightTime;
      return diff || byName(left, right);
    }
    if (mode === "size-desc" || mode === "size-asc") {
      const leftSize = typeof left.size === "number" ? left.size : null;
      const rightSize = typeof right.size === "number" ? right.size : null;
      if (leftSize == null && rightSize == null) return byName(left, right);
      if (leftSize == null) return 1;
      if (rightSize == null) return -1;
      const diff = mode === "size-desc" ? rightSize - leftSize : leftSize - rightSize;
      return diff || byName(left, right);
    }
    return byName(left, right);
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
