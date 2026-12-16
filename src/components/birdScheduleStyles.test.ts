import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PANCHA_ACTIVITY_TA } from "../utils/bilingual.ts";
import { ACTIVITY_TONES, activityTone } from "../utils/activityTone.ts";
import { ALTERNATE_NIGHT_ACTIVITY_TA } from "../utils/alternateCalculation.ts";
import { getJamamState, schedulePeriodForJamam, schedulePeriodSelection } from "../utils/jamam.ts";
import { birdScheduleCellClass } from "./birdScheduleClasses.ts";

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

const source = (name: string) => readFileSync(new URL(`./${name}`, import.meta.url), "utf8");
const rawCss = readFileSync(new URL("./BirdScheduleTables.css", import.meta.url), "utf8");

test("every row of the All / Valarpirai / Theipirai tables gets its activity's shared colour class", () => {
  for (const activities of [PANCHA_ACTIVITY_TA, ALTERNATE_NIGHT_ACTIVITY_TA]) {
    const tones = activities.map((activity) => activityTone(activity));
    assert.ok(tones.every((tone) => tone !== null));
    assert.equal(new Set(tones).size, 5);
    for (const tone of tones) {
      assert.equal(birdScheduleCellClass(tone, false), `bird-schedule__cell bird-schedule__cell--${tone}`);
    }
  }
  assert.equal(
    birdScheduleCellClass("eat", true, "bird-schedule__activity"),
    "bird-schedule__cell bird-schedule__cell--eat bird-schedule__cell--selected bird-schedule__activity",
  );
  assert.equal(birdScheduleCellClass(null, false), "bird-schedule__cell");
});

test("the all-birds tables reuse the bird table shell and colours instead of their own styles", () => {
  const all = source("AllBirdsScheduleTables.tsx");
  const bird = source("BirdScheduleTables.tsx");
  const shared = source("BirdScheduleShared.tsx");

  for (const name of ["ScheduleLayout", "SchedulePeriodBlock", "ScheduleJamamHeaderCell"]) {
    assert.match(all, new RegExp(`\\b${name}\\b`), `all-birds tables use ${name}`);
    assert.match(bird, new RegExp(`\\b${name}\\b`), `bird tables use ${name}`);
  }
  assert.match(all, /\bScheduleGroupHeadingRow\b/);
  assert.doesNotMatch(bird, /\bScheduleGroupHeadingRow\b/);
  assert.match(bird, /<br\s*\/>/);
  assert.match(bird, /bird-schedule__thithi-name/);
  assert.match(bird, /UI\.thithi/);
  assert.doesNotMatch(bird, /title=/);
  assert.doesNotMatch(bird, /patchiBilingual/);
  assert.match(bird, /bird-schedule__activity-stack/);
  assert.match(bird, /tamilAksharas/);
  assert.doesNotMatch(all, /bird-schedule__activity-stack/);
  assert.doesNotMatch(css, /rotate\(/);
  assert.match(css, /\.bird-schedule__thithi-name\s*\{[^}]*white-space:\s*nowrap/);
  assert.match(css, /\.bird-schedule__thithi-col\s*\{[^}]*width:\s*[\d.]+rem/);
  assert.doesNotMatch(css, /\.bird-schedule__thithi-col\s*\{[^}]*width:\s*32%/);
  assert.match(css, /\.bird-schedule__activity-letter\s*\{[^}]*white-space:\s*nowrap/);
  assert.match(css, /\.bird-schedule__activity-stack\s*\{[^}]*line-height:\s*1\.12/);
  assert.doesNotMatch(css, /\.bird-schedule__jamam[^{]*\{[^}]*transform:/);
  assert.match(all, /birdScheduleCellClass/);
  assert.match(bird, /birdScheduleCellClass/);
  assert.match(source("DaySchedulerTable.tsx"), /<AllBirdsScheduleTables\b/);

  // Every class the new view or the shared pieces write is a bird-schedule class defined in the one stylesheet.
  const classes = [...`${all}\n${shared}`.matchAll(/(?:className|modifier)=\{?"([^"]+)"/g)].flatMap((match) =>
    match[1].split(/\s+/),
  );
  assert.ok(classes.length > 0);
  for (const name of classes) {
    assert.match(name, /^bird-schedule/, `${name} is a shared bird-schedule class`);
    if (!name.includes("--period-") && !name.includes("${")) {
      assert.ok(rawCss.includes(`.${name}`), `.${name} is styled in BirdScheduleTables.css`);
    }
  }
  // The all-birds variant adds layout only; the colour variables and tone rules are not defined a second time.
  const allVariant = css.slice(css.indexOf(".bird-schedule--all"));
  assert.doesNotMatch(allVariant, /--bird-tone-/);
  assert.doesNotMatch(allVariant, /\.bird-schedule__cell--(rule|eat|walk|sleep|die)\s*\{/);
});

test("jamam 5 opens Day and jamam 6 opens Night, and a tap is kept when the jamam changes", () => {
  const duringJamam5 = new Date(2026, 11, 16, 16, 0, 0);
  const atJamam6 = new Date(2026, 11, 16, 18, 0, 0);
  assert.equal(getJamamState(duringJamam5, null).jamamIndex, 5);
  assert.equal(getJamamState(duringJamam5, null).period, "day");
  assert.equal(getJamamState(atJamam6, null).jamamIndex, 6);
  assert.equal(getJamamState(atJamam6, null).period, "night");
  assert.equal(schedulePeriodForJamam(5), "day");
  assert.equal(schedulePeriodForJamam(6), "night");
  assert.equal(schedulePeriodSelection(5, null), "day");
  assert.equal(schedulePeriodSelection(6, null), "night");
  assert.equal(schedulePeriodSelection(6, "day"), "day");
  assert.equal(schedulePeriodSelection(5, "night"), "night");
});

test("mobile Day/Night tabs are hidden on desktop and show only the selected schedule on a phone", () => {
  assert.match(css, /\.bird-schedule__period-tabs\s*\{[^}]*display:\s*none/);
  const mobile = css.slice(css.indexOf("@media (max-width: 767px)"));
  assert.match(mobile, /\.bird-schedule__period-tabs\s*\{[^}]*display:\s*grid/);
  assert.match(mobile, /\[data-mobile-period="day"\][^{]*\.bird-schedule__period--night/);
  assert.match(mobile, /\[data-mobile-period="night"\][^{]*\.bird-schedule__period--day/);
  assert.match(mobile, /display:\s*none/);
  assert.match(source("BirdScheduleShared.tsx"), /bird-schedule__period-tabs/);
  assert.match(source("BirdScheduleShared.tsx"), /bird-schedule__period-icon/);
  assert.match(source("BirdScheduleShared.tsx"), /bird-schedule__period-title/);
  assert.match(source("BirdScheduleShared.tsx"), /☀️/);
  assert.match(source("BirdScheduleShared.tsx"), /🌙/);
  assert.match(source("BirdScheduleShared.tsx"), /பகல் அட்டவணை/);
  assert.match(source("BirdScheduleShared.tsx"), /Day schedule/);
  assert.match(source("BirdScheduleShared.tsx"), /இரவு அட்டவணை/);
  assert.match(source("BirdScheduleShared.tsx"), /Night schedule/);
  assert.match(css, /\.bird-schedule__period-title\s*\{[^}]*display:\s*flex/);
  assert.match(mobile, /\.bird-schedule__period-title\s*\{[^}]*display:\s*none/);
  assert.match(css, /\.bird-schedule__table \.bird-schedule__thithi\s*\{[^}]*text-align:\s*left/);
  const thithiHead = css.match(/\.bird-schedule__thithi-head\s*\{([^}]*)\}/);
  assert.ok(thithiHead);
  assert.doesNotMatch(thithiHead[1], /text-align:\s*left/);
  assert.match(source("DaySchedulerTable.tsx"), /schedulePeriodSelection\(/);
  for (const name of ["AllBirdsScheduleTables.tsx", "BirdScheduleTables.tsx"]) {
    assert.match(source(name), /mobilePeriod=/);
    assert.match(source(name), /onMobilePeriod=/);
  }
});

test("the all-birds tables are fluid: full width, rem/percent column sizes, tighter text on the narrowest phones", () => {
  const activityCol = css.match(/\.bird-schedule__activity-col\s*\{([^}]*)\}/);
  assert.ok(activityCol);
  assert.match(activityCol[1], /width:\s*[\d.]+rem/);
  assert.match(css, /\.bird-schedule--all \.bird-schedule__periods\s*\{[^}]*auto-fit/);
  assert.match(css, /@media \(max-width: 359px\)/);
  assert.match(css, /overflow-wrap:\s*break-word/);
  assert.doesNotMatch(css, /(?<!min-)(?<!max-)width:\s*\d+(\.\d+)?px/);
});
