import assert from "node:assert/strict";
import test from "node:test";
import { formatRelativeTime, parseRecents, removeRecent, touchRecent, RECENT_LIMIT } from "./recents.js";

test("puts the newest visit first and drops duplicates", () => {
  const first = touchRecent([], { id: "a", kind: "folder" }, 1);
  const second = touchRecent(first, { id: "b", kind: "file" }, 2);
  const again = touchRecent(second, { id: "a", kind: "folder" }, 3);
  assert.deepEqual(
    again.map((item) => item.id),
    ["a", "b"],
  );
  assert.equal(again[0].savedAt, 3);
  assert.equal(again[0].kind, "folder");
});

test("keeps only the newest 30 visits", () => {
  let items = [];
  for (let index = 0; index < RECENT_LIMIT + 5; index += 1) {
    items = touchRecent(items, { id: `id-${index}`, kind: "file" }, index);
  }
  assert.equal(items.length, RECENT_LIMIT);
  assert.equal(items[0].id, `id-${RECENT_LIMIT + 4}`);
  assert.equal(items.at(-1).id, "id-5");
});

test("removes one item and ignores broken storage", () => {
  const items = touchRecent(touchRecent([], { id: "a", kind: "file" }, 1), { id: "b", kind: "folder" }, 2);
  assert.deepEqual(
    removeRecent(items, "b").map((item) => item.id),
    ["a"],
  );
  assert.deepEqual(parseRecents("{"), []);
});

test("formats recent times in Vietnamese", () => {
  const now = 1_000_000_000_000;
  assert.equal(formatRelativeTime(now - 10_000, now), "Vừa xong");
  assert.equal(formatRelativeTime(now - 5 * 60 * 1000, now), "5 phút trước");
  assert.equal(formatRelativeTime(now - 2 * 60 * 60 * 1000, now), "2 giờ trước");
  assert.equal(formatRelativeTime(now - 3 * 24 * 60 * 60 * 1000, now), "3 ngày trước");
});
