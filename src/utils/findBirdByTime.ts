import { displayActivity } from "./activityLabel";
import { bi, PATCHI_ORDER, type Bilingual } from "./bilingual";
import type { PeriodId } from "./jamam";
import type { GeoCoords } from "./location";
import type { PakshaId } from "./paksha";
import { formatClock, placeDateKey, placeInputInstant, placeInputValues } from "./placeClock";
import { masterActivityWeekday } from "./scheduleMaster";
import type { ThithiPatchiEntry } from "./thithi";
import {
  thithiScheduleBirdActivity,
  thithiScheduleBirdNow,
  type ThithiScheduleBird,
} from "./thithiSchedule";

/**
 * Find Bird by Time.
 *
 * Home content on this page is the Home route's own block: the shared date, time and place
 * card, plus the Home status (bird chips, Pirai, Thithi, Athikara and Padu). The lookup
 * uses that date, place, Pirai and Thithi. On this page the lookup card sits above the
 * Home status; the Home route itself is unchanged. Each lookup is its own row: time, activity,
 * Jamam bird, Antharam bird, then the step button. The first row starts at the current
 * place-local time on the Home date. Activities by Time is not part of this page, and the
 * Home route stays as its own menu item.
 *
 * Unavailable means no bird is shown. That happens when Pirai / Thithi is missing, the All
 * table has no row, or the active Jamam or Antharam does not have exactly one bird doing the
 * activity. A known interval still shows its start and end. The next-Antharam line appears
 * only while that interval has not started and begins within two minutes; at its start it
 * becomes the current Antharam.
 */

/** Activities the card offers, in the order shown. */
export const FIND_BIRD_ACTIVITIES = ["ஊண்", "நடை", "அரசு", "துயில்", "சாவு"] as const;

export type FindBirdActivity = (typeof FIND_BIRD_ACTIVITIES)[number];

/** The next Antharam is announced only inside this window, and not once it has started. */
export const FIND_BIRD_NEXT_WINDOW_MS = 2 * 60 * 1000;

/** Largest step the card accepts. One day, so a click cannot skip past the next date unnoticed. */
export const FIND_BIRD_MAX_STEP_MINUTES = 24 * 60;

const CLOCK_INPUT = /^(\d{2}):(\d{2})(?::\d{2})?$/;

export interface FindBirdByTimeInput {
  pakshaId: PakshaId;
  thithiNumber: number;
  activity: FindBirdActivity;
  moment: Date;
  coords: GeoCoords | null;
  /** Pirai / Thithi selected on Home, including a dropdown override. */
  nightThithi: ThithiPatchiEntry;
}

export interface FindBirdHit {
  status: "bird";
  bird: ThithiScheduleBird;
  start: Date;
  end: Date;
  /** Jamam 1–10, or the Antharam's 1-based serial inside that Jamam. */
  index: number;
}

export interface FindBirdMiss {
  status: "unavailable";
  start: Date | null;
  end: Date | null;
  index: number | null;
}

export type FindBirdInterval = FindBirdHit | FindBirdMiss;

export interface FindBirdNextAntharam {
  /** Start of the upcoming Antharam. Equal to the current Antharam's end. */
  start: Date;
  remainingMs: number;
  interval: FindBirdInterval;
}

export type FindBirdByTimeResult =
  | {
      schedule: "ready";
      period: PeriodId;
      jamam: FindBirdInterval;
      antharam: FindBirdInterval;
      nextAntharam: FindBirdNextAntharam | null;
    }
  | {
      schedule: "unavailable";
      jamam: FindBirdMiss;
      antharam: FindBirdMiss;
      nextAntharam: null;
    };

const NO_INTERVAL: FindBirdMiss = {
  status: "unavailable",
  start: null,
  end: null,
  index: null,
};

export function isFindBirdActivity(value: string): value is FindBirdActivity {
  return (FIND_BIRD_ACTIVITIES as readonly string[]).includes(value);
}

/** `HH:mm` from a time field, or null when the text is not a 24-hour clock time. */
export function parseClockInput(value: string): string | null {
  const match = CLOCK_INPUT.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return `${match[1]}:${match[2]}`;
}

/**
 * Text typed into a lookup time, kept as railway `HH:mm`.
 * Four digits gain a colon. A finished valid time is zero-padded 24-hour, so `1330` becomes `13:30` and midnight stays `00:00`.
 */
export function railwayTimeDraft(value: string): string {
  const trimmed = value.trim();
  const parsed = parseClockInput(trimmed);
  if (parsed) return parsed;
  if (/^\d{0,2}$/.test(trimmed) || /^\d{2}:\d{0,2}$/.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  const draft = `${digits.slice(0, 2)}:${digits.slice(2)}`;
  return parseClockInput(draft) ?? draft;
}

/** Whole minutes from 1 through one day, or null. */
export function parseStepMinutes(value: string): number | null {
  if (!/^\d+$/.test(value.trim())) return null;
  const step = Number(value.trim());
  if (!Number.isInteger(step) || step < 1 || step > FIND_BIRD_MAX_STEP_MINUTES) return null;
  return step;
}

/** Visible increment control. The minute unit is the card subtitle, not this label. */
export function findBirdStepNumber(minutes: number | null): string {
  if (minutes === null) return "+";
  return `+${minutes}`;
}

/** Accessible name for the increment control, including the minute unit. */
export function findBirdStepLabel(minutes: number | null): Bilingual {
  if (minutes === null) return bi("+ நிமிடம்", "+ min");
  return bi(`+${minutes} நிமிடம்`, `+${minutes} min`);
}

/** First Tamil letter shown for an activity. The option value stays the full activity. */
export function findBirdActivityLetter(activity: FindBirdActivity): string {
  return firstGrapheme(activity);
}

/** Remaining time until the next Antharam, rounded up to the next second. */
export function findBirdRemainingLabel(remainingMs: number): Bilingual {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return bi(`${seconds} வினாடி`, `${seconds} sec`);
  if (seconds === 0) return bi(`${minutes} நிமிடம்`, `${minutes} min`);
  return bi(`${minutes} நிமிடம் ${seconds} வினாடி`, `${minutes} min ${seconds} sec`);
}

export interface LookupClock {
  dateKey: string;
  time: string;
}

/**
 * Move the entered clock forward by `stepMinutes` on the place's wall clock.
 * Crossing midnight changes `dateKey`. The card keeps that date on the new row and leaves
 * the Home date alone, so earlier rows stay on their own day.
 */
export function advanceLookupClock(
  clock: LookupClock & { stepMinutes: number; coords: GeoCoords | null },
): LookupClock | null {
  const time = parseClockInput(clock.time);
  if (!time || parseStepMinutes(String(clock.stepMinutes)) !== clock.stepMinutes) return null;
  const instant = placeInputInstant(clock.dateKey, time, clock.coords);
  const next = new Date(instant.getTime() + clock.stepMinutes * 60_000);
  const values = placeInputValues(next, clock.coords);
  return { dateKey: values.date, time: values.time };
}

/** One lookup row. `dayOffset` is civil days after the Home date. */
export interface FindBirdLookupRow {
  time: string;
  activity: FindBirdActivity;
  dayOffset: number;
}

const DAY_MS = 86_400_000;

/** Civil date `days` after `dateKey`. Negative days step backward. */
export function shiftDateKey(dateKey: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match || !Number.isInteger(days)) return dateKey;
  const utc = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days));
  const year = utc.getUTCFullYear();
  const month = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const day = String(utc.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Whole civil days from `fromKey` to `toKey`. */
export function daysBetweenDateKeys(fromKey: string, toKey: string): number {
  const from = Date.parse(`${fromKey}T00:00:00Z`);
  const to = Date.parse(`${toKey}T00:00:00Z`);
  if (Number.isNaN(from) || Number.isNaN(to)) return 0;
  return Math.round((to - from) / DAY_MS);
}

export function rowDateKey(homeDateKey: string, row: Pick<FindBirdLookupRow, "dayOffset">): string {
  return shiftDateKey(homeDateKey, row.dayOffset);
}

/** First user-perceived letter, so a Tamil vowel sign stays with its consonant. */
export function firstGrapheme(value: string): string {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("ta", { granularity: "grapheme" });
    for (const part of segmenter.segment(value)) return part.segment;
  }
  return [...value][0] ?? "";
}

/**
 * True when this row's place-local date and minute are the current ones.
 * That is the row highlighted in the list.
 */
export function isCurrentTimeRow(
  row: Pick<FindBirdLookupRow, "time" | "dayOffset">,
  homeDateKey: string,
  now: Date,
  coords: GeoCoords | null,
): boolean {
  const time = parseClockInput(row.time);
  if (!time) return false;
  return rowDateKey(homeDateKey, row) === placeDateKey(now, coords) && time === formatClock(now, coords);
}

/**
 * The row inserted under `source`: same activity, clock moved by `stepMinutes`.
 * A step past midnight increases `dayOffset` and does not change `source`.
 */
export function lookupRowAfterStep(
  source: FindBirdLookupRow,
  homeDateKey: string,
  stepMinutes: number,
  coords: GeoCoords | null,
): FindBirdLookupRow | null {
  const dateKey = rowDateKey(homeDateKey, source);
  const next = advanceLookupClock({ dateKey, time: source.time, stepMinutes, coords });
  if (!next) return null;
  return {
    time: next.time,
    activity: source.activity,
    dayOffset: source.dayOffset + daysBetweenDateKeys(dateKey, next.dateKey),
  };
}

/**
 * Insert the stepped row directly under `index`. Earlier rows are copied as they are.
 * Returns null when the source time or the step cannot be applied.
 */
export function insertLookupRow(
  rows: readonly FindBirdLookupRow[],
  index: number,
  homeDateKey: string,
  stepMinutes: number,
  coords: GeoCoords | null,
): FindBirdLookupRow[] | null {
  const source = rows[index];
  if (!source) return null;
  const created = lookupRowAfterStep(source, homeDateKey, stepMinutes, coords);
  if (!created) return null;
  return [...rows.slice(0, index + 1), created, ...rows.slice(index + 1)];
}

/** Replace time or activity on one row. Every other row is a new copy of the same values. */
export function replaceLookupRow(
  rows: readonly FindBirdLookupRow[],
  index: number,
  patch: Partial<Pick<FindBirdLookupRow, "time" | "activity">>,
): FindBirdLookupRow[] {
  return rows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : { ...row }));
}

function sameActivity(raw: string | null | undefined, activity: string): boolean {
  if (!raw || raw === "—") return false;
  return displayActivity(raw) === displayActivity(activity);
}

function onlyBird(birds: readonly ThithiScheduleBird[]): ThithiScheduleBird | null {
  return birds.length === 1 ? birds[0] : null;
}

function hit(bird: ThithiScheduleBird, start: Date, end: Date, index: number): FindBirdHit {
  return { status: "bird", bird, start, end, index };
}

function miss(start: Date, end: Date, index: number): FindBirdMiss {
  return { status: "unavailable", start, end, index };
}

interface OpenSchedule {
  schedule: "ready";
  period: PeriodId;
  jamam: FindBirdInterval;
  antharam: FindBirdInterval;
}

function openSchedule(input: FindBirdByTimeInput): OpenSchedule | null {
  const opened = thithiScheduleBirdNow({
    pakshaId: input.pakshaId,
    thithiNumber: input.thithiNumber,
    bird: PATCHI_ORDER[0],
    moment: input.moment,
    coords: input.coords,
    nightThithi: input.nightThithi,
    activityWeekdayOf: masterActivityWeekday,
  });
  if (opened.status !== "ok") return null;

  const jamamBird = onlyBird(
    PATCHI_ORDER.filter((bird) =>
      sameActivity(
        thithiScheduleBirdActivity(
          input.pakshaId,
          opened.activityWeekday,
          opened.yama,
          opened.period,
          bird,
        ),
        input.activity,
      ),
    ),
  );
  const antharamBird = onlyBird(
    opened.matrix.rows
      .filter((row) => sameActivity(row.activities[opened.segmentIndex], input.activity))
      .map((row) => row.patchi),
  );

  return {
    schedule: "ready",
    period: opened.period,
    jamam: jamamBird
      ? hit(jamamBird, opened.jamamSlot.start, opened.jamamSlot.end, opened.jamamSlot.index)
      : miss(opened.jamamSlot.start, opened.jamamSlot.end, opened.jamamSlot.index),
    antharam: antharamBird
      ? hit(antharamBird, opened.antharam.start, opened.antharam.end, opened.antharam.index)
      : miss(opened.antharam.start, opened.antharam.end, opened.antharam.index),
  };
}

/**
 * Birds doing `activity` in the Jamam and Antharam that contain `moment`.
 * Both come from Thithi Schedule → Schedule → All (`thithiScheduleBirdNow`).
 * The next Antharam, when it starts within two minutes, is the schedule at that
 * boundary, so Jamam, midnight and sunrise use the same rules as the current result.
 * At the exact start, that Antharam is current.
 */
export function findBirdByTime(input: FindBirdByTimeInput): FindBirdByTimeResult {
  const opened = openSchedule(input);
  if (!opened) {
    return {
      schedule: "unavailable",
      jamam: NO_INTERVAL,
      antharam: NO_INTERVAL,
      nextAntharam: null,
    };
  }

  const nextAntharam = nextWithinWindow(input, opened.antharam.end);
  return { ...opened, nextAntharam };
}

function nextWithinWindow(
  input: FindBirdByTimeInput,
  antharamEnd: Date | null,
): FindBirdNextAntharam | null {
  if (!antharamEnd) return null;
  const remainingMs = antharamEnd.getTime() - input.moment.getTime();
  if (remainingMs <= 0 || remainingMs > FIND_BIRD_NEXT_WINDOW_MS) return null;

  const upcoming = openSchedule({ ...input, moment: antharamEnd });
  const interval = upcoming?.antharam ?? NO_INTERVAL;
  return {
    start: interval.start ?? antharamEnd,
    remainingMs,
    interval,
  };
}
