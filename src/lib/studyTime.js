export const HEARTBEAT_MS = 20000;
export const LEASE_MS = 65000;
export const DAY_MS = 86400000;
const VN_OFFSET = 7 * 3600000;

export function dayKey(now = Date.now()) {
  return String(Math.floor((now + VN_OFFSET) / DAY_MS));
}

export function afkDelay(random = Math.random) {
  return (8 * 60 + Math.floor(random() * 241)) * 1000;
}

export function sessionStatus(row, now = Date.now()) {
  const updated = row?.updatedAt?.toMillis?.() || 0;
  return now - updated < LEASE_MS && ["focus", "break"].includes(row.status) ? row.status : "idle";
}

export function creditFor(run, at) {
  if (run.mode !== "work") return 0;
  const elapsed = Math.min(at, run.deadline, run.checkAt) - run.last;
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
