import assert from "node:assert/strict";
import test from "node:test";
import { skinLevel, skinPosition, earnedGems, gemBalance, ownedSkins, equippedSkin } from "./studySkin.js";
import { compactStudyDays, RETAIN_STUDY_DAYS, afkCheckDue, afkCredit, afkRemaining, AFK_MIN_MS, AFK_MAX_MS, newAfkBudget, parseAfkBudget, creditFor, dayKey, rankStudyRows, HEARTBEAT_MS, LEASE_MS, RENEW_MARGIN_MS, sessionStatus, studyTotal, syncAction } from "./studyTime.js";

test("focus credits partial work, but never breaks or beyond the deadline", () => {
  const run = { mode: "work", last: 1000, deadline: 50000 };
  assert.equal(creditFor(run, 16000), 15000);
  assert.equal(creditFor(run, 40000), 39000);
  assert.equal(creditFor({ ...run, mode: "break" }, 16000), 0);
  assert.equal(creditFor({ ...run, deadline: 10000 }, 16000), 9000);
  assert.equal(creditFor(run, 500), 0);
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

test("a tick heartbeats on time and renews after the page slept past the lease", () => {
  const run = { last: 1000, lastWall: 50000, deadline: 1000000, retryAt: 0, lapsed: false };
  assert.equal(syncAction(run, 1000 + HEARTBEAT_MS - 1, 50000 + HEARTBEAT_MS - 1), "idle");
  assert.equal(syncAction(run, 1000 + HEARTBEAT_MS, 50000 + HEARTBEAT_MS), "heartbeat");
  // Frozen tab or sleep: no write landed within the lease. Wait for the old lease to expire, then renew.
  assert.equal(syncAction(run, 1000 + LEASE_MS, 50000 + LEASE_MS), "wait");
  assert.equal(syncAction(run, 1000 + LEASE_MS + RENEW_MARGIN_MS, 50000 + LEASE_MS + RENEW_MARGIN_MS), "renew");
  // The wall clock alone is enough to notice a sleep the monotonic clock may have skipped.
  assert.equal(syncAction(run, 1500, 50000 + LEASE_MS + RENEW_MARGIN_MS), "renew");
  assert.equal(syncAction({ ...run, lapsed: true }, 1500, 50000 + LEASE_MS + RENEW_MARGIN_MS), "renew");
  assert.equal(syncAction({ ...run, retryAt: 9000 }, 8000, 60000), "wait");
  assert.equal(syncAction(run, 1000000, 60000), "finish");
  assert.equal(syncAction(null, 0, 0), "idle");
});

test("study lobby sorts by total or prioritizes only active learners without changing ranks", () => {
  const now = 200000;
  const rows = [
    { id: "idle", name: "A", status: "idle", totalMs: 9000 },
    { id: "focus", name: "B", status: "focus", totalMs: 4000, updatedAt: { toMillis: () => now - 1000 } },
    { id: "break", name: "C", status: "break", totalMs: 6000, updatedAt: { toMillis: () => now - 1000 } },
    { id: "expired", name: "D", status: "focus", totalMs: 8000, updatedAt: { toMillis: () => now - LEASE_MS } },
    { id: "focus2", name: "E", status: "focus", totalMs: 7000, updatedAt: { toMillis: () => now - 1000 } },
  ];
  assert.deepEqual(rankStudyRows(rows, "all", now, "time").map(r => r.id), ["idle", "expired", "focus2", "break", "focus"]);
  assert.deepEqual(rankStudyRows(rows, "all", now, "active").map(r => [r.id, r.rank]), [["focus2",3], ["focus",5], ["idle",1], ["expired",2], ["break",4]]);
  assert.equal(rankStudyRows(rows, "day", now, "time")[0].score, 0);
  assert.equal(rows[0].rank, undefined);
});

test("skin levels are based on completed daily hours and capped at 12", () => {
  const hour = 3600000;
  assert.equal(skinLevel(0), 1);
  assert.equal(skinLevel(hour - 1), 1);
  assert.equal(skinLevel(hour), 1);
  assert.equal(skinLevel(2 * hour - 1), 1);
  assert.equal(skinLevel(2 * hour), 2);
  assert.equal(skinLevel(11 * hour), 11);
  assert.equal(skinLevel(12 * hour), 12);
  assert.equal(skinLevel(24 * hour), 12);
  assert.equal(skinLevel(NaN), 1);
  assert.equal(skinPosition(1), "0% 0%");
  assert.equal(skinPosition(4), "100% 0%");
  assert.equal(skinPosition(5), "0% 50%");
  assert.equal(skinPosition(12), "100% 100%");
});

test("AFK budgets range from 25 to 45 minutes and zero survives a reload", () => {
  assert.equal(newAfkBudget(() => 0), AFK_MIN_MS);
  assert.equal(newAfkBudget(() => 0.999999999), AFK_MAX_MS);
  assert.equal(parseAfkBudget("0"), 0);
  assert.equal(parseAfkBudget("12000"), 12000);
  assert.equal(parseAfkBudget(null, () => 0), AFK_MIN_MS);
  assert.equal(parseAfkBudget("bad", () => 0), AFK_MIN_MS);
});

test("AFK caps credits at the challenge boundary and excludes breaks", () => {
  const run = { mode: "work", last: 1000, deadline: 50000 };
  assert.equal(afkCredit(run, 16000, 9000), 9000);
  assert.equal(afkCheckDue(run, 9999, 9000), false);
  assert.equal(afkCheckDue(run, 10000, 9000), true);
  assert.equal(afkCheckDue(run, 50000, 9000), false);
  assert.equal(afkCredit({...run, mode: "break"}, 16000, 9000), 0);
  assert.equal(afkCheckDue({...run, mode: "break"}, 16000, 0), false);
  assert.equal(afkRemaining(180000, 179999), 1);
  assert.equal(afkRemaining(180000, 180000), 0);
});

test("Gem balance retroactively includes all completed lifetime hours and subtracts unlocked skins", () => {
  const h = 3600000;
  assert.equal(earnedGems(44.9 * h), 44);
  assert.equal(earnedGems(h - 1), 0);
  assert.equal(earnedGems(h), 1);
  assert.equal(gemBalance(44 * h, ["duck"]), 24);
  assert.equal(gemBalance(44 * h, ["duck", "cat"]), 4);
  assert.equal(gemBalance(19 * h, ["duck"]), 0);
  assert.deepEqual(ownedSkins(["avatar", "duck", "duck", "invalid"]), ["duck"]);
  assert.equal(equippedSkin("invalid"), "avatar");
});

test("compaction keeps a bounded recent calendar window and never changes lifetime gems", () => {
  const now = Date.parse("2026-12-31T23:59:59+07:00");
  const days = Object.fromEntries(Array.from({length: 1200}, (_, i) => [dayKey(now - i * 86400000), 3600000]));
  const row = {days, totalMs:1200*3600000};
  const compacted = {...row, days:compactStudyDays(days, now)};
  assert.equal(Object.keys(compacted.days).length, RETAIN_STUDY_DAYS);
  for (const period of ["day","week","month","all"]) assert.equal(studyTotal(compacted, period, now), studyTotal(row, period, now));
  assert.equal(gemBalance(compacted.totalMs, ["duck"]), 1180);
  assert.equal(Object.keys(row.days).length, 1200);
});

test("daily leaderboard clears at Vietnam midnight, keeps an ongoing learner and preserves lifetime ranking", () => {
  const before = Date.parse("2026-12-31T23:59:59+07:00");
  const after = before + 1000;
  const row = {id:"old", name:"Old", status:"idle", totalMs:3600000, days:{[dayKey(before)]:3600000}};
  assert.equal(rankStudyRows([row], "day", before).length, 1);
  assert.equal(rankStudyRows([row], "day", after).length, 0);
  assert.equal(rankStudyRows([row], "month", after).length, 0);
  assert.equal(rankStudyRows([row], "all", after).length, 1);
  const live = {...row, id:"live", status:"focus", updatedAt:{toMillis:()=>after}};
  assert.equal(rankStudyRows([row,live], "day", after)[0].id, "live");
  assert.equal(studyTotal(live,"day",after),0);
});
