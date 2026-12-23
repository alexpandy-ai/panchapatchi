import { useEffect, useMemo, useRef, useState } from "react";

import { BilingualText } from "./BilingualText";
import {
  BirdNameLabel,
  ScheduleGroupHeadingRow,
  ScheduleJamamHeaderCell,
  SchedulePeriodBlock,
  SchedulePeriodTabs,
} from "./BirdScheduleShared";
import { birdScheduleCellClass } from "./birdScheduleClasses";
import { JamamAntharaDialog } from "./JamamAntharaDialog";
import {
  isAlternateAntharaCellSelected,
  type AlternateAntharaSelection,
  type AlternatePatchiName,
} from "./alternateAntharaSelection";
import { useStickyTableHeads } from "./useStickyTableHeads";
import { useLocation } from "../context/LocationContext";

import { activityTone } from "../utils/activityTone";
import {
  alternatePakshaSupportsNight,
  ALTERNATE_ANTHARA_SEGMENT_COUNT,
  ALTERNATE_NIGHT_ACTIVITY_TA,
  getAlternateDayBirdForActivity,
  getAlternateGroupKey,
  getAlternateNightBirdForActivity,
} from "../utils/alternateCalculation";
import { buildJamamAntharaClick } from "../utils/anthara";
import {
  activityBilingual,
  bi,
  PANCHA_ACTIVITY_TA,
  patchiBilingual,
  UI,
  type Bilingual,
} from "../utils/bilingual";
import {
  buildDaySchedulerJamamColumns,
  daySchedulerJamamSlots,
  type DaySchedulerJamamColumn,
} from "../utils/daySchedulerJamam";
import {
  getJamamState,
  jamamIndexForYama,
  schedulePeriodSelection,
  type PeriodId,
} from "../utils/jamam";
import type { PakshaId } from "../utils/paksha";
import { masterActivityWeekday } from "../utils/scheduleMaster";
import {
  getThithiHeadingsForScheduleWeekday,
  getThithiPatchiEntryForDate,
  getThithiPatchiEntryForThithiNumber,
  logAntharaThithiDebug,
  type ThithiPatchiEntry,
} from "../utils/thithi";
import {
  thithiScheduleActivityWeekday,
  thithiScheduleEatingRowWeekdays,
} from "../utils/thithiSchedule";
import { useDailyThithi } from "../thithiCalendar/useDailyThithi";

const EMPTY_SCHEDULE_LABEL: Bilingual = bi("—", "—");

const PERIOD_ACTIVITIES: Record<PeriodId, readonly string[]> = {
  day: PANCHA_ACTIVITY_TA,
  night: ALTERNATE_NIGHT_ACTIVITY_TA,
};

interface EatingSection {
  key: string;
  headings: Bilingual[];
  activityWeekday: number;
  weekday: number;
  period: PeriodId;
}

interface PatchiEatingScheduleTablesProps {
  pakshaId: PakshaId;
  birds: readonly AlternatePatchiName[];
  selectedDateTime: Date;
  /** All chip hides the eating-row Thithi names; a single bird keeps them. */
  showGroupHeadings: boolean;
}

/**
 * Patchi Schedule tables in the Thithi Schedule visual language. Each bird still uses the Schedule
 * row where it eats in Jamam 1 of Day and of Night; only the table chrome, colours and layout change.
 */
export function PatchiEatingScheduleTables({
  pakshaId,
  birds,
  selectedDateTime,
  showGroupHeadings,
}: PatchiEatingScheduleTablesProps) {
  const { coords } = useLocation();
  const rootRef = useRef<HTMLElement>(null);
  const [chosenPeriod, setChosenPeriod] = useState<PeriodId | null>(null);
  const jamamColumns = useMemo(
    () => buildDaySchedulerJamamColumns(selectedDateTime, coords),
    [selectedDateTime, coords],
  );
  const { daily } = useDailyThithi(selectedDateTime);
  const dailySelection = daily?.status === "ready" ? daily.selection : null;
  const nightThithi = useMemo(
    () =>
      dailySelection
        ? getThithiPatchiEntryForThithiNumber(dailySelection.pakshaId, dailySelection.thithiNumber)
        : undefined,
    [dailySelection],
  );
  const periods = useMemo<readonly PeriodId[]>(
    () => (alternatePakshaSupportsNight(pakshaId) ? ["day", "night"] : ["day"]),
    [pakshaId],
  );
  const bothPeriods = periods.length > 1;
  const mobilePeriod = schedulePeriodSelection(
    getJamamState(selectedDateTime, coords).jamamIndex,
    chosenPeriod,
  );

  useStickyTableHeads(
    rootRef,
    `${pakshaId}:${birds.join(",")}:${showGroupHeadings}:${bothPeriods ? mobilePeriod : ""}`,
  );

  return (
    <section
      ref={rootRef}
      className="bird-schedule bird-schedule--all"
      data-mobile-period={bothPeriods ? mobilePeriod : undefined}
    >
      {bothPeriods ? (
        <SchedulePeriodTabs period={mobilePeriod} onSelect={setChosenPeriod} />
      ) : null}
      {birds.map((bird) => (
        <PatchiEatingBirdTables
          key={bird}
          pakshaId={pakshaId}
          bird={bird}
          jamamColumns={jamamColumns}
          selectedDateTime={selectedDateTime}
          nightThithi={nightThithi}
          periods={periods}
          showGroupHeadings={showGroupHeadings}
        />
      ))}
    </section>
  );
}

function PatchiEatingBirdTables({
  pakshaId,
  bird,
  jamamColumns,
  selectedDateTime,
  nightThithi,
  periods,
  showGroupHeadings,
}: {
  pakshaId: PakshaId;
  bird: AlternatePatchiName;
  jamamColumns: DaySchedulerJamamColumn[];
  selectedDateTime: Date;
  nightThithi?: ThithiPatchiEntry;
  periods: readonly PeriodId[];
  showGroupHeadings: boolean;
}) {
  const { coords } = useLocation();
  const [antharaSelection, setAntharaSelection] = useState<AlternateAntharaSelection | null>(
    null,
  );
  const sections = useMemo(
    () => eatingSectionsForBird(pakshaId, bird, periods),
    [pakshaId, bird, periods],
  );
  const allJamamSlots = useMemo(() => daySchedulerJamamSlots(jamamColumns), [jamamColumns]);
  const jamamSlot = useMemo(() => {
    if (!antharaSelection) return null;
    const index = jamamIndexForYama(antharaSelection.yama, antharaSelection.period);
    return allJamamSlots.find((slot) => slot.index === index) ?? null;
  }, [allJamamSlots, antharaSelection]);
  const antharaClick = useMemo(() => {
    if (!antharaSelection || !jamamSlot) return null;
    return buildJamamAntharaClick({
      period: antharaSelection.period,
      pakshaId,
      weekday: antharaSelection.weekday,
      jamamInstant: jamamSlot.start,
      coords,
      allJamamSlots,
      nightThithi,
      activityWeekdayOf: masterActivityWeekday,
    });
  }, [allJamamSlots, antharaSelection, coords, jamamSlot, nightThithi, pakshaId]);
  const nextMorningContext = antharaClick?.matrixOptions?.nextMorningThithiContext ?? null;

  useEffect(() => {
    if (!antharaSelection || !jamamSlot) return;
    if (antharaSelection.period === "day") {
      const originalThithi = getThithiPatchiEntryForDate(selectedDateTime, pakshaId);
      logAntharaThithiDebug({
        selectedJamamType: "day",
        originalDate: selectedDateTime,
        originalThithi,
        nextMorningDate: null,
        nextMorningThithi: null,
        finalActivity: antharaSelection.thozhil,
      });
      return;
    }
    if (!nextMorningContext) return;
    logAntharaThithiDebug({
      selectedJamamType: "night",
      originalDate: nextMorningContext.originalDate,
      originalThithi: nextMorningContext.originalThithi,
      nextMorningDate: nextMorningContext.nextMorningDate,
      nextMorningThithi: nextMorningContext.nextMorningThithi,
      finalActivity: antharaSelection.thozhil,
    });
  }, [antharaSelection, jamamSlot, nextMorningContext, pakshaId, selectedDateTime]);

  return (
    <div className="patchi-schedule-bird">
      <h4 className="bird-schedule__title">
        <BilingualText text={patchiBilingual(bird)} />
      </h4>
      <div className="bird-schedule__periods">
        {periods.map((period) => {
          const section = sections.find((item) => item.period === period);
          if (!section) return null;
          return (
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
                  {showGroupHeadings ? (
                    <ScheduleGroupHeadingRow
                      headings={section.headings}
                      colSpan={1 + jamamColumns.length}
                    />
                  ) : null}
                  {PERIOD_ACTIVITIES[period].map((activityTa, activityIndex) => {
                    const tone = activityTone(activityTa);
                    return (
                      <tr key={activityTa}>
                        <th
                          scope="row"
                          className={birdScheduleCellClass(tone, false, "bird-schedule__activity")}
                        >
                          <BilingualText text={activityBilingual(activityTa)} />
                        </th>
                        {jamamColumns.map((column) => {
                          const cellBird = birdForActivity(
                            pakshaId,
                            section.activityWeekday,
                            column.yama,
                            activityIndex,
                            period,
                          );
                          const isSelected = cellBird
                            ? isAlternateAntharaCellSelected(
                                antharaSelection,
                                section.activityWeekday,
                                column.yama,
                                period,
                                cellBird,
                                activityTa,
                                section.key,
                              )
                            : false;

                          return (
                            <td
                              key={column.yama}
                              className={birdScheduleCellClass(tone, isSelected)}
                            >
                              {cellBird ? (
                                <button
                                  type="button"
                                  className="bird-schedule__btn"
                                  aria-expanded={isSelected}
                                  onClick={() =>
                                    setAntharaSelection({
                                      weekday: section.activityWeekday,
                                      yama: column.yama,
                                      period,
                                      patchi: cellBird,
                                      thozhil: activityTa,
                                      sectionKey: section.key,
                                    })
                                  }
                                >
                                  <BirdNameLabel bird={cellBird} />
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
                </tbody>
              </table>
            </SchedulePeriodBlock>
          );
        })}
      </div>
      {antharaClick && antharaSelection && jamamSlot ? (
        <JamamAntharaDialog
          open
          jamamSlot={jamamSlot}
          getActivitySlots={antharaClick.getActivitySlots}
          highlightPatchi={antharaSelection.patchi}
          highlightThozhil={antharaSelection.thozhil}
          onClose={() => setAntharaSelection(null)}
          coords={coords}
          jamamSlots={allJamamSlots}
          segmentCount={ALTERNATE_ANTHARA_SEGMENT_COUNT}
          matrixOptions={antharaClick.matrixOptions}
        />
      ) : null}
    </div>
  );
}

function eatingSectionsForBird(
  pakshaId: PakshaId,
  bird: AlternatePatchiName,
  periods: readonly PeriodId[],
): EatingSection[] {
  if (pakshaId !== "valarpirai" && pakshaId !== "theipirai") return [];
  const rows = thithiScheduleEatingRowWeekdays(pakshaId, bird);
  return periods.flatMap((period) => {
    const weekday = rows[period];
    const groupKey = weekday === null ? null : getAlternateGroupKey(pakshaId, weekday);
    if (weekday === null || !groupKey) return [];
    return [
      {
        key: `${pakshaId}-${groupKey}-${period}`,
        headings: [...(getThithiHeadingsForScheduleWeekday(pakshaId, weekday) ?? [EMPTY_SCHEDULE_LABEL])],
        activityWeekday: thithiScheduleActivityWeekday(pakshaId, weekday),
        weekday,
        period,
      },
    ];
  });
}

function birdForActivity(
  pakshaId: PakshaId,
  activityWeekday: number,
  yama: number,
  activityIndex: number,
  period: PeriodId,
): AlternatePatchiName | null {
  switch (period) {
    case "day":
      return getAlternateDayBirdForActivity(pakshaId, activityWeekday, yama, activityIndex);
    case "night":
      return getAlternateNightBirdForActivity(pakshaId, activityWeekday, yama, activityIndex);
    default: {
      const exhaustive: never = period;
      return exhaustive;
    }
  }
}
