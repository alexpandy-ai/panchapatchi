import {
  ALTERNATE_ANTHARA_SEGMENT_COUNT,
  ALTERNATE_WEEKDAY_ORDER,
  type ActivityWeekdayResolver,
  getAlternateDayActivity,
  getAlternateNightActivity,
} from "./alternateCalculation";
import {
  antharaSegmentWindow,
  buildJamamAntharaClick,
  getPatchiAntharaMatrix,
  type JamamAntharaClickModel,
  type PatchiAntharaColumn,
  type PatchiAntharaMatrix,
} from "./anthara";
import { bi, PATCHI_ORDER, patchiBaseName, type Bilingual } from "./bilingual";
import {
  getFullDayJamamSchedule,
  yamaFromJamamIndex,
  type JamamSlot,
  type PeriodId,
} from "./jamam";
import type { GeoCoords } from "./location";
import type { PakshaId } from "./paksha";
import {
  getThithiHeadingsForScheduleWeekday,
  getThithiScheduleActivityWeekday,
  type ThithiPatchiEntry,
} from "./thithi";
import {
  getThithiCellPosition,
  getThithiPlanetWeekday,
  THITHI_PATCHI_BY_PAKSHA,
} from "./thithiPatchi";

export type ThithiScheduleBird = (typeof PATCHI_ORDER)[number];

/**
 * Thithi Schedule → Schedule row (planet weekday) whose heading lists this Pirai's thithi.
 * Null when the thithi's group is not a schedule row.
 */
export function thithiScheduleRowWeekday(pakshaId: PakshaId, thithiNumber: number): number | null {
  if (!Number.isInteger(thithiNumber) || thithiNumber < 1 || thithiNumber > 15) return null;
  const group = THITHI_PATCHI_BY_PAKSHA[pakshaId][getThithiCellPosition(thithiNumber).groupIndex];
  if (!group) return null;
  const weekday = getThithiPlanetWeekday(group.planet);
  return getThithiHeadingsForScheduleWeekday(pakshaId, weekday) === group.thithis ? weekday : null;
}

/** Pancha day whose activities fill a Thithi Schedule row. */
export function thithiScheduleActivityWeekday(pakshaId: PakshaId, rowWeekday: number): number {
  return getThithiScheduleActivityWeekday(pakshaId, rowWeekday) ?? rowWeekday;
}

/** One schedule cell: the bird's activity (Tamil id) for a weekday / yama / day-or-night. */
export function thithiScheduleBirdActivity(
  pakshaId: PakshaId,
  activityWeekday: number,
  yama: number,
  period: PeriodId,
  bird: ThithiScheduleBird,
): string | null {
  return period === "day"
    ? getAlternateDayActivity(pakshaId, activityWeekday, yama, bird)
    : getAlternateNightActivity(pakshaId, activityWeekday, yama, bird);
}

/** Bird doing `activity` (Tamil id, e.g. ஊண் / சாவு) in one jamam of the Schedule row for this Pirai / thithi. */
export function thithiScheduleBirdDoing(
  pakshaId: PakshaId,
  thithiNumber: number,
  yama: number,
  period: PeriodId,
  activity: string,
): ThithiScheduleBird | null {
  const rowWeekday = thithiScheduleRowWeekday(pakshaId, thithiNumber);
  if (rowWeekday === null) return null;
  const activityWeekday = thithiScheduleActivityWeekday(pakshaId, rowWeekday);
  return (
    PATCHI_ORDER.find(
      (bird) => thithiScheduleBirdActivity(pakshaId, activityWeekday, yama, period, bird) === activity,
    ) ?? null
  );
}

/** Bird doing `activity` (Tamil id, e.g. ஊண் / சாவு) in Jamam 1 morning of the Schedule row for this Pirai / thithi. */
export function thithiScheduleJamam1Bird(
  pakshaId: PakshaId,
  thithiNumber: number,
  activity: string,
): ThithiScheduleBird | null {
  return thithiScheduleBirdDoing(pakshaId, thithiNumber, 1, "day", activity);
}

/** Schedule rows (planet weekdays) where `bird` eats (ஊண்) in Jamam 1 of the Day and in Jamam 1 of the Night. */
export function thithiScheduleEatingRowWeekdays(
  pakshaId: PakshaId,
  bird: ThithiScheduleBird,
): Record<PeriodId, number | null> {
  const rowFor = (period: PeriodId) =>
    ALTERNATE_WEEKDAY_ORDER.find(
      (weekday) =>
        thithiScheduleBirdActivity(
          pakshaId,
          thithiScheduleActivityWeekday(pakshaId, weekday),
          1,
          period,
          bird,
        ) === "ஊண்",
    ) ?? null;
  return { day: rowFor("day"), night: rowFor("night") };
}

/**
 * Jamam (yama 1–5) of a Schedule row's Day or Night block that is running now, or null when the
 * current Pirai / thithi belongs to another row or the active jamam is in the other half of the cycle.
 */
export function thithiScheduleNowYama(
  pakshaId: PakshaId,
  rowWeekday: number,
  period: PeriodId,
  current: { pakshaId: PakshaId; thithiNumber: number } | null,
  activeJamam: Pick<JamamSlot, "index"> | null,
): number | null {
  if (!current || !activeJamam || current.pakshaId !== pakshaId) return null;
  if (thithiScheduleRowWeekday(pakshaId, current.thithiNumber) !== rowWeekday) return null;
  const active = yamaFromJamamIndex(activeJamam.index);
  return active.period === period ? active.yama : null;
}

/** Jamams of the sunrise-to-sunrise cycle containing `moment`, and the active one (start-inclusive, end-exclusive). */
export function thithiScheduleActiveJamam(
  moment: Date,
  coords: GeoCoords | null,
): { jamamSlot: JamamSlot; allJamamSlots: JamamSlot[] } {
  const allJamamSlots = getFullDayJamamSchedule(moment, coords).all;
  return { jamamSlot: allJamamSlots.find((slot) => slot.isActive) ?? allJamamSlots[0], allJamamSlots };
}

export interface ThithiScheduleDayFacts {
  /** Eats (ஊண்) in Jamam 1 morning. */
  athikara: ThithiScheduleBird;
  /** Dies (சாவு) in Jamam 1 morning. */
  padu: ThithiScheduleBird | null;
}

/**
 * Athikara and Padu from the old thithi-to-row lookup (Day Scheduler row of the Thithi Patchi table).
 * Home and Find Patchi no longer use it: they read the All table (scheduleMaster.ts masterDayFacts). Kept
 * for the Patchi Schedule page and as the "before" baseline in the audits.
 */
export function thithiScheduleDayFacts(
  pakshaId: PakshaId,
  thithiNumber: number,
): ThithiScheduleDayFacts | null {
  const athikara = thithiScheduleJamam1Bird(pakshaId, thithiNumber, "ஊண்");
  if (!athikara) return null;
  return {
    athikara,
    padu: thithiScheduleJamam1Bird(pakshaId, thithiNumber, "சாவு"),
  };
}

export type ThithiScheduleMissReason =
  | "noScheduleRow"
  | "noJamamActivity"
  | "noAntharaActivity";

export const THITHI_SCHEDULE_MISS: Record<ThithiScheduleMissReason, Bilingual> = {
  noScheduleRow: bi(
    "இந்தப் பிறை / திதிக்கு திதி அட்டவணையில் வரிசை இல்லை",
    "No Thithi Schedule row for this Pirai / Thithi",
  ),
  noJamamActivity: bi(
    "இந்த ஜாமத்தில் இந்தப் பட்சிக்கு திதி அட்டவணைச் செயல் இல்லை",
    "No Thithi Schedule activity for this bird in this jamam",
  ),
  noAntharaActivity: bi(
    "இந்த அந்தரத்தில் இந்தப் பட்சிக்கு திதி அட்டவணைச் செயல் இல்லை",
    "No Thithi Schedule activity for this bird in this antharam",
  ),
};

export interface ThithiScheduleBirdNowInput {
  pakshaId: PakshaId;
  thithiNumber: number;
  bird: ThithiScheduleBird;
  moment: Date;
  coords: GeoCoords | null;
  /** Thithi whose next morning fills a night jamam's antharam 6–10; omitted = calculated night thithi. */
  nightThithi?: ThithiPatchiEntry;
  /** The All table's bird grid for a thithi (scheduleMaster.ts masterActivityWeekday); null = not listed. */
  activityWeekdayOf: ActivityWeekdayResolver;
}

export interface ThithiScheduleAntharam {
  /** 1-based antharam serial within the jamam. */
  index: number;
  column: PatchiAntharaColumn;
  start: Date;
  end: Date;
  activity: string | null;
}

export type ThithiScheduleBirdNow =
  | { status: "noScheduleRow" }
  | {
      status: "ok";
      activityWeekday: number;
      jamamSlot: JamamSlot;
      allJamamSlots: JamamSlot[];
      yama: number;
      period: PeriodId;
      jamamActivity: string | null;
      antharam: ThithiScheduleAntharam;
      antharaClick: JamamAntharaClickModel;
      /** The Antharam table of the active Jamam, and the column that holds moment. */
      matrix: PatchiAntharaMatrix;
      segmentIndex: number;
    };

function openBirdJamamAnthara(input: {
  pakshaId: PakshaId;
  activityWeekday: number;
  bird: ThithiScheduleBird;
  jamamSlot: JamamSlot;
  allJamamSlots: JamamSlot[];
  coords: GeoCoords | null;
  nightThithi?: ThithiPatchiEntry;
  activityWeekdayOf: ActivityWeekdayResolver;
}) {
  const { yama, period } = yamaFromJamamIndex(input.jamamSlot.index);
  const jamamActivity = thithiScheduleBirdActivity(
    input.pakshaId,
    input.activityWeekday,
    yama,
    period,
    input.bird,
  );
  const antharaClick = buildJamamAntharaClick({
    period,
    pakshaId: input.pakshaId,
    weekday: input.activityWeekday,
    jamamInstant: input.jamamSlot.start,
    coords: input.coords,
    allJamamSlots: input.allJamamSlots,
    nightThithi: input.nightThithi,
    activityWeekdayOf: input.activityWeekdayOf,
  });
  const matrix = getPatchiAntharaMatrix(
    input.jamamSlot.start,
    input.jamamSlot.end,
    antharaClick.getActivitySlots,
    input.jamamSlot.index,
    ALTERNATE_ANTHARA_SEGMENT_COUNT,
    antharaClick.matrixOptions,
  );
  return { yama, period, jamamActivity, antharaClick, matrix };
}

function birdSegmentActivity(
  matrix: PatchiAntharaMatrix,
  bird: ThithiScheduleBird,
  segmentIndex: number,
): string | null {
  const wanted = patchiBaseName(bird);
  const raw = matrix.rows.find((row) => patchiBaseName(row.patchi) === wanted)?.activities[segmentIndex];
  return raw && raw !== "—" ? raw : null;
}

/**
 * The clicked bird's active jamam and antharam on the Thithi Schedule for a Pirai / thithi,
 * using the sunrise-to-sunrise cycle containing `moment` (start-inclusive, end-exclusive).
 */
export function thithiScheduleBirdNow(input: ThithiScheduleBirdNowInput): ThithiScheduleBirdNow {
  const { pakshaId, thithiNumber, bird, moment, coords, nightThithi, activityWeekdayOf } = input;
  const activityWeekday = activityWeekdayOf(pakshaId, thithiNumber);
  if (activityWeekday === null) return { status: "noScheduleRow" };

  const { jamamSlot, allJamamSlots } = thithiScheduleActiveJamam(moment, coords);
  const opened = openBirdJamamAnthara({
    pakshaId,
    activityWeekday,
    bird,
    jamamSlot,
    allJamamSlots,
    coords,
    nightThithi,
    activityWeekdayOf,
  });
  let segmentIndex = 0;
  opened.matrix.columns.forEach((column, index) => {
    if (column.startTime.getTime() <= moment.getTime()) segmentIndex = index;
  });
  const { start, end } = antharaSegmentWindow(opened.matrix.columns, segmentIndex, jamamSlot.end);

  return {
    status: "ok",
    activityWeekday,
    jamamSlot,
    allJamamSlots,
    yama: opened.yama,
    period: opened.period,
    jamamActivity: opened.jamamActivity,
    antharam: {
      index: segmentIndex + 1,
      column: opened.matrix.columns[segmentIndex],
      start,
      end,
      activity: birdSegmentActivity(opened.matrix, bird, segmentIndex),
    },
    antharaClick: opened.antharaClick,
    matrix: opened.matrix,
    segmentIndex,
  };
}

export interface ThithiScheduleAntharamSpan {
  jamamIndex: number;
  yama: number;
  period: PeriodId;
  /** 1-based antharam serial within the jamam. */
  index: number;
  start: Date;
  end: Date;
  activity: string | null;
}

/**
 * Every Antharam in the sunrise-to-sunrise cycle that contains `moment`, for one bird.
 * Each window is the same Jamam Antharam table Thithi Schedule → Schedule opens.
 */
export function thithiScheduleBirdAntharamSpans(
  input: ThithiScheduleBirdNowInput,
): { status: "noScheduleRow" } | { status: "ok"; spans: ThithiScheduleAntharamSpan[] } {
  const { pakshaId, thithiNumber, bird, moment, coords, nightThithi, activityWeekdayOf } = input;
  const activityWeekday = activityWeekdayOf(pakshaId, thithiNumber);
  if (activityWeekday === null) return { status: "noScheduleRow" };

  const { allJamamSlots } = thithiScheduleActiveJamam(moment, coords);
  const spans: ThithiScheduleAntharamSpan[] = [];
  for (const jamamSlot of allJamamSlots) {
    const opened = openBirdJamamAnthara({
      pakshaId,
      activityWeekday,
      bird,
      jamamSlot,
      allJamamSlots,
      coords,
      nightThithi,
      activityWeekdayOf,
    });
    opened.matrix.columns.forEach((_column, segmentIndex) => {
      const { start, end } = antharaSegmentWindow(opened.matrix.columns, segmentIndex, jamamSlot.end);
      spans.push({
        jamamIndex: jamamSlot.index,
        yama: opened.yama,
        period: opened.period,
        index: segmentIndex + 1,
        start,
        end,
        activity: birdSegmentActivity(opened.matrix, bird, segmentIndex),
      });
    });
  }
  return { status: "ok", spans };
}
