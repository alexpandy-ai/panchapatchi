import { bi, PATCHI_ORDER, type Bilingual } from "./bilingual";
import type { PakshaId } from "./paksha";

export interface ThithiPakshaGroup {
  thithis: readonly [Bilingual, Bilingual, Bilingual];
  planet: Bilingual;
  patchi: (typeof PATCHI_ORDER)[number];
  /** Information → Thithi Patchi bracket day only. Schedule views keep the derived day. */
  athikaraDisplayDay: Bilingual;
}

/** Weekday for each Thithi Patchi planet abbreviation (Graham → Day). */
export const THITHI_PLANET_DAYS: Record<string, Bilingual> = {
  செ: bi("செவ்வாய்", "Tuesday"),
  பு: bi("புதன்", "Wednesday"),
  வி: bi("வியாழன்", "Thursday"),
  வெ: bi("வெள்ளி", "Friday"),
  ச: bi("சனி", "Saturday"),
};

export function getThithiPlanetDay(planet: Bilingual): Bilingual {
  return THITHI_PLANET_DAYS[planet.ta] ?? planet;
}

/** Calendar weekday index (0–6) for a Thithi Patchi planet row — used by alternate schedule. */
const THITHI_PLANET_WEEKDAY: Record<string, number> = {
  செ: 2,
  பு: 3,
  வி: 4,
  வெ: 5,
  ச: 6,
};

export function getThithiPlanetWeekday(planet: Bilingual): number {
  return THITHI_PLANET_WEEKDAY[planet.ta] ?? 2;
}

/** தேய்பிறை thithi patchi — five groups of three thithis. */
export const THITHI_PATCHI_THEIPIRAI: ThithiPakshaGroup[] = [
  {
    thithis: [bi("பிரதமை", "Prathamai"), bi("சஷ்டி", "Sashti"), bi("ஏகாதசி", "Ekadasi")],
    planet: bi("செ", "Mars"),
    patchi: "ஆந்தை",
    athikaraDisplayDay: bi("சனி", "Saturday"),
  },
  {
    thithis: [bi("துவிதியை", "Dwitiyai"), bi("சப்தமி", "Sapthami"), bi("துவாதசி", "Dwadasi")],
    planet: bi("பு", "Mercury"),
    patchi: "வல்லூறு",
    athikaraDisplayDay: bi("செவ்வாய்", "Tuesday"),
  },
  {
    thithis: [bi("திரிதியை", "Trithiyai"), bi("அஷ்டமி", "Ashtami"), bi("திரியோதசி", "Trayodasi")],
    planet: bi("வி", "Jupiter"),
    patchi: "மயில்",
    athikaraDisplayDay: bi("புதன்", "Wednesday"),
  },
  {
    thithis: [bi("சதுர்த்தி", "Chathurthi"), bi("நவமி", "Navami"), bi("சதுர்தசி", "Chaturdasi")],
    planet: bi("வெ", "Venus"),
    patchi: "கோழி",
    athikaraDisplayDay: bi("வியாழன்", "Thursday"),
  },
  {
    thithis: [bi("பஞ்சமி", "Panchami"), bi("தசமி", "Dasami"), bi("அமாவாசை", "Amavasya")],
    planet: bi("ச", "Saturn"),
    patchi: "காகம்",
    athikaraDisplayDay: bi("வெள்ளி", "Friday"),
  },
];

/**
 * வளர்பிறை thithi patchi — five groups of three thithis.
 * Planets (Mars, Saturn, Venus, Jupiter, Mercury) and athikara birds are
 * Valarpirai-specific; they do not follow the Theipirai graham-day order.
 */
export const THITHI_PATCHI_VALARPIRAI: ThithiPakshaGroup[] = [
  {
    thithis: [bi("பிரதமை", "Prathamai"), bi("சஷ்டி", "Sashti"), bi("ஏகாதசி", "Ekadasi")],
    planet: bi("செ", "Mars"),
    patchi: "வல்லூறு",
    athikaraDisplayDay: bi("வெள்ளி", "Friday"),
  },
  {
    thithis: [bi("துவிதியை", "Dwitiyai"), bi("சப்தமி", "Sapthami"), bi("துவாதசி", "Dwadasi")],
    planet: bi("ச", "Saturn"),
    patchi: "ஆந்தை",
    athikaraDisplayDay: bi("வியாழன்", "Thursday"),
  },
  {
    thithis: [bi("திரிதியை", "Trithiyai"), bi("அஷ்டமி", "Ashtami"), bi("திரியோதசி", "Trayodasi")],
    planet: bi("வெ", "Venus"),
    patchi: "காகம்",
    athikaraDisplayDay: bi("புதன்", "Wednesday"),
  },
  {
    thithis: [bi("சதுர்த்தி", "Chathurthi"), bi("நவமி", "Navami"), bi("சதுர்தசி", "Chaturdasi")],
    planet: bi("வி", "Jupiter"),
    patchi: "கோழி",
    athikaraDisplayDay: bi("செவ்வாய்", "Tuesday"),
  },
  {
    thithis: [bi("பஞ்சமி", "Panchami"), bi("தசமி", "Dasami"), bi("பௌர்ணமி", "Pournami")],
    planet: bi("பு", "Mercury"),
    patchi: "மயில்",
    athikaraDisplayDay: bi("சனி", "Saturday"),
  },
];

export const THITHI_PATCHI_BY_PAKSHA: Record<PakshaId, ThithiPakshaGroup[]> = {
  theipirai: THITHI_PATCHI_THEIPIRAI,
  valarpirai: THITHI_PATCHI_VALARPIRAI,
};

/** Lunar day 1–15 for each table row and thithi column. */
export const THITHI_NUMBERS_BY_GROUP: readonly (readonly [number, number, number])[] = [
  [1, 6, 11],
  [2, 7, 12],
  [3, 8, 13],
  [4, 9, 14],
  [5, 10, 15],
];

export function getThithiCellPosition(thithiNumber: number): {
  groupIndex: number;
  thithiIndex: number;
} {
  for (let groupIndex = 0; groupIndex < THITHI_NUMBERS_BY_GROUP.length; groupIndex++) {
    const thithiIndex = THITHI_NUMBERS_BY_GROUP[groupIndex].indexOf(thithiNumber);
    if (thithiIndex >= 0) {
      return { groupIndex, thithiIndex };
    }
  }

  return { groupIndex: 0, thithiIndex: 0 };
}

export const THITHI_PATCHI_GROUP_SIZE = 3;

export interface MergedThithiDayRow {
  /** Thithi names that share both day columns, in first-seen order, one per line. */
  thithis: readonly Bilingual[];
  /** Weekday shown in that Pirai's Days column. Null when the thithi is not in that Pirai. */
  valarpiraiDay: Bilingual | null;
  theipiraiDay: Bilingual | null;
  thithiNumbers: readonly number[];
  /** Set when the name exists in only one Pirai, so day 15 does not highlight both rows. */
  onlyPaksha?: PakshaId;
}

interface SingleThithiDayRow {
  thithi: Bilingual;
  valarpiraiDay: Bilingual | null;
  theipiraiDay: Bilingual | null;
  thithiNumber: number;
  onlyPaksha?: PakshaId;
}

function thithiDayRow(
  thithiNumber: number,
  thithi: Bilingual,
  onlyPaksha?: PakshaId,
): SingleThithiDayRow {
  const { groupIndex } = getThithiCellPosition(thithiNumber);
  return {
    thithi,
    valarpiraiDay:
      onlyPaksha === "theipirai"
        ? null
        : getThithiPlanetDay(THITHI_PATCHI_VALARPIRAI[groupIndex].planet),
    theipiraiDay:
      onlyPaksha === "valarpirai"
        ? null
        : getThithiPlanetDay(THITHI_PATCHI_THEIPIRAI[groupIndex].planet),
    thithiNumber,
    onlyPaksha,
  };
}

function dayLabel(day: Bilingual | null): string {
  return day?.ta ?? "—";
}

function singleThithiDayRows(): SingleThithiDayRow[] {
  const rows: SingleThithiDayRow[] = [];
  for (let thithiNumber = 1; thithiNumber <= 14; thithiNumber += 1) {
    const { groupIndex, thithiIndex } = getThithiCellPosition(thithiNumber);
    rows.push(
      thithiDayRow(
        thithiNumber,
        THITHI_PATCHI_VALARPIRAI[groupIndex].thithis[thithiIndex],
      ),
    );
  }
  const fullMoon = getThithiCellPosition(15);
  rows.push(
    thithiDayRow(
      15,
      THITHI_PATCHI_VALARPIRAI[fullMoon.groupIndex].thithis[fullMoon.thithiIndex],
      "valarpirai",
    ),
  );
  rows.push(
    thithiDayRow(
      15,
      THITHI_PATCHI_THEIPIRAI[fullMoon.groupIndex].thithis[fullMoon.thithiIndex],
      "theipirai",
    ),
  );
  return rows;
}

/**
 * One row per shared day pair. Names join a row only when both Pirai days match.
 * பௌர்ணமி and அமாவாசை stay separate because the other column is blank.
 */
export function getMergedThithiDayRows(): MergedThithiDayRow[] {
  const grouped: {
    thithis: Bilingual[];
    thithiNumbers: number[];
    valarpiraiDay: Bilingual | null;
    theipiraiDay: Bilingual | null;
    onlyPaksha?: PakshaId;
  }[] = [];

  for (const row of singleThithiDayRows()) {
    const match = grouped.find(
      (entry) =>
        dayLabel(entry.valarpiraiDay) === dayLabel(row.valarpiraiDay) &&
        dayLabel(entry.theipiraiDay) === dayLabel(row.theipiraiDay),
    );
    if (match) {
      match.thithis.push(row.thithi);
      match.thithiNumbers.push(row.thithiNumber);
      continue;
    }
    grouped.push({
      thithis: [row.thithi],
      thithiNumbers: [row.thithiNumber],
      valarpiraiDay: row.valarpiraiDay,
      theipiraiDay: row.theipiraiDay,
      onlyPaksha: row.onlyPaksha,
    });
  }

  return grouped;
}
