import {
  antharaSegmentWindow,
  getPatchiAntharaMatrix,
  type PatchiAntharaMatrixOptions,
} from "./anthara";
import { ALTERNATE_ANTHARA_SEGMENT_COUNT, getAlternateJamamActivitySlots } from "./alternateCalculation";
import { PATCHI_ORDER } from "./bilingual";
import { yamaFromJamamIndex, type PeriodId } from "./jamam";
import type { GeoCoords } from "./location";
import type { PakshaId } from "./paksha";
import { getNextThithiPatchiEntry, getThithiPatchiEntryForThithiNumber } from "./thithi";
import {
  thithiScheduleActiveJamam,
  thithiScheduleBirdActivity,
  type ThithiScheduleBird,
} from "./thithiSchedule";
import { buildThithiScheduleAllChipSections } from "./thithiScheduleAllChipSections";

/**
 * Find Patchi answers come from the Thithi Schedule → Schedule → All table.
 *
 * The All table (see thithiScheduleAllChipSections) is the single source: its rows say which thithi names
 * head each block and which Pancha day's bird grid fills it. Find Patchi looks the thithi up in that same
 * list, so a change to the All table's thithi names, their order, or its bird grids shows up here with no
 * second copy to update.
 */

const EAT = "ஊண்";

/** Pancha day whose bird grid fills the All-table block that lists this Pirai / thithi, or null. */
export function findPatchiActivityWeekday(pakshaId: PakshaId, thithiNumber: number): number | null {
  if (!Number.isInteger(thithiNumber) || thithiNumber < 1 || thithiNumber > 15) return null;
  const { thithi } = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber);
  const block = buildThithiScheduleAllChipSections(pakshaId, []).find((section) =>
    section.headings.some((heading) => heading.ta === thithi.ta && heading.en === thithi.en),
  );
  return block ? block.activityWeekday : null;
}

/** The bird the All table shows eating (ஊண்) in this Jamam of the thithi's block. */
export function findPatchiJamamBird(
  pakshaId: PakshaId,
  thithiNumber: number,
  yama: number,
  period: PeriodId,
): ThithiScheduleBird | null {
  const activityWeekday = findPatchiActivityWeekday(pakshaId, thithiNumber);
  if (activityWeekday === null) return null;
  return (
    PATCHI_ORDER.find(
      (bird) => thithiScheduleBirdActivity(pakshaId, activityWeekday, yama, period, bird) === EAT,
    ) ?? null
  );
}

/** Athikara patchi: the bird eating in Jamam 1 of the day, in the thithi's All-table block. */
export function findPatchiAthikara(pakshaId: PakshaId, thithiNumber: number): ThithiScheduleBird | null {
  return findPatchiJamamBird(pakshaId, thithiNumber, 1, "day");
}

export interface FindPatchiAnthara {
  /** The bird eating (ஊண்) in the Antharam that contains the submitted time. */
  bird: ThithiScheduleBird;
  /** 1-based Antharam within the Jamam (1 to 10). */
  index: number;
  start: Date;
  end: Date;
}

export interface FindPatchiAntharaInput {
  pakshaId: PakshaId;
  thithiNumber: number;
  moment: Date;
  coords: GeoCoords | null;
}

/**
 * Anthara patchi: the bird eating (ஊண்) in the Antharam containing `moment`.
 *
 * Same Antharam table the Thithi Schedule opens when a Jamam cell is clicked (getPatchiAntharaMatrix over
 * the active Jamam, ten equal parts), fed with the bird grid of the All-table block that lists the thithi.
 * A day Jamam's parts 6 to 10 continue into that day's night Jamams; a night Jamam's parts 6 to 10 continue
 * into the next thithi's morning Jamams, which are read from the All-table block of that next thithi.
 */
export function findPatchiAnthara(input: FindPatchiAntharaInput): FindPatchiAnthara | null {
  const { pakshaId, thithiNumber, moment, coords } = input;
  const activityWeekday = findPatchiActivityWeekday(pakshaId, thithiNumber);
  if (activityWeekday === null) return null;

  const { jamamSlot, allJamamSlots } = thithiScheduleActiveJamam(moment, coords);
  const { period } = yamaFromJamamIndex(jamamSlot.index);

  let options: PatchiAntharaMatrixOptions;
  if (period === "day") {
    options = { appendNightJamamRows: true, allJamamSlots };
  } else {
    const next = getNextThithiPatchiEntry(pakshaId, thithiNumber);
    const nextWeekday = findPatchiActivityWeekday(next.pakshaId, next.thithiNumber);
    if (nextWeekday === null) return null;
    options = {
      appendNextDayMorningJamamRows: true,
      getMorningJamamActivitySlots: (yama) =>
        getAlternateJamamActivitySlots(next.pakshaId, nextWeekday, yama, "day"),
    };
  }

  const matrix = getPatchiAntharaMatrix(
    jamamSlot.start,
    jamamSlot.end,
    (yama, slotPeriod) => getAlternateJamamActivitySlots(pakshaId, activityWeekday, yama, slotPeriod),
    jamamSlot.index,
    ALTERNATE_ANTHARA_SEGMENT_COUNT,
    options,
  );

  let segmentIndex = 0;
  matrix.columns.forEach((column, index) => {
    if (column.startTime.getTime() <= moment.getTime()) segmentIndex = index;
  });
  const eater = matrix.rows.find((row) => row.activities[segmentIndex] === EAT);
  if (!eater) return null;
  const { start, end } = antharaSegmentWindow(matrix.columns, segmentIndex, jamamSlot.end);
  return { bird: eater.patchi, index: segmentIndex + 1, start, end };
}
