import {
  ALTERNATE_WEEKDAY_ORDER,
  getAlternateDayBirdForActivity,
  getAlternateGroupKey,
} from "./alternateCalculation";
import { bi, PANCHA_ACTIVITY_TA, type Bilingual } from "./bilingual";
import type { DaySchedulerJamamColumn } from "./daySchedulerJamam";
import type { PakshaId } from "./paksha";
import { getThithiHeadingsForScheduleWeekday } from "./thithi";
import { thithiScheduleActivityWeekday } from "./thithiSchedule";
import {
  orderThithiScheduleAllChipSections,
  thithiScheduleAllChipHeadings,
} from "./thithiScheduleAllChipNames";

const EMPTY_SCHEDULE_LABEL: Bilingual = bi("—", "—");

/** One Thithi Schedule block: the heading the All chip shows, plus the activity day that fills it. */
export interface ThithiScheduleAllChipSection {
  key: string;
  headings: Bilingual[];
  activityWeekday: number;
  weekday: number;
}

function sameThithiName(left: Bilingual, right: Bilingual): boolean {
  return left.ta === right.ta && left.en === right.en;
}

/** Morning bird grid for one activity weekday. Matching grids share one tithi cell. */
function morningActivityKey(
  pakshaId: PakshaId,
  activityWeekday: number,
  jamamColumns: readonly DaySchedulerJamamColumn[],
): string {
  if (jamamColumns.length === 0) return `weekday:${activityWeekday}`;
  return jamamColumns
    .map((column) =>
      PANCHA_ACTIVITY_TA.map(
        (_, activityIndex) =>
          getAlternateDayBirdForActivity(pakshaId, activityWeekday, column.yama, activityIndex) ?? "—",
      ).join(","),
    )
    .join("|");
}

/**
 * Thithi Schedule master table for the All chip.
 * Bird chips read this same list, so a change to the mapping or the display order shows up there too.
 * Headings are mapped once; this does not map them again.
 */
export function buildThithiScheduleAllChipSections(
  pakshaId: PakshaId,
  jamamColumns: readonly DaySchedulerJamamColumn[],
): ThithiScheduleAllChipSection[] {
  const groups: ThithiScheduleAllChipSection[] = [];
  const groupByMorning = new Map<string, ThithiScheduleAllChipSection>();

  for (const weekday of ALTERNATE_WEEKDAY_ORDER) {
    const groupKey = getAlternateGroupKey(pakshaId, weekday);
    if (!groupKey) continue;
    const activityWeekday = thithiScheduleActivityWeekday(pakshaId, weekday);
    const morningKey = morningActivityKey(pakshaId, activityWeekday, jamamColumns);
    const headings = thithiScheduleAllChipHeadings(
      pakshaId,
      getThithiHeadingsForScheduleWeekday(pakshaId, weekday) ?? [EMPTY_SCHEDULE_LABEL],
    );
    const existing = groupByMorning.get(morningKey);
    if (existing) {
      for (const heading of headings) {
        if (!existing.headings.some((item) => sameThithiName(item, heading))) {
          existing.headings.push(heading);
        }
      }
      continue;
    }
    const section: ThithiScheduleAllChipSection = {
      key: `${pakshaId}-${groupKey}-${morningKey}`,
      headings: [...headings],
      activityWeekday,
      weekday,
    };
    groupByMorning.set(morningKey, section);
    groups.push(section);
  }

  return orderThithiScheduleAllChipSections(groups);
}
