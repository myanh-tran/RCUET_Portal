import assert from "node:assert/strict";
import test from "node:test";
import { libraryHint } from "./gate.js";

test("only nudges accounts outside VNU mail", () => {
  assert.equal(libraryHint("member@vnu.edu.vn"), "");
  assert.equal(libraryHint("member@uet.vnu.edu.vn"), "");
  assert.equal(libraryHint(""), "");
  assert.match(libraryHint("person@gmail.com"), /không phải Gmail VNU/);
});
