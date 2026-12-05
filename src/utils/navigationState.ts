import type { AppView } from "../components/AppMenu";
import { PATCHI_ORDER } from "./bilingual";
import type { PatchiInformationSection } from "./patchiDetails";
import { getPakshaFromDate, type PakshaId } from "./paksha";

export type InformationSection =
  | "patchiDays"
  | "thithiPatchi"
  | "natchathiraPatchi"
  | "patchiActivity"
  | "patchiRelation"
  | "vazhipattuThalangal";

export type { PatchiInformationSection };

export type PatchiName = (typeof PATCHI_ORDER)[number];
export type PatchiSelection = PatchiName | "all";

export interface NavigationState {
  view: AppView;
  daysSection: InformationSection;
  patchiDetailsSection: PatchiInformationSection;
  paksha: PakshaId;
  patchi: PatchiSelection;
  myPatchi: PatchiSelection;
}

const APP_VIEWS: AppView[] = [
  "home",
  "status",
  "schedule",
  "thithiSchedule",
  "thithiDetails",
  "days",
  "patchiDetails",
  "sunrise",
];

const INFORMATION_SECTIONS: InformationSection[] = [
  "patchiDays",
  "thithiPatchi",
  "natchathiraPatchi",
  "patchiActivity",
  "patchiRelation",
  "vazhipattuThalangal",
];

const PATCHI_INFORMATION_SECTIONS: PatchiInformationSection[] = [
  "kiragam-panchabootham",
  "thinai-nilasoozhal",
  "unarvu-iyarkai",
  "niram-suvai",
  "paal-thisai",
  "thinai-deivam-siddhar",
  "pandavar-amman",
  "thodarpu-thirumal",
  "devar",
  "thiruthalam",
];

/** Old Information submenu link for Patchi Information. */
function isLegacyPatchiDetailsSection(value: string | null | undefined): boolean {
  return value === "patchiDetails";
}

function isPatchiInformationSection(value: string): value is PatchiInformationSection {
  return PATCHI_INFORMATION_SECTIONS.includes(value as PatchiInformationSection);
}

const PAKSHA_IDS: PakshaId[] = ["valarpirai", "theipirai"];

const STORAGE_KEY = "pancha-patchi-navigation";

export const DEFAULT_NAVIGATION: NavigationState = {
  view: "home",
  daysSection: "patchiDays",
  patchiDetailsSection: "kiragam-panchabootham",
  paksha: "valarpirai",
  patchi: "all",
  myPatchi: PATCHI_ORDER[0],
};

function isAppView(value: string): value is AppView {
  return APP_VIEWS.includes(value as AppView);
}

function isInformationSection(value: string): value is InformationSection {
  return INFORMATION_SECTIONS.includes(value as InformationSection);
}

function isPakshaId(value: string): value is PakshaId {
  return PAKSHA_IDS.includes(value as PakshaId);
}

function isPatchiName(value: string): value is PatchiName {
  return PATCHI_ORDER.includes(value as PatchiName);
}

function isPatchiSelection(value: string): value is PatchiSelection {
  return value === "all" || isPatchiName(value);
}

function parseParams(source: string): Partial<NavigationState> & { legacyDaysSection?: string } {
  const params = new URLSearchParams(source);
  const parsed: Partial<NavigationState> & { legacyDaysSection?: string } = {};

  // A link to a view that no longer exists (e.g. the removed Day Scheduler) opens Home.
  const view = params.get("view");
  if (view) parsed.view = isAppView(view) ? view : DEFAULT_NAVIGATION.view;

  const daysSection = params.get("daysSection");
  if (daysSection && isInformationSection(daysSection)) {
    parsed.daysSection = daysSection;
  } else if (isLegacyPatchiDetailsSection(daysSection)) {
    // Keep the old submenu value so normalize can promote it to view=patchiDetails.
    parsed.legacyDaysSection = daysSection ?? undefined;
  }

  const patchiDetailsSection = params.get("patchiDetailsSection");
  if (patchiDetailsSection && isPatchiInformationSection(patchiDetailsSection)) {
    parsed.patchiDetailsSection = patchiDetailsSection;
  }

  const paksha = params.get("paksha");
  if (paksha && isPakshaId(paksha)) parsed.paksha = paksha;

  const patchi = params.get("patchi");
  if (patchi && isPatchiSelection(patchi)) parsed.patchi = patchi;

  const myPatchi = params.get("myPatchi");
  if (myPatchi && isPatchiSelection(myPatchi)) parsed.myPatchi = myPatchi;

  return parsed;
}

function readHashParams(): Partial<NavigationState> {
  const hash = window.location.hash.replace(/^#/, "").trim();
  if (!hash) return {};

  if (hash.startsWith("?") || hash.includes("=")) {
    return parseParams(hash.startsWith("?") ? hash.slice(1) : hash);
  }

  return { view: isAppView(hash) ? hash : DEFAULT_NAVIGATION.view };
}

/** The URL hash names a view the app no longer has, so it should be rewritten. */
export function hashHasUnknownView(): boolean {
  const hash = window.location.hash.replace(/^#/, "").trim();
  if (!hash) return false;
  const view =
    hash.startsWith("?") || hash.includes("=")
      ? new URLSearchParams(hash.startsWith("?") ? hash.slice(1) : hash).get("view")
      : hash;
  return view !== null && !isAppView(view);
}

function readStorageObject(): Partial<NavigationState> {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<NavigationState>;
  } catch {
    return {};
  }
}

export function normalizeNavigationState(
  partial: Partial<NavigationState> & { legacyDaysSection?: string },
): NavigationState {
  const rawDaysSection = partial.daysSection as string | undefined;
  const legacyPatchiDetails =
    partial.view === "patchiDetails" ||
    isLegacyPatchiDetailsSection(partial.legacyDaysSection) ||
    ((partial.view === "days" || !partial.view) && isLegacyPatchiDetailsSection(rawDaysSection));
  const view = legacyPatchiDetails
    ? "patchiDetails"
    : partial.view && isAppView(partial.view)
      ? partial.view
      : DEFAULT_NAVIGATION.view;

  return {
    view,
    daysSection:
      partial.daysSection && isInformationSection(partial.daysSection)
        ? partial.daysSection
        : DEFAULT_NAVIGATION.daysSection,
    patchiDetailsSection:
      partial.patchiDetailsSection && isPatchiInformationSection(partial.patchiDetailsSection)
        ? partial.patchiDetailsSection
        : DEFAULT_NAVIGATION.patchiDetailsSection,
    paksha:
      partial.paksha && isPakshaId(partial.paksha) ? partial.paksha : DEFAULT_NAVIGATION.paksha,
    patchi:
      partial.patchi && isPatchiSelection(partial.patchi)
        ? partial.patchi
        : DEFAULT_NAVIGATION.patchi,
    myPatchi:
      partial.myPatchi && isPatchiSelection(partial.myPatchi)
        ? partial.myPatchi
        : DEFAULT_NAVIGATION.myPatchi,
  };
}

export function loadNavigationState(referenceDate = new Date()): NavigationState {
  const fromStorage = readStorageObject();
  const fromHash = readHashParams();
  const hasPersistedState =
    Object.keys(fromStorage).length > 0 || Object.keys(fromHash).length > 0;

  const merged = {
    ...DEFAULT_NAVIGATION,
    ...(hasPersistedState ? {} : { paksha: getPakshaFromDate(referenceDate) }),
    ...fromStorage,
    ...fromHash,
  };

  return normalizeNavigationState(merged);
}

export function saveNavigationState(state: NavigationState): void {
  const params = new URLSearchParams();
  params.set("view", state.view);

  if (state.view === "days") {
    params.set("daysSection", state.daysSection);
  }

  if (state.view === "patchiDetails") {
    params.set("patchiDetailsSection", state.patchiDetailsSection);
  }

  if (state.view === "schedule" || state.view === "thithiSchedule") {
    params.set("paksha", state.paksha);
    params.set("patchi", state.patchi);
  }

  if (state.view === "home" || state.view === "status") {
    params.set("paksha", state.paksha);
    params.set("myPatchi", state.myPatchi);
  }

  const hash = `#${params.toString()}`;
  if (window.location.hash !== hash) {
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${hash}`);
  }

  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
