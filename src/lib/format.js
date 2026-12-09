export function formatBytes(size) {
  if (typeof size !== "number" || !Number.isFinite(size) || size < 0) return "";
  if (size < 1024) return `${Math.round(size)} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = size / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = value >= 10 ? 0 : 1;
  return `${value.toFixed(digits)} ${units[unit]}`;
}

export function formatCounts(summary) {
  if (!summary) return "";
  const parts = [];
  if (summary.files) parts.push(`${summary.files} tài liệu`);
  if (summary.folders) parts.push(`${summary.folders} thư mục`);
  return parts.join(" · ") || "Trống";
}

export function formatModified(value, now = Date.now()) {
  if (value == null || value === "") return "";
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return "";
  const days = Math.floor((now - time) / 86400000);
  if (days <= 0) return "Hôm nay";
  if (days === 1) return "Hôm qua";
  if (days < 30) return `${days} ngày trước`;
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(time));
}

export function formatUpdatedAt(value) {
  if (value == null || value === "") return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}
