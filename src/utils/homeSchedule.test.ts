import assert from "node:assert/strict";
import test from "node:test";
import {
  findPatchiAnthara,
  findPatchiAthikara,
  findPatchiJamamBird,
} from "./findPatchi.ts";
import { AUDIT_PIRAIS } from "./findPatchiAudit.ts";
import { runHomeAudit, runHomeVersusFindPatchi, type HomeAnswers, type FindPatchiAgreement } from "./homeAudit.ts";
import { expectedAllTableActivity } from "./findPatchiAudit.ts";
import { homeDayFacts, scheduleForHomeChip } from "./homeSchedule.ts";
import type { GeoCoords } from "./location.ts";
import { PATCHI_ORDER } from "./bilingual.ts";
import { getThithiPatchiEntryForThithiNumber } from "./thithi.ts";
import { ALL_CHIP_THITHI_GROUP_SOURCE } from "./thithiScheduleAllChipNames.ts";
import { thithiScheduleActiveJamam } from "./thithiSchedule.ts";

const CHENNAI: GeoCoords = { lat: 13.0827, lng: 80.2707 };

const home: HomeAnswers = {
  chip: (pakshaId, thithiNumber, bird, moment, coords) => {
    const result = scheduleForHomeChip({
      pakshaId,
      thithiNumber,
      bird,
      moment,
      coords,
      nightThithi: getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber),
    });
    if (result.status !== "ok") return null;
    return {
      jamamIndex: result.jamamSlot.index,
      jamamActivity: result.jamamActivity,
      antharamIndex: result.antharam.index,
      antharamActivity: result.antharam.activity,
      antharamStart: result.antharam.start.getTime(),
      antharamEnd: result.antharam.end.getTime(),
    };
  },
  dayFacts: homeDayFacts,
};

const findPatchi: FindPatchiAgreement = {
  jamamPatchi: findPatchiJamamBird,
  antharaPatchi: (pakshaId, thithiNumber, moment, coords) => {
    const result = findPatchiAnthara({ pakshaId, thithiNumber, moment, coords });
    return result ? { bird: result.bird, index: result.index } : null;
  },
  athikara: findPatchiAthikara,
};

test("Home matches the All table: every Pirai, thithi, bird, Jamam and Antharam (activities, timings, Athikara, Padu, Naal)", () => {
  const report = runHomeAudit(new Date(2026, 9, 18, 12), CHENNAI, home);
  // 90 per-thithi checks (Athikara, Padu, Naal) + 2 Pirai x 15 thithis x 5 birds x 10 Jamams x 10 Antharams x
  // 2 instants x 3 checks (Jamam activity, Antharam activity, Antharam timing).
  assert.equal(report.total, 90 + 2 * 15 * 5 * 10 * 10 * 2 * 3);
  assert.deepEqual(report.failures.slice(0, 3), []);
  assert.equal(report.passed, report.total);
});

test("Home and Find Patchi agree for the same input (Jamam patchi, Anthara patchi, Athikara) with no location too", () => {
  const report = runHomeVersusFindPatchi(new Date(2026, 5, 21, 12), null, home, findPatchi);
  assert.equal(report.total, 30 + 2 * 15 * 10 * 10 * 2);
  assert.deepEqual(report.failures.slice(0, 3), []);
  assert.equal(report.passed, report.total);
});

test("every thithi, including Pournami under Valarpirai and Amavasai under Theipirai, has an Athikara and a Padu patchi", () => {
  assert.equal(getThithiPatchiEntryForThithiNumber("valarpirai", 15).thithi.ta, "பௌர்ணமி");
  assert.equal(getThithiPatchiEntryForThithiNumber("theipirai", 15).thithi.ta, "அமாவாசை");
  for (const pakshaId of AUDIT_PIRAIS) {
    for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
      const facts = homeDayFacts(pakshaId, thithiNumber);
      assert.ok(facts?.athikara, `${pakshaId} ${thithiNumber} Athikara`);
      assert.ok(facts?.padu, `${pakshaId} ${thithiNumber} Padu`);
      assert.notEqual(facts?.athikara, facts?.padu);
    }
  }
  assert.equal(homeDayFacts("valarpirai", 0), null);
  assert.equal(homeDayFacts("theipirai", 16), null);
});

test("Padu Patchi is the Schedule bird Sleeping in Jamam 1 for both Pirai, even when another Jamam is active", () => {
  const lateMorning = new Date(2026, 9, 18, 11, 30);
  const night = new Date(2026, 9, 18, 22, 15);
  for (const moment of [lateMorning, night]) {
    const { jamamSlot } = thithiScheduleActiveJamam(moment, CHENNAI);
    assert.notEqual(jamamSlot.index, 1, `probe time ${moment.toISOString()} should not be Jamam 1`);
  }
  for (const pakshaId of AUDIT_PIRAIS) {
    for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
      const expected = PATCHI_ORDER.find(
        (bird) => expectedAllTableActivity(pakshaId, thithiNumber, bird, 1) === "துயில்",
      );
      const facts = homeDayFacts(pakshaId, thithiNumber);
      assert.equal(facts?.padu, expected, `${pakshaId} ${thithiNumber}`);
      assert.equal(expectedAllTableActivity(pakshaId, thithiNumber, facts!.padu!, 1), "துயில்");
      // Padu is keyed only by Pirai/Thithi (Jamam 1), not by the active Jamam.
      assert.equal(homeDayFacts(pakshaId, thithiNumber)?.padu, facts?.padu);
    }
  }
});

test("Home follows the All table's thithi order: changing its mapping changes Home and still matches Find Patchi", () => {
  const mapping = ALL_CHIP_THITHI_GROUP_SOURCE.valarpirai as number[];
  const saved = [...mapping];
  const moment = new Date(2026, 9, 18, 9, 30);
  const sample = () => ({
    athikara: homeDayFacts("valarpirai", 1)?.athikara,
    padu: homeDayFacts("valarpirai", 1)?.padu,
    chips: ["காகம்", "கோழி", "மயில்"].map(
      (bird) => home.chip("valarpirai", 1, bird as never, moment, CHENNAI)?.antharamActivity,
    ),
  });
  const before = sample();
  try {
    [mapping[0], mapping[1]] = [saved[1], saved[0]];
    assert.notDeepEqual(sample(), before);
    assert.equal(homeDayFacts("valarpirai", 1)?.athikara, findPatchiAthikara("valarpirai", 1));
    for (const thithiNumber of [1, 2, 6, 7, 11, 12]) {
      assert.equal(homeDayFacts("valarpirai", thithiNumber)?.athikara, findPatchiAthikara("valarpirai", thithiNumber));
    }
  } finally {
    saved.forEach((value, index) => {
      mapping[index] = value;
    });
  }
  assert.deepEqual(sample(), before);
});
