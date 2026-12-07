import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { normalizePalette, PALETTES } from "./palette.js";

test("keeps known palettes and falls back to brand red", () => {
  assert.equal(normalizePalette("blue"), "blue");
  assert.equal(normalizePalette("violet"), "violet");
  assert.equal(normalizePalette("nope"), "red");
  assert.equal(normalizePalette(""), "red");
  assert.equal(PALETTES.length >= 4, true);
});

test("boot script knows every palette id", () => {
  const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  assert.match(html, /rcuet-palette/);
  for (const palette of PALETTES) {
    assert.match(html, new RegExp(palette.id));
  }
});
