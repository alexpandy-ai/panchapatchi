import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PANCHA_ACTIVITY_TA } from "../utils/bilingual.ts";
import { ACTIVITY_TONES, activityTone } from "../utils/activityTone.ts";

const css = readFileSync(new URL("./BirdScheduleTables.css", import.meta.url), "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  "",
);

test("each of the five activities has its own colour family", () => {
  const tones = PANCHA_ACTIVITY_TA.map((activity) => activityTone(activity));
  assert.ok(tones.every((tone) => tone !== null));
  assert.equal(new Set(tones).size, 5);
  assert.deepEqual([...new Set(tones)].sort(), [...ACTIVITY_TONES].sort());
  assert.equal(activityTone("ஊ"), "eat");
  assert.equal(activityTone("—"), null);
});

test("every activity tone has a soft background and a darker text colour", () => {
  for (const tone of ACTIVITY_TONES) {
    const rule = css.match(new RegExp(`\\.bird-schedule__cell--${tone}\\s*\\{([^}]*)\\}`));
    assert.ok(rule, `missing .bird-schedule__cell--${tone}`);
    assert.match(rule[1], new RegExp(`background:\\s*var\\(--bird-tone-${tone}-bg\\)`));
    assert.match(rule[1], new RegExp(`color:\\s*var\\(--bird-tone-${tone}-fg\\)`));
    assert.match(css, new RegExp(`--bird-tone-${tone}-bg:\\s*#[0-9a-f]{6}`, "i"));
    assert.match(css, new RegExp(`--bird-tone-${tone}-fg:\\s*#[0-9a-f]{6}`, "i"));
  }
});

test("bird tables fill the width and do not use a fixed table width", () => {
  const table = css.match(/\.bird-schedule__table\s*\{([^}]*)\}/);
  assert.ok(table);
  assert.match(table[1], /width:\s*100%/);
  assert.match(table[1], /table-layout:\s*fixed/);
  assert.doesNotMatch(css, /(?<!min-)(?<!max-)width:\s*\d+(\.\d+)?px/);
});
