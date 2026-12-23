import assert from "node:assert/strict";
import test from "node:test";
import {
  clearHomeThithiPin,
  homeThithiPinApplies,
  homeThithiPinIsCurrent,
  readHomeThithiPin,
  saveHomeThithiPin,
} from "./homeThithiPin.ts";
import type { GeoCoords } from "./location.ts";
import { cycleStartFor } from "./jamam.ts";
import { getNextSunrise, getSunrise } from "./sunrise.ts";
import { placeInputInstant } from "./placeClock.ts";

const CHENNAI: GeoCoords = { lat: 13.0827, lng: 80.2707 };

function installMemoryStorage() {
  const store = new Map<string, string>();
  const memory = {
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
  };
  Object.defineProperty(globalThis, "localStorage", { value: memory, configurable: true });
}

test("a kept Home thithi survives midnight and ends at the next local sunrise", () => {
  installMemoryStorage();
  clearHomeThithiPin();

  const evening = placeInputInstant("2026-12-23", "21:15", CHENNAI);
  const pin = saveHomeThithiPin({
    pakshaId: "theipirai",
    thithiNumber: 3,
    moment: evening,
    coords: CHENNAI,
  });

  const afterMidnight = placeInputInstant("2026-12-24", "00:40", CHENNAI);
  const cycleStart = cycleStartFor(evening, CHENNAI);
  const nextSunrise = getNextSunrise(cycleStart, CHENNAI);
  const beforeSunrise = new Date(nextSunrise.getTime() - 60_000);
  const atSunrise = nextSunrise;

  assert.equal(readHomeThithiPin()?.thithiNumber, 3);
  assert.equal(homeThithiPinApplies(pin, evening, CHENNAI), true);
  assert.equal(homeThithiPinApplies(pin, afterMidnight, CHENNAI), true);
  assert.equal(homeThithiPinApplies(pin, beforeSunrise, CHENNAI), true);
  assert.equal(
    homeThithiPinApplies(pin, afterMidnight, { lat: CHENNAI.lat + 0.001, lng: CHENNAI.lng - 0.001 }),
    true,
  );
  assert.equal(homeThithiPinIsCurrent(pin, atSunrise), false);
  assert.equal(homeThithiPinApplies(pin, atSunrise, CHENNAI), false);
  assert.equal(cycleStart.getTime(), getSunrise(evening, CHENNAI).getTime());
});

test("clearing the pin restores automatic Home thithi selection", () => {
  installMemoryStorage();
  saveHomeThithiPin({
    pakshaId: "valarpirai",
    thithiNumber: 8,
    moment: placeInputInstant("2026-12-23", "10:00", CHENNAI),
    coords: CHENNAI,
  });
  clearHomeThithiPin();
  assert.equal(readHomeThithiPin(), null);
});
