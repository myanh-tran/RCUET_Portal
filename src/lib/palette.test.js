import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { normalizeLayout, normalizePalette, normalizeWash, PALETTES } from "./palette.js";

test("maps old accents onto pastel themes", () => {
  assert.equal(normalizePalette("rose"), "rose");
  assert.equal(normalizePalette("red"), "rose");
  assert.equal(normalizePalette("blue"), "sea");
  assert.equal(normalizePalette("violet"), "lavender");
  assert.equal(normalizePalette("orange"), "cream");
  assert.equal(normalizePalette("green"), "mint");
  assert.equal(normalizePalette("nope"), "rcuet");
  assert.equal(normalizePalette("rcuet"), "rcuet");
  assert.equal(normalizePalette("peach"), "peach");
  assert.equal(normalizePalette("sage"), "sage");
  assert.equal(PALETTES.length >= 12, true);
  assert.equal(PALETTES[0].id, "rcuet");
});

test("clamps the background wash", () => {
  assert.equal(normalizeWash(0.4), 0.4);
  assert.equal(normalizeWash("0.2"), 0.2);
  assert.equal(normalizeWash(0), 0.12);
  assert.equal(normalizeWash(2), 0.72);
  assert.equal(normalizeWash("nope"), 0.24);
  assert.equal(normalizeWash(null), 0.24);
  assert.equal(normalizeWash(""), 0.24);
});

test("boot script knows every pastel id", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  assert.match(html, /rcuet-palette/);
  assert.match(html, /rcuet-bg-wash/);
  for (const palette of PALETTES) {
    assert.match(html, new RegExp(palette.id));
  }
});

test("the sidebar stays the default layout", () => {
  assert.equal(normalizeLayout(null), "sidebar");
  assert.equal(normalizeLayout("island"), "island");
  assert.equal(normalizeLayout("nope"), "sidebar");
});
