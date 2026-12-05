import type { GeoCoords } from "./location";
import type { PakshaId } from "./paksha";
import { masterActivityWeekday, masterDayFacts, type MasterDayFacts } from "./scheduleMaster";
import { thithiScheduleBirdNow, type ThithiScheduleBird, type ThithiScheduleBirdNow } from "./thithiSchedule";
import type { ThithiPatchiEntry } from "./thithi";

/**
 * Home's schedule-based values. Both come from Thithi Schedule → Schedule → All (scheduleMaster.ts), the same
 * source Find Patchi reads, so the two pages agree for the same Pirai / thithi / moment.
 */

/** Athikara (eats) and Padu (sleeps) in Jamam 1 morning of the thithi's All-table block. */
export function homeDayFacts(pakshaId: PakshaId, thithiNumber: number): MasterDayFacts | null {
  return masterDayFacts(pakshaId, thithiNumber);
}

export interface HomeChipScheduleInput {
  pakshaId: PakshaId;
  thithiNumber: number;
  bird: ThithiScheduleBird;
  moment: Date;
  coords: GeoCoords | null;
  /** The Pirai / thithi in force, which also fixes the next morning for night Antharam rows 6–10. */
  nightThithi: ThithiPatchiEntry;
}

/** The chosen bird's Jamam and Antharam at `moment`, read from the All-table block of the thithi. */
export function scheduleForHomeChip(input: HomeChipScheduleInput): ThithiScheduleBirdNow {
  return thithiScheduleBirdNow({ ...input, activityWeekdayOf: masterActivityWeekday });
}
