export const DEFAULT_WORK_MINUTES = 25;
export const DEFAULT_BREAK_MINUTES = 5;
export const MAX_WORK_MINUTES = 120;

export function clampMinutes(value, fallback, max = MAX_WORK_MINUTES) {
  if (value == null || (typeof value === "string" && value.trim() === "")) return fallback;
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(1, Math.round(number)));
}

export function formatCountdown(seconds) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(safe / 60);
  const remain = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remain).padStart(2, "0")}`;
}

export function todayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function emptyHistory() {
  return { version: 1, days: {} };
}

export function parseHistory(raw) {
  try {
    const parsed = JSON.parse(raw);
    const days = parsed?.days && typeof parsed.days === "object" ? parsed.days : {};
    const clean = {};
    for (const [key, count] of Object.entries(days)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
      const number = Number(count);
      if (Number.isInteger(number) && number > 0) clean[key] = number;
    }
    return { version: 1, days: clean };
  } catch {
    return emptyHistory();
  }
}

export function addWorkSession(history, date = new Date()) {
  const key = todayKey(date);
  return {
    version: 1,
    days: { ...(history?.days || {}), [key]: (history?.days?.[key] || 0) + 1 },
  };
}

export function listHistory(history, today = new Date()) {
  const todayId = todayKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayId = todayKey(yesterday);
  return Object.entries(history?.days || {})
    .sort((left, right) => right[0].localeCompare(left[0]))
    .map(([key, count]) => {
      const [, month, day] = key.split("-");
      let label = `${day}/${month}/${key.slice(0, 4)}`;
      if (key === todayId) label = "Hôm nay";
      else if (key === yesterdayId) label = "Hôm qua";
      return { key, count, label };
    });
}

export function defaultSettings() {
  return { workMinutes: DEFAULT_WORK_MINUTES, breakMinutes: DEFAULT_BREAK_MINUTES, sound: true };
}

export function parseSettings(raw) {
  try {
    const parsed = JSON.parse(raw);
    return {
      workMinutes: clampMinutes(parsed?.workMinutes, DEFAULT_WORK_MINUTES, MAX_WORK_MINUTES),
      breakMinutes: clampMinutes(parsed?.breakMinutes, DEFAULT_BREAK_MINUTES, 60),
      sound: parsed?.sound !== false,
    };
  } catch {
    return defaultSettings();
  }
}

export function phaseSeconds(mode, settings) {
  const minutes = mode === "break" ? settings.breakMinutes : settings.workMinutes;
  return minutes * 60;
}
