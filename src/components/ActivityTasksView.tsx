import { useId, useState } from "react";
import {
  nextBirdAntharam,
  orderedTaskGroups,
  searchActivityTasks,
  taskGroupForActivity,
  tasksForActivity,
  type AntharamMatch,
} from "../utils/activityGuidance";
import { displayActivityBi } from "../utils/activityLabel";
import { activityTone } from "../utils/activityTone";
import {
  activityBilingual,
  bi,
  jamamBilingual,
  pickBilingual,
  UI,
  type Bilingual,
} from "../utils/bilingual";
import { formatTimeWithSeconds } from "../utils/jamam";
import type { GeoCoords } from "../utils/location";
import { placeInputValues } from "../utils/placeClock";
import { useLanguage } from "../context/LanguageContext";
import { useLocation } from "../context/LocationContext";
import { BilingualText } from "./BilingualText";
import type { HomeReading } from "./PatchiStatusView";
import "./ActivityTasksView.css";

export interface ActivityTasksViewProps {
  reading: HomeReading | null;
  moment: Date;
  live: boolean;
  onReturnToNow: () => void;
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

export function ActivityTasksView({
  reading,
  moment,
  live,
  onReturnToNow,
}: ActivityTasksViewProps) {
  const { language } = useLanguage();
  const { coords } = useLocation();
  const searchId = useId();
  const [query, setQuery] = useState("");

  const bird = reading?.bird ?? null;
  const nightThithi = reading?.nightThithi ?? null;
  const activeActivity = taskGroupForActivity(reading?.antharamActivity ?? null);
  const needle = query.trim();
  const hits = needle ? searchActivityTasks(needle) : null;
  const groups = orderedTaskGroups(activeActivity)
    .map((activity) => ({
      activity,
      current: activity === activeActivity,
      tasks: (hits ?? tasksForActivity(activity)).filter((task) => task.activity === activity),
    }))
    .filter((group) => group.tasks.length > 0);

  return (
    <section
      className="activity-tasks"
      data-live={live ? "true" : "false"}
      data-task-activity={activeActivity ?? ""}
      data-task-bird={bird ?? ""}
    >
      <div className="activity-tasks__livebar">
        <p className="activity-tasks__kicker">
          <BilingualText text={UI.activitiesByTime} />
        </p>
        <button
          type="button"
          className="activity-tasks__now-btn"
          aria-pressed={live}
          onClick={onReturnToNow}
        >
          <BilingualText text={UI.happeningNow} />
        </button>
      </div>
      <p className="activity-tasks__mode">
        <BilingualText text={live ? UI.liveClock : UI.previewClock} />
      </p>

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
              const next =
                bird && nightThithi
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
