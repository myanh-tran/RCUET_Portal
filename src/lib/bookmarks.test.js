import assert from "node:assert/strict";
import test from "node:test";
import { filterBookmarks, isBookmarked, parseBookmarks, resolveBookmarks, toggleBookmark } from "./bookmarks.js";

test("toggles a bookmark on and off without duplicates", () => {
  const once = toggleBookmark([], { id: "a", kind: "file" }, 10);
  const again = toggleBookmark(once, { id: "a", kind: "folder" }, 20);
  assert.equal(once.length, 1);
  assert.equal(once[0].kind, "file");
  assert.equal(isBookmarked(once, "a"), true);
  assert.deepEqual(again, []);
});

test("parses stored bookmarks and drops invalid rows", () => {
  const raw = JSON.stringify({
    version: 1,
    items: [
      { id: "folder-1", kind: "folder", savedAt: 1 },
      { id: "folder-1", kind: "file", savedAt: 2 },
      { id: "", kind: "file" },
      { id: "file-1", kind: "note" },
      { id: "file-1", kind: "file", savedAt: 3 },
    ],
  });
  assert.deepEqual(parseBookmarks(raw), [
    { id: "folder-1", kind: "folder", savedAt: 1 },
    { id: "file-1", kind: "file", savedAt: 3 },
  ]);
  assert.deepEqual(parseBookmarks("not-json"), []);
});

test("resolves names from the catalog and filters without diacritics", () => {
  const index = {
    folders: [{ id: "wifi", name: "Mạng Không Dây", path: [{ id: "y3", name: "Năm 3" }], summary: { files: 2, folders: 0 } }],
    files: [{ id: "pdf", name: "Đề thi.pdf", path: [{ id: "wifi", name: "Mạng Không Dây" }] }],
  };
  const resolved = resolveBookmarks(
    [
      { id: "wifi", kind: "folder", savedAt: 1 },
      { id: "pdf", kind: "file", savedAt: 2 },
      { id: "gone", kind: "file", savedAt: 3 },
    ],
    index,
  );
  assert.equal(resolved[0].name, "Mạng Không Dây");
  assert.equal(resolved[0].missing, false);
  assert.equal(resolved[2].missing, true);
  assert.deepEqual(
    filterBookmarks(resolved, "mang khong day").map((item) => item.id),
    ["wifi", "pdf"],
  );
  assert.deepEqual(
    filterBookmarks(resolved, "de thi").map((item) => item.id),
    ["pdf"],
  );
});
