import { displayActivity } from "./activityLabel";
import { bi, PATCHI_ORDER, type Bilingual } from "./bilingual";
import type { PeriodId } from "./jamam";
import type { GeoCoords } from "./location";
import type { PakshaId } from "./paksha";
import { placeInputInstant, placeInputValues } from "./placeClock";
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
 * uses that date, place, Pirai and Thithi. The card's clock is separate and starts at the
 * current place-local time. Activities by Time is not part of this page, and the Home route
 * stays as its own menu item.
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

/** `HH:MM` from a time field, or null when the text is not a clock time. */
export function parseClockInput(value: string): string | null {
  const match = CLOCK_INPUT.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return `${match[1]}:${match[2]}`;
}

/** Whole minutes from 1 through one day, or null. */
export function parseStepMinutes(value: string): number | null {
  if (!/^\d+$/.test(value.trim())) return null;
  const step = Number(value.trim());
  if (!Number.isInteger(step) || step < 1 || step > FIND_BIRD_MAX_STEP_MINUTES) return null;
  return step;
}

export function findBirdStepLabel(minutes: number | null): Bilingual {
  if (minutes === null) return bi("+ நிமிடம்", "+ min");
  return bi(`+${minutes} நிமிடம்`, `+${minutes} min`);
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
 * Crossing midnight changes `dateKey`; the caller advances the Home date from that.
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
