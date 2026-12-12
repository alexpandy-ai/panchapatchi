import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useLocation } from "../context/LocationContext";
import {
  activityBilingual,
  patchiEmoji,
  patchiLabelBilingual,
  pickBilingual,
  UI,
  type Bilingual,
} from "../utils/bilingual";
import {
  advanceLookupClock,
  FIND_BIRD_ACTIVITIES,
  FIND_BIRD_MAX_STEP_MINUTES,
  findBirdByTime,
  findBirdRemainingLabel,
  findBirdStepLabel,
  isFindBirdActivity,
  parseClockInput,
  parseStepMinutes,
  type FindBirdActivity,
  type FindBirdInterval,
} from "../utils/findBirdByTime";
import { formatTime, formatTimeRange } from "../utils/jamam";
import type { GeoCoords } from "../utils/location";
import { formatClock, placeDateKey, placeInputInstant, withPlaceDate } from "../utils/placeClock";
import type { ThithiPatchiEntry } from "../utils/thithi";
import { BilingualText } from "./BilingualText";
import { InlineEmojiLabel } from "./InlineEmojiLabel";
import "./FindBirdByTimeCard.css";

interface FindBirdByTimeCardProps {
  /** Home's selected instant. Its place-local date is the lookup date. */
  selectedDateTime: Date;
  /** Pirai / Thithi currently shown on the Home block. Null while unresolved. */
  nightThithi: ThithiPatchiEntry | null;
  /** Called when the step crosses midnight, with the Home instant moved onto the new date. */
  onLookupDateChange: (next: Date) => void;
}

function intervalLabel(kind: "jamam" | "antharam", index: number | null): Bilingual {
  if (kind === "jamam") {
    return index === null ? UI.jamam : { ta: `ஜாமம் ${index}`, en: `Jamam ${index}` };
  }
  return index === null ? UI.antharaJamam : { ta: `அந்தரம் ${index}`, en: `Antharam ${index}` };
}

function BirdFace({ interval }: { interval: FindBirdInterval }) {
  switch (interval.status) {
    case "bird":
      return (
        <InlineEmojiLabel
          text={patchiLabelBilingual(interval.bird)}
          emoji={patchiEmoji(interval.bird)}
        />
      );
    case "unavailable":
      return <BilingualText text={UI.unavailable} />;
    default: {
      const unreachable: never = interval;
      return unreachable;
    }
  }
}

function IntervalResult({
  label,
  interval,
  coords,
}: {
  label: Bilingual;
  interval: FindBirdInterval;
  coords: GeoCoords | null;
}) {
  return (
    <article className="find-bird-card__result">
      <h3 className="find-bird-card__result-label">
        <BilingualText text={label} />
      </h3>
      <p className="find-bird-card__bird">
        <BirdFace interval={interval} />
      </p>
      {interval.start && interval.end ? (
        <p className="find-bird-card__range">{formatTimeRange(interval.start, interval.end, coords)}</p>
      ) : null}
    </article>
  );
}

/**
 * Lookup card under the Home block. Date, place, Pirai and Thithi stay on that block.
 * This card owns the lookup time, the activity and the step.
 */
export function FindBirdByTimeCard({
  selectedDateTime,
  nightThithi,
  onLookupDateChange,
}: FindBirdByTimeCardProps) {
  const { coords } = useLocation();
  const { language } = useLanguage();
  const timeId = useId();
  const activityId = useId();
  const stepId = useId();
  const timeEdited = useRef(false);
  const [timeInput, setTimeInput] = useState(() => formatClock(new Date(), coords));
  const [activity, setActivity] = useState<FindBirdActivity>("ஊண்");
  const [stepInput, setStepInput] = useState("30");

  useEffect(() => {
    if (timeEdited.current) return;
    setTimeInput(formatClock(new Date(), coords));
  }, [coords]);

  const dateKey = placeDateKey(selectedDateTime, coords);
  const parsedTime = parseClockInput(timeInput);
  const stepMinutes = parseStepMinutes(stepInput);

  const result = useMemo(() => {
    if (!parsedTime || !nightThithi) return null;
    return findBirdByTime({
      pakshaId: nightThithi.pakshaId,
      thithiNumber: nightThithi.thithiNumber,
      activity,
      moment: placeInputInstant(dateKey, parsedTime, coords),
      coords,
      nightThithi,
    });
  }, [activity, coords, dateKey, nightThithi, parsedTime]);

  function increment() {
    if (!parsedTime || stepMinutes === null) return;
    const next = advanceLookupClock({
      dateKey,
      time: parsedTime,
      stepMinutes,
      coords,
    });
    if (!next) return;
    timeEdited.current = true;
    setTimeInput(next.time);
    if (next.dateKey !== dateKey) {
      onLookupDateChange(withPlaceDate(selectedDateTime, next.dateKey, coords));
    }
  }

  const jamam = result?.jamam ?? { status: "unavailable" as const, start: null, end: null, index: null };
  const antharam =
    result?.antharam ?? { status: "unavailable" as const, start: null, end: null, index: null };
  const nextAntharam = result?.schedule === "ready" ? result.nextAntharam : null;

  return (
    <section className="find-bird-card" aria-labelledby="find-bird-card-title">
      <h2 id="find-bird-card-title" className="find-bird-card__title">
        <BilingualText text={UI.findBirdByTime} />
      </h2>
      <p className="find-bird-card__note">
        <BilingualText text={UI.findBirdUsesHome} />
      </p>

      <div className="find-bird-card__controls">
        <label className="find-bird-card__field" htmlFor={timeId}>
          <span>
            <BilingualText text={UI.time} />
          </span>
          <input
            id={timeId}
            className="find-bird-card__control"
            type="time"
            step={60}
            value={timeInput}
            aria-invalid={parsedTime === null || undefined}
            onChange={(event) => {
              timeEdited.current = true;
              setTimeInput(parseClockInput(event.target.value) ?? event.target.value);
            }}
          />
        </label>

        <label className="find-bird-card__field" htmlFor={activityId}>
          <span>
            <BilingualText text={UI.thozhil} />
          </span>
          <select
            id={activityId}
            className="find-bird-card__control"
            value={activity}
            onChange={(event) => {
              if (isFindBirdActivity(event.target.value)) setActivity(event.target.value);
            }}
          >
            {FIND_BIRD_ACTIVITIES.map((item) => (
              <option key={item} value={item}>
                {pickBilingual(activityBilingual(item), language)}
              </option>
            ))}
          </select>
        </label>

        <div className="find-bird-card__step">
          <label className="find-bird-card__field" htmlFor={stepId}>
            <span>
              <BilingualText text={UI.findBirdStep} />
            </span>
            <input
              id={stepId}
              className="find-bird-card__control"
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
                  increment();
                }
              }}
            />
          </label>
          <button
            type="button"
            className="find-bird-card__go"
            disabled={parsedTime === null || stepMinutes === null}
            onClick={increment}
          >
            <BilingualText text={findBirdStepLabel(stepMinutes)} />
          </button>
        </div>
      </div>

      <div className="find-bird-card__results" aria-live="polite">
        <IntervalResult label={intervalLabel("jamam", jamam.index)} interval={jamam} coords={coords} />
        <IntervalResult
          label={intervalLabel("antharam", antharam.index)}
          interval={antharam}
          coords={coords}
        />
        {nextAntharam ? (
          <article className="find-bird-card__result find-bird-card__result--next">
            <h3 className="find-bird-card__result-label">
              <BilingualText text={UI.nextAntharam} />
            </h3>
            <dl className="find-bird-card__facts">
              <div className="find-bird-card__fact">
                <dt>
                  <BilingualText text={UI.findBirdStarts} />
                </dt>
                <dd>{formatTime(nextAntharam.start, coords)}</dd>
              </div>
              <div className="find-bird-card__fact">
                <dt>
                  <BilingualText text={UI.findBirdRemaining} />
                </dt>
                <dd>
                  <BilingualText text={findBirdRemainingLabel(nextAntharam.remainingMs)} />
                </dd>
              </div>
              <div className="find-bird-card__fact">
                <dt>
                  <BilingualText text={UI.patchi} />
                </dt>
                <dd>
                  <BirdFace interval={nextAntharam.interval} />
                </dd>
              </div>
            </dl>
          </article>
        ) : null}
      </div>
    </section>
  );
}
