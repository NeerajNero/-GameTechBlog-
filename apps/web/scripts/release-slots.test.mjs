import test from "node:test";
import assert from "node:assert/strict";
import { upcoming } from "./release-slots.mjs";

test("queue push covers the missed IST slot and never advances a future release", () => {
  const now = Date.parse("2026-12-18T14:04:00+05:30");
  const at = "2026-12-18T09:30:00.000Z";
  const later = "2026-12-18T09:35:00.000Z";
  assert.deepEqual(upcoming([later, at, at], now), [Date.parse(at)]);
  assert.deepEqual(upcoming([later], now), []);
  assert.deepEqual(upcoming([], now), []);
  assert.deepEqual(upcoming([at, later], Date.parse(later)), [Date.parse(later)]);
  assert.throws(() => upcoming(["invalid"], now), /Invalid/);
});
