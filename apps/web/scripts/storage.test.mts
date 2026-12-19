import test from "node:test";
import assert from "node:assert/strict";
import { planStorage } from "../lib/storage.ts";

test("SSD example reserves a share of the whole drive", () => {
  const p = planStorage(1000, 150, 6, 100, 15);
  assert.equal(p.buffer, 150);
  assert.equal(p.library, 600);
  assert.equal(p.slots, 7);
  assert.equal(p.minimum, 883);
  assert.equal(p.margin, 100);
});

test("exact fits and fractional reserves", () => {
  assert.equal(planStorage(100, 0, 7, 10, 30).margin, 0);
  assert.equal(planStorage(100, 0, 7, 10, 30).slots, 7);
  assert.equal(planStorage(512, 100, 4, 100, 15).margin, -64.8);
  assert.equal(planStorage(500, 0, 1, 500, 0).slots, 1);
});

test("oversized files never give negative slots or an overflowing bar", () => {
  const p = planStorage(500, 700, 1, 100, 10);
  assert.equal(p.slots, 0);
  assert.equal(p.margin, -350);
  assert.ok(Math.abs(p.usedPercent + p.gamePercent + p.reservePercent - 100) < 1e-10);
});
