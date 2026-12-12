import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useLanguage, type AppLanguage } from "../context/LanguageContext";
import { useLocation } from "../context/LocationContext";
import {
  activityBilingual,
  patchiLabelBilingual,
  pickBilingual,
  UI,
  type Bilingual,
} from "../utils/bilingual";
import {
  FIND_BIRD_ACTIVITIES,
  FIND_BIRD_MAX_STEP_MINUTES,
  findBirdActivityLetter,
  findBirdByTime,
  findBirdRemainingLabel,
  findBirdStepLabel,
  findBirdStepNumber,
  firstGrapheme,
  insertLookupRow,
  isCurrentTimeRow,
  isFindBirdActivity,
  parseClockInput,
  parseStepMinutes,
  replaceLookupRow,
  rowDateKey,
  type FindBirdInterval,
  type FindBirdLookupRow,
} from "../utils/findBirdByTime";
import { formatTime, formatTimeRange } from "../utils/jamam";
import type { GeoCoords } from "../utils/location";
import { formatClock, placeDateKey, placeInputInstant } from "../utils/placeClock";
import type { ThithiPatchiEntry } from "../utils/thithi";
import { BilingualText } from "./BilingualText";
import "./FindBirdByTimeCard.css";

interface FindBirdByTimeCardProps {
  /** Home's selected instant. Its place-local date is day offset 0 for every row. */
  selectedDateTime: Date;
  /** Pirai / Thithi currently shown on the Home block. Null while unresolved. */
  nightThithi: ThithiPatchiEntry | null;
}

interface LookupRowModel extends FindBirdLookupRow {
  id: number;
}

const EMPTY_INTERVAL: FindBirdInterval = {
  status: "unavailable",
  start: null,
  end: null,
  index: null,
};

function intervalLabel(kind: "jamam" | "antharam", index: number | null): Bilingual {
  if (kind === "jamam") {
    return index === null ? UI.jamam : { ta: `ஜாமம் ${index}`, en: `Jamam ${index}` };
  }
  return index === null ? UI.antharaJamam : { ta: `அந்தரம் ${index}`, en: `Antharam ${index}` };
}

function intervalBirdName(interval: FindBirdInterval): Bilingual {
  switch (interval.status) {
    case "bird":
      return patchiLabelBilingual(interval.bird);
    case "unavailable":
      return UI.unavailable;
    default: {
      const unreachable: never = interval;
      return unreachable;
    }
  }
}

function ColumnLabel({ text, tone }: { text: Bilingual; tone: "time" | "activity" | "jamam" | "antharam" }) {
  const { language } = useLanguage();
  const full = pickBilingual(text, language);
  return (
    <span className={`find-bird-head__label find-bird-head__label--${tone}`} aria-label={full} title={full}>
      <span className="find-bird-head__full" aria-hidden="true">
        {full}
      </span>
      <span className="find-bird-head__short" aria-hidden="true">
        {firstGrapheme(full)}
      </span>
    </span>
  );
}

function BirdName({ name, caption }: { name: Bilingual; caption: string }) {
  const { language } = useLanguage();
  const full = pickBilingual(name, language);
  return (
    <span className="find-bird-row__bird" aria-label={`${caption} ${full}`} title={full}>
      <span className="find-bird-name__full" aria-hidden="true">
        {full}
      </span>
      <span className="find-bird-name__short" aria-hidden="true">
        {firstGrapheme(name.ta)}
      </span>
    </span>
  );
}

/**
 * Lookup rows above the Home status on this page. Date, place, Pirai and Thithi still come
 * from that shared selection. Each row owns its time and activity. The step is shared,
 * and its button inserts a new row below.
 */
export function FindBirdByTimeCard({ selectedDateTime, nightThithi }: FindBirdByTimeCardProps) {
  const { coords } = useLocation();
  const { language } = useLanguage();
  const stepId = useId();
  const listId = useId();
  const idRef = useRef(1);
  const pristine = useRef(true);
  const [now, setNow] = useState(() => new Date());
  const [stepInput, setStepInput] = useState("30");
  const [rows, setRows] = useState<LookupRowModel[]>(() => [
    { id: 1, time: formatClock(new Date(), null), activity: "ஊண்", dayOffset: 0 },
  ]);

  useEffect(() => {
    const tick = () => {
      const nextNow = new Date();
      setNow(nextNow);
      if (!pristine.current) return;
      const time = formatClock(nextNow, coords);
      setRows((current) => {
        if (current.length !== 1 || current[0].dayOffset !== 0 || current[0].time === time) return current;
        return [{ ...current[0], time }];
      });
    };
    tick();
    const timer = window.setInterval(tick, 5_000);
    return () => window.clearInterval(timer);
  }, [coords]);

  const homeDateKey = placeDateKey(selectedDateTime, coords);
  const stepMinutes = parseStepMinutes(stepInput);
  const stepLabel = findBirdStepLabel(stepMinutes);
  const timeCaption = pickBilingual(UI.time, language);
  const activityCaption = pickBilingual(UI.thozhil, language);
  const jamamCaption = pickBilingual(UI.jamam, language);
  const antharamCaption = pickBilingual(UI.antharaJamam, language);

  const lookups = useMemo(() => {
    return rows.map((row) => {
      const time = parseClockInput(row.time);
      if (!time || !nightThithi) return null;
      return findBirdByTime({
        pakshaId: nightThithi.pakshaId,
        thithiNumber: nightThithi.thithiNumber,
        activity: row.activity,
        moment: placeInputInstant(rowDateKey(homeDateKey, row), time, coords),
        coords,
        nightThithi,
      });
    });
  }, [coords, homeDateKey, nightThithi, rows]);

  function editRow(index: number, patch: Partial<Pick<FindBirdLookupRow, "time" | "activity">>) {
    pristine.current = false;
    setRows((current) => {
      const next = replaceLookupRow(current, index, patch);
      return next.map((row, rowIndex) => ({ ...row, id: current[rowIndex].id }));
    });
  }

  function incrementRow(index: number) {
    if (stepMinutes === null) return;
    pristine.current = false;
    setRows((current) => {
      const next = insertLookupRow(current, index, homeDateKey, stepMinutes, coords);
      if (!next) return current;
      const id = idRef.current + 1;
      idRef.current = id;
      return next.map((row, rowIndex) => {
        if (rowIndex === index + 1) return { ...row, id };
        const previous = rowIndex < index + 1 ? current[rowIndex] : current[rowIndex - 1];
        return { ...row, id: previous.id };
      });
    });
  }

  return (
    <section className="find-bird-card" aria-labelledby="find-bird-card-title">
      <h2 id="find-bird-card-title" className="find-bird-card__title">
        <BilingualText text={UI.findBirdByTime} />
      </h2>
      <p className="find-bird-card__note">
        <BilingualText text={UI.findBirdStepUnit} />
      </p>

      <div className="find-bird-line find-bird-head">
        <ColumnLabel text={UI.time} tone="time" />
        <ColumnLabel text={UI.thozhil} tone="activity" />
        <ColumnLabel text={UI.jamam} tone="jamam" />
        <ColumnLabel text={UI.antharaJamam} tone="antharam" />
        <label className="find-bird-step" htmlFor={stepId}>
          <span>
            <BilingualText text={UI.findBirdStep} />
          </span>
          <input
            id={stepId}
            className="find-bird-row__control find-bird-step__input"
            type="number"
            inputMode="numeric"
            min={1}
            max={FIND_BIRD_MAX_STEP_MINUTES}
            step={1}
            value={stepInput}
            aria-invalid={stepMinutes === null || undefined}
            onChange={(event) => setStepInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                incrementRow(rows.length - 1);
              }
            }}
          />
        </label>
      </div>

      <ol id={listId} className="find-bird-list" aria-live="polite">
        {rows.map((row, index) => {
          const result = lookups[index];
          const jamam = result?.jamam ?? EMPTY_INTERVAL;
          const antharam = result?.antharam ?? EMPTY_INTERVAL;
          const nextAntharam = result?.schedule === "ready" ? result.nextAntharam : null;
          const parsedTime = parseClockInput(row.time);
          const current = isCurrentTimeRow(row, homeDateKey, now, coords);
          const jamamName = intervalBirdName(jamam);
          const antharamName = intervalBirdName(antharam);
          const dateKey = rowDateKey(homeDateKey, row);
          const activityName = pickBilingual(activityBilingual(row.activity), language);
          const detailsLabel = [
            pickBilingual(intervalLabel("jamam", jamam.index), language),
            intervalRange(jamam, coords, language),
            pickBilingual(intervalLabel("antharam", antharam.index), language),
            intervalRange(antharam, coords, language),
            row.dayOffset !== 0 ? dateKey : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <li key={row.id} className="find-bird-entry">
              <div
                className={current ? "find-bird-line find-bird-row find-bird-row--now" : "find-bird-line find-bird-row"}
                aria-current={current ? "time" : undefined}
              >
                <input
                  className="find-bird-row__control"
                  type="time"
                  step={60}
                  value={parsedTime ?? row.time}
                  aria-label={`${timeCaption} ${row.time}`}
                  aria-invalid={parsedTime === null || undefined}
                  onChange={(event) => {
                    editRow(index, { time: parseClockInput(event.target.value) ?? event.target.value });
                  }}
                />
                <select
                  className="find-bird-row__control"
                  value={row.activity}
                  aria-label={`${activityCaption} ${activityName} ${row.time}`}
                  title={activityName}
                  onChange={(event) => {
                    if (isFindBirdActivity(event.target.value)) editRow(index, { activity: event.target.value });
                  }}
                >
                  {FIND_BIRD_ACTIVITIES.map((item) => {
                    const name = pickBilingual(activityBilingual(item), language);
                    return (
                      <option key={item} value={item} aria-label={name} title={name}>
                        {findBirdActivityLetter(item)}
                      </option>
                    );
                  })}
                </select>
                <BirdName name={jamamName} caption={jamamCaption} />
                <BirdName name={antharamName} caption={antharamCaption} />
                <button
                  type="button"
                  className="find-bird-row__go"
                  disabled={parsedTime === null || stepMinutes === null}
                  aria-label={`${pickBilingual(stepLabel, language)} ${row.time}`}
                  onClick={() => incrementRow(index)}
                >
                  {findBirdStepNumber(stepMinutes)}
                </button>
              </div>

              {nextAntharam ? (
                <p className="find-bird-next">
                  <BilingualText text={UI.nextAntharam} />
                  <span aria-hidden="true"> · </span>
                  <span>{formatTime(nextAntharam.start, coords)}</span>
                  <span aria-hidden="true"> · </span>
                  <BilingualText text={findBirdRemainingLabel(nextAntharam.remainingMs)} />
                  <span aria-hidden="true"> · </span>
                  <BilingualText text={intervalBirdName(nextAntharam.interval)} />
                </p>
              ) : null}

              <details className="find-bird-details">
                <summary aria-label={detailsLabel}>
                  <span className="find-bird-details__toggle" aria-hidden="true" />
                  {row.dayOffset !== 0 ? <span className="find-bird-details__date">{dateKey}</span> : null}
                </summary>
                <IntervalLine kind="jamam" interval={jamam} coords={coords} />
                <IntervalLine kind="antharam" interval={antharam} coords={coords} />
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function intervalRange(interval: FindBirdInterval, coords: GeoCoords | null, language: AppLanguage): string {
  if (interval.start && interval.end) return formatTimeRange(interval.start, interval.end, coords);
  return pickBilingual(UI.unavailable, language);
}

function IntervalLine({
  kind,
  interval,
  coords,
}: {
  kind: "jamam" | "antharam";
  interval: FindBirdInterval;
  coords: GeoCoords | null;
}) {
  return (
    <p>
      <BilingualText text={intervalLabel(kind, interval.index)} />
      {interval.start && interval.end ? (
        <span className="find-bird-details__time">{formatTimeRange(interval.start, interval.end, coords)}</span>
      ) : (
        <span className="find-bird-details__time">
          <BilingualText text={UI.unavailable} />
        </span>
      )}
    </p>
  );
}
