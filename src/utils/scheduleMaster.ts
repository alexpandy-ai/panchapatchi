import type { ActivityWeekdayResolver } from "./alternateCalculation";
import { PATCHI_ORDER } from "./bilingual";
import type { PeriodId } from "./jamam";
import type { PakshaId } from "./paksha";
import { getThithiPatchiEntryForThithiNumber } from "./thithi";
import { thithiScheduleBirdActivity, type ThithiScheduleBird } from "./thithiSchedule";
import { buildThithiScheduleAllChipSections } from "./thithiScheduleAllChipSections";

/**
 * Thithi Schedule → Schedule → All is the master for every schedule-based answer (Home, Find Patchi,
 * the Antharam and Naal dialogs).
 *
 * The All table (see thithiScheduleAllChipSections) lists which thithi names head each block and which
 * Pancha day's bird grid fills it. These helpers look a thithi up in that same list, so a change to the
 * All table's thithi names, their order or its bird grids shows up everywhere with no second copy to update.
 */

/** Pancha day whose bird grid fills the All-table block that lists this Pirai / thithi, or null. */
export const masterActivityWeekday: ActivityWeekdayResolver = (pakshaId, thithiNumber) => {
  if (!Number.isInteger(thithiNumber) || thithiNumber < 1 || thithiNumber > 15) return null;
  const { thithi } = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber);
  const block = buildThithiScheduleAllChipSections(pakshaId, []).find((section) =>
    section.headings.some((heading) => heading.ta === thithi.ta && heading.en === thithi.en),
  );
  return block ? block.activityWeekday : null;
};

/** The bird the All table shows doing `activity` (Tamil id, e.g. ஊண் / சாவு) in this Jamam of the thithi's block. */
export function masterBirdDoing(
  pakshaId: PakshaId,
  thithiNumber: number,
  yama: number,
  period: PeriodId,
  activity: string,
): ThithiScheduleBird | null {
  const activityWeekday = masterActivityWeekday(pakshaId, thithiNumber);
  if (activityWeekday === null) return null;
  return (
    PATCHI_ORDER.find(
      (bird) => thithiScheduleBirdActivity(pakshaId, activityWeekday, yama, period, bird) === activity,
    ) ?? null
  );
}

export interface MasterDayFacts {
  /** Eats (ஊண்) in Jamam 1 morning. */
  athikara: ThithiScheduleBird;
  /** Sleeps (துயில்) in Jamam 1 morning — Home's Padu Patchi. */
  padu: ThithiScheduleBird | null;
}

/** Athikara and Padu, both read from the All-table block that lists this Pirai / thithi. */
export function masterDayFacts(pakshaId: PakshaId, thithiNumber: number): MasterDayFacts | null {
  const athikara = masterBirdDoing(pakshaId, thithiNumber, 1, "day", "ஊண்");
  if (!athikara) return null;
  return { athikara, padu: masterBirdDoing(pakshaId, thithiNumber, 1, "day", "துயில்") };
}
