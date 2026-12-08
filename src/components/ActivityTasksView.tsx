import { useEffect, useId, useMemo, useState } from "react";
import {
  activityGuidance,
  activityGuidanceWakeDelay,
  nextBirdAntharam,
  orderedTaskGroups,
  searchActivityTasks,
  tasksForActivity,
  type ActivityGuidance,
  type AntharamMatch,
} from "../utils/activityGuidance";
import { displayActivityBi } from "../utils/activityLabel";
import { activityTone } from "../utils/activityTone";
import {
  activityBilingual,
  bi,
  jamamBilingual,
  patchiBilingual,
  pickBilingual,
  placeZoneNote,
  UI,
  PATCHI_ORDER,
  type Bilingual,
} from "../utils/bilingual";
import { formatTimeWithSeconds } from "../utils/jamam";
import type { GeoCoords } from "../utils/location";
import { placeInputInstant, placeInputValues, placeZoneLabel } from "../utils/placeClock";
import { getThithiPatchiEntryForThithiNumber } from "../utils/thithi";
import { PIRAI_NAMES, TD, UNNAMED_SECTOR } from "../thithiCalendar/labels";
import { useDailyThithi, type DailyThithiState } from "../thithiCalendar/useDailyThithi";
import { useLanguage } from "../context/LanguageContext";
import { useLocation } from "../context/LocationContext";
import { useNavigation } from "../context/NavigationContext";
import { BilingualText } from "./BilingualText";
import { PatchiFilterChips } from "./PatchiPickerBlock";
import "./ActivityTasksView.css";

const DATE_INPUT = /^\d{4}-\d{2}-\d{2}$/;
const TIME_INPUT = /^\d{2}:\d{2}/;

type BirdName = (typeof PATCHI_ORDER)[number];

function pendingLabel(daily: DailyThithiState | null): Bilingual | null {
  if (daily?.status === "ready") return null;
  if (daily == null || daily.status === "locating" || daily.status === "pending") return TD.computing;
  if (daily.status === "unnamed") return UNNAMED_SECTOR;
  if (daily.status === "outOfRange") return TD.outOfRangeShort;
  if (daily.status === "error") return TD.calculationFailed;
  const unreachable: never = daily;
  return unreachable;
}

function formatWindow(start: Date, end: Date, coords: GeoCoords | null): string {
  const startClock = formatTimeWithSeconds(start, coords);
  const endClock = formatTimeWithSeconds(end, coords);
  const startDate = placeInputValues(start, coords).date;
  const endDate = placeInputValues(end, coords).date;
  if (startDate === endDate) return `${startClock} – ${endClock}`;
  return `${startDate} ${startClock} – ${endDate} ${endClock}`;
}

function antharamLabel(index: number): Bilingual {
  return bi(`அந்தரம் ${index}`, `Antharam ${index}`);
}

function GuidanceFace({
  guide,
  coords,
}: {
  guide: ActivityGuidance;
  coords: GeoCoords | null;
}) {
  switch (guide.status) {
    case "noScheduleRow":
      return (
        <p className="activity-tasks__miss">
          <BilingualText text={UI.noDayData} />
        </p>
      );
    case "noActivity":
    case "ready":
      return (
        <>
          <p className="activity-tasks__bird">
            <BilingualText text={patchiBilingual(guide.bird)} />
          </p>
          <p className="activity-tasks__activity">
            <BilingualText
              text={guide.activity ? activityBilingual(guide.activity) : UI.unavailable}
            />
          </p>
          <p className="activity-tasks__window">
            <BilingualText text={jamamBilingual(guide.jamamIndex)} block={false} />
            {" · "}
            <BilingualText text={antharamLabel(guide.antharamIndex)} block={false} />
            {" · "}
            <span>{formatWindow(guide.start, guide.end, coords)}</span>
          </p>
          {guide.rulingBird ? (
            <p className="activity-tasks__ruling">
              <BilingualText text={UI.rulingBirdInAntharam} block={false} />
              {": "}
              <BilingualText text={patchiBilingual(guide.rulingBird)} block={false} />
            </p>
          ) : null}
        </>
      );
    default: {
      const unreachable: never = guide;
      return unreachable;
    }
  }
}

function NextAntharamLine({
  match,
  coords,
}: {
  match: AntharamMatch | null;
  coords: GeoCoords | null;
}) {
  if (!match) {
    return (
      <p>
        <BilingualText text={UI.noNextAntharam} />
      </p>
    );
  }
  return (
    <p>
      <BilingualText text={UI.nextAntharam} block={false} />
      {": "}
      <BilingualText text={jamamBilingual(match.jamamIndex)} block={false} />
      {" · "}
      <BilingualText text={antharamLabel(match.antharamIndex)} block={false} />
      {" · "}
      <span>{formatWindow(match.start, match.end, coords)}</span>
      {match.current ? (
        <>
          {" · "}
          <BilingualText text={UI.happeningNow} block={false} />
        </>
      ) : null}
    </p>
  );
}

export function ActivityTasksView() {
  const { language } = useLanguage();
  const { coords } = useLocation();
  const { myPatchi } = useNavigation();
  const searchId = useId();
  const lat = coords?.lat ?? null;
  const lng = coords?.lng ?? null;

  const [bird, setBird] = useState<BirdName>(() => (myPatchi === "all" ? PATCHI_ORDER[0] : myPatchi));
  const [live, setLive] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const [preview, setPreview] = useState<Date | null>(null);
  const [query, setQuery] = useState("");

  const moment = live ? now : (preview ?? now);
  const { daily } = useDailyThithi(moment);
  const pakshaId = daily?.status === "ready" ? daily.selection.pakshaId : null;
  const thithiNumber = daily?.status === "ready" ? daily.selection.thithiNumber : null;
  const nightThithi = useMemo(
    () =>
      pakshaId && thithiNumber !== null
        ? getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber)
        : null,
    [pakshaId, thithiNumber],
  );

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    let timer = 0;
    const place = lat !== null && lng !== null ? { lat, lng } : null;

    const arm = (instant: Date) => {
      const guide = nightThithi
        ? activityGuidance({
            pakshaId: nightThithi.pakshaId,
            thithiNumber: nightThithi.thithiNumber,
            bird,
            moment: instant,
            coords: place,
            nightThithi,
          })
        : null;
      const end = guide && guide.status !== "noScheduleRow" ? guide.end : null;
      timer = window.setTimeout(() => {
        if (cancelled) return;
        const nextNow = new Date();
        setNow(nextNow);
        arm(nextNow);
      }, activityGuidanceWakeDelay(end, instant));
    };

    arm(new Date());
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [live, bird, lat, lng, nightThithi]);

  const shown = placeInputValues(moment, coords);
  const [draft, setDraft] = useState<{ date: string; time: string } | null>(null);
  const draftDate = draft?.date ?? shown.date;
  const draftTime = draft?.time ?? shown.time;

  const guide = useMemo(() => {
    if (!nightThithi) return null;
    return activityGuidance({
      pakshaId: nightThithi.pakshaId,
      thithiNumber: nightThithi.thithiNumber,
      bird,
      moment,
      coords,
      nightThithi,
    });
  }, [bird, coords, moment, nightThithi]);

  const activeActivity = guide?.status === "ready" ? guide.activity : null;
  const needle = query.trim();
  const hits = needle ? searchActivityTasks(needle) : null;
  const groups = orderedTaskGroups(activeActivity)
    .map((activity) => ({
      activity,
      current: activity === activeActivity,
      tasks: (hits ?? tasksForActivity(activity)).filter((task) => task.activity === activity),
    }))
    .filter((group) => group.tasks.length > 0);

  const zone = placeZoneLabel(coords, moment);
  const waiting = pendingLabel(daily ?? null);

  function applyPreview(dateKey: string, timeValue: string) {
    if (!DATE_INPUT.test(dateKey) || !TIME_INPUT.test(timeValue)) return;
    setLive(false);
    setPreview(placeInputInstant(dateKey, timeValue.slice(0, 5), coords));
  }

  function returnToNow() {
    setDraft(null);
    setPreview(null);
    setLive(true);
    setNow(new Date());
  }

  return (
    <section className="activity-tasks" data-live={live ? "true" : "false"}>
      <p className="activity-tasks__kicker">
        <BilingualText text={UI.activitiesByTime} />
      </p>
      {zone ? (
        <p className="place-zone-note">
          <BilingualText text={placeZoneNote(zone)} />
        </p>
      ) : null}

      <div className="activity-tasks__controls">
        <PatchiFilterChips
          selected={bird}
          includeAll={false}
          ariaLabel={`${UI.selectOurPatchi.ta} ${UI.selectOurPatchi.en}`}
          onSelect={(next) => {
            if (next !== "all") setBird(next);
          }}
        />
        <div className="activity-tasks__when">
          <label className="activity-tasks__field">
            <BilingualText text={UI.date} />
            <input
              type="date"
              value={draftDate}
              aria-label={pickBilingual(UI.date, language)}
              onFocus={() => setDraft((current) => current ?? { date: shown.date, time: shown.time })}
              onBlur={() => setDraft(null)}
              onChange={(event) => {
                const nextDate = event.target.value;
                setDraft({ date: nextDate, time: draftTime });
                applyPreview(nextDate, draftTime);
              }}
            />
          </label>
          <label className="activity-tasks__field">
            <BilingualText text={UI.time} />
            <input
              type="time"
              value={draftTime}
              aria-label={pickBilingual(UI.time, language)}
              onFocus={() => setDraft((current) => current ?? { date: shown.date, time: shown.time })}
              onBlur={() => setDraft(null)}
              onChange={(event) => {
                const nextTime = event.target.value;
                setDraft({ date: draftDate, time: nextTime });
                applyPreview(draftDate, nextTime);
              }}
            />
          </label>
          <button
            type="button"
            className="activity-tasks__now-btn"
            aria-pressed={live}
            onClick={returnToNow}
          >
            <BilingualText text={UI.happeningNow} />
          </button>
        </div>
        <p className="activity-tasks__mode">
          <BilingualText text={live ? UI.liveClock : UI.previewClock} />
        </p>
      </div>

      <div
        className="activity-tasks__summary"
        role="status"
        aria-live="polite"
        data-activity={activeActivity ?? ""}
        data-start={guide && guide.status !== "noScheduleRow" ? guide.start.toISOString() : ""}
        data-end={guide && guide.status !== "noScheduleRow" ? guide.end.toISOString() : ""}
      >
        {nightThithi ? (
          <p className="activity-tasks__context">
            <BilingualText text={PIRAI_NAMES[nightThithi.pakshaId]} block={false} />
            {" · "}
            <BilingualText text={nightThithi.thithi} block={false} />
          </p>
        ) : waiting ? (
          <p className="activity-tasks__context">
            <BilingualText text={waiting} />
          </p>
        ) : null}
        {guide ? <GuidanceFace guide={guide} coords={coords} /> : null}
      </div>

      <div className="activity-tasks__search">
        <label className="activity-tasks__search-label" htmlFor={searchId}>
          <BilingualText text={UI.taskSearch} />
        </label>
        <input
          id={searchId}
          type="search"
          value={query}
          placeholder={pickBilingual(UI.taskSearchPlaceholder, language)}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {hits ? (
        hits.length === 0 ? (
          <p className="activity-tasks__empty">
            <BilingualText text={UI.noMatchingTask} />
          </p>
        ) : (
          <div className="activity-tasks__hits">
            {hits.map((hit) => {
              const next = nightThithi
                ? nextBirdAntharam(
                    {
                      pakshaId: nightThithi.pakshaId,
                      thithiNumber: nightThithi.thithiNumber,
                      bird,
                      moment,
                      coords,
                      nightThithi,
                    },
                    hit.activity,
                  )
                : null;
              return (
                <article key={hit.id} className="activity-tasks__hit">
                  <h3>
                    <BilingualText text={hit.label} />
                  </h3>
                  <p>
                    <BilingualText text={UI.assignedActivity} block={false} />
                    {": "}
                    <BilingualText text={displayActivityBi(hit.activity)} block={false} />
                  </p>
                  {nightThithi ? <NextAntharamLine match={next} coords={coords} /> : null}
                </article>
              );
            })}
          </div>
        )
      ) : null}

      <div className="activity-tasks__groups">
        {groups.map((group) => (
          <section
            key={group.activity}
            className={
              group.current
                ? "activity-tasks__group activity-tasks__group--now"
                : "activity-tasks__group"
            }
            data-tone={activityTone(group.activity) ?? undefined}
            data-current={group.current ? "true" : "false"}
          >
            <h2 className="activity-tasks__heading">
              <BilingualText text={activityBilingual(group.activity)} />
              {group.current ? (
                <span className="activity-tasks__badge">
                  <BilingualText text={UI.happeningNow} />
                </span>
              ) : null}
            </h2>
            <ul className="activity-tasks__list">
              {group.tasks.map((task) => (
                <li key={task.id}>
                  <BilingualText text={task.label} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
