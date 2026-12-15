import assert from "node:assert/strict";
import test from "node:test";
import { CAT_FORTUNES, DROP_WEIGHTS, MANGO_FORTUNES, drawGachaFortune, tierOf } from "./shrine.js";

test("every tier has fortunes for both spirits", () => {
  for (const tier of DROP_WEIGHTS) {
    assert.ok(MANGO_FORTUNES.some((item) => item.level === tier.level), `mango ${tier.level}`);
    assert.ok(CAT_FORTUNES.some((item) => item.level === tier.level), `cat ${tier.level}`);
  }
});

test("a draw returns a fortune of the rolled tier", () => {
  const decks = {};
  for (let round = 0; round < 200; round += 1) {
    const { fortune, tier } = drawGachaFortune(CAT_FORTUNES, decks, "");
    assert.equal(fortune.level, tier.level);
  }
});

test("tiers carry what the ritual needs", () => {
  for (const tier of DROP_WEIGHTS) {
    assert.match(tier.ink, /^#[0-9A-F]{6}$/i);
    assert.match(tier.glow, /^#[0-9A-F]{6}$/i);
    assert.equal(tier.stamp.length, 2);
  }
  assert.equal(tierOf("Đại Hung").shake, true);
  assert.equal(DROP_WEIGHTS.reduce((sum, tier) => sum + tier.weight, 0), 100);
});
