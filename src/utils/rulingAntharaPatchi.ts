import { displayActivity } from "./activityLabel";
import { PATCHI_ORDER, type Bilingual } from "./bilingual";
import type { GeoCoords } from "./location";
import { PATCHI_NUMBERS_TABLE } from "./natchathiraPatchi";
import {
  PATCHI_INFORMATION_BIRDS,
  PATCHI_INFORMATION_TABLES,
  type PatchiInformationBird,
} from "./patchiDetails";
import { masterActivityWeekday } from "./scheduleMaster";
import type { ThithiPatchiEntry } from "./thithi";
import { thithiScheduleBirdNow, type ThithiScheduleBird } from "./thithiSchedule";

/** Ruling (அரசு) in the active Antharam. Short and full Tamil forms both count. */
const RULING_ACTIVITY = "அரசு";

/**
 * Backgrounds for the நிறம் table's current colour names.
 * A table colour is painted only when both labels match. Any other name stays unpainted.
 */
const NAMED_COLOR_SWATCHES = [
  { ta: "நீலம்", en: "Blue", background: "#1e5aa8", text: "#f6f1e6" },
  { ta: "பச்சை", en: "Green", background: "#0f6b38", text: "#f6f1e6" },
  { ta: "மஞ்சள்", en: "Yellow", background: "#f0c84a", text: "#1c2118" },
  { ta: "சிவப்பு", en: "Red", background: "#9d2c2c", text: "#f6f1e6" },
  { ta: "ஊதா", en: "Purple", background: "#6b348f", text: "#f6f1e6" },
] as const;

export interface PatchiColorPaint {
  background: string;
  text: string;
}

export type PatchiTableColor =
  | { status: "ready"; name: Bilingual; background: string; text: string }
  | { status: "unpainted"; name: Bilingual };

export interface RulingAntharaPatchiInput {
  pakshaId: ThithiPatchiEntry["pakshaId"];
  thithiNumber: number;
  moment: Date;
  coords: GeoCoords | null;
  /** Effective Pirai / Thithi shown on Home, including a dropdown override. */
  nightThithi: ThithiPatchiEntry;
}

export type RulingAntharaLookup =
  | { status: "noSchedule" }
  | { status: "noRulingBird"; index: number; start: Date; end: Date }
  | {
      status: "ruling";
      bird: ThithiScheduleBird;
      index: number;
      start: Date;
      end: Date;
    };

/**
 * Bird whose activity is Ruling (அரசு) in the Antharam that contains `moment`.
 *
 * Same path as Home's bird chips: Thithi Schedule → Schedule → All
 * (`thithiScheduleBirdNow` with `masterActivityWeekday`), including sunrise-to-sunrise
 * jamams and day/night Antharam rows 6–10. Null schedule, or zero or several ruling
 * birds, is a miss — the caller must not pick a bird.
 */
export function rulingAntharaPatchi(input: RulingAntharaPatchiInput): RulingAntharaLookup {
  const result = thithiScheduleBirdNow({
    pakshaId: input.pakshaId,
    thithiNumber: input.thithiNumber,
    bird: PATCHI_ORDER[0],
    moment: input.moment,
    coords: input.coords,
    nightThithi: input.nightThithi,
    activityWeekdayOf: masterActivityWeekday,
  });
  if (result.status !== "ok") return { status: "noSchedule" };

  const rulers = result.matrix.rows.filter(
    (row) => displayActivity(row.activities[result.segmentIndex] ?? "") === RULING_ACTIVITY,
  );
  const window = {
    index: result.antharam.index,
    start: result.antharam.start,
    end: result.antharam.end,
  };
  if (rulers.length !== 1) return { status: "noRulingBird", ...window };
  return { status: "ruling", bird: rulers[0].patchi, ...window };
}

/** Number from the எண் table, or null when that bird has no row. */
export function patchiTableNumber(bird: string): number | null {
  const row = PATCHI_NUMBERS_TABLE.find((entry) => entry.patchi === bird);
  return row ? row.number : null;
}

/** Paint for a நிறம் label pair. A partial or unknown name returns null. */
export function paintForPatchiColor(name: Bilingual): PatchiColorPaint | null {
  const swatch = NAMED_COLOR_SWATCHES.find((entry) => entry.ta === name.ta && entry.en === name.en);
  return swatch ? { background: swatch.background, text: swatch.text } : null;
}

/** Colour from the நிறம் table. Null when the bird has no cell. */
export function patchiTableColor(bird: string): PatchiTableColor | null {
  const index = PATCHI_INFORMATION_BIRDS.findIndex((entry) => entry === (bird as PatchiInformationBird));
  if (index < 0) return null;
  const table = PATCHI_INFORMATION_TABLES.find((entry) => entry.id === "niram");
  const name = table?.cells[index]?.lines[0];
  if (!name) return null;
  const paint = paintForPatchiColor(name);
  if (!paint) return { status: "unpainted", name };
  return { status: "ready", name, background: paint.background, text: paint.text };
}

export type RulingAntharaCardModel =
  | { kind: "pending"; antharamEnd: null }
  | { kind: "unavailable"; antharamEnd: Date | null }
  | {
      kind: "bird";
      bird: ThithiScheduleBird;
      number: number | null;
      color: PatchiTableColor | null;
      antharamEnd: Date;
    };

export interface RulingAntharaCardModelInput {
  /** Thithi is still calculating. Do not look up a bird yet. */
  pending: boolean;
  nightThithi: ThithiPatchiEntry | null;
  moment: Date;
  coords: GeoCoords | null;
}

/** What the Home card shows for this moment. Table misses stay null. */
export function rulingAntharaCardModel(input: RulingAntharaCardModelInput): RulingAntharaCardModel {
  if (input.pending) return { kind: "pending", antharamEnd: null };
  if (!input.nightThithi) return { kind: "unavailable", antharamEnd: null };

  const lookup = rulingAntharaPatchi({
    pakshaId: input.nightThithi.pakshaId,
    thithiNumber: input.nightThithi.thithiNumber,
    moment: input.moment,
    coords: input.coords,
    nightThithi: input.nightThithi,
  });
  switch (lookup.status) {
    case "noSchedule":
      return { kind: "unavailable", antharamEnd: null };
    case "noRulingBird":
      return { kind: "unavailable", antharamEnd: lookup.end };
    case "ruling":
      return {
        kind: "bird",
        bird: lookup.bird,
        number: patchiTableNumber(lookup.bird),
        color: patchiTableColor(lookup.bird),
        antharamEnd: lookup.end,
      };
    default: {
      const unreachable: never = lookup;
      return unreachable;
    }
  }
}

/**
 * Wait until the Antharam boundary, but wake at least once a second so a clock
 * change is picked up without a refresh. `remaining + 40ms` lands after the
 * end-exclusive boundary.
 */
export function rulingAntharaWakeDelay(antharamEnd: Date | null, moment: Date): number {
  if (!antharamEnd) return 1000;
  const remaining = antharamEnd.getTime() - moment.getTime();
  if (remaining <= 0) return 1000;
  return Math.min(1000, remaining + 40);
}
