import { test } from "node:test";
import assert from "node:assert/strict";
import { countdown } from "../src/lib/countdown";

const days = [
  { title: "Day 1", items: [{ time: "09:00", name: "Fort" }, { time: "14:00", name: "Lake" }] },
  { title: "Day 2", items: [{ time: "10:00", name: "Palace" }] },
];
const at = (day, hour = 8) => new Date(2026, 11, day, hour, 0);

test("counts down to the start and shows the first stop", () => {
  assert.deepEqual(countdown("2026-12-03", days, at(1, 23)), { figure: "2", label: "days to go", next: { time: "09:00", name: "Fort" } });
  assert.equal(countdown("2026-12-02", days, at(1)).label, "day to go");
});

test("during the trip shows today's next stop by the clock", () => {
  assert.deepEqual(countdown("2026-12-01", days, at(1, 11)), { figure: "1/2", label: "day of your trip", next: { time: "14:00", name: "Lake" } });
  assert.equal(countdown("2026-12-01", days, at(1, 20)).next, undefined);
  assert.equal(countdown("2026-12-01", days, at(2)).next.name, "Palace");
});

test("after the trip, or with no date", () => {
  assert.deepEqual(countdown("2026-12-01", days, at(5)), { figure: "2", label: "days travelled" });
  assert.equal(countdown("", days, at(1)).label, "days planned");
});
