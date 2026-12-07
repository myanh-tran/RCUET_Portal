import assert from "node:assert/strict";
import test from "node:test";
import { eventsOnDay, monthCells, sameDay, shiftCursor, startOfWeek, weekCells } from "./calendar.js";

test("builds a Monday-first month grid", () => {
  const cells = monthCells(new Date(2026, 11, 20));
  assert.equal(cells.length, 42);
  assert.equal(startOfWeek(new Date(2026, 11, 20)).getDay(), 1);
  assert.equal(cells[0].getDay(), 1);
  assert.equal(cells.some((day) => sameDay(day, new Date(2026, 11, 1))), true);
  assert.equal(cells.some((day) => sameDay(day, new Date(2026, 11, 31))), true);
});

test("shifts the cursor by the active view", () => {
  const cursor = new Date(2026, 11, 20);
  assert.equal(shiftCursor(cursor, "day", 1).getDate(), 21);
  assert.equal(shiftCursor(cursor, "week", -1).getDate(), 13);
  assert.equal(shiftCursor(cursor, "month", 1).getMonth(), 0);
  assert.equal(weekCells(cursor).length, 7);
});

test("collects events that fall on the same day", () => {
  const morning = new Date(2026, 11, 20, 7, 0).getTime();
  const evening = new Date(2026, 11, 20, 18, 0).getTime();
  const other = new Date(2026, 11, 21, 9, 0).getTime();
  const found = eventsOnDay(
    [
      { id: "b", title: "Tối", startsAt: evening },
      { id: "a", title: "Sáng", startsAt: morning },
      { id: "c", title: "Ngày khác", startsAt: other },
    ],
    new Date(2026, 11, 20, 15),
  );
  assert.deepEqual(found.map((event) => event.id), ["a", "b"]);
});
