import { PATCHI_ORDER } from "./bilingual";
import type { PeriodId } from "./jamam";
import type { PakshaId } from "./paksha";
import { getThithiPatchiEntryForThithiNumber } from "./thithi";
import { thithiScheduleBirdActivity, type ThithiScheduleBird } from "./thithiSchedule";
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
