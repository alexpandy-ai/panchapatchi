import { BilingualText } from "./BilingualText";
import {
  isAlternateAntharaCellSelected,
  type AlternateAntharaSelection,
  type AlternatePatchiName,
} from "./alternateAntharaSelection";
import "./BirdScheduleTables.css";

import { displayActivityBi } from "../utils/activityLabel";
import { activityTone } from "../utils/activityTone";
import { alternatePakshaSupportsNight } from "../utils/alternateCalculation";
import { bi, jamamBilingual, patchiBilingual, type Bilingual } from "../utils/bilingual";
import type { DaySchedulerJamamColumn } from "../utils/daySchedulerJamam";
import { jamamIndexForYama } from "../utils/jamam";
import type { PeriodId } from "../utils/jamam";
import type { PakshaId } from "../utils/paksha";
import { thithiScheduleBirdActivity } from "../utils/thithiSchedule";
import { buildThithiScheduleAllChipSections } from "../utils/thithiScheduleAllChipSections";

const PERIOD_TITLE: Record<PeriodId, { icon: string; label: Bilingual }> = {
  day: { icon: "☀️", label: bi("பகல் அட்டவணை", "Day schedule") },
  night: { icon: "🌙", label: bi("இரவு அட்டவணை", "Night schedule") },
};

interface BirdScheduleTablesProps {
  jamamColumns: DaySchedulerJamamColumn[];
  pakshaId: PakshaId;
  bird: AlternatePatchiName;
  antharaSelection: AlternateAntharaSelection | null;
  onOpenAnthara: (selection: AlternateAntharaSelection) => void;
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
}: BirdScheduleTablesProps) {
  const periods: readonly PeriodId[] = alternatePakshaSupportsNight(pakshaId)
    ? ["day", "night"]
    : ["day"];

  return (
    <section className="bird-schedule">
      <h4 className="bird-schedule__title">
        <BilingualText text={patchiBilingual(bird)} />
      </h4>
      <div className="bird-schedule__periods">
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
      </div>
    </section>
  );
}

/** "06:20 – 08:44" as two parts that stay whole and wrap between them on a narrow column. */
function TimeRange({ range }: { range: string }) {
  const separator = range.indexOf("–");
  if (separator < 0) return <span className="bird-schedule__time-part">{range}</span>;
  return (
    <>
      <span className="bird-schedule__time-part">{range.slice(0, separator).trimEnd()}</span>{" "}
      <span className="bird-schedule__time-part">{range.slice(separator)}</span>
    </>
  );
}

function BirdSchedulePeriodTable({
  jamamColumns,
  pakshaId,
  period,
  bird,
  antharaSelection,
  onOpenAnthara,
}: BirdScheduleTablesProps & { period: PeriodId }) {
  const timeKey = period === "day" ? "dayTimeRange" : "nightTimeRange";
  const rows = buildThithiScheduleAllChipSections(pakshaId, jamamColumns);
  const title = PERIOD_TITLE[period];

  return (
    <div className={`bird-schedule__period bird-schedule__period--${period}`}>
      <h5 className="bird-schedule__period-title">
        <span className="bird-schedule__period-icon" aria-hidden="true">
          {title.icon}
        </span>
        <BilingualText text={title.label} />
      </h5>
      <div className="bird-schedule__frame">
        <table className="bird-schedule__table">
          <thead>
            <tr>
              {jamamColumns.map((column) => (
                <th key={column.yama} scope="col" className="bird-schedule__jamam">
                  <span className="bird-schedule__jamam-name">
                    <BilingualText text={jamamBilingual(jamamIndexForYama(column.yama, period))} />
                  </span>
                  <span className="bird-schedule__time">
                    <TimeRange range={column[timeKey]} />
                  </span>
                </th>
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
      </div>
    </div>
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
}: BirdScheduleTablesProps & {
  period: PeriodId;
  section: ReturnType<typeof buildThithiScheduleAllChipSections>[number];
}) {
  const { activityWeekday, headings } = section;

  return (
    <>
      <tr className="bird-schedule__group">
        <th scope="colgroup" colSpan={jamamColumns.length}>
          {headings.map((heading, index) => (
            <span key={`${heading.ta}-${heading.en}`}>
              {index > 0 ? ", " : null}
              <BilingualText text={heading} />
            </span>
          ))}
        </th>
      </tr>
      <tr>
        {jamamColumns.map((column) => {
          const activity = thithiScheduleBirdActivity(pakshaId, activityWeekday, column.yama, period, bird);
          const tone = activity ? activityTone(activity) : null;
          const isSelected = activity
            ? isAlternateAntharaCellSelected(antharaSelection, activityWeekday, column.yama, period, bird, activity)
            : false;
          const className = [
            "bird-schedule__cell",
            tone ? `bird-schedule__cell--${tone}` : "",
            isSelected ? "bird-schedule__cell--selected" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <td key={column.yama} className={className}>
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
