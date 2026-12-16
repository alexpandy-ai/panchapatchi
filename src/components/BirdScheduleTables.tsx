import { useLanguage } from "../context/LanguageContext";
import { BilingualText } from "./BilingualText";
import {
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

import { displayActivityBi, tamilAksharas } from "../utils/activityLabel";
import { activityTone } from "../utils/activityTone";
import { alternatePakshaSupportsNight } from "../utils/alternateCalculation";
import { patchiBilingual, pickBilingual, UI, type Bilingual } from "../utils/bilingual";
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
 * Each Thithi group is the first cell of its row; the five Jamam activities sit beside it.
 * The All chip keeps its own full-width headings. The activity data is the same list.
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
      <table className="bird-schedule__table bird-schedule__table--bird">
        <colgroup>
          <col className="bird-schedule__thithi-col" />
          {jamamColumns.map((column) => (
            <col key={column.yama} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="bird-schedule__thithi-head">
              <BilingualText text={UI.thithi} />
            </th>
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

/** Tamil activities stack one letter per line. English stays one upright word. */
function StackedActivityLabel({ text }: { text: Bilingual }) {
  const { language } = useLanguage();
  const label = pickBilingual(text, language);
  const letters = language === "ta" ? tamilAksharas(label) : [label];

  return (
    <span className="bird-schedule__activity-stack">
      {letters.map((letter, index) => (
        <span key={`${index}-${letter}`}>
          {index > 0 ? <br /> : null}
          <span className="bird-schedule__activity-letter">{letter}</span>
        </span>
      ))}
    </span>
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
    <tr>
      <th scope="row" className="bird-schedule__thithi">
        {headings.map((heading, index) => (
          <span key={`${heading.ta}-${heading.en}`}>
            {index > 0 ? <br /> : null}
            <span className="bird-schedule__thithi-name">
              <BilingualText text={heading} />
            </span>
          </span>
        ))}
      </th>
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
                <StackedActivityLabel text={displayActivityBi(activity)} />
              </button>
            ) : (
              <span className="bird-schedule__empty">—</span>
            )}
          </td>
        );
      })}
    </tr>
  );
}
