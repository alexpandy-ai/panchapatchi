import assert from "node:assert/strict";
import test from "node:test";
import { ACTIVITY_TASK_ORDER, ACTIVITY_TASKS } from "../data/activityTasks.ts";
import { displayActivity } from "./activityLabel.ts";
import {
  activityGuidance,
  activityGuidanceWakeDelay,
  nextBirdAntharam,
  orderedTaskGroups,
  searchActivityTasks,
  type ActivityGuidanceInput,
} from "./activityGuidance.ts";
import {
  ALTERNATE_ANTHARA_SEGMENT_COUNT,
} from "./alternateCalculation.ts";
import { antharaSegmentWindow, buildJamamAntharaClick, getPatchiAntharaMatrix } from "./anthara.ts";
import { PATCHI_ORDER } from "./bilingual.ts";
import { buildDaySchedulerJamamColumns, daySchedulerJamamSlots } from "./daySchedulerJamam.ts";
import { scheduleForHomeChip } from "./homeSchedule.ts";
import { yamaFromJamamIndex } from "./jamam.ts";
import type { GeoCoords } from "./location.ts";
import { masterActivityWeekday } from "./scheduleMaster.ts";
import { getThithiPatchiEntryForThithiNumber } from "./thithi.ts";
import { thithiScheduleBirdAntharamSpans } from "./thithiSchedule.ts";

const CHENNAI: GeoCoords = { lat: 13.0827, lng: 80.2707 };

function at(day: number, hour: number, minute = 0, second = 0, ms = 0): Date {
  return new Date(2026, 9, day, hour, minute, second, ms);
}

function inputFor(
  bird: (typeof PATCHI_ORDER)[number],
  moment: Date,
  thithiNumber = 3,
): ActivityGuidanceInput {
  const nightThithi = getThithiPatchiEntryForThithiNumber("valarpirai", thithiNumber);
  return {
    pakshaId: "valarpirai",
    thithiNumber,
    bird,
    moment,
    coords: CHENNAI,
    nightThithi,
  };
}

/** Antharam window read the way Thithi Schedule → Schedule opens the table, not via activityGuidance. */
function scheduleTableWindow(sample: ActivityGuidanceInput) {
  const activityWeekday = masterActivityWeekday(sample.pakshaId, sample.thithiNumber);
  assert.notEqual(activityWeekday, null);
  const columns = buildDaySchedulerJamamColumns(sample.moment, sample.coords);
  const allJamamSlots = daySchedulerJamamSlots(columns);
  const slot = allJamamSlots.find(
    (entry) => sample.moment >= entry.start && sample.moment < entry.end,
  );
  assert.ok(slot);
  const { period } = yamaFromJamamIndex(slot.index);
  const click = buildJamamAntharaClick({
    period,
    pakshaId: sample.pakshaId,
    weekday: activityWeekday!,
    jamamInstant: slot.start,
    coords: sample.coords,
    allJamamSlots,
    nightThithi: sample.nightThithi,
    activityWeekdayOf: masterActivityWeekday,
  });
  const matrix = getPatchiAntharaMatrix(
    slot.start,
    slot.end,
    click.getActivitySlots,
    slot.index,
    ALTERNATE_ANTHARA_SEGMENT_COUNT,
    click.matrixOptions,
  );
  const segmentIndex = matrix.columns.findLastIndex((column) => column.startTime <= sample.moment);
  const { start, end } = antharaSegmentWindow(matrix.columns, segmentIndex, slot.end);
  const activity = matrix.rows.find((row) => row.patchi === sample.bird)?.activities[segmentIndex] ?? null;
  return { start, end, activity, jamamIndex: slot.index, antharamIndex: segmentIndex + 1 };
}

test("draft task list keeps வங்கிக் கணக்கு தொடங்குதல் under ஊண்", () => {
  for (const activity of ACTIVITY_TASK_ORDER) {
    assert.ok(ACTIVITY_TASKS.some((task) => task.activity === activity), activity);
  }
  const hits = searchActivityTasks("வங்கிக் கணக்கு தொடங்குதல்");
  assert.equal(hits.length, 1);
  assert.equal(hits[0]?.activity, "ஊண்");
  assert.equal(hits[0]?.label.ta, "வங்கிக் கணக்கு தொடங்குதல்");
  assert.equal(searchActivityTasks("Bank account opening")[0]?.activity, "ஊண்");
  assert.equal(searchActivityTasks("Asking for money")[0]?.activity, "அரசு");
  assert.deepEqual(searchActivityTasks("   "), []);
  assert.deepEqual(orderedTaskGroups("ஊண்").slice(0, 2), ["ஊண்", "அரசு"]);
});

test("the same time gives each bird its own activity, matching Thithi Schedule → Schedule", () => {
  const moment = at(18, 9, 47);
  const guides = PATCHI_ORDER.map((bird) => activityGuidance(inputFor(bird, moment)));
  const activities = guides.map((guide) => {
    assert.equal(guide.status, "ready");
    return guide.status === "ready" ? guide.activity : "";
  });
  assert.equal(new Set(activities).size, PATCHI_ORDER.length);

  const ruler = guides.find((guide) => guide.status === "ready" && guide.activity === "அரசு");
  const other = guides.find((guide) => guide.status === "ready" && guide.activity !== "அரசு");
  assert.ok(ruler && ruler.status === "ready");
  assert.ok(other && other.status === "ready");
  assert.equal(other.rulingBird, ruler.bird);
  assert.notEqual(other.activity, "அரசு");

  for (const bird of PATCHI_ORDER) {
    const sample = inputFor(bird, moment);
    const guide = activityGuidance(sample);
    const schedule = scheduleForHomeChip(sample);
    const table = scheduleTableWindow(sample);
    assert.equal(guide.status, "ready");
    assert.equal(schedule.status, "ok");
    if (guide.status !== "ready" || schedule.status !== "ok") continue;
    assert.equal(guide.start.getTime(), schedule.antharam.start.getTime());
    assert.equal(guide.end.getTime(), schedule.antharam.end.getTime());
    assert.equal(guide.activity, displayActivity(schedule.antharam.activity ?? ""));
    assert.equal(guide.start.getTime(), table.start.getTime());
    assert.equal(guide.end.getTime(), table.end.getTime());
    assert.equal(guide.jamamIndex, table.jamamIndex);
    assert.equal(guide.antharamIndex, table.antharamIndex);
    assert.equal(guide.activity, displayActivity(table.activity ?? ""));
  }
});

test("search names the activity and the next matching Antharam in this schedule", () => {
  const moment = at(18, 9, 47);
  const sample = inputFor("கோழி", moment);
  const hits = searchActivityTasks("வங்கிக் கணக்கு தொடங்குதல்");
  assert.equal(hits[0]?.activity, "ஊண்");
  const next = nextBirdAntharam(sample, "ஊண்");
  assert.ok(next);
  assert.equal(next.activity, "ஊண்");
  assert.ok(next.end.getTime() > moment.getTime());

  const inside = activityGuidance({ ...sample, moment: new Date(next.start.getTime() + 1) });
  assert.equal(inside.status, "ready");
  if (inside.status !== "ready") return;
  assert.equal(inside.activity, "ஊண்");
  assert.equal(inside.start.getTime(), next.start.getTime());
  assert.equal(inside.end.getTime(), next.end.getTime());
  assert.equal(inside.jamamIndex, next.jamamIndex);
  assert.equal(inside.antharamIndex, next.antharamIndex);
});

test("a live wake at an Antharam boundary reads the next window without a new date", () => {
  const sample = inputFor("காகம்", at(18, 10, 15));
  const listed = thithiScheduleBirdAntharamSpans({
    ...sample,
    activityWeekdayOf: masterActivityWeekday,
  });
  assert.equal(listed.status, "ok");
  if (listed.status !== "ok") return;
  const boundary = listed.spans.findIndex((span, index) => {
    const next = listed.spans[index + 1];
    return next && displayActivity(span.activity ?? "") !== displayActivity(next.activity ?? "");
  });
  assert.ok(boundary >= 0);
  const span = listed.spans[boundary];
  assert.ok(span);
  const beforeMoment = new Date(span.end.getTime() - 80);
  const before = activityGuidance({ ...sample, moment: beforeMoment });
  assert.equal(before.status, "ready");
  if (before.status !== "ready") return;
  assert.equal(before.end.getTime(), span.end.getTime());
  assert.equal(before.activity, displayActivity(span.activity ?? ""));

  const delay = activityGuidanceWakeDelay(before.end, beforeMoment);
  const wokenAt = new Date(beforeMoment.getTime() + delay);
  assert.ok(wokenAt.getTime() >= before.end.getTime());
  const after = activityGuidance({ ...sample, moment: wokenAt });
  assert.equal(after.status, "ready");
  if (after.status !== "ready") return;
  assert.notEqual(after.start.getTime(), before.start.getTime());
  assert.notEqual(after.activity, before.activity);

  const held = activityGuidance({ ...sample, moment: beforeMoment });
  assert.equal(held.status, "ready");
  if (held.status !== "ready") return;
  assert.equal(held.start.getTime(), before.start.getTime());
  assert.equal(held.activity, before.activity);
});
