import { EVENTS_CACHE_KEY, EVENTS_SHEET_URL } from "./config.js";
import { foldVi } from "./text.js";

const DAY_MS = 24 * 60 * 60 * 1000;

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const source = String(text || "").replace(/^\uFEFF/, "");

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[index + 1] === "\n") index += 1;
      row.push(cell);
      cell = "";
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
    } else {
      cell += char;
    }
  }

  if (cell.length || row.length) {
    row.push(cell);
    if (row.some((value) => value.trim())) rows.push(row);
  }
  return rows;
}

function columnKey(header) {
  const key = foldVi(header).replace(/[^a-z0-9]+/g, "");
  if (key === "ten" || key === "title" || key === "name" || key === "sukien") return "title";
  if (key === "ngay" || key === "date") return "date";
  if (key === "gio" || key === "time") return "time";
  if (key === "mota" || key === "description") return "description";
  if (key === "diadiem" || key === "place" || key === "location") return "place";
  return "";
}

export function parseEventDate(dateText, timeText) {
  const date = String(dateText || "").trim();
  const time = String(timeText || "").trim();
  const match = date.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/);
  let year;
  let month;
  let day;
  if (match) {
    day = Number(match[1]);
    month = Number(match[2]);
    year = Number(match[3]);
  } else {
    const iso = date.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!iso) return null;
    year = Number(iso[1]);
    month = Number(iso[2]);
    day = Number(iso[3]);
  }
  const timeMatch = time.match(/^(\d{1,2}):(\d{2})/);
  const hours = timeMatch ? Number(timeMatch[1]) : 0;
  const minutes = timeMatch ? Number(timeMatch[2]) : 0;
  if (hours > 23 || minutes > 59) return null;
  const value = new Date(year, month - 1, day, hours, minutes, 0, 0);
  if (value.getFullYear() !== year || value.getMonth() !== month - 1 || value.getDate() !== day) return null;
  return { startsAt: value.getTime(), hasTime: Boolean(timeMatch) };
}

export function parseEvents(csv) {
  const rows = parseCsv(csv);
  if (rows.length < 2) return [];
  const columns = rows[0].map(columnKey);
  const events = [];
  for (const row of rows.slice(1)) {
    const record = {};
    columns.forEach((key, index) => {
      if (key) record[key] = String(row[index] || "").trim();
    });
    const when = parseEventDate(record.date, record.time);
    const title = record.title || "";
    if (!title || !when) continue;
    events.push({
      id: `${foldVi(title).replace(/[^a-z0-9]+/g, "-")}-${when.startsAt}`,
      title,
      description: record.description || "",
      place: record.place || "",
      startsAt: when.startsAt,
      hasTime: when.hasTime,
    });
  }
  return events;
}

export function calendarDaysUntil(startsAt, now) {
  const event = new Date(startsAt);
  const today = new Date(now);
  const eventDay = new Date(event.getFullYear(), event.getMonth(), event.getDate()).getTime();
  const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return Math.round((eventDay - todayDay) / DAY_MS);
}

export function sortEvents(events, now = Date.now()) {
  const upcoming = [];
  const past = [];
  for (const event of events) {
    if (calendarDaysUntil(event.startsAt, now) >= 0) upcoming.push(event);
    else past.push(event);
  }
  upcoming.sort((left, right) => left.startsAt - right.startsAt);
  past.sort((left, right) => right.startsAt - left.startsAt);
  return [...upcoming, ...past];
}

export function nextUpcomingEvent(events, now = Date.now()) {
  return sortEvents(events, now).find((event) => calendarDaysUntil(event.startsAt, now) >= 0) || null;
}

export function nextBannerEvent(events, now = Date.now(), windowDays = 7) {
  return (
    sortEvents(events, now).find((event) => {
      const days = calendarDaysUntil(event.startsAt, now);
      return days >= 0 && days <= windowDays;
    }) || null
  );
}

export function formatEventSchedule(event) {
  const date = new Date(event.startsAt);
  const day = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  if (!event.hasTime) return day;
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day} · ${hours}:${minutes}`;
}

export function eventStatus(event, now = Date.now()) {
  const days = calendarDaysUntil(event.startsAt, now);
  if (days < 0) return { days, label: "Đã diễn ra", upcoming: false };
  if (days === 0) return { days, label: "Hôm nay", upcoming: true };
  if (days === 1) return { days, label: "Ngày mai", upcoming: true };
  if (days <= 7) return { days, label: `Còn ${days} ngày`, upcoming: true };
  return { days, label: "Sắp tới", upcoming: true };
}

export function readEventsCache(storage = globalThis.localStorage) {
  try {
    const parsed = JSON.parse(storage?.getItem(EVENTS_CACHE_KEY) || "");
    if (!Array.isArray(parsed?.events)) return [];
    return parsed.events.filter((event) => event && typeof event.title === "string" && typeof event.startsAt === "number");
  } catch {
    return [];
  }
}

export function writeEventsCache(events, storage = globalThis.localStorage, savedAt = Date.now()) {
  try {
    storage?.setItem(EVENTS_CACHE_KEY, JSON.stringify({ savedAt, events }));
  } catch {
    /* The live list still renders for this visit. */
  }
}

export async function fetchEvents(url = EVENTS_SHEET_URL) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("sheet");
  const text = await response.text();
  if (text.trim().startsWith("<")) throw new Error("sheet");
  return parseEvents(text);
}
