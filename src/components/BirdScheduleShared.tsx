import type { ReactNode, RefObject } from "react";

import { BilingualText } from "./BilingualText";
import { useLanguage } from "../context/LanguageContext";
import {
  bi,
  jamamBilingual,
  patchiEmoji,
  patchiLabelBilingual,
  PERIOD_BI,
  pickBilingual,
  type Bilingual,
} from "../utils/bilingual";
import type { DaySchedulerJamamColumn } from "../utils/daySchedulerJamam";
import { jamamIndexForYama, type PeriodId } from "../utils/jamam";
import "./BirdScheduleTables.css";

/**
 * Pieces shared by every Thithi Schedule table: the individual bird tables (BirdScheduleTables) and the
 * All / Valarpirai / Theipirai tables (AllBirdsScheduleTables). Styling lives in BirdScheduleTables.css.
 */

const PERIOD_ICON: Record<PeriodId, string> = {
  day: "☀️",
  night: "🌙",
};

const PERIOD_TITLE: Record<PeriodId, { icon: string; label: Bilingual }> = {
  day: { icon: PERIOD_ICON.day, label: bi("பகல் அட்டவணை", "Day schedule") },
  night: { icon: PERIOD_ICON.night, label: bi("இரவு அட்டவணை", "Night schedule") },
};

const SCHEDULE_PERIODS = ["day", "night"] as const satisfies readonly PeriodId[];

/** The page block: optional centred title, then the Day and Night tables (side by side when wide enough). */
export function ScheduleLayout({
  title,
  modifier,
  rootRef,
  children,
  mobilePeriod,
  onMobilePeriod,
}: {
  title?: Bilingual;
  /** Extra class on the root; "bird-schedule--all" switches on the multi-bird table variant. */
  modifier?: string;
  rootRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
  /** On a narrow screen, show only this period. Desktop still renders both children. */
  mobilePeriod?: PeriodId;
  onMobilePeriod?: (period: PeriodId) => void;
}) {
  const showPeriodTabs = mobilePeriod !== undefined && onMobilePeriod !== undefined;

  return (
    <section
      ref={rootRef}
      className={modifier ? `bird-schedule ${modifier}` : "bird-schedule"}
      data-mobile-period={showPeriodTabs ? mobilePeriod : undefined}
    >
      {title ? (
        <h4 className="bird-schedule__title">
          <BilingualText text={title} />
        </h4>
      ) : null}
      {showPeriodTabs ? (
        <SchedulePeriodTabs period={mobilePeriod} onSelect={onMobilePeriod} />
      ) : null}
      <div className="bird-schedule__periods">{children}</div>
    </section>
  );
}

/** Day / Night switch shown on narrow screens only (see BirdScheduleTables.css). */
export function SchedulePeriodTabs({
  period,
  onSelect,
}: {
  period: PeriodId;
  onSelect: (period: PeriodId) => void;
}) {
  const { language } = useLanguage();
  const label = `${pickBilingual(PERIOD_BI.day, language)} / ${pickBilingual(PERIOD_BI.night, language)}`;

  return (
    <div className="bird-schedule__period-tabs" role="tablist" aria-label={label}>
      {SCHEDULE_PERIODS.map((id) => {
        const selected = period === id;
        const className = selected
          ? "bird-schedule__period-tab bird-schedule__period-tab--active"
          : "bird-schedule__period-tab";
        return (
          <button
            key={id}
            type="button"
            role="tab"
            className={className}
            aria-selected={selected}
            onClick={() => onSelect(id)}
          >
            <span className="bird-schedule__period-icon" aria-hidden="true">
              {PERIOD_ICON[id]}
            </span>
            <BilingualText text={PERIOD_BI[id]} />
          </button>
        );
      })}
    </div>
  );
}

/** One period (Day or Night): a heading above the table on desktop; the heading is hidden on a phone. */
export function SchedulePeriodBlock({ period, children }: { period: PeriodId; children: ReactNode }) {
  const title = PERIOD_TITLE[period];
  return (
    <div className={`bird-schedule__period bird-schedule__period--${period}`}>
      <h5 className="bird-schedule__period-title">
        <span className="bird-schedule__period-icon" aria-hidden="true">
          {title.icon}
        </span>
        <BilingualText text={title.label} />
      </h5>
      <div className="bird-schedule__frame">{children}</div>
    </div>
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

/** Column header: Jamam number over its time range. */
export function ScheduleJamamHeaderCell({
  column,
  period,
}: {
  column: DaySchedulerJamamColumn;
  period: PeriodId;
}) {
  const range = period === "day" ? column.dayTimeRange : column.nightTimeRange;
  return (
    <th scope="col" className="bird-schedule__jamam">
      <span className="bird-schedule__jamam-name">
        <BilingualText text={jamamBilingual(jamamIndexForYama(column.yama, period))} />
      </span>
      <span className="bird-schedule__time">
        <TimeRange range={range} />
      </span>
    </th>
  );
}

/** Full-width row naming one Thithi group, e.g. "Prathamai, Sashti, Ekadasi". */
export function ScheduleGroupHeadingRow({
  headings,
  colSpan,
}: {
  headings: readonly Bilingual[];
  colSpan: number;
}) {
  return (
    <tr className="bird-schedule__group">
      <th scope="colgroup" colSpan={colSpan}>
        {headings.map((heading, index) => (
          <span key={`${heading.ta}-${heading.en}`}>
            {index > 0 ? ", " : null}
            <BilingualText text={heading} />
          </span>
        ))}
      </th>
    </tr>
  );
}

/** Bird name plus its icon ("Crow 🐦"); the icon drops under the name when the column is narrow. */
export function BirdNameLabel({ bird }: { bird: string }) {
  const emoji = patchiEmoji(bird);
  return (
    <span className="bird-schedule__bird">
      <BilingualText text={patchiLabelBilingual(bird)} />
      {emoji ? (
        <>
          {" "}
          <span className="bird-schedule__bird-icon" aria-hidden="true">
            {emoji}
          </span>
        </>
      ) : null}
    </span>
  );
}
