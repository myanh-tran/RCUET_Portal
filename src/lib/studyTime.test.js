import assert from "node:assert/strict";
import test from "node:test";
import { afkDelay, creditFor, dayKey, sessionStatus, studyTotal } from "./studyTime.js";

test("focus credits partial work, but never breaks or unverified AFK time", () => {
  const run = { mode: "work", last: 1000, deadline: 50000, checkAt: 30000 };
  assert.equal(creditFor(run, 16000), 15000);
  assert.equal(creditFor(run, 40000), 29000);
  assert.equal(creditFor({ ...run, mode: "break" }, 16000), 0);
  assert.equal(creditFor({ ...run, deadline: 10000 }, 16000), 9000);
  assert.equal(creditFor(run, 500), 0);
});
test("AFK prompt varies from 8 to 12 minutes", () => {
  assert.equal(afkDelay(() => 0), 480000);
  assert.equal(afkDelay(() => 0.9999), 720000);
});
test("presence expires when the lease stops renewing", () => {
  const row = { status: "focus", updatedAt: { toMillis: () => 100000 } };
  assert.equal(sessionStatus(row, 110000), "focus");
  assert.equal(sessionStatus(row, 165000), "idle");
  assert.equal(sessionStatus({ ...row, status: "break" }, 120000), "break");
});
test("daily, weekly, monthly, all-time totals use Vietnam calendar boundaries", () => {
  const monday = Date.parse("2026-12-14T17:00:00+07:00");
  const row = { totalMs: 10000, days: {
    [dayKey(monday)]: 2000,
    [dayKey(monday - 86400000)]: 3000,
    [dayKey(monday - 14 * 86400000)]: 5000,
  }};
  assert.equal(studyTotal(row, "day", monday), 2000);
  assert.equal(studyTotal(row, "week", monday), 2000);
  assert.equal(studyTotal(row, "month", monday), 5000);
  assert.equal(studyTotal(row, "all", monday), 10000);
  assert.notEqual(dayKey(Date.parse("2026-12-14T16:59:59Z")), dayKey(Date.parse("2026-12-14T17:00:00Z")));
});
