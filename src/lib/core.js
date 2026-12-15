import { parseEventDate } from "./events.js";

export const CORE_FILE_CATEGORIES = ["Nhân sự", "Biên bản họp", "Kế hoạch", "Tài chính", "Khác"];

export const LIMITS = {
  title: 200,
  body: 20000,
  place: 200,
  description: 2000,
  name: 200,
  note: 1000,
  url: 2000,
};

export function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

export function isEmail(value) {
  return /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(String(value || ""));
}

function cleanText(value, max, label, required = false) {
  const text = String(value ?? "").trim();
  if (required && !text) throw new Error(`Hãy nhập ${label}.`);
  if (text.length > max) throw new Error(`${label[0].toUpperCase()}${label.slice(1)} dài quá ${max} ký tự.`);
  return text;
}

export function postInput({ title, body } = {}) {
  return {
    title: cleanText(title, LIMITS.title, "tiêu đề", true),
    body: cleanText(body, LIMITS.body, "nội dung", true),
  };
}

export function eventInput({ title, date, time, place, description } = {}) {
  const day = String(date || "").trim();
  const clock = String(time || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !parseEventDate(day, "")) throw new Error("Hãy chọn ngày hợp lệ.");
  if (clock && (!/^\d{2}:\d{2}$/.test(clock) || !parseEventDate(day, clock))) throw new Error("Giờ không hợp lệ.");
  return {
    title: cleanText(title, LIMITS.title, "tên sự kiện", true),
    date: day,
    time: clock,
    place: cleanText(place, LIMITS.place, "địa điểm"),
    description: cleanText(description, LIMITS.description, "mô tả"),
  };
}

export function coreFileInput({ name, url, category, note } = {}) {
  const link = cleanText(url, LIMITS.url, "đường liên kết", true);
  let parsed;
  try {
    parsed = new URL(link);
  } catch {
    parsed = null;
  }
  if (parsed?.protocol !== "https:") throw new Error("Đường liên kết phải bắt đầu bằng https://");
  if (!CORE_FILE_CATEGORIES.includes(category)) throw new Error("Hãy chọn danh mục.");
  return {
    name: cleanText(name, LIMITS.name, "tên file", true),
    url: link,
    category,
    note: cleanText(note, LIMITS.note, "ghi chú"),
  };
}

export function memberInput({ email, name } = {}) {
  const address = normalizeEmail(email);
  if (!isEmail(address)) throw new Error("Email không hợp lệ.");
  return { email: address, name: cleanText(name, LIMITS.name, "tên") };
}

export function timeOf(value) {
  if (typeof value === "number") return value;
  if (typeof value?.toMillis === "function") return value.toMillis();
  return 0;
}

export function newestFirst(items) {
  return [...items].sort((left, right) => timeOf(right.createdAt) - timeOf(left.createdAt));
}

export function clubEventToEvent(record) {
  const when = parseEventDate(record?.date, record?.time);
  if (!record?.id || !record.title || !when) return null;
  return {
    id: `core-${record.id}`,
    docId: record.id,
    source: "core",
    title: record.title,
    description: record.description || "",
    place: record.place || "",
    startsAt: when.startsAt,
    hasTime: when.hasTime,
  };
}

export function mergeEvents(sheetEvents, clubRecords) {
  const extra = clubRecords.map(clubEventToEvent).filter(Boolean);
  return [...sheetEvents, ...extra];
}

export function coreErrorMessage(reason) {
  const code = reason?.code || "";
  if (code === "permission-denied") return "Không có quyền. Tài khoản này chưa là core hoặc Firestore Rules chưa được cập nhật.";
  if (code === "unavailable") return "Mất kết nối tới Firestore. Thử lại sau.";
  return reason?.message || "Có lỗi xảy ra. Thử lại sau.";
}
