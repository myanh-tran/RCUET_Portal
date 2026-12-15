import { test } from "node:test";
import assert from "node:assert/strict";
import { clubEventToEvent, coreFileInput, eventInput, memberInput, mergeEvents, newestFirst, postInput } from "./core.js";

test("postInput trims and requires title and body", () => {
  assert.deepEqual(postInput({ title: "  Thông báo ", body: " Nội dung " }), { title: "Thông báo", body: "Nội dung" });
  assert.throws(() => postInput({ title: "", body: "x" }), /tiêu đề/);
  assert.throws(() => postInput({ title: "x", body: " " }), /nội dung/);
  assert.throws(() => postInput({ title: "x".repeat(201), body: "x" }), /200/);
});

test("eventInput checks the date and optional time", () => {
  assert.deepEqual(eventInput({ title: "Họp", date: "2026-12-20", time: "", place: " P101 " }), {
    title: "Họp",
    date: "2026-12-20",
    time: "",
    place: "P101",
    description: "",
  });
  assert.throws(() => eventInput({ title: "Họp", date: "2026-02-30" }), /ngày/);
  assert.throws(() => eventInput({ title: "Họp", date: "20/12/2026" }), /ngày/);
  assert.throws(() => eventInput({ title: "Họp", date: "2026-12-20", time: "25:00" }), /Giờ/);
});

test("coreFileInput accepts only https links and known categories", () => {
  const file = coreFileInput({ name: "Danh sách", url: "https://drive.google.com/x", category: "Nhân sự" });
  assert.equal(file.url, "https://drive.google.com/x");
  assert.throws(() => coreFileInput({ name: "a", url: "http://x.com", category: "Nhân sự" }), /https/);
  assert.throws(() => coreFileInput({ name: "a", url: "javascript:alert(1)", category: "Nhân sự" }), /https/);
  assert.throws(() => coreFileInput({ name: "a", url: "https://x.com", category: "Lạ" }), /danh mục/);
});

test("memberInput lowercases the email", () => {
  assert.deepEqual(memberInput({ email: " An@VNU.edu.vn ", name: "An" }), { email: "an@vnu.edu.vn", name: "An" });
  assert.throws(() => memberInput({ email: "an" }), /Email/);
});

test("club events join the sheet events in the calendar shape", () => {
  const sheet = [{ id: "s", title: "Sheet", startsAt: 1, hasTime: false, place: "", description: "" }];
  const merged = mergeEvents(sheet, [
    { id: "a", title: "Core", date: "2026-12-20", time: "18:30", place: "Hall", description: "" },
    { id: "b", title: "Broken", date: "", time: "" },
  ]);
  assert.equal(merged.length, 2);
  assert.equal(merged[1].id, "core-a");
  assert.equal(merged[1].hasTime, true);
  assert.equal(new Date(merged[1].startsAt).getHours(), 18);
  assert.equal(clubEventToEvent({ id: "c", title: "", date: "2026-12-20" }), null);
});

test("newestFirst sorts by createdAt and keeps pending writes", () => {
  const items = [{ id: "a", createdAt: { toMillis: () => 1 } }, { id: "b", createdAt: null }, { id: "c", createdAt: 5 }];
  assert.deepEqual(newestFirst(items).map((item) => item.id), ["c", "a", "b"]);
});
