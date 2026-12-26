export const HEARTBEAT_MS = 20000;
export const LEASE_MS = 65000;
// After a lapse, wait this much past the lease before claiming a new session, so the old
// one has surely expired on the server even if the device clock is a little off.
export const RENEW_MARGIN_MS = 5000;
export const DAY_MS = 86400000;
const VN_OFFSET = 7 * 3600000;
// 31 days covers any calendar month; one extra day tolerates a boundary race.
export const RETAIN_STUDY_DAYS = 32;

export function compactStudyDays(days, now = Date.now()) {
  const cutoff = Number(dayKey(now)) - RETAIN_STUDY_DAYS + 1;
  return Object.fromEntries(Object.entries(days || {}).filter(([key]) => Number(key) >= cutoff));
}

export function dayKey(now = Date.now()) {
  return String(Math.floor((now + VN_OFFSET) / DAY_MS));
}

export function sessionStatus(row, now = Date.now()) {
  const updated = row?.updatedAt?.toMillis?.() || 0;
  return now - updated < LEASE_MS && ["focus", "break"].includes(row.status) ? row.status : "idle";
}

// What the study room should do on a tick. at is performance.now(), now is Date.now().
// A run is lapsed when no write landed within the lease: the page slept, the tab was frozen,
// or the network dropped. That gap cannot be credited, so the run starts a new session.
export function syncAction(run, at, now) {
  if (!run) return "idle";
  if (at >= run.deadline) return "finish";
  if (run.retryAt && at < run.retryAt) return "wait";
  const lapsed = run.lapsed || at - run.last >= LEASE_MS || now - run.lastWall >= LEASE_MS;
  if (lapsed) return now - run.lastWall >= LEASE_MS + RENEW_MARGIN_MS ? "renew" : "wait";
  return at - run.last >= HEARTBEAT_MS ? "heartbeat" : "idle";
}

export function creditFor(run, at) {
  if (run.mode !== "work") return 0;
  const elapsed = Math.min(at, run.deadline) - run.last;
  return Math.max(0, Math.min(LEASE_MS, Math.floor(elapsed)));
}

export function studyTotal(row, period, now = Date.now()) {
  if (period === "all") return row.totalMs || 0;
  const today = Number(dayKey(now));
  const vn = new Date(now + VN_OFFSET);
  const start = period === "week"
    ? today - (vn.getUTCDay() + 6) % 7
    : period === "month"
      ? today - vn.getUTCDate() + 1
      : today;
  return Object.entries(row.days || {}).reduce((sum, [day, ms]) => {
    const d = Number(day);
    return d >= start && d <= today ? sum + ms : sum;
  }, 0);
}

export function formatStudyTime(ms) {
  const seconds = Math.floor(Math.max(0, ms || 0) / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return hours ? `${hours} giờ ${minutes} phút` : minutes ? `${minutes} phút ${seconds % 60} giây` : `${seconds} giây`;
}

/** Keep ranks time-based even when the lobby is arranged by live presence. */
export function rankStudyRows(rows, period, now = Date.now(), sort = "time") {
  const ranked = rows.map((row) => ({
    ...row,
    score: studyTotal(row, period, now),
    presence: sessionStatus(row, now),
  })).filter(row => period === "all" || row.score > 0 || row.presence === "focus").sort((a, b) => b.score - a.score || String(a.name || "").localeCompare(String(b.name || ""), "vi") || String(a.id).localeCompare(String(b.id)))
    .map((row, index) => ({ ...row, rank: index + 1 }));
  if (sort === "active") {
    ranked.sort((a, b) => Number(b.presence === "focus") - Number(a.presence === "focus") || a.rank - b.rank);
  }
  return ranked;
}

export const AFK_MIN_MS = 25 * 60000;
export const AFK_MAX_MS = 45 * 60000;
export const AFK_GRACE_MS = 3 * 60000;

export function newAfkBudget(random = Math.random) {
  return AFK_MIN_MS + Math.floor(random() * (AFK_MAX_MS - AFK_MIN_MS + 1));
}

export function parseAfkBudget(raw, random = Math.random) {
  if (raw != null && raw !== "") {
    const value = Number(raw);
    if (Number.isInteger(value) && value >= 0 && value <= AFK_MAX_MS) return value;
  }
  return newAfkBudget(random);
}

export function afkCredit(run, at, budget) {
  return Math.min(creditFor(run, at), Math.max(0, budget));
}

export function afkCheckDue(run, at, budget) {
  return run?.mode === "work" && at < run.deadline && creditFor(run, at) >= budget;
}

export function afkRemaining(deadline, now) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}
