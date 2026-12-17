import assert from "node:assert/strict";
import test from "node:test";
import {
  ALTERNATE_ANTHARA_SEGMENT_COUNT,
  ALTERNATE_NIGHT_ACTIVITY_TA,
  ALTERNATE_WEEKDAY_ORDER,
  alternatePakshaSupportsNight,
  getAlternateDayActivity,
  getAlternateDayBirdForActivity,
  getAlternateNightActivity,
  getAlternateNightBirdForActivity,
} from "./alternateCalculation.ts";
import { buildJamamAntharaClick, getPatchiAntharaMatrix } from "./anthara.ts";
import { PATCHI_ORDER, PANCHA_ACTIVITY_TA } from "./bilingual.ts";
import { buildDaySchedulerJamamColumns, daySchedulerJamamSlots } from "./daySchedulerJamam.ts";
import type { GeoCoords } from "./location.ts";
import type { PakshaId } from "./paksha.ts";
import { masterActivityWeekday, masterDayFacts } from "./scheduleMaster.ts";
import {
  getThithiHeadingsForScheduleWeekday,
  getThithiPatchiEntryForThithiNumber,
  getThithiScheduleActivityWeekday,
  type ThithiPatchiEntry,
} from "./thithi.ts";
import {
  thithiScheduleBirdActivity,
  thithiScheduleBirdNow,
  thithiScheduleDayFacts,
  thithiScheduleEatingRowWeekdays,
  thithiScheduleNowYama,
  thithiScheduleRowWeekday,
  type ThithiScheduleBird,
} from "./thithiSchedule.ts";
import { buildThithiScheduleAllChipSections } from "./thithiScheduleAllChipSections.ts";
import { getMergedThithiDayRows, getThithiPlanetDay, THITHI_PATCHI_BY_PAKSHA } from "./thithiPatchi.ts";
import {
  orderThithiScheduleAllChipSections,
  thithiScheduleAllChipHeadings,
} from "./thithiScheduleAllChipNames.ts";

const PIRAIS: PakshaId[] = ["valarpirai", "theipirai"];
const CHENNAI: GeoCoords = { lat: 13.0827, lng: 80.2707 };

function at(day: number, hour: number, minute = 0, second = 0, ms = 0): Date {
  return new Date(2026, 9, day, hour, minute, second, ms);
}

/** What Thithi Schedule → Schedule shows: the table cell plus the antharam dialog row at `moment`. */
function schedulePage(
  pakshaId: PakshaId,
  thithiNumber: number,
  bird: ThithiScheduleBird,
  moment: Date,
  coords: GeoCoords | null,
  nightThithi?: ThithiPatchiEntry,
) {
  const activityWeekday = masterActivityWeekday(pakshaId, thithiNumber);
  assert.notEqual(activityWeekday, null, `${pakshaId} ${thithiNumber} is listed in the All table`);

  const columns = buildDaySchedulerJamamColumns(moment, coords);
  const allJamamSlots = daySchedulerJamamSlots(columns);
  const slot = allJamamSlots.find((entry) => moment >= entry.start && moment < entry.end)!;
  const period = slot.period;
  const yama = period === "day" ? slot.index : slot.index - 5;
  const cell =
    period === "day"
      ? getAlternateDayActivity(pakshaId, activityWeekday!, yama, bird)
      : getAlternateNightActivity(pakshaId, activityWeekday!, yama, bird);

  const click = buildJamamAntharaClick({
    period,
    pakshaId,
    weekday: activityWeekday!,
    jamamInstant: slot.start,
    coords,
    allJamamSlots,
    nightThithi,
    activityWeekdayOf: masterActivityWeekday,
  });
  const matrix = getPatchiAntharaMatrix(
    slot.start,
    slot.end,
    click.getActivitySlots,
    slot.index,
    ALTERNATE_ANTHARA_SEGMENT_COUNT,
    click.matrixOptions,
  );
  const rowIndex = matrix.columns.findLastIndex((column) => column.startTime <= moment);
  const next = matrix.columns[rowIndex + 1];
  return {
    jamamIndex: slot.index,
    jamamStart: slot.start.getTime(),
    jamamEnd: slot.end.getTime(),
    jamamActivity: cell,
    antharamIndex: rowIndex + 1,
    antharamStart: matrix.columns[rowIndex].startTime.getTime(),
    antharamEnd: (next ? next.startTime : slot.end).getTime(),
    antharamActivity: matrix.rows.find((row) => row.patchi === bird)?.activities[rowIndex] ?? null,
  };
}

function home(
  pakshaId: PakshaId,
  thithiNumber: number,
  bird: ThithiScheduleBird,
  moment: Date,
  coords: GeoCoords | null,
  nightThithi?: ThithiPatchiEntry,
) {
  const result = thithiScheduleBirdNow({
    pakshaId,
    thithiNumber,
    bird,
    moment,
    coords,
    nightThithi,
    activityWeekdayOf: masterActivityWeekday,
  });
  assert.equal(result.status, "ok");
  if (result.status !== "ok") throw new Error("unreachable");
  return {
    jamamIndex: result.jamamSlot.index,
    jamamStart: result.jamamSlot.start.getTime(),
    jamamEnd: result.jamamSlot.end.getTime(),
    jamamActivity: result.jamamActivity,
    antharamIndex: result.antharam.index,
    antharamStart: result.antharam.start.getTime(),
    antharamEnd: result.antharam.end.getTime(),
    antharamActivity: result.antharam.activity,
  };
}

test("every Pirai / thithi maps to the Schedule row that lists it", () => {
  for (const pakshaId of PIRAIS) {
    for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
      const weekday = thithiScheduleRowWeekday(pakshaId, thithiNumber);
      assert.notEqual(weekday, null);
      const thithi = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber).thithi;
      const headings = getThithiHeadingsForScheduleWeekday(pakshaId, weekday!) ?? [];
      assert.ok(headings.some((heading) => heading.en === thithi.en), `${pakshaId} ${thithi.en}`);
    }
  }
  assert.equal(thithiScheduleRowWeekday("valarpirai", 0), null);
  assert.equal(thithiScheduleRowWeekday("theipirai", 16), null);
  assert.deepEqual(
    thithiScheduleBirdNow({
      pakshaId: "valarpirai",
      thithiNumber: 16,
      bird: PATCHI_ORDER[0],
      moment: at(18, 9),
      coords: null,
      activityWeekdayOf: masterActivityWeekday,
    }),
    { status: "noScheduleRow" },
  );
});

test("Home matches the Schedule page for all birds, both Pirai, every thithi, day and night", () => {
  const cases: [GeoCoords | null, Date[]][] = [
    [null, [at(18, 6, 0), at(18, 17, 59, 59, 999), at(18, 18, 0), at(19, 5, 59)]],
    [CHENNAI, [at(18, 9, 47), at(18, 17, 52), at(18, 21, 30), at(19, 5, 30)]],
  ];
  for (const [coords, moments] of cases) {
    for (const pakshaId of PIRAIS) {
      for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
        const nightThithi = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber);
        for (const bird of PATCHI_ORDER) {
          for (const moment of moments) {
            const expected = schedulePage(pakshaId, thithiNumber, bird, moment, coords, nightThithi);
            assert.deepEqual(
              home(pakshaId, thithiNumber, bird, moment, coords, nightThithi),
              expected,
              `${pakshaId} ${thithiNumber} ${bird} ${moment.toString()} ${coords ? "Chennai" : "06:00"}`,
            );
            assert.ok(expected.jamamActivity, "every cell has an activity");
            assert.ok(expected.antharamActivity, "every antharam row has an activity");
          }
        }
      }
    }
  }
});

test("Patchi Schedule: Day table from the row where the bird eats in Day Jamam 1, Night table from Night Jamam 1", () => {
  /** First thithi (1–5) of the Day row and of the Night row, per Pirai and bird. */
  const expected: Record<PakshaId, Record<ThithiScheduleBird, [number, number]>> = {
    valarpirai: { காகம்: [3, 5], வல்லூறு: [1, 3], கோழி: [4, 1], ஆந்தை: [2, 4], மயில்: [5, 2] },
    theipirai: { காகம்: [1, 3], வல்லூறு: [3, 5], கோழி: [5, 2], ஆந்தை: [2, 4], மயில்: [4, 1] },
  };
  for (const pakshaId of PIRAIS) {
    for (const bird of PATCHI_ORDER) {
      const [dayThithi, nightThithi] = expected[pakshaId][bird];
      const rows = thithiScheduleEatingRowWeekdays(pakshaId, bird);
      const label = `${pakshaId} ${bird}`;
      assert.equal(rows.day, thithiScheduleRowWeekday(pakshaId, dayThithi), `${label} day`);
      assert.equal(rows.night, thithiScheduleRowWeekday(pakshaId, nightThithi), `${label} night`);
      assert.equal(thithiScheduleDayFacts(pakshaId, dayThithi)?.athikara, bird, label);
    }
  }

  for (const pakshaId of PIRAIS) {
    for (const period of ["day", "night"] as const) {
      const byBird = PATCHI_ORDER.map((bird) => thithiScheduleEatingRowWeekdays(pakshaId, bird)[period]);
      assert.ok(byBird.every((weekday) => weekday !== null), `${pakshaId} ${period}`);
      assert.equal(new Set(byBird).size, PATCHI_ORDER.length, `${pakshaId} ${period}: one row per bird`);
    }
  }
});

test("Patchi Schedule Now: only the table for the current Pirai / thithi row and Day or Night half", () => {
  const trithiyaiRow = thithiScheduleRowWeekday("valarpirai", 3)!;
  const ashtami = { pakshaId: "valarpirai" as const, thithiNumber: 8 };
  assert.equal(thithiScheduleRowWeekday("valarpirai", 8), trithiyaiRow, "Ashtami shares the Trithiyai row");

  assert.equal(thithiScheduleNowYama("valarpirai", trithiyaiRow, "day", ashtami, { index: 3 }), 3);
  assert.equal(thithiScheduleNowYama("valarpirai", trithiyaiRow, "night", ashtami, { index: 3 }), null);
  assert.equal(thithiScheduleNowYama("valarpirai", trithiyaiRow, "night", ashtami, { index: 8 }), 3);
  assert.equal(thithiScheduleNowYama("valarpirai", trithiyaiRow, "day", ashtami, { index: 8 }), null);

  const panchamiRow = thithiScheduleRowWeekday("valarpirai", 5)!;
  assert.equal(thithiScheduleNowYama("valarpirai", panchamiRow, "night", ashtami, { index: 8 }), null);
  assert.equal(
    thithiScheduleNowYama("theipirai", thithiScheduleRowWeekday("theipirai", 8)!, "day", ashtami, { index: 3 }),
    null,
    "other Pirai",
  );
  assert.equal(thithiScheduleNowYama("valarpirai", trithiyaiRow, "day", null, { index: 3 }), null);
  assert.equal(thithiScheduleNowYama("valarpirai", trithiyaiRow, "day", ashtami, null), null);
});

test("jamam and antharam intervals are start-inclusive and end-exclusive around sunset", () => {
  const bird = PATCHI_ORDER[2];
  const sunsetStart = home("valarpirai", 7, bird, at(18, 18, 0), null);
  assert.equal(sunsetStart.jamamIndex, 6);
  assert.equal(sunsetStart.antharamIndex, 1);
  assert.equal(sunsetStart.jamamStart, at(18, 18, 0).getTime());

  const lastDayMs = home("valarpirai", 7, bird, at(18, 17, 59, 59, 999), null);
  assert.equal(lastDayMs.jamamIndex, 5);
  assert.equal(lastDayMs.antharamIndex, 10);
  assert.equal(lastDayMs.jamamEnd, at(18, 18, 0).getTime());
  assert.equal(lastDayMs.antharamEnd, at(18, 18, 0).getTime());

  const segmentBoundary = new Date(sunsetStart.antharamEnd);
  assert.equal(home("valarpirai", 7, bird, segmentBoundary, null).antharamIndex, 2);
  assert.equal(
    home("valarpirai", 7, bird, new Date(sunsetStart.antharamEnd - 1), null).antharamIndex,
    1,
  );
});

test("before sunrise uses the previous sunrise-to-sunrise cycle", () => {
  const bird = PATCHI_ORDER[0];
  const beforeSunrise = home("theipirai", 3, bird, at(19, 5, 59), null);
  assert.equal(beforeSunrise.jamamIndex, 10);
  assert.equal(beforeSunrise.jamamEnd, at(19, 6, 0).getTime());
  assert.ok(beforeSunrise.jamamStart < at(19, 6, 0).getTime());

  const atSunrise = home("theipirai", 3, bird, at(19, 6, 0), null);
  assert.equal(atSunrise.jamamIndex, 1);
  assert.equal(atSunrise.jamamStart, at(19, 6, 0).getTime());
});

test("manual thithi changes the row; thithis sharing a row share the jamam activity", () => {
  const bird = PATCHI_ORDER[3];
  const moment = at(18, 10);
  const prathamai = home("valarpirai", 1, bird, moment, null);
  const sashti = home("valarpirai", 6, bird, moment, null);
  assert.equal(prathamai.jamamActivity, sashti.jamamActivity);

  const rows = new Set(
    Array.from({ length: 5 }, (_, i) => thithiScheduleRowWeekday("valarpirai", i + 1)),
  );
  assert.equal(rows.size, 5, "the first five thithis fill five different rows");
});

test("night antharam 6–10 steps from the given thithi, across the Pirai change", () => {
  const result = (pakshaId: PakshaId, thithiNumber: number) => {
    const r = thithiScheduleBirdNow({
      pakshaId,
      thithiNumber,
      bird: PATCHI_ORDER[1],
      moment: at(18, 22),
      coords: null,
      nightThithi: getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber),
      activityWeekdayOf: masterActivityWeekday,
    });
    assert.equal(r.status, "ok");
    if (r.status !== "ok") throw new Error("unreachable");
    return r.antharaClick.matrixOptions?.nextMorningThithiContext?.nextMorningThithi;
  };
  assert.deepEqual(
    [result("valarpirai", 15)?.pakshaId, result("valarpirai", 15)?.thithiNumber],
    ["theipirai", 1],
  );
  assert.deepEqual(
    [result("theipirai", 15)?.pakshaId, result("theipirai", 15)?.thithiNumber],
    ["valarpirai", 1],
  );
  assert.deepEqual(
    [result("valarpirai", 7)?.pakshaId, result("valarpirai", 7)?.thithiNumber],
    ["valarpirai", 8],
  );
});

test("Home's activity day is the All table's, not the Thithi Patchi row's old bracket day", () => {
  let differsFromBracketDay = 0;
  for (const pakshaId of PIRAIS) {
    for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
      const r = thithiScheduleBirdNow({
        pakshaId,
        thithiNumber,
        bird: PATCHI_ORDER[0],
        moment: at(18, 9),
        coords: null,
        activityWeekdayOf: masterActivityWeekday,
      });
      assert.equal(r.status, "ok");
      if (r.status !== "ok") continue;
      assert.equal(r.activityWeekday, masterActivityWeekday(pakshaId, thithiNumber), `${pakshaId} ${thithiNumber}`);
      const bracketDay = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber).athikaraWeekday;
      if (r.activityWeekday !== bracketDay) differsFromBracketDay++;
    }
  }
  assert.ok(differsFromBracketDay > 0, "the remapped groups change which bird grid some thithis use");
});

test("Home Athikara Eats and Padu Sleeps in Jamam 1 morning on the chip's Schedule row; Naal is the Thithi Patchi planet day", () => {
  const jamam1 = at(18, 7);
  for (const pakshaId of PIRAIS) {
    for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
      const label = `${pakshaId} ${thithiNumber}`;
      const facts = masterDayFacts(pakshaId, thithiNumber);
      assert.ok(facts, label);
      assert.ok(facts.padu, label);
      assert.notEqual(facts.athikara, facts.padu, label);

      const athikara = home(pakshaId, thithiNumber, facts.athikara, jamam1, null);
      const padu = home(pakshaId, thithiNumber, facts.padu, jamam1, null);
      assert.equal(athikara.jamamIndex, 1, label);
      assert.equal(athikara.jamamActivity, "ஊண்", label);
      assert.equal(padu.jamamActivity, "துயில்", label);
      for (const bird of PATCHI_ORDER) {
        const activity = home(pakshaId, thithiNumber, bird, jamam1, null).jamamActivity;
        assert.equal(activity === "ஊண்", bird === facts.athikara, `${label} ${bird}`);
        assert.equal(activity === "துயில்", bird === facts.padu, `${label} ${bird}`);
      }

      const entry = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber);
      const group = THITHI_PATCHI_BY_PAKSHA[pakshaId][entry.groupIndex];
      assert.ok(group.thithis.some((thithi) => thithi.en === entry.thithi.en), label);
      assert.deepEqual(entry.day, getThithiPlanetDay(group.planet), label);
    }
  }
});

test("Thithi Schedule All chip: Valarpirai rows show the remapped thithi groups, Theipirai rows are unchanged", () => {
  const names = (headings: readonly { ta: string; en: string }[] | null | undefined, lang: "ta" | "en") =>
    (headings ?? []).map((thithi) => thithi[lang]).join(", ");

  const rows = ALTERNATE_WEEKDAY_ORDER.map((weekday) => ({
    original: getThithiHeadingsForScheduleWeekday("valarpirai", weekday),
    shown: thithiScheduleAllChipHeadings("valarpirai", getThithiHeadingsForScheduleWeekday("valarpirai", weekday) ?? []),
  }));

  const expected: Record<string, { ta: string; en: string }> = {
    "Prathamai, Sashti, Ekadasi": {
      ta: "சதுர்த்தி, நவமி, சதுர்தசி",
      en: "Chathurthi, Navami, Chaturdasi",
    },
    "Dwitiyai, Sapthami, Dwadasi": {
      ta: "பிரதமை, சஷ்டி, ஏகாதசி",
      en: "Prathamai, Sashti, Ekadasi",
    },
    "Trithiyai, Ashtami, Trayodasi": {
      ta: "திரிதியை, அஷ்டமி, திரியோதசி",
      en: "Trithiyai, Ashtami, Trayodasi",
    },
    "Chathurthi, Navami, Chaturdasi": {
      ta: "பஞ்சமி, தசமி, பௌர்ணமி",
      en: "Panchami, Dasami, Pournami",
    },
    "Panchami, Dasami, Pournami": {
      ta: "துவிதியை, சப்தமி, துவாதசி",
      en: "Dwitiyai, Sapthami, Dwadasi",
    },
  };

  assert.equal(rows.length, 5);
  for (const row of rows) {
    const original = names(row.original, "en");
    assert.ok(expected[original], `unexpected original group ${original}`);
    assert.equal(names(row.shown, "en"), expected[original].en, original);
    assert.equal(names(row.shown, "ta"), expected[original].ta, original);
  }

  // All replacements use the original groups: no group is duplicated or missing.
  const shownGroups = rows.map((row) => names(row.shown, "en"));
  assert.equal(new Set(shownGroups).size, 5);
  assert.deepEqual([...shownGroups].sort(), rows.map((row) => names(row.original, "en")).sort());

  // The shared Thithi Patchi data is not edited.
  assert.equal(
    THITHI_PATCHI_BY_PAKSHA.valarpirai.map((group) => group.thithis.map((thithi) => thithi.en).join(", ")).join(" | "),
    "Prathamai, Sashti, Ekadasi | Dwitiyai, Sapthami, Dwadasi | Trithiyai, Ashtami, Trayodasi | Chathurthi, Navami, Chaturdasi | Panchami, Dasami, Pournami",
  );
  assert.equal(
    THITHI_PATCHI_BY_PAKSHA.theipirai.map((group) => group.thithis.map((thithi) => thithi.en).join(", ")).join(" | "),
    "Prathamai, Sashti, Ekadasi | Dwitiyai, Sapthami, Dwadasi | Trithiyai, Ashtami, Trayodasi | Chathurthi, Navami, Chaturdasi | Panchami, Dasami, Amavasya",
  );
});

test("Thithi Schedule All chip: Theipirai rows show the remapped thithi groups, Amavasya group unchanged", () => {
  const names = (headings: readonly { ta: string; en: string }[] | null | undefined, lang: "ta" | "en") =>
    (headings ?? []).map((thithi) => thithi[lang]).join(", ");

  const rows = ALTERNATE_WEEKDAY_ORDER.map((weekday) => ({
    original: getThithiHeadingsForScheduleWeekday("theipirai", weekday),
    shown: thithiScheduleAllChipHeadings("theipirai", getThithiHeadingsForScheduleWeekday("theipirai", weekday) ?? []),
  }));

  const expected: Record<string, { ta: string; en: string }> = {
    "Prathamai, Sashti, Ekadasi": {
      ta: "துவிதியை, சப்தமி, துவாதசி",
      en: "Dwitiyai, Sapthami, Dwadasi",
    },
    "Dwitiyai, Sapthami, Dwadasi": {
      ta: "சதுர்த்தி, நவமி, சதுர்தசி",
      en: "Chathurthi, Navami, Chaturdasi",
    },
    "Trithiyai, Ashtami, Trayodasi": {
      ta: "பிரதமை, சஷ்டி, ஏகாதசி",
      en: "Prathamai, Sashti, Ekadasi",
    },
    "Chathurthi, Navami, Chaturdasi": {
      ta: "திரிதியை, அஷ்டமி, திரியோதசி",
      en: "Trithiyai, Ashtami, Trayodasi",
    },
    "Panchami, Dasami, Amavasya": {
      ta: "பஞ்சமி, தசமி, அமாவாசை",
      en: "Panchami, Dasami, Amavasya",
    },
  };

  assert.equal(rows.length, 5);
  for (const row of rows) {
    const original = names(row.original, "en");
    assert.ok(expected[original], `unexpected original group ${original}`);
    assert.equal(names(row.shown, "en"), expected[original].en, original);
    assert.equal(names(row.shown, "ta"), expected[original].ta, original);
  }

  const shownGroups = rows.map((row) => names(row.shown, "en"));
  assert.equal(new Set(shownGroups).size, 5);
  assert.deepEqual([...shownGroups].sort(), rows.map((row) => names(row.original, "en")).sort());
});

test("Thithi Schedule All chip: tables render in canonical thithi order, each heading keeps its data", () => {
  const names = (headings: readonly { ta: string; en: string }[], lang: "ta" | "en") =>
    headings.map((thithi) => thithi[lang]).join(", ");
  const canonical = {
    en: [
      "Prathamai, Sashti, Ekadasi",
      "Dwitiyai, Sapthami, Dwadasi",
      "Trithiyai, Ashtami, Trayodasi",
      "Chathurthi, Navami, Chaturdasi",
    ],
    ta: [
      "பிரதமை, சஷ்டி, ஏகாதசி",
      "துவிதியை, சப்தமி, துவாதசி",
      "திரிதியை, அஷ்டமி, திரியோதசி",
      "சதுர்த்தி, நவமி, சதுர்தசி",
    ],
  };

  for (const pakshaId of PIRAIS) {
    const built = ALTERNATE_WEEKDAY_ORDER.map((weekday) => ({
      weekday,
      headings: [
        ...thithiScheduleAllChipHeadings(
          pakshaId,
          getThithiHeadingsForScheduleWeekday(pakshaId, weekday) ?? [],
        ),
      ],
    }));
    const ordered = orderThithiScheduleAllChipSections(built);

    assert.deepEqual(
      ordered.slice(0, 4).map((section) => names(section.headings, "en")),
      canonical.en,
      pakshaId,
    );
    assert.deepEqual(
      ordered.slice(0, 4).map((section) => names(section.headings, "ta")),
      canonical.ta,
      pakshaId,
    );
    assert.equal(
      names(ordered[4].headings, "en"),
      pakshaId === "valarpirai" ? "Panchami, Dasami, Pournami" : "Panchami, Dasami, Amavasya",
      pakshaId,
    );
    assert.equal(
      names(ordered[4].headings, "ta"),
      pakshaId === "valarpirai" ? "பஞ்சமி, தசமி, பௌர்ணமி" : "பஞ்சமி, தசமி, அமாவாசை",
      pakshaId,
    );

    for (const section of ordered) {
      const source = built.find((row) => names(row.headings, "en") === names(section.headings, "en"));
      assert.equal(section.weekday, source?.weekday, `${pakshaId} ${names(section.headings, "en")}`);
    }
  }
});

test("bird chips use the All chip sections: same thithi order and the same bird activities", () => {
  const columns = buildDaySchedulerJamamColumns(at(18, 10), CHENNAI);
  const label = (headings: readonly { ta: string; en: string }[], lang: "ta" | "en") =>
    headings.map((thithi) => thithi[lang]).join(", ");
  const canonicalEn = [
    "Prathamai, Sashti, Ekadasi",
    "Dwitiyai, Sapthami, Dwadasi",
    "Trithiyai, Ashtami, Trayodasi",
    "Chathurthi, Navami, Chaturdasi",
  ];
  const canonicalTa = [
    "பிரதமை, சஷ்டி, ஏகாதசி",
    "துவிதியை, சப்தமி, துவாதசி",
    "திரிதியை, அஷ்டமி, திரியோதசி",
    "சதுர்த்தி, நவமி, சதுர்தசி",
  ];

  for (const pakshaId of PIRAIS) {
    const sections = buildThithiScheduleAllChipSections(pakshaId, columns);
    assert.equal(sections.length, 5, pakshaId);
    assert.deepEqual(
      sections.slice(0, 4).map((section) => label(section.headings, "en")),
      canonicalEn,
      pakshaId,
    );
    assert.deepEqual(
      sections.slice(0, 4).map((section) => label(section.headings, "ta")),
      canonicalTa,
      pakshaId,
    );
    assert.equal(
      label(sections[4].headings, "en"),
      pakshaId === "valarpirai" ? "Panchami, Dasami, Pournami" : "Panchami, Dasami, Amavasya",
      pakshaId,
    );
    assert.equal(new Set(sections.map((section) => label(section.headings, "en"))).size, 5, pakshaId);

    const periods = alternatePakshaSupportsNight(pakshaId)
      ? (["day", "night"] as const)
      : (["day"] as const);
    for (const section of sections) {
      const original = getThithiHeadingsForScheduleWeekday(pakshaId, section.weekday) ?? [];
      assert.equal(
        label(section.headings, "en"),
        label([...thithiScheduleAllChipHeadings(pakshaId, original)], "en"),
        `${pakshaId} mapped once`,
      );
      for (const column of columns) {
        for (const period of periods) {
          const activities = period === "day" ? PANCHA_ACTIVITY_TA : ALTERNATE_NIGHT_ACTIVITY_TA;
          const birds = activities.map((_, activityIndex) =>
            period === "day"
              ? getAlternateDayBirdForActivity(pakshaId, section.activityWeekday, column.yama, activityIndex)
              : getAlternateNightBirdForActivity(pakshaId, section.activityWeekday, column.yama, activityIndex),
          );
          assert.equal(new Set(birds).size, PATCHI_ORDER.length, `${pakshaId} ${period} yama ${column.yama}`);
          for (const bird of PATCHI_ORDER) {
            assert.ok(birds.includes(bird), `${pakshaId} ${bird} missing`);
          }
          for (const bird of PATCHI_ORDER) {
            const activity = thithiScheduleBirdActivity(
              pakshaId,
              section.activityWeekday,
              column.yama,
              period,
              bird,
            );
            const activityIndex = activities.indexOf(activity as (typeof activities)[number]);
            assert.equal(birds[activityIndex], bird, `${pakshaId} ${label(section.headings, "en")} ${bird} ${period}`);
          }
        }
      }
    }
  }
});

test("merged Thithi days list each name once and leave a blank for the other Pirai", () => {
  const rows = getMergedThithiDayRows();
  assert.deepEqual(
    rows.map((row) => row.thithi.ta),
    [
      "பிரதமை",
      "துவிதியை",
      "திரிதியை",
      "சதுர்த்தி",
      "பஞ்சமி",
      "சஷ்டி",
      "சப்தமி",
      "அஷ்டமி",
      "நவமி",
      "தசமி",
      "ஏகாதசி",
      "துவாதசி",
      "திரியோதசி",
      "சதுர்தசி",
      "பௌர்ணமி",
      "அமாவாசை",
    ],
  );
  const prathamai = rows[0];
  assert.equal(prathamai?.valarpiraiDay?.ta, "செவ்வாய்");
  assert.equal(prathamai?.theipiraiDay?.ta, "செவ்வாய்");
  const dwitiyai = rows.find((row) => row.thithi.ta === "துவிதியை");
  assert.equal(dwitiyai?.valarpiraiDay?.ta, "சனி");
  assert.equal(dwitiyai?.theipiraiDay?.ta, "புதன்");
  const pournami = rows.find((row) => row.thithi.ta === "பௌர்ணமி");
  assert.equal(pournami?.valarpiraiDay?.ta, "புதன்");
  assert.equal(pournami?.theipiraiDay, null);
  const amavasya = rows.find((row) => row.thithi.ta === "அமாவாசை");
  assert.equal(amavasya?.valarpiraiDay, null);
  assert.equal(amavasya?.theipiraiDay?.ta, "சனி");
});
