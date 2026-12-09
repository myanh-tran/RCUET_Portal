import assert from "node:assert/strict";
import test from "node:test";
import { selectionWarning, sortItems, toggleSort } from "./sort.js";

const files = [
  { id: "b", name: "Đề cương", size: 20, modifiedTime: "2026-01-02T00:00:00.000Z" },
  { id: "a", name: "Án lệ", size: 5, modifiedTime: null },
  { id: "c", name: "Bài tập", size: 50, modifiedTime: "2026-03-01T00:00:00.000Z" },
];

test("sorts Vietnamese names with locale vi", () => {
  assert.deepEqual(sortItems(files, "name-asc").map((file) => file.name), ["Án lệ", "Bài tập", "Đề cương"]);
  assert.deepEqual(sortItems(files, "name-desc").map((file) => file.name), ["Đề cương", "Bài tập", "Án lệ"]);
});

test("puts files without a date at the end", () => {
  assert.deepEqual(sortItems(files, "date-desc").map((file) => file.id), ["c", "b", "a"]);
  assert.deepEqual(sortItems(files, "date-asc").map((file) => file.id), ["b", "c", "a"]);
});

test("sorts type labels and toggles column direction", () => {
  const typed = [
    { id: "word", name: "a.docx", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
    { id: "pdf", name: "b.pdf", mimeType: "application/pdf" },
    { id: "sheet", name: "c.xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
    { id: "plain", name: "khong-duoi", mimeType: "" },
  ];
  assert.deepEqual(sortItems(typed, "type-asc").map((file) => file.id), ["sheet", "pdf", "word", "plain"]);
  assert.deepEqual(sortItems(typed, "type-desc").map((file) => file.id), ["word", "pdf", "sheet", "plain"]);
  assert.equal(toggleSort("name-asc", "name"), "name-desc");
  assert.equal(toggleSort("name-desc", "size"), "size-asc");
  assert.equal(toggleSort("date-asc", "date"), "date-desc");
});

test("sorts by size and warns on a large selection", () => {
  assert.deepEqual(sortItems(files, "size-desc").map((file) => file.id), ["c", "b", "a"]);
  assert.equal(selectionWarning(files), "");
  assert.match(selectionWarning(Array.from({ length: 21 }, (_, index) => ({ id: String(index), size: 1 }))), /21 file/);
});
