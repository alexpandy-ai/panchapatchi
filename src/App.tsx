import { useEffect, useState } from "react";
import {
  AppMenu,
  HomeNavButton,
  LanguageToggleButton,
  LocationDetectButton,
  RefreshPageButton,
  viewTitle,
} from "./components/AppMenu";
import { BilingualText } from "./components/BilingualText";
import { useHomeSelection } from "./context/HomeSelectionContext";
import { useNavigation } from "./context/NavigationContext";
import { DateTimeCard } from "./components/DateTimeCard";
import { DaysView, PatchiDetailsSection } from "./components/DaysView";
import { ThithiDetailsView } from "./components/ThithiDetailsView";
import { ThithiScheduleView } from "./components/ThithiScheduleView";
import { FindPatchiView, type FindPatchiQuery } from "./components/FindPatchiView";
import { PatchiStatusView, type HomeReading } from "./components/PatchiStatusView";
import { ActivityTasksView } from "./components/ActivityTasksView";
import { FindBirdByTimeCard } from "./components/FindBirdByTimeCard";
import { LoginView } from "./components/LoginView";
import { SunriseView } from "./components/SunriseView";
import { TimeTableView } from "./components/TimeTableView";
import { useLocation } from "./context/LocationContext";
import { activityGuidanceWakeDelay } from "./utils/activityGuidance";
import { placeZoneNote, UI } from "./utils/bilingual";
import { placeZoneLabel } from "./utils/placeClock";
import "./index.css";

const PREVIEW_GAP_MS = 15_000;

const DATETIME_CARD_HIDDEN = [
  "schedule",
  "thithiSchedule",
  "days",
  "patchiDetails",
  "sunrise",
  "login",
] as const;

export default function App() {
  const {
    view: activeView,
    patchiDetailsSection,
    daysSection,
    setView: setActiveView,
  } = useNavigation();
  const [selectedDateTime, setSelectedDateTime] = useState(() => new Date());
  const [clockLive, setClockLive] = useState(true);
  const [homeReading, setHomeReading] = useState<HomeReading | null>(null);
  const [findPatchiQuery, setFindPatchiQuery] = useState<FindPatchiQuery | null>(null);
  const { setThithiOverride } = useHomeSelection();
  const { coords } = useLocation();
  const zoneLabel = placeZoneLabel(coords, selectedDateTime);
  const homeChrome =
    activeView === "home" || activeView === "activities" || activeView === "findBirdByTime";

  function publishHomeReading(next: HomeReading) {
    setHomeReading((current) => {
      if (
        current &&
        current.bird === next.bird &&
        current.antharamActivity === next.antharamActivity &&
        (current.antharamEnd?.getTime() ?? null) === (next.antharamEnd?.getTime() ?? null) &&
        current.nightThithi?.pakshaId === next.nightThithi?.pakshaId &&
        current.nightThithi?.thithiNumber === next.nightThithi?.thithiNumber
      ) {
        return current;
      }
      return next;
    });
  }

  function applySelectedDateTime(next: Date) {
    setThithiOverride(null);
    setClockLive(Math.abs(next.getTime() - Date.now()) <= PREVIEW_GAP_MS);
    setSelectedDateTime(next);
  }

  function returnToNow() {
    setClockLive(true);
    setSelectedDateTime(new Date());
  }

  useEffect(() => {
    if (!clockLive || activeView !== "activities") return;
    const now = new Date();
    if (Math.abs(selectedDateTime.getTime() - now.getTime()) > 1000) {
      setSelectedDateTime(now);
      return;
    }
    const delay = activityGuidanceWakeDelay(homeReading?.antharamEnd ?? null, now);
    const timer = window.setTimeout(() => setSelectedDateTime(new Date()), delay);
    return () => window.clearTimeout(timer);
  }, [activeView, clockLive, homeReading?.antharamEnd, selectedDateTime]);

  return (
    <div
      className={[
        "app",
        homeChrome ? "app--home" : "",
        activeView === "home" ? "app--home-page" : "",
        activeView === "findBirdByTime" ? "app--find-bird-by-time" : "",
        activeView === "status" ? "app--find-patchi" : "",
        activeView === "schedule" ? "app--patchi-schedule" : "",
        activeView === "thithiSchedule" ? "app--thithi-schedule" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <header className="header">
        <div className="header__toolbar">
          <div className="header__actions">
            <LanguageToggleButton />
            <LocationDetectButton />
          </div>
          <h1>
            {activeView === "home" ? (
              <span className="header__brand">
                <span className="header__app-icon" aria-hidden="true">
                  <img
                    src={`${import.meta.env.BASE_URL}header-birds.png`}
                    alt=""
                    width={180}
                    height={180}
                  />
                </span>
                <BilingualText className="header__title" text={UI.appTitle} />
              </span>
            ) : (
              <BilingualText
                className="header__title"
                text={viewTitle(activeView, patchiDetailsSection, daysSection)}
              />
            )}
          </h1>
          <div className="header__nav">
            <HomeNavButton
              active={activeView === "home"}
              onNavigate={() => setActiveView("home")}
              label={UI.home}
            />
            <RefreshPageButton label={UI.refreshPage} />
            <AppMenu activeView={activeView} onNavigate={setActiveView} />
          </div>
        </div>
      </header>

      {!DATETIME_CARD_HIDDEN.some((view) => view === activeView) && (
        <DateTimeCard
          value={selectedDateTime}
          onChange={applySelectedDateTime}
          hideDateLabel={homeChrome || activeView === "thithiDetails" || activeView === "status"}
          hideTimeLabel={homeChrome || activeView === "thithiDetails"}
          selectFieldLabels={activeView === "status"}
          onSubmit={
            activeView === "status"
              ? (payload) => setFindPatchiQuery(payload)
              : undefined
          }
        />
      )}

      <main className="content">
        {zoneLabel && activeView !== "login" ? (
          <p className="place-zone-note">
            <BilingualText text={placeZoneNote(zoneLabel)} />
          </p>
        ) : null}

        {activeView === "findBirdByTime" && (
          <FindBirdByTimeCard
            selectedDateTime={selectedDateTime}
            nightThithi={homeReading?.nightThithi ?? null}
          />
        )}

        {homeChrome && (
          <PatchiStatusView
            selectedDateTime={selectedDateTime}
            variant="home"
            showBirdSchedule={activeView === "activities"}
            onHomeReading={
              activeView === "activities" || activeView === "findBirdByTime"
                ? publishHomeReading
                : undefined
            }
          />
        )}

        {activeView === "status" && <FindPatchiView query={findPatchiQuery} />}

        {activeView === "schedule" && (
          <TimeTableView selectedDateTime={selectedDateTime} />
        )}

        {activeView === "thithiSchedule" && (
          <ThithiScheduleView selectedDateTime={selectedDateTime} />
        )}

        {activeView === "thithiDetails" && (
          <ThithiDetailsView
            selectedDateTime={selectedDateTime}
            onDateTimeChange={applySelectedDateTime}
          />
        )}

        {activeView === "days" && <DaysView selectedDateTime={selectedDateTime} />}

        {activeView === "patchiDetails" && <PatchiDetailsSection />}

        {activeView === "sunrise" && <SunriseView selectedDateTime={selectedDateTime} />}

        {activeView === "login" && <LoginView />}

        {activeView === "activities" && (
          <ActivityTasksView
            reading={homeReading}
            moment={selectedDateTime}
            live={clockLive}
            onReturnToNow={returnToNow}
          />
        )}
      </main>
    </div>
  );
}
