import { BilingualText } from "./BilingualText";
import {
  ScheduleGroupHeadingRow,
  ScheduleJamamHeaderCell,
  ScheduleLayout,
  SchedulePeriodBlock,
} from "./BirdScheduleShared";
import { birdScheduleCellClass } from "./birdScheduleClasses";
import {
  isAlternateAntharaCellSelected,
  type AlternateAntharaSelection,
  type AlternatePatchiName,
} from "./alternateAntharaSelection";

import { displayActivityBi } from "../utils/activityLabel";
import { activityTone } from "../utils/activityTone";
import { alternatePakshaSupportsNight } from "../utils/alternateCalculation";
import { patchiBilingual } from "../utils/bilingual";
import type { DaySchedulerJamamColumn } from "../utils/daySchedulerJamam";
import type { PeriodId } from "../utils/jamam";
import type { PakshaId } from "../utils/paksha";
import { thithiScheduleBirdActivity } from "../utils/thithiSchedule";
import { buildThithiScheduleAllChipSections } from "../utils/thithiScheduleAllChipSections";

interface BirdScheduleTablesProps {
  jamamColumns: DaySchedulerJamamColumn[];
  pakshaId: PakshaId;
  bird: AlternatePatchiName;
  antharaSelection: AlternateAntharaSelection | null;
  onOpenAnthara: (selection: AlternateAntharaSelection) => void;
  /** Narrow screens show one period. Ignored once the viewport is wide enough for both tables. */
  mobilePeriod: PeriodId;
  onMobilePeriod: (period: PeriodId) => void;
}

/**
 * Thithi Schedule → Schedule → one bird: full-width Day and Night tables.
 * Rows are the All chip sections, so the thithi order and each bird's activities follow that master table.
 */
export function BirdScheduleTables({
  jamamColumns,
  pakshaId,
  bird,
  antharaSelection,
  onOpenAnthara,
  mobilePeriod,
  onMobilePeriod,
}: BirdScheduleTablesProps) {
  const periods: readonly PeriodId[] = alternatePakshaSupportsNight(pakshaId)
    ? ["day", "night"]
    : ["day"];
  const bothPeriods = periods.length > 1;

  return (
    <ScheduleLayout
      title={patchiBilingual(bird)}
      mobilePeriod={bothPeriods ? mobilePeriod : undefined}
      onMobilePeriod={bothPeriods ? onMobilePeriod : undefined}
    >
      {periods.map((period) => (
        <BirdSchedulePeriodTable
          key={period}
          jamamColumns={jamamColumns}
          pakshaId={pakshaId}
          period={period}
          bird={bird}
          antharaSelection={antharaSelection}
          onOpenAnthara={onOpenAnthara}
        />
      ))}
    </ScheduleLayout>
  );
}

function BirdSchedulePeriodTable({
  jamamColumns,
  pakshaId,
  period,
  bird,
  antharaSelection,
  onOpenAnthara,
}: Omit<BirdScheduleTablesProps, "mobilePeriod" | "onMobilePeriod"> & { period: PeriodId }) {
  const rows = buildThithiScheduleAllChipSections(pakshaId, jamamColumns);

  return (
    <SchedulePeriodBlock period={period}>
      <table className="bird-schedule__table">
        <thead>
          <tr>
            {jamamColumns.map((column) => (
              <ScheduleJamamHeaderCell key={column.yama} column={column} period={period} />
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((section) => (
            <BirdScheduleGroup
              key={section.key}
              section={section}
              jamamColumns={jamamColumns}
              pakshaId={pakshaId}
              period={period}
              bird={bird}
              antharaSelection={antharaSelection}
              onOpenAnthara={onOpenAnthara}
            />
          ))}
        </tbody>
      </table>
    </SchedulePeriodBlock>
  );
}

function BirdScheduleGroup({
  section,
  jamamColumns,
  pakshaId,
  period,
  bird,
  antharaSelection,
  onOpenAnthara,
}: Omit<BirdScheduleTablesProps, "mobilePeriod" | "onMobilePeriod"> & {
  period: PeriodId;
  section: ReturnType<typeof buildThithiScheduleAllChipSections>[number];
}) {
  const { activityWeekday, headings } = section;

  return (
    <>
      <ScheduleGroupHeadingRow headings={headings} colSpan={jamamColumns.length} />
      <tr>
        {jamamColumns.map((column) => {
          const activity = thithiScheduleBirdActivity(pakshaId, activityWeekday, column.yama, period, bird);
          const tone = activity ? activityTone(activity) : null;
          const isSelected = activity
            ? isAlternateAntharaCellSelected(antharaSelection, activityWeekday, column.yama, period, bird, activity)
            : false;

          return (
            <td key={column.yama} className={birdScheduleCellClass(tone, isSelected)}>
              {activity ? (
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
                      thozhil: activity,
                    })
                  }
                >
                  <BilingualText text={displayActivityBi(activity)} />
                </button>
              ) : (
                <span className="bird-schedule__empty">—</span>
              )}
            </td>
          );
        })}
      </tr>
    </>
  );
}
