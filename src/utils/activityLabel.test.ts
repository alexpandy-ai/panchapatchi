import assert from "node:assert/strict";
import test from "node:test";
import { tamilAksharas } from "./activityLabel.ts";

test("activity words stack one Tamil letter per line, with vowel signs and pulli attached", () => {
  assert.deepEqual(tamilAksharas("துயில்"), ["து", "யி", "ல்"]);
  assert.deepEqual(tamilAksharas("ஊண்"), ["ஊ", "ண்"]);
  assert.deepEqual(tamilAksharas("நடை"), ["ந", "டை"]);
  assert.deepEqual(tamilAksharas("அரசு"), ["அ", "ர", "சு"]);
  assert.deepEqual(tamilAksharas("சாவு"), ["சா", "வு"]);
});
