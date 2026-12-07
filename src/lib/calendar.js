const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

export function weekdayLabels() {
  return WEEKDAYS;
}

export function startOfDay(value) {
  const date = value instanceof Date ? value : new Date(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(value, amount) {
  const date = startOfDay(value);
  date.setDate(date.getDate() + amount);
  return date;
}

export function startOfWeek(value) {
  const date = startOfDay(value);
  const offset = (date.getDay() + 6) % 7;
  return addDays(date, -offset);
}

export function sameDay(left, right) {
  const a = startOfDay(left);
  const b = startOfDay(right);
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function monthCells(anchor) {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const start = startOfWeek(first);
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

export function weekCells(anchor) {
  const start = startOfWeek(anchor);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

export function shiftCursor(cursor, mode, direction) {
  const next = startOfDay(cursor);
  if (mode === "month") {
    next.setMonth(next.getMonth() + direction);
    return next;
  }
  if (mode === "week") return addDays(next, direction * 7);
  return addDays(next, direction);
}

export function eventsOnDay(events, day) {
  return events
    .filter((event) => sameDay(event.startsAt, day))
    .sort((left, right) => left.startsAt - right.startsAt);
}

export function periodLabel(cursor, mode) {
  if (mode === "month") {
    return new Intl.DateTimeFormat("vi-VN", { month: "long", year: "numeric" }).format(cursor);
  }
  if (mode === "week") {
    const days = weekCells(cursor);
    const start = new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "short" }).format(days[0]);
    const end = new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "short", year: "numeric" }).format(days[6]);
    return `${start} – ${end}`;
  }
  return new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(cursor);
}
