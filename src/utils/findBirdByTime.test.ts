import assert from "node:assert/strict";
import test from "node:test";
import { PANCHA_ACTIVITY_TA } from "./bilingual.ts";
import {
  advanceLookupClock,
  FIND_BIRD_ACTIVITIES,
  FIND_BIRD_NEXT_WINDOW_MS,
  findBirdByTime,
  findBirdRemainingLabel,
  findBirdActivityLetter,
  findBirdStepLabel,
  findBirdStepNumber,
  firstGrapheme,
  insertLookupRow,
  isCurrentTimeRow,
  parseClockInput,
  parseStepMinutes,
  railwayTimeDraft,
  replaceLookupRow,
  type FindBirdActivity,
  type FindBirdByTimeResult,
  type FindBirdInterval,
  type FindBirdLookupRow,
} from "./findBirdByTime.ts";
import type { GeoCoords } from "./location.ts";
import type { PakshaId } from "./paksha.ts";
import { placeDateKey, placeInputInstant } from "./placeClock.ts";
import { rulingAntharaPatchi } from "./rulingAntharaPatchi.ts";
import { masterBirdDoing } from "./scheduleMaster.ts";
import { getSunrise } from "./sunrise.ts";
import { getThithiPatchiEntryForThithiNumber } from "./thithi.ts";

const PIRAIS: PakshaId[] = ["valarpirai", "theipirai"];
const CHENNAI: GeoCoords = { lat: 13.0827, lng: 80.2707 };
const PLACES: Array<GeoCoords | null> = [null, CHENNAI];

function lookup(
  pakshaId: PakshaId,
  thithiNumber: number,
  activity: FindBirdActivity,
  moment: Date,
  coords: GeoCoords | null,
): FindBirdByTimeResult {
  const nightThithi = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber);
  return findBirdByTime({
    pakshaId,
    thithiNumber,
    activity,
    moment,
    coords,
    nightThithi,
  });
}

function ready(result: FindBirdByTimeResult) {
  assert.equal(result.schedule, "ready");
  if (result.schedule !== "ready") throw new Error("unreachable");
  return result;
}

function bird(interval: FindBirdInterval) {
  assert.equal(interval.status, "bird");
  if (interval.status !== "bird") throw new Error("unreachable");
  assert.ok(interval.start.getTime() < interval.end.getTime());
  return interval;
}

test("the card offers the five activities in display order", () => {
  assert.deepEqual([...FIND_BIRD_ACTIVITIES], [...PANCHA_ACTIVITY_TA]);
});

test("clock and step fields reject incomplete values", () => {
  assert.equal(parseClockInput("09:05"), "09:05");
  assert.equal(parseClockInput("09:05:30"), "09:05");
  assert.equal(parseClockInput("13:30"), "13:30");
  assert.equal(parseClockInput("00:00"), "00:00");
  assert.equal(parseClockInput("24:00"), null);
  assert.equal(parseClockInput("9:05"), null);
  assert.equal(railwayTimeDraft("13:30"), "13:30");
  assert.equal(railwayTimeDraft("1330"), "13:30");
  assert.equal(railwayTimeDraft("00:00"), "00:00");
  assert.equal(railwayTimeDraft("0000"), "00:00");
  assert.equal(railwayTimeDraft("13:3"), "13:3");
  assert.equal(railwayTimeDraft("9"), "9");
  assert.equal(railwayTimeDraft("25:99"), "25:99");
  assert.equal(parseStepMinutes("30"), 30);
  assert.equal(parseStepMinutes("1"), 1);
  assert.equal(parseStepMinutes("1440"), 1440);
  assert.equal(parseStepMinutes("0"), null);
  assert.equal(parseStepMinutes("30.5"), null);
  assert.equal(parseStepMinutes(""), null);
  assert.equal(findBirdStepLabel(30).ta, "+30 நிமிடம்");
  assert.equal(findBirdStepLabel(null).en, "+ min");
  assert.equal(findBirdStepNumber(30), "+30");
  assert.equal(findBirdStepNumber(null), "+");
  assert.deepEqual(FIND_BIRD_ACTIVITIES.map((activity) => findBirdActivityLetter(activity)), [
    "ஊ",
    "ந",
    "அ",
    "து",
    "சா",
  ]);
  assert.equal(findBirdRemainingLabel(90_100).ta, "1 நிமிடம் 31 வினாடி");
  assert.equal(findBirdRemainingLabel(60_000).en, "1 min");
  assert.equal(findBirdRemainingLabel(45_000).en, "45 sec");
});

test("both Pirais, day and night, name one bird per activity from the Schedule", () => {
  for (const coords of PLACES) {
    for (const pakshaId of PIRAIS) {
      for (const thithiNumber of [1, 8, 15]) {
        for (const [time, period] of [
          ["10:30", "day"],
          ["22:15", "night"],
        ] as const) {
          const moment = placeInputInstant("2026-10-18", time, coords);
          for (const activity of FIND_BIRD_ACTIVITIES) {
            const result = ready(lookup(pakshaId, thithiNumber, activity, moment, coords));
            assert.equal(result.period, period, `${pakshaId} ${thithiNumber} ${time}`);
            const jamam = bird(result.jamam);
            const antharam = bird(result.antharam);
            assert.ok(jamam.start.getTime() <= moment.getTime() && moment.getTime() < jamam.end.getTime());
            assert.ok(
              antharam.start.getTime() <= moment.getTime() && moment.getTime() < antharam.end.getTime(),
            );
            const nightThithi = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber);
            assert.equal(
              masterBirdDoing(pakshaId, thithiNumber, jamam.index > 5 ? jamam.index - 5 : jamam.index, result.period, activity),
              jamam.bird,
            );
            if (antharam.end.getTime() - moment.getTime() > FIND_BIRD_NEXT_WINDOW_MS) {
              assert.equal(result.nextAntharam, null);
            }
            if (activity === "அரசு") {
              const ruling = rulingAntharaPatchi({
                pakshaId,
                thithiNumber,
                moment,
                coords,
                nightThithi,
              });
              assert.equal(ruling.status, "ruling");
              if (ruling.status !== "ruling") throw new Error("unreachable");
              assert.equal(antharam.bird, ruling.bird);
              assert.equal(antharam.start.getTime(), ruling.start.getTime());
              assert.equal(antharam.end.getTime(), ruling.end.getTime());
            }
          }
        }
      }
    }
  }
});

test("a missing schedule row is unavailable and names no bird", () => {
  const result = lookup("valarpirai", 16, "ஊண்", placeInputInstant("2026-10-18", "10:30", CHENNAI), CHENNAI);
  assert.equal(result.schedule, "unavailable");
  assert.equal(result.jamam.status, "unavailable");
  assert.equal(result.jamam.start, null);
  assert.equal(result.antharam.start, null);
  assert.equal(result.nextAntharam, null);
});

test("the next Antharam is shown inside two minutes and becomes current on its start", () => {
  for (const coords of PLACES) {
    for (const pakshaId of PIRAIS) {
      const moment = placeInputInstant("2026-10-18", "10:30", coords);
      const sample = ready(lookup(pakshaId, 1, "நடை", moment, coords));
      const antharam = bird(sample.antharam);
      const inside = new Date(antharam.end.getTime() - 90_000);
      const early = new Date(antharam.end.getTime() - FIND_BIRD_NEXT_WINDOW_MS - 1);
      const exact = new Date(antharam.end.getTime() - FIND_BIRD_NEXT_WINDOW_MS);

      const tooSoon = ready(lookup(pakshaId, 1, "நடை", early, coords));
      assert.equal(tooSoon.nextAntharam, null);

      const onWindow = ready(lookup(pakshaId, 1, "நடை", exact, coords));
      assert.ok(onWindow.nextAntharam);
      assert.equal(onWindow.nextAntharam?.remainingMs, FIND_BIRD_NEXT_WINDOW_MS);

      const warning = ready(lookup(pakshaId, 1, "நடை", inside, coords));
      const next = warning.nextAntharam;
      assert.ok(next);
      assert.equal(next?.remainingMs, 90_000);
      assert.equal(next?.start.getTime(), antharam.end.getTime());
      const nextBird = bird(next!.interval);
      assert.equal(bird(warning.jamam).bird, bird(sample.jamam).bird);
      assert.equal(bird(warning.antharam).start.getTime(), antharam.start.getTime());

      const atBoundary = ready(lookup(pakshaId, 1, "நடை", antharam.end, coords));
      const current = bird(atBoundary.antharam);
      assert.equal(current.start.getTime(), antharam.end.getTime());
      assert.equal(current.bird, nextBird.bird);
      assert.equal(current.index, nextBird.index);
      assert.equal(atBoundary.nextAntharam, null);
      assert.ok(current.start.getTime() !== antharam.start.getTime());
    }
  }
});

test("a warning that ends a Jamam uses the next Jamam, including sunrise", () => {
  for (const coords of PLACES) {
    for (const pakshaId of PIRAIS) {
      const sunrise = getSunrise(placeInputInstant("2026-10-18", "12:00", coords), coords);
      const beforeSunrise = new Date(sunrise.getTime() - 90_000);
      const warning = ready(lookup(pakshaId, 4, "ஊண்", beforeSunrise, coords));
      assert.equal(warning.period, "night");
      assert.equal(bird(warning.jamam).index, 10);
      const next = warning.nextAntharam;
      assert.ok(next);
      assert.ok(Math.abs(next!.start.getTime() - sunrise.getTime()) < 60_000);

      const atBoundary = ready(lookup(pakshaId, 4, "ஊண்", next!.start, coords));
      assert.equal(atBoundary.period, "day");
      assert.equal(bird(atBoundary.jamam).index, 1);
      assert.equal(bird(atBoundary.antharam).bird, bird(next!.interval).bird);
      assert.equal(bird(atBoundary.antharam).start.getTime(), next!.start.getTime());

      const atSunrise = ready(lookup(pakshaId, 4, "ஊண்", sunrise, coords));
      assert.equal(atSunrise.period, "day");
      assert.equal(bird(atSunrise.jamam).index, 1);
    }
  }
});

test("a Jamam boundary that is not sunrise advances to the next Jamam", () => {
  for (const pakshaId of PIRAIS) {
    let found = false;
    let cursor = placeInputInstant("2026-10-18", "07:00", CHENNAI);
    const limit = placeInputInstant("2026-10-18", "16:00", CHENNAI);
    while (cursor < limit && !found) {
      const result = ready(lookup(pakshaId, 2, "துயில்", cursor, CHENNAI));
      const jamam = bird(result.jamam);
      const antharam = bird(result.antharam);
      if (antharam.end.getTime() === jamam.end.getTime() && jamam.index < 10) {
        const near = new Date(jamam.end.getTime() - 90_000);
        const warning = ready(lookup(pakshaId, 2, "துயில்", near, CHENNAI));
        assert.equal(warning.nextAntharam?.start.getTime(), jamam.end.getTime());
        const atBoundary = ready(lookup(pakshaId, 2, "துயில்", jamam.end, CHENNAI));
        assert.equal(bird(atBoundary.jamam).index, jamam.index + 1);
        assert.equal(bird(atBoundary.antharam).bird, bird(warning.nextAntharam!.interval).bird);
        found = true;
      }
      cursor = new Date(cursor.getTime() + 5 * 60_000);
    }
    assert.equal(found, true, pakshaId);
  }
});

test("the two-minute warning crosses midnight on the same schedule rules", () => {
  for (const coords of PLACES) {
    for (const pakshaId of PIRAIS) {
      let found = false;
      for (let day = 1; day <= 40 && !found; day += 1) {
        const date = new Date(Date.UTC(2026, 9, day));
        const dateKey = date.toISOString().slice(0, 10);
        const nextKey = new Date(Date.UTC(2026, 9, day + 1)).toISOString().slice(0, 10);
        const midnight = placeInputInstant(nextKey, "00:00", coords);
        const before = new Date(midnight.getTime() - 1);
        const result = ready(lookup(pakshaId, 6, "அரசு", before, coords));
        const antharam = bird(result.antharam);
        const remaining = antharam.end.getTime() - before.getTime();
        if (remaining <= 0 || remaining > FIND_BIRD_NEXT_WINDOW_MS) continue;

        const warning = ready(lookup(pakshaId, 6, "அரசு", before, coords));
        assert.equal(placeDateKey(before, coords), dateKey);
        assert.notEqual(placeDateKey(warning.nextAntharam!.start, coords), dateKey);
        const atBoundary = ready(lookup(pakshaId, 6, "அரசு", warning.nextAntharam!.start, coords));
        assert.equal(bird(atBoundary.antharam).bird, bird(warning.nextAntharam!.interval).bird);
        assert.equal(atBoundary.antharam.start?.getTime(), warning.nextAntharam!.start.getTime());
        found = true;
      }
      assert.equal(found, true, `${pakshaId} ${coords ? "Chennai" : "device"}`);
    }
  }
});

test("repeated increments use the entered time and roll the date after midnight", () => {
  const activity: FindBirdActivity = "துயில்";
  let clock = { dateKey: "2026-12-12", time: "23:10" };
  const steps = [30, 30, 30, 45, 45, 45];
  const seen: string[] = [`${clock.dateKey} ${clock.time}`];

  for (const stepMinutes of steps) {
    const next = advanceLookupClock({ ...clock, stepMinutes, coords: CHENNAI });
    assert.ok(next);
    clock = next!;
    seen.push(`${clock.dateKey} ${clock.time}`);
    const result = ready(
      lookup("theipirai", 3, activity, placeInputInstant(clock.dateKey, clock.time, CHENNAI), CHENNAI),
    );
    bird(result.antharam);
  }

  assert.deepEqual(seen, [
    "2026-12-12 23:10",
    "2026-12-12 23:40",
    "2026-12-13 00:10",
    "2026-12-13 00:40",
    "2026-12-13 01:25",
    "2026-12-13 02:10",
    "2026-12-13 02:55",
  ]);
  assert.equal(activity, "துயில்");
  assert.equal(
    advanceLookupClock({ dateKey: "2026-12-12", time: "23:10", stepMinutes: 0, coords: CHENNAI }),
    null,
  );
});

test("narrow bird names keep the first Tamil letter", () => {
  assert.equal(firstGrapheme("வல்லூறு"), "வ");
  assert.equal(firstGrapheme("கோழி"), "கோ");
  assert.equal(firstGrapheme("ஆந்தை"), "ஆ");
  assert.equal(firstGrapheme("காகம்"), "கா");
  assert.equal(firstGrapheme("மயில்"), "ம");
  assert.equal(firstGrapheme("Vulture"), "V");
});

test("repeated increments insert separate rows and an edit stays on that row", () => {
  const home = "2026-12-12";
  const start: FindBirdLookupRow[] = [{ time: "23:10", activity: "துயில்", dayOffset: 0 }];
  const first = insertLookupRow(start, 0, home, 30, CHENNAI);
  assert.ok(first);
  assert.deepEqual(start, [{ time: "23:10", activity: "துயில்", dayOffset: 0 }]);
  assert.deepEqual(first, [
    { time: "23:10", activity: "துயில்", dayOffset: 0 },
    { time: "23:40", activity: "துயில்", dayOffset: 0 },
  ]);

  const second = insertLookupRow(first!, 1, home, 30, CHENNAI);
  assert.deepEqual(second, [
    { time: "23:10", activity: "துயில்", dayOffset: 0 },
    { time: "23:40", activity: "துயில்", dayOffset: 0 },
    { time: "00:10", activity: "துயில்", dayOffset: 1 },
  ]);

  const again = insertLookupRow(second!, 0, home, 45, CHENNAI);
  assert.equal(again?.[1].time, "23:55");
  assert.equal(again?.[1].activity, "துயில்");
  assert.deepEqual(again?.[0], second![0]);
  assert.deepEqual(again?.[2], second![1]);
  assert.deepEqual(again?.[3], second![2]);

  const edited = replaceLookupRow(second!, 2, { activity: "நடை", time: "00:25" });
  assert.deepEqual(edited[2], { time: "00:25", activity: "நடை", dayOffset: 1 });
  assert.deepEqual(edited[0], second![0]);
  assert.deepEqual(edited[1], second![1]);
  assert.equal(second![2].activity, "துயில்");
  assert.equal(second![2].time, "00:10");

  const early = ready(
    lookup("theipirai", 3, edited[0].activity, placeInputInstant(home, edited[0].time, CHENNAI), CHENNAI),
  );
  const changed = ready(
    lookup(
      "theipirai",
      3,
      edited[2].activity,
      placeInputInstant("2026-12-13", edited[2].time, CHENNAI),
      CHENNAI,
    ),
  );
  bird(early.jamam);
  bird(early.antharam);
  bird(changed.jamam);
  bird(changed.antharam);

  const now = placeInputInstant(home, "23:10", CHENNAI);
  assert.equal(isCurrentTimeRow(edited[0], home, now, CHENNAI), true);
  assert.equal(isCurrentTimeRow(edited[1], home, now, CHENNAI), false);
  assert.equal(isCurrentTimeRow({ time: "23:10", dayOffset: 1 }, "2026-12-11", now, CHENNAI), true);
  assert.equal(isCurrentTimeRow({ time: "bad", dayOffset: 0 }, home, now, CHENNAI), false);
});
