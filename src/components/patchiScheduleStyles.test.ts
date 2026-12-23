import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = (name: string) => readFileSync(new URL(`./${name}`, import.meta.url), "utf8");

test("Patchi Schedule reuses the Thithi Schedule table shell, chips and activity colours", () => {
  const table = source("PatchiScheduleTable.tsx");
  const eating = source("PatchiEatingScheduleTables.tsx");
  const chrome = source("TimeTableView.css");
  const thithiChrome = source("ThithiScheduleView.css");

  assert.match(table, /schedule-table-card--alternate/);
  assert.match(table, /PatchiFilterChips/);
  assert.match(table, /PatchiEatingScheduleTables/);
  assert.doesNotMatch(table, /BirdEatingScheduleTable/);
  assert.match(eating, /bird-schedule--all/);
  assert.match(eating, /SchedulePeriodTabs/);
  assert.match(eating, /ScheduleJamamHeaderCell/);
  assert.match(eating, /ScheduleGroupHeadingRow/);
  assert.match(eating, /BirdNameLabel/);
  assert.match(eating, /birdScheduleCellClass/);
  assert.match(eating, /thithiScheduleEatingRowWeekdays/);
  assert.match(eating, /thithiScheduleActivityWeekday/);
  assert.match(eating, /getAlternateDayBirdForActivity/);
  assert.match(eating, /getAlternateNightBirdForActivity/);
  assert.match(eating, /masterActivityWeekday/);
  assert.match(chrome, /\.app--patchi-schedule \.content/);
  assert.match(thithiChrome, /\.app--thithi-schedule \.content/);
  assert.match(chrome, /background:\s*var\(--panel-yellow\)/);
});

test("Patchi Schedule keeps All-chip tables without Thithi heading rows", () => {
  const table = source("PatchiScheduleTable.tsx");
  assert.match(table, /showGroupHeadings=\{selectedPatchi !== "all"\}/);
  assert.match(table, /selectedPatchi === "all" \? PATCHI_ORDER : \[selectedPatchi\]/);
});
