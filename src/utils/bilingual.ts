import type { AppLanguage } from "../context/LanguageContext";

export interface Bilingual {
  ta: string;
  en: string;
}

export function pickBilingual({ ta, en }: Bilingual, language: AppLanguage): string {
  return language === "ta" ? ta : en;
}

export function bi(ta: string, en: string): Bilingual {
  return { ta, en };
}

export function formatBilingual({ ta, en }: Bilingual, separator = " · "): string {
  return `${ta}${separator}${en}`;
}

/** Activity labels from Excel (full + short forms). */
const ACTIVITY_EN: Record<string, string> = {
  ஊண்: "Eating",
  ஊ: "Eating",
  சாவு: "Dying",
  சா: "Dying",
  துயில்: "Sleeping",
  து: "Sleeping",
  அரசு: "Ruling",
  அ: "Ruling",
  நடை: "Walking",
  ந: "Walking",
};

export function activityBilingual(label: string): Bilingual {
  const ta = label.trim();
  const en = ACTIVITY_EN[ta] ?? ta;
  return bi(ta, en);
}

export const UI = {
  appTitle: bi("பஞ்ச பட்சி", "Pancha Patchi"),
  menu: bi("பட்டியல்", "Menu"),
  openMenu: bi("மெனு திறக்க", "Open menu"),
  closeMenu: bi("மெனு மூடு", "Close menu"),
  close: bi("மூடு", "Close"),
  appMenu: bi("பயன்பாட்டு மெனு", "App menu"),
  date: bi("தேதி", "Date"),
  time: bi("நேரம்", "Time"),
  location: bi("இடம்", "Location"),
  selectDate: bi("தேதியைத் தேர்ந்தெடு", "Select Date"),
  selectTime: bi("நேரத்தைத் தேர்ந்தெடு", "Select Time"),
  selectLocation: bi("இடத்தைத் தேர்ந்தெடு", "Select Location"),
  searchingPlaces: bi("தேடுகிறது…", "Searching…"),
  coordinates: bi("இடம் ஆயங்கள்", "Coordinates"),
  latitude: bi("அட்சரேகை", "Lat"),
  longitude: bi("தீர்க்கரேகை", "Lng"),
  submitLocation: bi("சமர்ப்பி", "Submit"),
  updateLocation: bi("புதுப்பி", "Update"),
  detectLocation: bi("இடத்தைக் கண்டறி", "Detect location"),
  locationPermissionOn: bi("இட அனுமதி இயக்கத்தில்", "Location permission on"),
  locationPermissionOff: bi("இட அனுமதி அணைக்கப்பட்டுள்ளது", "Location permission off"),
  dateTime: bi("தேதி மற்றும் நேரம்", "Date and time"),
  day: bi("நாள்", "Day"),
  thithiDay: bi("திதி நாள்", "Thithi Day"),
  group: bi("குழு", "Group"),
  jamam: bi("ஜாமம்", "Jamam"),
  paksha: bi("பக்ஷம்", "Paksha"),
  dayGroup: bi("நாள் குழு", "Day group"),
  period: bi("பகுதி", "Period"),
  patchi: bi("பட்சி", "Bird"),
  myPatchi: bi("உங்கள் பட்சி", "Your Patchi"),
  yourPatchiIs: bi("திதி பட்சி", "Thithi Patchi"),
  yourJamamPatchi: bi("ஜாமம் பட்சி", "Jamam Patchi"),
  yourAntharaPatchi: bi("அந்தர பட்சி", "Anthara Patchi"),
  findPatchiHint: bi(
    "தேதி, இடம், நேரம் தேர்ந்து சமர்ப்பிக்கவும்.",
    "Select date, location, and time, then Submit.",
  ),
  selectOurPatchi: bi("பட்சியைத் தேர்ந்தெடு", "Select Patchi"),
  all: bi("அனைத்தும்", "All"),
  status: bi("நிலை", "Status"),
  home: bi("முகப்பு", "Home"),
  refreshPage: bi("புதுப்பி", "Refresh"),
  signIn: bi("உள்நுழை", "Sign in"),
  signOut: bi("வெளியேறு", "Sign out"),
  goHome: bi("முகப்புக்குச் செல்", "Go to Home"),
  email: bi("மின்னஞ்சல்", "Email"),
  password: bi("கடவுச்சொல்", "Password"),
  showPassword: bi("கடவுச்சொல்லைக் காட்டு", "Show password"),
  hidePassword: bi("கடவுச்சொல்லை மறை", "Hide password"),
  showPasswordShort: bi("காட்டு", "Show"),
  hidePasswordShort: bi("மறை", "Hide"),
  signInLead: bi(
    "தொடர மின்னஞ்சலையும் கடவுச்சொல்லையும் உள்ளிடவும்.",
    "Enter your email and password to continue.",
  ),
  emailRequired: bi("மின்னஞ்சலை உள்ளிடவும்.", "Enter an email address."),
  emailInvalid: bi("சரியான மின்னஞ்சலை உள்ளிடவும்.", "Enter a valid email address."),
  passwordRequired: bi("கடவுச்சொல்லை உள்ளிடவும்.", "Enter a password."),
  passwordShort: bi(
    "கடவுச்சொல் குறைந்தது 8 எழுத்துகள் இருக்க வேண்டும்.",
    "Use at least 8 characters.",
  ),
  signedInAs: bi("நீங்கள் உள்நுழைந்துள்ளீர்கள்", "You are signed in"),
  dayTime: bi("பகல் நேரம்", "Day time"),
  nightTime: bi("இரவு நேரம்", "Night time"),
  today: bi("இன்று", "Today"),
  nextJamam: bi("அடுத்த ஜாமம்", "Next jamam"),
  previousJamamTime: bi("முந்தைய ஜாமம் நேரம்", "Previous jamam time"),
  currentJamam: bi("தற்போதைய ஜாமம்", "Current jamam"),
  selectedDate: bi("தேர்ந்தெடுக்கப்பட்ட தேதி", "Selected date"),
  sunrise: bi("சூரியோதயம்", "Sunrise"),
  sunset: bi("சூரியாஸ்தமனம்", "Sunset"),
  nextSunrise: bi("அடுத்த நாள் சூரியோதயம்", "Next sunrise"),
  notReachedOnDate: bi("இந்தத் தேதியில் எட்டப்படவில்லை", "Not reached on this date"),
  sunriseNeedsLocation: bi(
    "இந்த நேரங்களுக்கு இடம் தேவை: தலைப்பிலுள்ள இட பொத்தானை அழுத்தவும் அல்லது முகப்பில் இடத்தைத் தேர்ந்து சமர்ப்பிக்கவும்.",
    "These times need a location: use the location button in the header, or choose a place on Home and Submit.",
  ),
  sunriseUsedThroughout: bi(
    "தேதி அட்டைகள், ஜாமங்கள், திதிகள் என பயன்பாடு முழுவதும் இந்த 0° சூரியோதயமே பயன்படுகிறது; சூரிய அஸ்தமனமும் சூரிய மையம் 0°-இல் உள்ள நேரமே.",
    "The app uses this 0° sunrise throughout — date cards, jamams and thithis; sunset is likewise the Sun's centre at 0°.",
  ),
  loading: bi("தரவு ஏற்றுகிறது…", "Loading data…"),
  loadError: bi("தரவை ஏற்ற முடியவில்லை. பக்கத்தை புதுப்பிக்கவும்.", "Could not load data. Please refresh."),
  noDayData: bi("இந்த நாளுக்கான தரவு கிடைக்கவில்லை.", "No data for this day."),
  groups: bi("குழுக்கள்", "Groups"),
  jamams: bi("ஜாமங்கள்", "Jamams"),
  schedule: bi("பட்சி அட்டவணை", "Patchi Schedule"),
  thithiSchedule: bi("திதி அட்டவணை", "Thithi Schedule"),
  thithiScheduleItem: bi("அட்டவணை", "Schedule"),
  thithiDetails: bi("திதி விவரம்", "Thithi Details"),
  sheetPicker: bi("அட்டவணை தேர்வு", "Sheet selection"),
  patchiSubmenu: bi("பட்சி துணை மெனு", "Bird submenu"),
  dayGroupSchedule: bi("நாள் குழு அட்டவணை", "Day group schedule"),
  scheduleSheet: bi("அட்டவணை", "Sheet"),
  currentJamamLabel: bi("தற்போதைய ஜாமம்", "Current jamam"),
  timeTableTitle: bi("நேர அட்டவணை", "Time table"),
  daysTitle: bi("தகவல்", "Information"),
  patchiActivity: bi("பட்சி செயல்", "Patchi Activity"),
  patchiDays: bi("பட்சி நாட்கள்", "Patchi Days"),
  thithiPatchi: bi("திதி பட்சி", "Thithi Patchi"),
  natchathiraPatchi: bi("நட்சத்திர பட்சி", "Natchathira Patchi"),
  natchathira: bi("நட்சத்திரம்", "Natchathira"),
  thithi: bi("திதி", "Thithi"),
  keepThithiUntilSunrise: bi(
    "அடுத்த சூரிய உதயம் வரை இந்தத் திதியைப் பயன்படுத்தவும்",
    "Keep this Thithi until next sunrise",
  ),
  naal: bi("நாட்கள்", "Days"),
  pirai: bi("பிறை", "Pirai"),
  nightThithi: bi("இரவு திதி", "Night Thithi"),
  theipiraiPlanets: bi("தேய்பிறை கிரகம்", "Theipirai planet"),
  valarpiraiPlanets: bi("வளர்பிறை கிரகம்", "Valarpirai planet"),
  planet: bi("கிரகம்", "Planet"),
  planets: bi("கிரகங்கள்", "Planets"),
  valarpiraiPatchi: bi("வளர்பிறை அதிகார பட்சி", "Valarpirai Athikara Patchi"),
  theipiraiPatchi: bi("தேய்பிறை அதிகார பட்சி", "Theipirai Athikara Patchi"),
  thozhil: bi("தொழில்", "Thozhil"),
  athikaraPatchi: bi("அதிகார பட்சி", "Athikara Patchi"),
  paduPatchi: bi("படு பட்சி", "Padu Patchi"),
  rulingAntharaPatchi: bi("அரசுப் பட்சி", "Ruling Anthara Patchi"),
  unavailable: bi("கிடைக்கவில்லை", "Unavailable"),
  patchiRelation: bi("பட்சி உறவு", "Patchi Relation"),
  patchiDetails: bi("பட்சி தகவல்", "Patchi Information"),
  category: bi("வகை", "Category"),
  color: bi("நிறம்", "Color"),
  number: bi("எண்", "Number"),
  direction: bi("திசை", "Direction"),
  patchiRelations: bi("பட்சி உறவுகள்", "Patchi Relations"),
  vazhipattuThalangal: bi("வழிபாட்டு தலங்கள்", "Worship Places"),
  templePlace: bi("கோவில் / தலம்", "Temple / Place"),
  pandavas: bi("பாண்டவர்கள்", "Pandavas"),
  siddhar: bi("சித்தர்", "Siddhar"),
  devas: bi("தேவர்கள்", "Devas"),
  otherMatches: bi("மற்ற பொருத்தங்கள்", "Other matches"),
  natpu: bi("நட்பு", "Friends"),
  enemies: bi("பகை", "Enemies"),
  jamamTime: bi("ஜாமம் நேரம்", "Jamam time"),
  segmentStartTime: bi("அந்தர தொடக்க நேரம்", "Anthara start time"),
  antharaJamam: bi("அந்தரம்", "Antharam"),
  antharaPreviousTime: bi("முந்தைய நேரம்", "Previous time"),
  antharaCurrentTime: bi("நேரம்", "Time"),
  antharaTime: bi("அந்தர நேரம்", "Anthara time"),
  naalTime: bi("நேரம்", "Time"),
  patchiThozhilMatrix: bi("அனைத்து பட்சி — ஜாமம் தொழில்", "All patchi — jamam thozhil"),
  patchiColumn: bi("பட்சி", "Patchi"),
  activitiesByTime: bi("செய்யத்தக்க காரியங்கள்", "Activities by Time"),
  traditionNotes: bi("பஞ்சபட்சி மரபுக் குறிப்புகள்", "Panchapatchi tradition notes"),
  happeningNow: bi("இப்போது", "Now"),
  liveClock: bi("நேரடி", "Live"),
  previewClock: bi("முன்னோட்டம்", "Preview"),
  taskSearch: bi("பணியைத் தேடு", "Search tasks"),
  taskSearchPlaceholder: bi("வங்கிக் கணக்கு தொடங்குதல்", "Bank account opening"),
  assignedActivity: bi("ஒதுக்கப்பட்ட செயல்", "Assigned activity"),
  nextAntharam: bi("அடுத்த அந்தரம்", "Next Antharam"),
  noMatchingTask: bi("பொருந்தும் பணி இல்லை.", "No matching task."),
  noNextAntharam: bi(
    "இந்த அட்டவணையில் இந்தப் பட்சிக்கு அடுத்த அந்தரம் இல்லை.",
    "No later Antharam for this bird in the schedule.",
  ),
  rulingBirdInAntharam: bi("இந்த அந்தரத்தின் அரசுப் பட்சி", "Ruling bird in this Antharam"),
  findBirdByTime: bi("நேரப் பட்சி", "Find Bird by Time"),
  findBirdStepUnit: bi("நேர இடைவெளி: நிமிடங்களில்", "Time interval: in minutes."),
  findBirdStep: bi("படி", "Step"),
  findBirdStarts: bi("தொடக்கம்", "Starts"),
  findBirdRemaining: bi("மீதம்", "Remaining"),
} as const;

/** One-line note that every time shown is on the selected place's clock, e.g. `Europe/London · GMT+1`. */
export function placeZoneNote(zone: string): Bilingual {
  return bi(`நேரங்கள் அனைத்தும் ${zone} உள்ளூர் நேரம்`, `All times are local to ${zone}`);
}

export function previousJamamTimeHeader(jamamIndex: number): Bilingual {
  return bi(`ஜாமம் ${jamamIndex} — நேரம்`, `Jamam ${jamamIndex} — time`);
}

export function previousJamamRowLabel(jamamIndex: number): Bilingual {
  return bi(`முந்தைய ஜாமம் ${jamamIndex}`, `Previous jamam ${jamamIndex}`);
}

export function antharaStartTimeHeader(jamamIndex: number): Bilingual {
  return bi(`ஜாமம் ${jamamIndex} — நேரம்`, `Jamam ${jamamIndex} — time`);
}

/** Jamam number used inside Antharam column brackets (digits only). */
export function antharaJamamHeader(segmentNumber: number): Bilingual {
  return bi(`${segmentNumber}`, `${segmentNumber}`);
}

/** Next-morning jamam label on night Anthara (day jamams of the next Thithi day). */
export function antharaMorningJamamHeader(yama: number): Bilingual {
  return bi(`${yama}`, `${yama}`);
}

/** Antharam column cell: display-order serial with jamam label in brackets. */
export function antharaColumnRowLabel(
  displaySerial: number,
  jamamLabel: Bilingual,
): Bilingual {
  return bi(
    `${displaySerial} (${jamamLabel.ta})`,
    `${displaySerial} (${jamamLabel.en})`,
  );
}

export function thozhilHeader(jamamIndex: number): Bilingual {
  return bi(`ஜாமம் ${jamamIndex} — தொழில்`, `Jamam ${jamamIndex} — thozhil`);
}

export function thozhilValueWithTime(activity: Bilingual, timeRange: string): Bilingual {
  return bi(`${activity.ta} (${timeRange})`, `${activity.en} (${timeRange})`);
}

export function patchiHeader(jamamIndex: number): Bilingual {
  return bi(`ஜாமம் ${jamamIndex} — பட்சி`, `Jamam ${jamamIndex} — patchi`);
}

/** Pancha Pakshi activity Tamil names in display order (Others / Know Patchi columns). */
export const PANCHA_ACTIVITY_TA = ["ஊண்", "நடை", "அரசு", "துயில்", "சாவு"] as const;

/** Jamam sheet activity cycle order (Eating → Dying → Sleeping → Ruling → Walking). */
export const JAMAM_ACTIVITY_TA = ["ஊண்", "சாவு", "துயில்", "அரசு", "நடை"] as const;

/** Night anthara sub-period cycle (Walking → Dying → Ruling → Eating → Sleeping). */
export const NIGHT_JAMAM_ACTIVITY_TA = ["நடை", "சாவு", "அரசு", "ஊண்", "துயில்"] as const;

/** Pancha Pakshi activities in display order (Tamil → English). */
export const PANCHA_ACTIVITIES: Bilingual[] = PANCHA_ACTIVITY_TA.map((ta) => activityBilingual(ta));

/** Pancha Patchi day groups in display order (Tamil → English). */
export const PANCHA_DAYS: Bilingual[] = [
  bi("சனி", "Saturday"),
  bi("வியாழன்", "Thursday"),
  bi("செவ்வாய்", "Tuesday"),
  bi("வெள்ளி", "Friday"),
  bi("புதன்", "Wednesday"),
];

/** Pancha bird for each day in PANCHA_DAYS order. */
export const PANCHA_DAY_PATCHI: (typeof PATCHI_ORDER)[number][] = [
  "மயில்",
  "ஆந்தை",
  "கோழி",
  "வல்லூறு",
  "காகம்",
];

/** Patchi days table columns — planet order from Mercury through Saturn. */
export const PATCHI_DAYS_TABLE = [
  {
    planet: bi("புதன்", "Mercury"),
    day: bi("புதன்", "Wednesday"),
    valarpiraiPatchi: "காகம்" as const,
    theipiraiPatchi: "வல்லூறு" as const,
  },
  {
    planet: bi("வெள்ளி", "Venus"),
    day: bi("வெள்ளி", "Friday"),
    valarpiraiPatchi: "வல்லூறு" as const,
    theipiraiPatchi: "கோழி" as const,
  },
  {
    planet: bi("செவ்வாய்", "Mars"),
    day: bi("செவ்வாய்", "Tuesday"),
    valarpiraiPatchi: "கோழி" as const,
    theipiraiPatchi: "ஆந்தை" as const,
  },
  {
    planet: bi("வியாழம்", "Jupiter"),
    day: bi("வியாழன்", "Thursday"),
    valarpiraiPatchi: "ஆந்தை" as const,
    theipiraiPatchi: "மயில்" as const,
  },
  {
    planet: bi("சனி", "Saturn"),
    day: bi("சனி", "Saturday"),
    valarpiraiPatchi: "மயில்" as const,
    theipiraiPatchi: "காகம்" as const,
  },
] as const;


/**
 * Patchi Information menu entries that open former Information-page tables
 * (rendered by DaysView with view=days). Menu/header labels stay one word;
 * in-page card titles may still use the longer UI.* strings.
 */
export const PATCHI_INFORMATION_LINKED_SECTIONS = [
  { id: "thithiPatchi", label: bi("திதி", "Thithi") },
  { id: "natchathiraPatchi", label: bi("நட்சத்திரம்", "Star") },
  { id: "patchiRelation", label: bi("உறவு", "Relation") },
] as const;

export interface AppMenuItem {
  id: string;
  label: Bilingual;
  children?: { id: string; label: Bilingual }[];
}

export const MENU_ITEMS: AppMenuItem[] = [
  {
    id: "home",
    label: bi("முகப்பு", "Home"),
  },
  {
    id: "findBirdByTime",
    label: UI.findBirdByTime,
  },
  {
    id: "login",
    label: UI.signIn,
  },
  {
    id: "thithiSchedule",
    label: bi("திதி அட்டவணை", "Thithi Schedule"),
    children: [
      {
        id: "thithiSchedule",
        label: UI.thithiScheduleItem,
      },
      {
        id: "thithiDetails",
        label: UI.thithiDetails,
      },
    ],
  },
  {
    id: "patchiDetails",
    label: UI.patchiDetails,
    // Children come from PATCHI_INFORMATION_MENUS + linked sections in AppMenu.
  },
  {
    id: "status",
    label: bi("பட்சி அறிக", "Find Patchi"),
  },
  {
    id: "schedule",
    label: bi("பட்சி அட்டவணை", "Patchi Schedule"),
  },
  {
    id: "sunrise",
    label: bi("சூரியோதயம்", "Sunrise"),
  },
  {
    id: "activities",
    label: UI.activitiesByTime,
  },
];

/** Sunrise page rows, keyed by `MorningSunId`. */
export const MORNING_SUN_BI: Record<
  "astronomical" | "nautical" | "civil" | "sunrise",
  { name: Bilingual; angle: Bilingual }
> = {
  astronomical: {
    name: bi("வானியல் சூரியோதயம்", "Astronomical Sunrise"),
    angle: bi("சூரியன் அடிவானத்திற்கு 18° கீழே (−18°)", "Sun 18° below the horizon (−18°)"),
  },
  nautical: {
    name: bi("கடல்சார் சூரியோதயம்", "Nautical Sunrise"),
    angle: bi("சூரியன் அடிவானத்திற்கு 12° கீழே (−12°)", "Sun 12° below the horizon (−12°)"),
  },
  civil: {
    name: bi("குடிமை சூரியோதயம்", "Civil Sunrise"),
    angle: bi("சூரியன் அடிவானத்திற்கு 6° கீழே (−6°)", "Sun 6° below the horizon (−6°)"),
  },
  sunrise: {
    name: bi("சூரியோதயம்", "Sunrise"),
    angle: bi("சூரிய மையம் அடிவானத்தில் (0°)", "Sun's centre on the horizon (0°)"),
  },
};
export const PAKSHA_BI: Record<"valarpirai" | "theipirai", Bilingual> = {
  valarpirai: bi("வளர்பிறை", "Waxing moon"),
  theipirai: bi("தேய்பிறை", "Waning moon"),
};

export const PERIOD_BI: Record<"day" | "night", Bilingual> = {
  day: bi("பகல்", "Day"),
  night: bi("இரவு", "Night"),
};

export const WEEKDAY_EN = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const DAY_GROUP_EN: Record<string, string> = {
  பு: "Wednesday, Saturday",
  வெ: "Friday",
  செ: "Sunday, Tuesday",
  வி: "Thursday",
  ச: "Monday",
};

const PANCHA_AVAILABLE_WEEKDAY_SET = new Set([6, 4, 2, 5, 3]);

const TAMIL_WEEKDAY_NAMES = [
  "ஞாயிறு",
  "திங்கள்",
  "செவ்வாய்",
  "புதன்",
  "வியாழன்",
  "வெள்ளி",
  "சனி",
] as const;

function panchaDisplayWeekday(weekdayIndex: number): number {
  let day = ((weekdayIndex % 7) + 7) % 7;
  for (let i = 0; i < 7; i++) {
    if (PANCHA_AVAILABLE_WEEKDAY_SET.has(day)) return day;
    day = (day - 1 + 7) % 7;
  }
  return 6;
}

/** Bilingual weekday for Pancha Patchi display (Sun/Mon → previous Pancha day). */
export function weekdayBilingual(weekdayIndex: number): Bilingual {
  const displayWeekday = panchaDisplayWeekday(weekdayIndex);
  const ta = TAMIL_WEEKDAY_NAMES[displayWeekday] ?? "";
  const en = WEEKDAY_EN[displayWeekday] ?? "";
  return bi(ta, en);
}

export function dayGroupBilingual(key: string, taLabel: string): Bilingual {
  return bi(taLabel, DAY_GROUP_EN[key] ?? taLabel);
}

export function jamamBilingual(index: number): Bilingual {
  return bi(`ஜாமம் ${index}`, `Jamam ${index}`);
}

export function currentJamamLabel(index: number): Bilingual {
  return bi(`தற்போதைய ஜாமம் ${index}`, `Current jamam ${index}`);
}

export function nextJamamLabel(index: number): Bilingual {
  return bi(`அடுத்த ஜாமம் ${index}`, `Next jamam ${index}`);
}

/** Display jamam label for an Excel yama (1–5) in the given period (day 1–5, night 6–10). */
export function jamamBilingualForYama(yama: number, period: "day" | "night"): Bilingual {
  const index = period === "day" ? yama : yama + 5;
  return jamamBilingual(index);
}

export function durationBilingual(h: number, m: number): Bilingual {
  if (h === 0) return bi(`${m} நிமிடம்`, `${m} min`);
  if (m === 0) return bi(`${h} மணி`, `${h} hr`);
  return bi(`${h} மணி ${m} நிமிடம்`, `${h} hr ${m} min`);
}

export const PATCHI_EN: Record<string, string> = {
  காகம்: "Crow",
  வல்லூறு: "Vulture",
  கோழி: "Hen",
  ஆந்தை: "Owl",
  மயில்: "Peacock",
};

/** Bird emojis for the five Pancha Pakshi birds. */
export const PATCHI_SYMBOL: Record<string, string> = {
  காகம்: "🐦",
  வல்லூறு: "🦅",
  கோழி: "🐔",
  ஆந்தை: "🦉",
  மயில்: "🦚",
};

export function patchiBaseName(name: string): string {
  return name
    .replace(/[\s\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{2B1B}]+/gu, "")
    .trim();
}

export function formatPatchiName(name: string): string {
  const base = patchiBaseName(name) || name.trim();
  const symbol = PATCHI_SYMBOL[base];
  return symbol ? `${base} ${symbol}` : name.trim();
}

export function patchiLabelBilingual(name: string): Bilingual {
  const base = patchiBaseName(name) || name.trim();
  const enName = PATCHI_EN[base] ?? base;
  return bi(base, enName);
}

export function patchiEmoji(name: string): string | undefined {
  return PATCHI_SYMBOL[patchiBaseName(name) || name.trim()];
}

export function patchiBilingual(name: string): Bilingual {
  const base = patchiBaseName(name) || name.trim();
  const symbol = PATCHI_SYMBOL[base];
  const ta = symbol ? `${base} ${symbol}` : name.trim();
  const enName = PATCHI_EN[base] ?? base;
  const en = symbol ? `${enName} ${symbol}` : enName;
  return bi(ta, en);
}

/** Pancha Patchi birds in display order (Tamil keys). */
export const PATCHI_ORDER = ["காகம்", "வல்லூறு", "கோழி", "ஆந்தை", "மயில்"] as const;

/** Natpu (friends) — each bird maps to two allied birds. */
export const PATCHI_NATPU: Record<(typeof PATCHI_ORDER)[number], readonly string[]> = {
  காகம்: ["ஆந்தை", "கோழி"],
  வல்லூறு: ["மயில்", "ஆந்தை"],
  கோழி: ["மயில்", "காகம்"],
  ஆந்தை: ["காகம்", "வல்லூறு"],
  மயில்: ["கோழி", "வல்லூறு"],
};

/** Enemies — each bird maps to two opposing birds. */
export const PATCHI_ENEMIES: Record<(typeof PATCHI_ORDER)[number], readonly string[]> = {
  காகம்: ["மயில்", "வல்லூறு"],
  வல்லூறு: ["கோழி", "காகம்"],
  கோழி: ["ஆந்தை", "வல்லூறு"],
  ஆந்தை: ["மயில்", "கோழி"],
  மயில்: ["காகம்", "ஆந்தை"],
};

export function patchiListBilingual(taNames: readonly string[]): Bilingual {
  const items = taNames.map((name) => patchiBilingual(name));
  return bi(
    items.map((item) => item.ta).join(", "),
    items.map((item) => item.en).join(", "),
  );
}

export function sectionLabelBilingual(label: string): Bilingual {
  if (label === "பகல்") return PERIOD_BI.day;
  if (label === "இரவு") return PERIOD_BI.night;
  return bi(label, label);
}

export function periodAthikaraPatchiHeader(period: "day" | "night"): {
  title: Bilingual;
  period: Bilingual;
} {
  return {
    title: UI.athikaraPatchi,
    period: PERIOD_BI[period],
  };
}

export function pakshaLabelBilingual(pakshaId: "valarpirai" | "theipirai"): Bilingual {
  return PAKSHA_BI[pakshaId];
}
