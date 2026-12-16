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
  comment: 1000,
};

// Tapback-style reactions on announcements: one per person, tap again to take it back.
export const REACTIONS = [
  { id: "like", emoji: "👍", label: "Thích" },
  { id: "love", emoji: "❤️", label: "Yêu thích" },
  { id: "haha", emoji: "😂", label: "Haha" },
  { id: "wow", emoji: "😮", label: "Wow" },
  { id: "sad", emoji: "😢", label: "Buồn" },
  { id: "party", emoji: "🎉", label: "Chúc mừng" },
];

const REACTION_IDS = new Set(REACTIONS.map((item) => item.id));

export function isReaction(value) {
  return REACTION_IDS.has(value);
}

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

export function commentInput({ body } = {}) {
  return { body: cleanText(body, LIMITS.comment, "bình luận", true) };
}

/**
 * Reactions (one record per user: { id: uid, reaction }) as
 * { counts: [{ id, emoji, label, count }] in REACTIONS order with count > 0, total, mine }.
 */
export function summarizeReactions(records, uid) {
  const counts = new Map();
  let mine = null;
  for (const record of records) {
    if (!isReaction(record?.reaction)) continue;
    counts.set(record.reaction, (counts.get(record.reaction) || 0) + 1);
    if (uid && record.id === uid) mine = record.reaction;
  }
  const list = REACTIONS.filter((item) => counts.has(item.id)).map((item) => ({ ...item, count: counts.get(item.id) }));
  return { counts: list, total: list.reduce((sum, item) => sum + item.count, 0), mine };
}

export function oldestFirst(items) {
  return [...items].sort((left, right) => timeOf(left.createdAt) - timeOf(right.createdAt));
}

/** "vừa xong", "5 phút", "3 giờ", "hôm qua", "4 ngày", then a date: the way a notification reads. */
export function relativeTime(value, now = Date.now()) {
  const time = timeOf(value);
  if (!time) return "";
  const seconds = Math.max(0, Math.round((now - time) / 1000));
  if (seconds < 60) return "vừa xong";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "hôm qua";
  if (days < 7) return `${days} ngày`;
  const sameYear = new Date(time).getFullYear() === new Date(now).getFullYear();
  return new Intl.DateTimeFormat("vi-VN", sameYear ? { day: "numeric", month: "numeric" } : { day: "numeric", month: "numeric", year: "numeric" }).format(time);
}
