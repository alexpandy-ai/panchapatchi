import { useRef } from "react";

import { BilingualText } from "./BilingualText";
import {
  BirdNameLabel,
  ScheduleGroupHeadingRow,
  ScheduleJamamHeaderCell,
  ScheduleLayout,
  SchedulePeriodBlock,
} from "./BirdScheduleShared";
import { birdScheduleCellClass } from "./birdScheduleClasses";
import { useStickyTableHeads } from "./useStickyTableHeads";
import {
  isAlternateAntharaCellSelected,
  type AlternateAntharaSelection,
} from "./alternateAntharaSelection";

import { activityTone } from "../utils/activityTone";
import {
  alternatePakshaSupportsNight,
  ALTERNATE_NIGHT_ACTIVITY_TA,
  getAlternateDayBirdForActivity,
  getAlternateNightBirdForActivity,
} from "../utils/alternateCalculation";
import { activityBilingual, PANCHA_ACTIVITY_TA, UI } from "../utils/bilingual";
import type { DaySchedulerJamamColumn } from "../utils/daySchedulerJamam";
import type { PeriodId } from "../utils/jamam";
import type { PakshaId } from "../utils/paksha";
import {
  buildThithiScheduleAllChipSections,
  type ThithiScheduleAllChipSection,
} from "../utils/thithiScheduleAllChipSections";

interface AllBirdsScheduleTablesProps {
  jamamColumns: DaySchedulerJamamColumn[];
  pakshaId: PakshaId;
  antharaSelection: AlternateAntharaSelection | null;
  onOpenAnthara: (selection: AlternateAntharaSelection) => void;
  /** Narrow screens show one period. Ignored once the viewport is wide enough for both tables. */
  mobilePeriod: PeriodId;
  onMobilePeriod: (period: PeriodId) => void;
}

/** Row order of each period: the activity whose bird fills each row. */
const PERIOD_ACTIVITIES: Record<PeriodId, readonly string[]> = {
  day: PANCHA_ACTIVITY_TA,
  night: ALTERNATE_NIGHT_ACTIVITY_TA,
};

/**
 * Thithi Schedule → Schedule → All chip (Valarpirai or Theipirai): the all-birds table in the same visual
 * language as the individual bird tables — one full-width table for Day and one for Night, Thithi groups
 * in the master order, Jamam number and time in the column header, activity colours on every row.
 */
export function AllBirdsScheduleTables({
  jamamColumns,
  pakshaId,
  antharaSelection,
  onOpenAnthara,
  mobilePeriod,
  onMobilePeriod,
}: AllBirdsScheduleTablesProps) {
  const rootRef = useRef<HTMLElement>(null);
  const sections = buildThithiScheduleAllChipSections(pakshaId, jamamColumns);
  const periods: readonly PeriodId[] = alternatePakshaSupportsNight(pakshaId)
    ? ["day", "night"]
    : ["day"];
  const bothPeriods = periods.length > 1;
  useStickyTableHeads(rootRef, `${pakshaId}:${periods.join(",")}:${bothPeriods ? mobilePeriod : ""}`);

  return (
    <ScheduleLayout
      modifier="bird-schedule--all"
      rootRef={rootRef}
      mobilePeriod={bothPeriods ? mobilePeriod : undefined}
      onMobilePeriod={bothPeriods ? onMobilePeriod : undefined}
    >
      {periods.map((period) => (
        <SchedulePeriodBlock key={period} period={period}>
          <table className="bird-schedule__table">
            <colgroup>
              <col className="bird-schedule__activity-col" />
              {jamamColumns.map((column) => (
                <col key={column.yama} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="bird-schedule__corner">
                  <BilingualText text={UI.patchiActivity} />
                </th>
                {jamamColumns.map((column) => (
                  <ScheduleJamamHeaderCell key={column.yama} column={column} period={period} />
                ))}
              </tr>
            </thead>
            <tbody>
              {sections.map((section) => (
                <AllBirdsGroup
                  key={section.key}
                  section={section}
                  jamamColumns={jamamColumns}
                  pakshaId={pakshaId}
                  period={period}
                  antharaSelection={antharaSelection}
                  onOpenAnthara={onOpenAnthara}
                />
              ))}
            </tbody>
          </table>
        </SchedulePeriodBlock>
      ))}
    </ScheduleLayout>
  );
}

function AllBirdsGroup({
  section,
  jamamColumns,
  pakshaId,
  period,
  antharaSelection,
  onOpenAnthara,
}: Omit<AllBirdsScheduleTablesProps, "mobilePeriod" | "onMobilePeriod"> & {
  section: ThithiScheduleAllChipSection;
  period: PeriodId;
}) {
  const { activityWeekday, headings } = section;

  return (
    <>
      <ScheduleGroupHeadingRow headings={headings} colSpan={1 + jamamColumns.length} />
      {PERIOD_ACTIVITIES[period].map((activityTa, activityIndex) => {
        const tone = activityTone(activityTa);
        return (
          <tr key={activityTa}>
            <th scope="row" className={birdScheduleCellClass(tone, false, "bird-schedule__activity")}>
              <BilingualText text={activityBilingual(activityTa)} />
            </th>
            {jamamColumns.map((column) => {
              const bird =
                period === "day"
                  ? getAlternateDayBirdForActivity(pakshaId, activityWeekday, column.yama, activityIndex)
                  : getAlternateNightBirdForActivity(pakshaId, activityWeekday, column.yama, activityIndex);
              const isSelected = bird
                ? isAlternateAntharaCellSelected(
                    antharaSelection,
                    activityWeekday,
                    column.yama,
                    period,
                    bird,
                    activityTa,
                    section.key,
                  )
                : false;

              return (
                <td key={column.yama} className={birdScheduleCellClass(tone, isSelected)}>
                  {bird ? (
                    <button
                      type="button"
                      className="bird-schedule__btn"
                      aria-expanded={isSelected}
                      onClick={() =>
                        onOpenAnthara({
                          weekday: activityWeekday,
                          yama: column.yama,
                          period,
                          patchi: bird,
                          thozhil: activityTa,
                          sectionKey: section.key,
                        })
                      }
                    >
                      <BirdNameLabel bird={bird} />
                    </button>
                  ) : (
                    <span className="bird-schedule__empty">—</span>
                  )}
                </td>
              );
            })}
          </tr>
        );
      })}
    </>
  );
}
