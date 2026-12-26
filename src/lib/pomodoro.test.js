import assert from "node:assert/strict";
import test from "node:test";
import { addWorkSession, formatCountdown, listHistory, parseHistory, parseSettings, phaseSeconds } from "./pomodoro.js";

test("formats the countdown", () => {
  assert.equal(formatCountdown(25 * 60), "25:00");
  assert.equal(formatCountdown(65), "01:05");
  assert.equal(formatCountdown(0), "00:00");
});

test("counts finished work sessions by day", () => {
  const today = new Date(2026, 11, 7, 15, 0, 0);
  const yesterday = new Date(2026, 11, 6, 15, 0, 0);
  const once = addWorkSession({ version: 1, days: {} }, today);
  const twice = addWorkSession(once, today);
  const withYesterday = addWorkSession(twice, yesterday);
  assert.equal(withYesterday.days["2026-12-07"], 2);
  assert.equal(withYesterday.days["2026-12-06"], 1);
  const rows = listHistory(withYesterday, today);
  assert.deepEqual(
    rows.map((row) => row.label),
    ["Hôm nay", "Hôm qua"],
  );
  assert.deepEqual(parseHistory("nope"), { version: 1, days: {} });
});

test("keeps custom focus and break lengths", () => {
  const settings = parseSettings(JSON.stringify({ workMinutes: 50, breakMinutes: 10, sound: false }));
  assert.equal(phaseSeconds("work", settings), 50 * 60);
  assert.equal(phaseSeconds("break", settings), 10 * 60);
  assert.equal(settings.sound, false);
  assert.equal(parseSettings("{}").workMinutes, 25);
});

test("permits custom focus durations from 1 to 120 minutes", () => {
  for (const value of [1, 15, 25, 30, 45, 50, 60, 90, 120, "75"]) {
    const settings = parseSettings(JSON.stringify({workMinutes: value, breakMinutes: 10}));
    assert.equal(settings.workMinutes, Number(value));
    assert.equal(settings.breakMinutes, 10);
    assert.equal(phaseSeconds("work", settings), Number(value) * 60);
  }
  assert.equal(formatCountdown(phaseSeconds("work", parseSettings('{"workMinutes":120}'))), "120:00");
});

test("clamps out-of-range values and restores missing or invalid values", () => {
  for (const [value, result] of [[0, 1], [-20, 1], [121, 120], [999, 120], [50.4, 50], [null, 25], ["", 25], ["bad", 25]]) {
    assert.equal(parseSettings(JSON.stringify({workMinutes: value})).workMinutes, result);
  }
  assert.equal(parseSettings('{"breakMinutes":120}').breakMinutes, 60);
});
