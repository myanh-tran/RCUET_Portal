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

test("keeps supported focus presets and custom break lengths", () => {
  const settings = parseSettings(JSON.stringify({ workMinutes: 50, breakMinutes: 10, sound: false }));
  assert.equal(phaseSeconds("work", settings), 50 * 60);
  assert.equal(phaseSeconds("break", settings), 10 * 60);
  assert.equal(settings.sound, false);
  assert.equal(parseSettings("{}").workMinutes, 25);
});

test("only permits 25 or 50 minute focus presets, migrating outdated values to 25", () => {
  for (const value of [25, 50, "25", "50"]) {
    assert.equal(parseSettings(JSON.stringify({workMinutes: value})).workMinutes, Number(value));
  }
  for (const value of [1, 15, 30, 45, 60, 120, 50.4, null, "bad"]) {
    assert.equal(parseSettings(JSON.stringify({workMinutes: value, breakMinutes: 10})).workMinutes, 25);
    assert.equal(parseSettings(JSON.stringify({workMinutes: value, breakMinutes: 10})).breakMinutes, 10);
  }
});
