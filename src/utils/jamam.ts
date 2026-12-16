import { bi, pakshaLabelBilingual, type Bilingual } from "./bilingual";
import type { GeoCoords } from "./location";
import type { PakshaId } from "./paksha";
import { formatClock } from "./placeClock";
import { getNextSunrise, getPreviousSunrise, getSunrise } from "./sunrise";

export const JAMAM_COUNT = 5;

export const FULL_JAMAM_COUNT = 10;

/** Night jamams continue day numbering: yama 1 → jamam 6, etc. */
export const NIGHT_JAMAM_OFFSET = 5;

/** First night jamam index (6). */
export const FIRST_NIGHT_JAMAM_INDEX = NIGHT_JAMAM_OFFSET + 1;

/** Anthara dialog: previous-jamam time column is not shown (current time only). */
export function shouldShowPreviousJamamRow(_jamamIndex: number): boolean {
  return false;
}

export type PeriodId = "day" | "night";

/** Excel yama (1–5) + period → continuous jamam index (1–10). */
export function jamamIndexForYama(yama: number, period: PeriodId): number {
  return period === "day" ? yama : yama + NIGHT_JAMAM_OFFSET;
}

/** Continuous jamam index (1–10) → Excel yama (1–5) and period. */
export function yamaFromJamamIndex(jamamIndex: number): { yama: number; period: PeriodId } {
  if (jamamIndex <= JAMAM_COUNT) {
    return { yama: jamamIndex, period: "day" };
  }
  return { yama: jamamIndex - NIGHT_JAMAM_OFFSET, period: "night" };
}

/** Day for jamam 1–5; Night for jamam 6 or later. Same split as `getJamamState`. */
export function schedulePeriodForJamam(jamamIndex: number): PeriodId {
  return yamaFromJamamIndex(jamamIndex).period;
}

/**
 * Day/Night tab while a schedule screen is open.
 * `chosen` stays in effect after a tap; until then the tab follows the current jamam.
 */
export function schedulePeriodSelection(currentJamamIndex: number, chosen: PeriodId | null): PeriodId {
  return chosen ?? schedulePeriodForJamam(currentJamamIndex);
}

/** Next continuous jamam index (1–10); after jamam 10 wraps to jamam 6. */
export function getNextJamamIndex(currentIndex: number): number {
  if (currentIndex >= FULL_JAMAM_COUNT) return NIGHT_JAMAM_OFFSET + 1;
  return currentIndex + 1;
}

/** Previous continuous jamam index (1–10); before jamam 1 wraps to jamam 10. */
export function getPreviousJamamIndex(currentIndex: number): number {
  if (currentIndex === FIRST_NIGHT_JAMAM_INDEX) return FULL_JAMAM_COUNT;
  if (currentIndex <= 1) return FULL_JAMAM_COUNT;
  return currentIndex - 1;
}

/**
 * Resolve the previous jamam slot.
 * When the target index wraps backward (6 → 10), uses the previous sunrise cycle.
 */
export function getPreviousJamamSlot(
  slots: JamamSlot[],
  currentIndex: number,
  cycleStart: Date,
  coords: GeoCoords | null,
): JamamSlot | null {
  const targetIndex = getPreviousJamamIndex(currentIndex);
  if (targetIndex < currentIndex) {
    return slots.find((slot) => slot.index === targetIndex) ?? null;
  }
  const prevCycleStart = getPreviousSunrise(cycleStart, coords);
  const prevCycleSlots = buildFullDaySlots(prevCycleStart, prevCycleStart, coords);
  return prevCycleSlots.find((slot) => slot.index === targetIndex) ?? null;
}

/** Previous jamam slot for a continuous index within the cycle containing `referenceMoment`. */
export function getPreviousJamamSlotForIndex(
  currentIndex: number,
  referenceMoment: Date,
  coords: GeoCoords | null,
): JamamSlot | null {
  const cycleStart = cycleStartFor(referenceMoment, coords);
  const slots = buildFullDaySlots(cycleStart, referenceMoment, coords);
  return getPreviousJamamSlot(slots, currentIndex, cycleStart, coords);
}

/**
 * Resolve a jamam slot by continuous index.
 * When the target index wraps backward (10 → 6), uses the next sunrise cycle.
 */
export function getJamamSlotByIndex(
  slots: JamamSlot[],
  currentIndex: number,
  targetIndex: number,
  cycleStart: Date,
  coords: GeoCoords | null,
): JamamSlot | null {
  if (targetIndex > currentIndex) {
    return slots.find((slot) => slot.index === targetIndex) ?? null;
  }
  const nextCycleStart = getNextSunrise(cycleStart, coords);
  const nextCycleSlots = buildFullDaySlots(nextCycleStart, nextCycleStart, coords);
  return nextCycleSlots.find((slot) => slot.index === targetIndex) ?? null;
}

export function jamamLabel(index: number): string {
  return `ஜாமம் ${index}`;
}

export interface JamamSlot {
  index: number;
  label: string;
  period: PeriodId;
  start: Date;
  end: Date;
  isActive: boolean;
}

export interface JamamState {
  period: PeriodId;
  periodLabel: string;
  /** Continuous jamam number 1–10 across the full day cycle. */
  jamamIndex: number;
  /** Excel yama 1–5 for the active period. */
  yamaIndex: number;
  jamamLabel: string;
  slots: JamamSlot[];
  nextJamamEnd: Date | null;
}

/** Start of the sunrise-to-sunrise cycle that contains `moment`. */
export function cycleStartFor(moment: Date, coords: GeoCoords | null): Date {
  const todaySunrise = getSunrise(moment, coords);
  if (moment < todaySunrise) {
    return getPreviousSunrise(todaySunrise, coords);
  }
  return todaySunrise;
}

/** Selected calendar date's sunrise → next day's sunrise. */
export function getDayCycleBounds(
  date: Date,
  coords: GeoCoords | null,
): { sunrise: Date; nextSunrise: Date } {
  const sunrise = getSunrise(date, coords);
  return { sunrise, nextSunrise: getNextSunrise(sunrise, coords) };
}

function buildFullDaySlots(cycleStart: Date, now: Date, coords: GeoCoords | null): JamamSlot[] {
  const cycleEnd = getNextSunrise(cycleStart, coords);
  const durationMs = (cycleEnd.getTime() - cycleStart.getTime()) / FULL_JAMAM_COUNT;

  return Array.from({ length: FULL_JAMAM_COUNT }, (_, i) => {
    const jamamIndex = i + 1;
    const { period } = yamaFromJamamIndex(jamamIndex);
    const slotStart = new Date(cycleStart.getTime() + durationMs * i);
    const slotEnd = new Date(cycleStart.getTime() + durationMs * (i + 1));
    return {
      index: jamamIndex,
      label: jamamLabel(jamamIndex),
      period,
      start: slotStart,
      end: slotEnd,
      isActive: now >= slotStart && now < slotEnd,
    };
  });
}

/** 10 equal jamams for the sunrise-to-sunrise cycle containing `date`. */
export function getFullDayJamamSchedule(
  date: Date,
  coords: GeoCoords | null,
): {
  day: JamamSlot[];
  night: JamamSlot[];
  all: JamamSlot[];
} {
  const cycleStart = cycleStartFor(date, coords);
  const all = buildFullDaySlots(cycleStart, date, coords);
  return {
    all,
    day: all.filter((slot) => slot.period === "day"),
    night: all.filter((slot) => slot.period === "night"),
  };
}

export function getJamamState(now: Date, coords: GeoCoords | null): JamamState {
  const cycleStart = cycleStartFor(now, coords);
  const slots = buildFullDaySlots(cycleStart, now, coords);
  const active = slots.find((slot) => slot.isActive) ?? slots[0];
  const { yama, period } = yamaFromJamamIndex(active.index);
  const periodLabel = period === "day" ? "பகல்" : "இரவு";

  return {
    period,
    periodLabel,
    jamamIndex: active.index,
    yamaIndex: yama,
    jamamLabel: active.label,
    slots,
    nextJamamEnd: active.end,
  };
}

/** `HH:MM` on the selected place's clock. */
export function formatTime(date: Date, coords: GeoCoords | null): string {
  return formatClock(date, coords);
}

/** Date-card sunrise: the start of the date's first jamam; "—" when the Sun does not rise that day. */
export function dateCardSunrise(date: Date, coords: GeoCoords | null): string {
  try {
    return formatTime(getSunrise(date, coords), coords);
  } catch {
    return "—";
  }
}

/** `HH:MM:SS` on the selected place's clock. */
export function formatTimeWithSeconds(date: Date, coords: GeoCoords | null): string {
  return formatClock(date, coords, true);
}

export function formatTimeRange(start: Date, end: Date, coords: GeoCoords | null): string {
  return `${formatTime(start, coords)} – ${formatTime(end, coords)}`;
}

const JAMAM_SEGMENT_COUNT = 10;

/** Split a jamam window into equal parts; returns each part's start time. */
export function splitJamamStartTimes(start: Date, end: Date, parts = JAMAM_SEGMENT_COUNT): Date[] {
  const durationMs = end.getTime() - start.getTime();
  const segmentMs = durationMs / parts;
  return Array.from({ length: parts }, (_, index) => new Date(start.getTime() + segmentMs * index));
}

export function formatCountdown(target: Date, now: Date): string {
  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalSec = Math.floor(diffMs / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function formatJamamDuration(start: Date, end: Date): string {
  const mins = Math.round((end.getTime() - start.getTime()) / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} நிமிடம்`;
  if (m === 0) return `${h} மணி`;
  return `${h} மணி ${m} நிமிடம்`;
}

export interface JamamSummaryParts {
  label: Bilingual;
  timeRange: string;
  paksha: Bilingual;
}

/** Jamam number, time range, and paksha — shared datetime-card / status-card display. */
export function getJamamSummaryParts(
  slot: JamamSlot,
  pakshaId: PakshaId,
  coords: GeoCoords | null,
): JamamSummaryParts {
  return {
    label: bi(slot.label, `Jamam ${slot.index}`),
    timeRange: formatTimeRange(slot.start, slot.end, coords),
    paksha: pakshaLabelBilingual(pakshaId),
  };
}
