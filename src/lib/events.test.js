import assert from "node:assert/strict";
import test from "node:test";
import { calendarDaysUntil, nextBannerEvent, nextUpcomingEvent, parseEvents, sortEvents } from "./events.js";

const SHEET = `Tên,Ngày,Giờ ,Mô tả,Địa điểm
Sự kiện bonding với clb,20/12/2026,07:00,Bonding tại Hola cùng Gen5,UET Hòa Lạc
Họp ban,01/12/2026,18:30,Tổng kết tháng,Phòng CLB
Workshop,10/12/2026,09:00,Luyện đề,UET
`;

const NOW = new Date(2026, 11, 7, 15, 0, 0).getTime();

test("reads the sheet columns and keeps the clock time", () => {
  const events = parseEvents(SHEET);
  assert.equal(events.length, 3);
  const bonding = events.find((event) => event.title.includes("bonding"));
  assert.equal(bonding.place, "UET Hòa Lạc");
  assert.equal(bonding.description, "Bonding tại Hola cùng Gen5");
  assert.equal(bonding.hasTime, true);
  assert.equal(new Date(bonding.startsAt).getDate(), 20);
  assert.equal(new Date(bonding.startsAt).getHours(), 7);
});

test("puts the nearest upcoming event above later and past ones", () => {
  const titles = sortEvents(parseEvents(SHEET), NOW).map((event) => event.title);
  assert.deepEqual(titles, ["Workshop", "Sự kiện bonding với clb", "Họp ban"]);
});

test("banner only includes an event in the next 7 days", () => {
  const events = parseEvents(SHEET);
  assert.equal(nextBannerEvent(events, NOW)?.title, "Workshop");
  assert.equal(calendarDaysUntil(events.find((event) => event.title.includes("bonding")).startsAt, NOW), 13);
  const onlyFar = events.filter((event) => event.title.includes("bonding"));
  assert.equal(nextBannerEvent(onlyFar, NOW), null);
  const edge = new Date(2026, 11, 13, 8, 0, 0).getTime();
  assert.equal(nextBannerEvent(onlyFar, edge)?.title.includes("bonding"), true);
  const tooEarly = new Date(2026, 11, 12, 8, 0, 0).getTime();
  assert.equal(nextBannerEvent(onlyFar, tooEarly), null);
  assert.equal(nextUpcomingEvent(onlyFar, NOW)?.title.includes("bonding"), true);
});
