import assert from "node:assert/strict";
import test from "node:test";
import * as Astronomy from "astronomy-engine";
import {
  addDays,
  calendarYear,
  degreeRange,
  effectiveCalculationDate,
  formatPlaceInstant,
  formatPlaceTime,
  localDateKey,
  localMidnight,
  moonSamples,
  peekCalendarYear,
  placeKey,
  placeSunrise,
  placeSunset,
  placeToday,
  placeWallClock,
  placeWallClockInstant,
  SECTOR_COUNT,
  SECTOR_DEGREES,
  sectorForAngle,
  sectorIndex,
  THITHIS_PER_PIRAI,
  thithiIndexForAngle,
  thithiLabel,
  type ThithiPlace,
} from "./calendar.ts";
import { AMAVASAI_INDEX, POURNAMI_INDEX, thithiIndexToSelection } from "./thithiIds.ts";

const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;

const CHENNAI: ThithiPlace = { coords: { lat: 13.0827, lng: 80.2707 }, timeZone: "Asia/Kolkata" };
const NEW_YORK: ThithiPlace = { coords: { lat: 40.7128, lng: -74.006 }, timeZone: "America/New_York" };
const FIXED_DEFAULT: ThithiPlace = { coords: null, timeZone: "Asia/Kolkata" };

test("angle rule: 15 equal 12° sectors per Pirai, no unnamed sector", () => {
  assert.equal(THITHIS_PER_PIRAI, 15);
  assert.equal(SECTOR_DEGREES, 12);
  assert.equal(180 / 12, THITHIS_PER_PIRAI);
  assert.equal(SECTOR_COUNT, 30);
  assert.equal(sectorIndex(0), 15);
  assert.equal(sectorIndex(14), 29);
  assert.equal(sectorIndex(15), 0);
  assert.equal(sectorIndex(29), 14);
  assert.throws(() => sectorIndex(-1));
  assert.throws(() => sectorIndex(30));
  assert.throws(() => sectorIndex(1.5));
  assert.equal(degreeRange(15), "0°–12°");
  assert.equal(degreeRange(29), "168°–180°");
  assert.equal(degreeRange(0), "180°–192°");
  assert.equal(degreeRange(14), "348°–360°");
  assert.equal(thithiLabel(15), "வளர்பிறை பிரதமை");
  assert.equal(thithiLabel(29), "பௌர்ணமி");
  assert.equal(thithiLabel(0), "தேய்பிறை பிரதமை");
  assert.equal(thithiLabel(14), "அமாவாசை");
});

test("sector mapping is a bijection onto the 30 thithis, 15 distinct and ordered per Pirai", () => {
  const indices = Array.from({ length: SECTOR_COUNT }, (_, sector) => sectorIndex(sector));
  assert.equal(new Set(indices).size, 30);
  assert.ok(indices.every((index) => Number.isInteger(index) && index >= 0 && index <= 29));
  for (const [pakshaId, firstSector] of [
    ["valarpirai", 0],
    ["theipirai", 15],
  ] as const) {
    const numbers = Array.from({ length: 15 }, (_, offset) => {
      const selection = thithiIndexToSelection(sectorIndex(firstSector + offset));
      assert.equal(selection.pakshaId, pakshaId);
      return selection.thithiNumber;
    });
    assert.deepEqual(numbers, Array.from({ length: 15 }, (_, offset) => offset + 1));
    assert.equal(new Set(numbers).size, 15);
  }
  // Valarpirai ends with Pournami, Theipirai with Amavasai; every sector has a real name.
  assert.equal(thithiLabel(sectorIndex(14), "en"), "Pournami");
  assert.equal(thithiLabel(sectorIndex(29), "en"), "Amavasya");
  for (let sector = 0; sector < SECTOR_COUNT; sector += 1) {
    for (const language of ["ta", "en"] as const) {
      const label = thithiLabel(sectorIndex(sector), language);
      assert.ok(label.length > 0 && !/unnamed|பெயரிடப்படாத/i.test(label));
    }
  }
});

test("every angle 0°–360° (every 0.01° plus boundary neighbours) maps to exactly one valid thithi", () => {
  const counts = new Array<number>(SECTOR_COUNT).fill(0);
  let previousSector = 0;
  // Integer hundredths avoid accumulated floating-point error; k / 100 is exact at multiples of 12.
  for (let hundredths = 0; hundredths <= 36_000; hundredths += 1) {
    const angle = hundredths / 100;
    const sector = sectorForAngle(angle);
    assert.ok(Number.isInteger(sector) && sector >= 0 && sector < SECTOR_COUNT, `angle ${angle}`);
    const index = thithiIndexForAngle(angle);
    assert.equal(index, sectorIndex(sector));
    const { pakshaId, thithiNumber } = thithiIndexToSelection(index);
    if (hundredths < 36_000) {
      // Right Pirai and the right thithi number: 1 + floor((angle within the Pirai) / 12).
      assert.equal(pakshaId, angle < 180 ? "valarpirai" : "theipirai", `angle ${angle}`);
      assert.equal(thithiNumber, 1 + Math.floor((angle % 180) / 12), `angle ${angle}`);
      assert.ok(sector >= previousSector, `no gap, overlap or reversal at ${angle}`);
      assert.ok(sector - previousSector <= 1, `no skipped sector at ${angle}`);
      previousSector = sector;
      counts[sector] += 1;
    } else {
      // 360° is the same point as 0°: Amavasai ends and Valarpirai Prathamai begins.
      assert.equal(sector, 0);
      assert.deepEqual(thithiIndexToSelection(index), { pakshaId: "valarpirai", thithiNumber: 1 });
    }
  }
  assert.ok(counts.every((count) => count === 1200), `0.01° samples per sector: ${counts.join(",")}`);
});

test("sector boundaries sit at multiples of 12° and include their start angle", () => {
  const EPSILON = 1e-9;
  for (let boundary = 0; boundary <= 360; boundary += 12) {
    const sector = (boundary / 12) % SECTOR_COUNT;
    const before = (sector + SECTOR_COUNT - 1) % SECTOR_COUNT;
    assert.equal(sectorForAngle(boundary), sector, `exactly ${boundary}°`);
    assert.equal(sectorForAngle(boundary + EPSILON), sector, `just above ${boundary}°`);
    assert.equal(sectorForAngle(boundary - EPSILON), before, `just below ${boundary}°`);
    assert.equal(thithiIndexForAngle(boundary), sectorIndex(sector));
    if (boundary < 360) {
      assert.equal(sectorForAngle(boundary + 6), sector, `middle of the sector at ${boundary}°`);
    }
  }
  // Angles outside 0–360 wrap around the circle.
  assert.equal(sectorForAngle(-1), 29);
  assert.equal(sectorForAngle(372), 1);
  assert.throws(() => sectorForAngle(Number.NaN));
});

test("Valarpirai ↔ Theipirai transitions at 180° and 360°/0°", () => {
  // 180°: Pournami (last Valarpirai sector) → Prathamai of Theipirai.
  assert.equal(thithiIndexForAngle(179.999), POURNAMI_INDEX);
  assert.deepEqual(thithiIndexToSelection(thithiIndexForAngle(179.999)), { pakshaId: "valarpirai", thithiNumber: 15 });
  assert.equal(thithiLabel(thithiIndexForAngle(180), "en"), "Theipirai Prathamai");
  assert.deepEqual(thithiIndexToSelection(thithiIndexForAngle(180)), { pakshaId: "theipirai", thithiNumber: 1 });
  // 360°/0°: Amavasai (last Theipirai sector) → Prathamai of Valarpirai.
  assert.equal(thithiIndexForAngle(359.999), AMAVASAI_INDEX);
  assert.deepEqual(thithiIndexToSelection(thithiIndexForAngle(359.999)), { pakshaId: "theipirai", thithiNumber: 15 });
  for (const angle of [0, 360]) {
    assert.equal(thithiLabel(thithiIndexForAngle(angle), "en"), "Valarpirai Prathamai");
    assert.deepEqual(thithiIndexToSelection(thithiIndexForAngle(angle)), { pakshaId: "valarpirai", thithiNumber: 1 });
  }
});

test("calendar events are real Moon–Sun crossings of 12° boundaries, assigned by sunset (Chennai)", () => {
  const rows = calendarYear(2026, CHENNAI);
  const events = rows.flatMap((row) => row.events.map((event) => ({ row, event })));
  assert.ok(events.length >= 340, `events in 2026: ${events.length}`);
  const seenSectors = new Set<number>();
  for (const { row, event } of events) {
    assert.equal(event.endAngle - event.angle, 12);
    assert.equal(event.angle, event.sector * 12);
    assert.equal(event.index, thithiIndexForAngle(event.angle));
    seenSectors.add(event.sector);
    // The elongation at the event instant is the boundary angle: just before it is lower, just after it is higher.
    const time = Date.parse(event.full);
    const phase = Astronomy.MoonPhase(new Date(time));
    const wrapped = (phase - event.angle + 540) % 360 - 180;
    assert.ok(Math.abs(wrapped) < 0.001, `phase ${phase} vs ${event.angle}`);
    assert.equal(thithiIndexForAngle(Astronomy.MoonPhase(new Date(time + MINUTE_MS))), event.index);
    assert.equal(
      thithiIndexForAngle(Astronomy.MoonPhase(new Date(time - MINUTE_MS))),
      sectorIndex((event.sector + SECTOR_COUNT - 1) % SECTOR_COUNT),
    );
    // Sunset rule: before the place's sunset it belongs to that civil date, at or after sunset to the next.
    const sunset = placeSunset(CHENNAI, localDateKey(CHENNAI, new Date(time)));
    const expectedDate = time >= sunset.getTime() ? addDays(localDateKey(CHENNAI, new Date(time)), 1) : localDateKey(CHENNAI, new Date(time));
    assert.equal(event.date, expectedDate);
    assert.equal(row.date, event.date);
  }
  assert.equal(seenSectors.size, 30, "all 30 sectors occur during the year");
  for (const row of rows) {
    assert.ok(Number.isInteger(row.assumed) && row.assumed >= 0 && row.assumed <= 29, row.date);
    assert.ok(Number.isInteger(row.anchorIndex), row.date);
    assert.equal(row.endAngle - row.angle, 12);
    assert.equal(row.assumed, thithiIndexForAngle(row.angle));
  }
  // Day to day the thithi only moves forward by 0, 1 or 2 sectors.
  for (let i = 1; i < rows.length; i += 1) {
    const step = (sectorForAngle(rows[i].angle) - sectorForAngle(rows[i - 1].angle) + SECTOR_COUNT) % SECTOR_COUNT;
    assert.ok(step <= 2, `${rows[i].date} advanced ${step} sectors`);
  }
});

test("current year has every civil day and flags repeated sectors (Chennai)", () => {
  const year = Number(placeToday(CHENNAI).slice(0, 4));
  const rows = calendarYear(year, CHENNAI);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  assert.equal(rows.length, leap ? 366 : 365);
  assert.equal(rows[0].date, `${year}-01-01`);
  assert.equal(rows.at(-1)?.date, `${year}-12-31`);
  assert.ok(rows.some((row) => row.critical && row.reasons.length > 0));
  assert.ok(rows.every((row) => row.assumed >= 0 && row.assumed <= 29));
  assert.ok(rows.every((row) => row.reasons.every((reason) => reason.code !== ("unnamedSector" as string))));
  assert.ok(rows.every((row) => row.endAngle - row.angle === 12));
});

test("local dates and midnights follow the place time zone, including DST", () => {
  const instant = new Date("2024-03-15T02:00:00Z");
  assert.equal(localDateKey(CHENNAI, instant), "2024-03-15");
  assert.equal(localDateKey(NEW_YORK, instant), "2024-03-14");

  assert.equal(localMidnight(CHENNAI, "2024-07-01").toISOString(), "2024-06-30T18:30:00.000Z");
  assert.equal(localMidnight(NEW_YORK, "2024-01-15").toISOString(), "2024-01-15T05:00:00.000Z");
  assert.equal(localMidnight(NEW_YORK, "2024-07-01").toISOString(), "2024-07-01T04:00:00.000Z");

  const fixed: ThithiPlace = { coords: null, timeZone: null, offsetMinutes: 330 };
  assert.equal(localMidnight(fixed, "2024-07-01").toISOString(), "2024-06-30T18:30:00.000Z");
  assert.match(formatPlaceTime("2024-07-01T12:00:00Z", NEW_YORK), /8:00/);
});

test("New York calendar uses its own sunsets, sunrises and DST-aware days", () => {
  const ny = calendarYear(2024, NEW_YORK);
  const chennai = calendarYear(2024, CHENNAI);
  assert.equal(ny.length, 366);
  assert.equal(ny[0].date, "2024-01-01");
  assert.equal(ny.at(-1)?.date, "2024-12-31");
  assert.ok(ny.every((row) => row.endAngle - row.angle === 12));

  const nyJuly = ny.find((row) => row.date === "2024-07-01");
  const nyJan = ny.find((row) => row.date === "2024-01-15");
  assert.ok(nyJuly && nyJan);
  // Sunrise falls on the same local date in New York (EDT in July, EST in January).
  assert.equal(localDateKey(NEW_YORK, new Date(nyJuly.rise)), "2024-07-01");
  assert.equal(localDateKey(NEW_YORK, new Date(nyJan.rise)), "2024-01-15");
  const julyHourUtc = new Date(nyJuly.rise).getUTCHours();
  assert.ok(julyHourUtc >= 9 && julyHourUtc <= 10, `NY July sunrise UTC hour ${julyHourUtc}`);

  for (const row of ny.filter((item) => item.events.length > 0)) {
    for (const event of row.events) {
      assert.equal(event.date, row.date);
      assert.equal(localDateKey(NEW_YORK, new Date(event.intervalEnd)), row.date);
    }
  }

  const differing = ny.filter((row, index) => row.rise !== chennai[index].rise);
  assert.equal(differing.length, 366);
  assert.ok(
    ny.some((row, index) => row.assumed !== chennai[index].assumed),
    "some sunset-assigned thithis should differ between New York and Chennai",
  );
});

test("caches are keyed by place", () => {
  assert.notEqual(placeKey(CHENNAI), placeKey(NEW_YORK));
  assert.notEqual(placeKey(CHENNAI), placeKey(FIXED_DEFAULT));
  calendarYear(2024, CHENNAI);
  assert.ok(peekCalendarYear(2024, CHENNAI));
  assert.equal(peekCalendarYear(2023, NEW_YORK), undefined);
});

test("no-location default uses fixed 06:00 sunrise and 18:00 sunset", () => {
  const rows = calendarYear(2024, FIXED_DEFAULT);
  const row = rows.find((item) => item.date === "2024-05-10");
  assert.ok(row);
  assert.equal(row.rise, "2024-05-10T00:30:00.000Z");
  const samples = moonSamples(2024, 5, FIXED_DEFAULT);
  assert.equal(samples[0].time.toISOString(), "2024-05-01T12:30:00.000Z");
});

/** Sun's centre rising through 0° geometric altitude (the app-wide sunrise). */
function independentSunrise(place: ThithiPlace, dateKey: string): Date {
  assert.ok(place.coords);
  const observer = new Astronomy.Observer(place.coords.lat, place.coords.lng, 0);
  const start = localMidnight(place, dateKey);
  const found = Astronomy.SearchAltitude(Astronomy.Body.Sun, observer, 1, start, 1, 0);
  assert.ok(found);
  return found.date;
}

function at(place: ThithiPlace, dateKey: string, hours: number, minutes = 0): Date {
  return placeWallClockInstant(place, dateKey, hours * HOUR_MS + minutes * MINUTE_MS);
}

function assertBoundaries(place: ThithiPlace, dateKey: string, previousKey: string, nextKey: string) {
  const rise = placeSunrise(place, dateKey);
  assert.equal(rise.getTime(), independentSunrise(place, dateKey).getTime());
  const previousRise = independentSunrise(place, previousKey);
  const nextRise = independentSunrise(place, nextKey);

  for (const instant of [localMidnight(place, dateKey), new Date(rise.getTime() - MINUTE_MS), new Date(rise.getTime() - 1)]) {
    const result = effectiveCalculationDate(place, instant);
    assert.equal(result.selectedDateKey, dateKey);
    assert.equal(result.effectiveDateKey, previousKey);
    assert.equal(result.beforeSunrise, true);
    assert.equal(result.cycleStart.getTime(), previousRise.getTime());
    assert.equal(result.cycleEnd.getTime(), rise.getTime());
  }

  for (const instant of [rise, new Date(rise.getTime() + MINUTE_MS)]) {
    const result = effectiveCalculationDate(place, instant);
    assert.equal(result.selectedDateKey, dateKey);
    assert.equal(result.effectiveDateKey, dateKey);
    assert.equal(result.beforeSunrise, false);
    assert.equal(result.cycleStart.getTime(), rise.getTime());
    assert.equal(result.cycleEnd.getTime(), nextRise.getTime());
    assert.notEqual(result.cycleEnd.getTime() - result.cycleStart.getTime(), 24 * HOUR_MS);
  }
}

test("effective date switches exactly at the selected place's sunrise (Chennai)", () => {
  assertBoundaries(CHENNAI, "2026-10-18", "2026-10-17", "2026-10-19");
  const rise = placeSunrise(CHENNAI, "2026-10-18");
  assert.equal(localDateKey(CHENNAI, rise), "2026-10-18");
  const { hour } = placeWallClock(CHENNAI, rise);
  assert.ok(hour >= 5 && hour <= 6, `Chennai sunrise hour ${hour}`);
  assert.match(formatPlaceInstant(rise, CHENNAI), /^2026-10-18 0[56]:\d\d:\d\d$/);
});

test("effective date switches exactly at sunrise in a DST zone (New York)", () => {
  assertBoundaries(NEW_YORK, "2026-10-18", "2026-10-17", "2026-10-19");
  // DST starts 2026-03-08 and ends 2026-11-01.
  assertBoundaries(NEW_YORK, "2026-03-08", "2026-03-07", "2026-03-09");
  assertBoundaries(NEW_YORK, "2026-11-01", "2026-10-31", "2026-11-02");

  const springForward = effectiveCalculationDate(NEW_YORK, at(NEW_YORK, "2026-03-08", 7, 0));
  assert.equal(springForward.effectiveDateKey, "2026-03-07");
  assert.equal(placeWallClock(NEW_YORK, springForward.cycleStart).hour, 6);
  assert.equal(placeWallClock(NEW_YORK, springForward.cycleEnd).hour, 7);

  const fallBack = effectiveCalculationDate(NEW_YORK, at(NEW_YORK, "2026-11-01", 6, 40));
  assert.equal(fallBack.effectiveDateKey, "2026-11-01");
  assert.equal(placeWallClock(NEW_YORK, fallBack.cycleStart).hour, 6);
  const beforeFallBackRise = effectiveCalculationDate(NEW_YORK, at(NEW_YORK, "2026-11-01", 6, 0));
  assert.equal(beforeFallBackRise.effectiveDateKey, "2026-10-31");
  assert.equal(placeWallClock(NEW_YORK, beforeFallBackRise.cycleStart).hour, 7);
  // Elapsed sunrise-to-sunrise time stays near 24 h even when the wall clock shifts by an hour.
  const elapsed = beforeFallBackRise.cycleEnd.getTime() - beforeFallBackRise.cycleStart.getTime();
  assert.ok(Math.abs(elapsed - 24 * HOUR_MS) < 5 * MINUTE_MS, `elapsed ${elapsed}`);
});

test("before sunrise on 1 January rolls back to 31 December of the previous year", () => {
  for (const place of [CHENNAI, NEW_YORK]) {
    const result = effectiveCalculationDate(place, at(place, "2026-01-01", 5, 0));
    assert.equal(result.selectedDateKey, "2026-01-01");
    assert.equal(result.effectiveDateKey, "2025-12-31");
    assert.equal(localDateKey(place, result.cycleStart), "2025-12-31");
    assert.equal(localDateKey(place, result.cycleEnd), "2026-01-01");
    assert.ok(calendarYear(2025, place).some((row) => row.date === "2025-12-31"));
  }
});

test("before sunrise on 1 March of a leap year rolls back to 29 February", () => {
  for (const place of [CHENNAI, NEW_YORK]) {
    const result = effectiveCalculationDate(place, localMidnight(place, "2024-03-01"));
    assert.equal(result.effectiveDateKey, "2024-02-29");
    assert.equal(effectiveCalculationDate(place, at(place, "2023-03-01", 5, 0)).effectiveDateKey, "2023-02-28");
  }
});

test("no-location default switches at fixed 06:00", () => {
  const before = effectiveCalculationDate(FIXED_DEFAULT, at(FIXED_DEFAULT, "2024-05-10", 5, 59));
  assert.equal(before.selectedDateKey, "2024-05-10");
  assert.equal(before.effectiveDateKey, "2024-05-09");
  assert.equal(before.cycleStart.toISOString(), "2024-05-09T00:30:00.000Z");
  assert.equal(before.cycleEnd.toISOString(), "2024-05-10T00:30:00.000Z");

  const atSix = effectiveCalculationDate(FIXED_DEFAULT, at(FIXED_DEFAULT, "2024-05-10", 6, 0));
  assert.equal(atSix.effectiveDateKey, "2024-05-10");
  assert.equal(atSix.beforeSunrise, false);
  assert.equal(atSix.cycleStart.toISOString(), "2024-05-10T00:30:00.000Z");
  assert.equal(atSix.cycleEnd.toISOString(), "2024-05-11T00:30:00.000Z");
});
