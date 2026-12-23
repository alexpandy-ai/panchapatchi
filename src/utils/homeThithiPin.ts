import { cycleStartFor } from "./jamam";
import type { GeoCoords } from "./location";
import type { PakshaId } from "./paksha";
import { getNextSunrise } from "./sunrise";

const STORAGE_KEY = "pancha-patchi-home-thithi-pin";

export interface HomeThithiPin {
  pakshaId: PakshaId;
  thithiNumber: number;
  cycleStartMs: number;
  nextSunriseMs: number;
  lat: number | null;
  lng: number | null;
}

function isPakshaId(value: unknown): value is PakshaId {
  return value === "valarpirai" || value === "theipirai";
}

const PLACE_MATCH_DEGREES = 0.05;
const CYCLE_MATCH_MS = 5 * 60_000;

function sameCoords(pin: HomeThithiPin, coords: GeoCoords | null): boolean {
  if (coords === null) return pin.lat === null && pin.lng === null;
  if (pin.lat === null || pin.lng === null) return false;
  return (
    Math.abs(pin.lat - coords.lat) <= PLACE_MATCH_DEGREES &&
    Math.abs(pin.lng - coords.lng) <= PLACE_MATCH_DEGREES
  );
}

function parsePin(raw: string): HomeThithiPin | null {
  try {
    const value = JSON.parse(raw) as Partial<HomeThithiPin>;
    const { pakshaId, thithiNumber, cycleStartMs, nextSunriseMs, lat = null, lng = null } = value;
    if (!isPakshaId(pakshaId)) return null;
    if (!Number.isInteger(thithiNumber) || thithiNumber === undefined || thithiNumber < 1 || thithiNumber > 15) {
      return null;
    }
    if (!Number.isFinite(cycleStartMs) || !Number.isFinite(nextSunriseMs)) return null;
    if (lat !== null && !Number.isFinite(lat)) return null;
    if (lng !== null && !Number.isFinite(lng)) return null;
    return {
      pakshaId,
      thithiNumber,
      cycleStartMs: cycleStartMs as number,
      nextSunriseMs: nextSunriseMs as number,
      lat,
      lng,
    };
  } catch {
    return null;
  }
}

export function readHomeThithiPin(): HomeThithiPin | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? parsePin(raw) : null;
  } catch {
    return null;
  }
}

export function clearHomeThithiPin(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* Private mode can refuse storage. */
  }
}

export function saveHomeThithiPin(input: {
  pakshaId: PakshaId;
  thithiNumber: number;
  moment: Date;
  coords: GeoCoords | null;
}): HomeThithiPin {
  const cycleStart = cycleStartFor(input.moment, input.coords);
  const pin: HomeThithiPin = {
    pakshaId: input.pakshaId,
    thithiNumber: input.thithiNumber,
    cycleStartMs: cycleStart.getTime(),
    nextSunriseMs: getNextSunrise(cycleStart, input.coords).getTime(),
    lat: input.coords?.lat ?? null,
    lng: input.coords?.lng ?? null,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pin));
  } catch {
    /* Keep the in-memory pin even if storage is unavailable. */
  }
  return pin;
}

/** True when `now` is still inside the saved sunrise-to-sunrise window. */
export function homeThithiPinIsCurrent(pin: HomeThithiPin, now: Date): boolean {
  return now.getTime() < pin.nextSunriseMs;
}

/** Use the saved Thithi only for the same place and the same sunrise cycle as `moment`. */
export function homeThithiPinApplies(
  pin: HomeThithiPin,
  moment: Date,
  coords: GeoCoords | null,
): boolean {
  if (!sameCoords(pin, coords)) return false;
  if (moment.getTime() < pin.cycleStartMs - CYCLE_MATCH_MS) return false;
  if (!homeThithiPinIsCurrent(pin, moment)) return false;
  return Math.abs(cycleStartFor(moment, coords).getTime() - pin.cycleStartMs) <= CYCLE_MATCH_MS;
}
