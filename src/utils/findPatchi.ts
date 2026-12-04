import { PATCHI_ORDER } from "./bilingual";
import type { PeriodId } from "./jamam";
import type { GeoCoords } from "./location";
import type { PakshaId } from "./paksha";
import { masterActivityWeekday, masterBirdDoing } from "./scheduleMaster";
import { getThithiPatchiEntryForThithiNumber } from "./thithi";
import { thithiScheduleBirdNow, type ThithiScheduleBird } from "./thithiSchedule";

/**
 * Find Patchi answers come from the Thithi Schedule → Schedule → All table (see scheduleMaster.ts), the same
 * source Home reads, so a change to the All table's thithi names, their order, or its bird grids shows up
 * in both with no second copy to update.
 */

const EAT = "ஊண்";

/** Pancha day whose bird grid fills the All-table block that lists this Pirai / thithi, or null. */
export const findPatchiActivityWeekday = masterActivityWeekday;

/** The bird the All table shows eating (ஊண்) in this Jamam of the thithi's block. */
export function findPatchiJamamBird(
  pakshaId: PakshaId,
  thithiNumber: number,
  yama: number,
  period: PeriodId,
): ThithiScheduleBird | null {
  return masterBirdDoing(pakshaId, thithiNumber, yama, period, EAT);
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
 * It is the Antharam table the Thithi Schedule opens when a Jamam cell is clicked (ten equal parts of the
 * active Jamam), built by the same function Home uses for its bird chips (thithiScheduleBirdNow) and fed with
 * the bird grid of the All-table block that lists the thithi. A day Jamam's parts 6 to 10 continue into that
 * day's night Jamams; a night Jamam's parts 6 to 10 continue into the next thithi's morning Jamams, read from
 * the All-table block of that next thithi.
 */
export function findPatchiAnthara(input: FindPatchiAntharaInput): FindPatchiAnthara | null {
  const { pakshaId, thithiNumber, moment, coords } = input;
  const result = thithiScheduleBirdNow({
    pakshaId,
    thithiNumber,
    bird: PATCHI_ORDER[0],
    moment,
    coords,
    nightThithi: getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber),
    activityWeekdayOf: masterActivityWeekday,
  });
  if (result.status !== "ok") return null;
  const eater = result.matrix.rows.find((row) => row.activities[result.segmentIndex] === EAT);
  if (!eater) return null;
  return {
    bird: eater.patchi,
    index: result.antharam.index,
    start: result.antharam.start,
    end: result.antharam.end,
  };
}
