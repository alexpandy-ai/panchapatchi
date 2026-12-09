import { useEffect, useState } from "react";
import { BilingualText } from "./BilingualText";
import { useLanguage, type AppLanguage } from "../context/LanguageContext";
import { useLocation } from "../context/LocationContext";
import { useNavigation } from "../context/NavigationContext";
import {
  MENU_ITEMS,
  PATCHI_INFORMATION_LINKED_SECTIONS,
  pickBilingual,
  UI,
  type Bilingual,
  type AppMenuItem,
} from "../utils/bilingual";
import { PATCHI_INFORMATION_MENUS } from "../utils/patchiDetails";
import type { InformationSection, PatchiInformationSection } from "../utils/navigationState";

const PATCHI_INFORMATION_LINKED_IDS = new Set(
  PATCHI_INFORMATION_LINKED_SECTIONS.map((section) => section.id),
);

function isPatchiInformationLinkedSection(id: string): id is InformationSection {
  return PATCHI_INFORMATION_LINKED_IDS.has(id as (typeof PATCHI_INFORMATION_LINKED_SECTIONS)[number]["id"]);
}

const MENU_WITH_PATCHI_GROUPS: AppMenuItem[] = [
  ...MENU_ITEMS.map((item) =>
    item.id === "patchiDetails"
      ? {
          ...item,
          children: [
            ...PATCHI_INFORMATION_MENUS.map((menu) => ({
              id: menu.id,
              label: menu.label,
            })),
            ...PATCHI_INFORMATION_LINKED_SECTIONS.map((section) => ({
              id: section.id,
              label: section.label,
            })),
          ],
        }
      : item,
  ),
  {
    id: "activities",
    label: UI.activitiesByTime,
  },
];

export type AppView =
  | "home"
  | "status"
  | "schedule"
  | "thithiSchedule"
  | "thithiDetails"
  | "days"
  | "patchiDetails"
  | "sunrise"
  | "login"
  | "activities";

interface AppMenuProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

interface HomeNavButtonProps {
  active: boolean;
  onNavigate: () => void;
  label: Bilingual;
}

export function HomeNavButton({ active, onNavigate, label }: HomeNavButtonProps) {
  return (
    <button
      type="button"
      className={[
        "app-menu__toggle",
        "header-home-btn",
        active ? "header-home-btn--active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={`${label.ta} ${label.en}`}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
    >
      <svg className="app-menu__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

interface RefreshPageButtonProps {
  label: Bilingual;
}

export function RefreshPageButton({ label }: RefreshPageButtonProps) {
  return (
    <button
      type="button"
      className="app-menu__toggle header-refresh-btn"
      aria-label={`${label.ta} ${label.en}`}
      title={`${label.ta} / ${label.en}`}
      onClick={() => window.location.reload()}
    >
      <svg className="app-menu__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

const LANGUAGE_SWITCH: Record<AppLanguage, { next: AppLanguage; glyph: string; label: string }> = {
  ta: { next: "en", glyph: "A", label: "Switch to English" },
  en: { next: "ta", glyph: "அ", label: "Switch to Tamil" },
};

export function LanguageToggleButton() {
  const { language, setLanguage } = useLanguage();
  const { next, glyph, label } = LANGUAGE_SWITCH[language];

  return (
    <button
      type="button"
      className="app-menu__toggle header-lang-btn"
      aria-label={label}
      title={label}
      onClick={() => setLanguage(next)}
    >
      <span className="header-lang-btn__glyph" lang={next} aria-hidden="true">
        {glyph}
      </span>
    </button>
  );
}

export function LocationDetectButton() {
  const { geoPermission, geoPending, source, requestGeolocation } = useLocation();
  const { language } = useLanguage();
  const permissionOn = geoPermission === "granted" || source === "geolocation";
  const label = `${pickBilingual(UI.detectLocation, language)} (${pickBilingual(
    permissionOn ? UI.locationPermissionOn : UI.locationPermissionOff,
    language,
  )})`;

  return (
    <button
      type="button"
      className={[
        "app-menu__toggle",
        "header-location-btn",
        permissionOn ? "header-location-btn--on" : "header-location-btn--off",
      ].join(" ")}
      aria-label={label}
      title={label}
      aria-busy={geoPending || undefined}
      onClick={() => requestGeolocation()}
    >
      <svg className="app-menu__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z"
          fill="currentColor"
        />
      </svg>
    </button>
  );
}

export function AppMenu({ activeView, onNavigate }: AppMenuProps) {
  const {
    daysSection,
    patchiDetailsSection,
    setView,
    setDaysSection,
    setPatchiDetailsSection,
  } = useNavigation();
  const [isOpen, setIsOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setOpenGroups((current) => {
      const next = { ...current };
      if (activeView === "thithiSchedule" || activeView === "thithiDetails") {
        next.thithiSchedule = true;
      }
      if (activeView === "days" || activeView === "patchiDetails") {
        next.patchiDetails = true;
      }
      return next;
    });
  }, [isOpen, activeView]);

  function selectView(view: AppView) {
    onNavigate(view);
    setIsOpen(false);
  }

  function selectChild(parentId: string, childId: string) {
    if (parentId === "patchiDetails") {
      if (isPatchiInformationLinkedSection(childId)) {
        setView("days");
        setDaysSection(childId);
      } else {
        setView("patchiDetails");
        setPatchiDetailsSection(childId as PatchiInformationSection);
      }
    } else {
      onNavigate(childId as AppView);
    }
    setIsOpen(false);
  }

  function childIsActive(parentId: string, childId: string) {
    if (parentId === "patchiDetails") {
      if (isPatchiInformationLinkedSection(childId)) {
        return activeView === "days" && daysSection === childId;
      }
      return activeView === "patchiDetails" && patchiDetailsSection === childId;
    }
    return activeView === childId;
  }

  return (
    <div className="app-menu">
      <button
        type="button"
        className="app-menu__toggle"
        aria-label={`${UI.openMenu.ta} ${UI.openMenu.en}`}
        aria-expanded={isOpen}
        aria-controls="app-menu-panel"
        onClick={() => setIsOpen((open) => !open)}
      >
        <svg className="app-menu__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            className="app-menu__backdrop"
            aria-label={`${UI.closeMenu.ta} ${UI.closeMenu.en}`}
            onClick={() => setIsOpen(false)}
          />
          <nav id="app-menu-panel" className="app-menu__panel" aria-label={`${UI.appMenu.ta} ${UI.appMenu.en}`}>
            <div className="app-menu__panel-head">
              <p className="app-menu__panel-title">
                <BilingualText text={UI.menu} />
              </p>
              <button
                type="button"
                className="app-menu__close"
                aria-label={`${UI.closeMenu.ta} ${UI.closeMenu.en}`}
                onClick={() => setIsOpen(false)}
              >
                ×
              </button>
            </div>
            <ul className="app-menu__list">
              {MENU_WITH_PATCHI_GROUPS.filter((item) => item.id !== "activities").map((item) => {
                if (!item.children?.length) {
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={
                          activeView === item.id
                            ? "app-menu__item app-menu__item--active"
                            : "app-menu__item"
                        }
                        onClick={() => selectView(item.id as AppView)}
                        aria-current={activeView === item.id ? "page" : undefined}
                      >
                        <span className="app-menu__item-label">
                          <BilingualText text={item.label} />
                        </span>
                      </button>
                    </li>
                  );
                }

                const submenuId = `app-menu-sub-${item.id}`;
                const groupOpen = Boolean(openGroups[item.id]);

                return (
                  <li key={item.id} className="app-menu__group">
                    <button
                      type="button"
                      className={
                        groupOpen
                          ? "app-menu__item app-menu__item--parent app-menu__item--open"
                          : "app-menu__item app-menu__item--parent"
                      }
                      aria-expanded={groupOpen}
                      aria-controls={submenuId}
                      onClick={() =>
                        setOpenGroups((current) => ({
                          ...current,
                          [item.id]: !current[item.id],
                        }))
                      }
                    >
                      <span className="app-menu__item-label">
                        <BilingualText text={item.label} />
                      </span>
                      <svg
                        className={
                          groupOpen
                            ? "app-menu__chevron app-menu__chevron--open"
                            : "app-menu__chevron"
                        }
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          d="M6 9l6 6 6-6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                    {groupOpen && (
                      <ul id={submenuId} className="app-menu__sublist">
                        {item.children.map((child) => {
                          const active = childIsActive(item.id, child.id);
                          return (
                            <li key={child.id}>
                              <button
                                type="button"
                                className={
                                  active
                                    ? "app-menu__item app-menu__item--sub app-menu__item--active"
                                    : "app-menu__item app-menu__item--sub"
                                }
                                onClick={() => selectChild(item.id, child.id)}
                                aria-current={active ? "page" : undefined}
                              >
                                <span className="app-menu__item-label">
                                  <BilingualText text={child.label} />
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
            <ul className="app-menu__footer">
              <li>
                <button
                  type="button"
                  className={
                    activeView === "activities"
                      ? "app-menu__item app-menu__item--active"
                      : "app-menu__item"
                  }
                  onClick={() => selectView("activities")}
                  aria-current={activeView === "activities" ? "page" : undefined}
                >
                  <span className="app-menu__item-label">
                    <BilingualText text={UI.activitiesByTime} />
                  </span>
                </button>
              </li>
            </ul>
          </nav>
        </>
      )}
    </div>
  );
}

export function viewTitle(
  view: AppView,
  patchiDetailsSection?: PatchiInformationSection,
  daysSection?: InformationSection,
): Bilingual {
  if (view === "activities") return UI.traditionNotes;

  if (view === "patchiDetails" && patchiDetailsSection) {
    const menu = PATCHI_INFORMATION_MENUS.find((entry) => entry.id === patchiDetailsSection);
    if (menu) return menu.label;
  }

  if (view === "days" && daysSection && isPatchiInformationLinkedSection(daysSection)) {
    const linked = PATCHI_INFORMATION_LINKED_SECTIONS.find((entry) => entry.id === daysSection);
    if (linked) return linked.label;
  }

  const parent = MENU_WITH_PATCHI_GROUPS.find((item) => item.id === view);
  if (parent) return parent.label;

  for (const item of MENU_WITH_PATCHI_GROUPS) {
    const child = item.children?.find((entry) => entry.id === view);
    if (child) return child.label;
  }

  return UI.appTitle;
}
