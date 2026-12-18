import test from "node:test";
import assert from "node:assert/strict";
import { upcoming } from "./release-slots.mjs";

test("queue push covers the missed IST slot and never advances a future release", () => {
  const now = Date.parse("2026-12-18T14:04:00+05:30");
  const at = "2026-12-18T09:30:00.000Z";
  const later = "2026-12-18T09:35:00.000Z";
  assert.deepEqual(upcoming([later, at, at], now), [
    { time: Date.parse(at), days: 0, blocks: 0, hours: 1 },
    { time: Date.parse(later), days: 0, blocks: 0, hours: 60 },
  ]);
  assert.deepEqual(upcoming([], now), []);
  assert.deepEqual(upcoming([at, later], Date.parse(later)), [
    { time: Date.parse(later), days: 0, blocks: 0, hours: 0 },
  ]);
  assert.throws(() => upcoming(["invalid"], now), /Invalid/);
});

test("every minute through a week uses configured timers and leaves under an hour", () => {
  const now = Date.UTC(2026, 11, 18);
  const iso = minutes => new Date(now + minutes * 60000).toISOString();
  for (let i = 0; i <= 10080; i++) {
    const [{ time, days, blocks, hours }] = upcoming([iso(i)], now);
    assert.equal(time, now + i * 60000);
    assert.ok(days % 1440 === 0 && days <= 10080);
    assert.ok([0, 360, 720, 1080].includes(blocks));
    assert.ok([0, 1, 60, 120, 180, 240, 300].includes(hours));
    const remaining = i - days - blocks - hours;
    assert.ok(remaining >= 0 && remaining < 60);
  }
  assert.deepEqual(upcoming([iso(10081)], now), []);
  assert.deepEqual(upcoming([5, 3, 2, 1, 4].map(iso), now).map(slot => slot.time),
    [1, 2, 3, 4].map(i => Date.parse(iso(i))));
});
