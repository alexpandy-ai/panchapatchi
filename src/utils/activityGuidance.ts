import {
  ACTIVITY_TASKS,
  ACTIVITY_TASK_ORDER,
  type ActivityTask,
  type ActivityTaskGroup,
} from "../data/activityTasks";
import { displayActivity } from "./activityLabel";
import { scheduleForHomeChip } from "./homeSchedule";
import type { GeoCoords } from "./location";
import { rulingAntharaWakeDelay } from "./rulingAntharaPatchi";
import { masterActivityWeekday } from "./scheduleMaster";
import type { ThithiPatchiEntry } from "./thithi";
import {
  thithiScheduleBirdAntharamSpans,
  type ThithiScheduleBird,
  type ThithiScheduleBirdNow,
} from "./thithiSchedule";

export interface ActivityGuidanceInput {
  pakshaId: ThithiPatchiEntry["pakshaId"];
  thithiNumber: number;
  bird: ThithiScheduleBird;
  moment: Date;
  coords: GeoCoords | null;
  nightThithi: ThithiPatchiEntry;
}

interface AntharamWindow {
  jamamIndex: number;
  antharamIndex: number;
  start: Date;
  end: Date;
  rulingBird: ThithiScheduleBird | null;
}

export type ActivityGuidance =
  | { status: "noScheduleRow" }
  | ({ status: "noActivity"; bird: ThithiScheduleBird; activity: null } & AntharamWindow)
  | ({
      status: "ready";
      bird: ThithiScheduleBird;
      activity: ActivityTaskGroup;
    } & AntharamWindow);

export interface AntharamMatch {
  jamamIndex: number;
  antharamIndex: number;
  activity: ActivityTaskGroup;
  start: Date;
  end: Date;
  /** The selected moment is already inside this Antharam. */
  current: boolean;
}

export function taskGroupForActivity(raw: string | null): ActivityTaskGroup | null {
  if (!raw) return null;
  const full = displayActivity(raw);
  return ACTIVITY_TASK_ORDER.find((item) => item === full) ?? null;
}

function rulingBirdOf(
  result: Extract<ThithiScheduleBirdNow, { status: "ok" }>,
): ThithiScheduleBird | null {
  const rulers = result.matrix.rows.filter(
    (row) => displayActivity(row.activities[result.segmentIndex] ?? "") === "அரசு",
  );
  return rulers.length === 1 ? rulers[0].patchi : null;
}

function toScheduleInput(input: ActivityGuidanceInput) {
  return {
    pakshaId: input.pakshaId,
    thithiNumber: input.thithiNumber,
    bird: input.bird,
    moment: input.moment,
    coords: input.coords,
    nightThithi: input.nightThithi,
    activityWeekdayOf: masterActivityWeekday,
  };
}

/**
 * The selected bird's Jamam and Antharam at `moment`, from Thithi Schedule → Schedule.
 * The activity is that bird's own cell, including when a different bird is ruling.
 */
export function activityGuidance(input: ActivityGuidanceInput): ActivityGuidance {
  const result = scheduleForHomeChip(input);
  if (result.status !== "ok") return { status: "noScheduleRow" };

  const window: AntharamWindow = {
    jamamIndex: result.jamamSlot.index,
    antharamIndex: result.antharam.index,
    start: result.antharam.start,
    end: result.antharam.end,
    rulingBird: rulingBirdOf(result),
  };
  const activity = taskGroupForActivity(result.antharam.activity);
  if (!activity) return { status: "noActivity", bird: input.bird, activity: null, ...window };
  return { status: "ready", bird: input.bird, activity, ...window };
}

/** Active group first, then the remaining groups in note order. */
export function orderedTaskGroups(active: ActivityTaskGroup | null): ActivityTaskGroup[] {
  if (!active) return [...ACTIVITY_TASK_ORDER];
  return [active, ...ACTIVITY_TASK_ORDER.filter((item) => item !== active)];
}

export function tasksForActivity(activity: ActivityTaskGroup): ActivityTask[] {
  return ACTIVITY_TASKS.filter((task) => task.activity === activity);
}

function fold(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Tasks whose Tamil or English line contains the query. An empty query matches nothing. */
export function searchActivityTasks(query: string): ActivityTask[] {
  const needle = fold(query);
  if (!needle) return [];
  return ACTIVITY_TASKS.filter(
    (task) => fold(task.label.ta).includes(needle) || fold(task.label.en).includes(needle),
  );
}

/**
 * Soonest Antharam at or after `moment` in this sunrise cycle where the selected bird
 * does `activity`. Null when the schedule has no later match.
 */
export function nextBirdAntharam(
  input: ActivityGuidanceInput,
  activity: ActivityTaskGroup,
): AntharamMatch | null {
  const listed = thithiScheduleBirdAntharamSpans(toScheduleInput(input));
  if (listed.status !== "ok") return null;
  const moment = input.moment.getTime();
  const span = listed.spans.find((item) => {
    return taskGroupForActivity(item.activity) === activity && item.end.getTime() > moment;
  });
  if (!span) return null;
  const matched = taskGroupForActivity(span.activity);
  if (!matched) return null;
  return {
    jamamIndex: span.jamamIndex,
    antharamIndex: span.index,
    activity: matched,
    start: span.start,
    end: span.end,
    current: span.start.getTime() <= moment && moment < span.end.getTime(),
  };
}

/**
 * Wait until the Antharam boundary, and at least once a second, so a live clock
 * change is picked up without a page refresh.
 */
export function activityGuidanceWakeDelay(antharamEnd: Date | null, moment: Date): number {
  return rulingAntharaWakeDelay(antharamEnd, moment);
}
