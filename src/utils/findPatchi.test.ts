import assert from "node:assert/strict";
import test from "node:test";
import { findPatchiAnthara, findPatchiAthikara, findPatchiJamamBird } from "./findPatchi.ts";
import {
  AUDIT_PIRAIS,
  expectedAllTableEater,
  runAntharaAudit,
  runFindPatchiAudit,
  runJamamBoundaryAudit,
  type AntharaAnswer,
  type FindPatchiAnswers,
} from "./findPatchiAudit.ts";
import { PATCHI_ORDER } from "./bilingual.ts";
import type { GeoCoords } from "./location.ts";
import { getThithiPatchiEntryForThithiNumber } from "./thithi.ts";
import { thithiScheduleActiveJamam } from "./thithiSchedule.ts";
import { ALL_CHIP_THITHI_GROUP_SOURCE } from "./thithiScheduleAllChipNames.ts";

const answers: FindPatchiAnswers = { athikara: findPatchiAthikara, jamamBird: findPatchiJamamBird };
const CHENNAI: GeoCoords = { lat: 13.0827, lng: 80.2707 };
const LONDON: GeoCoords = { lat: 51.5074, lng: -0.1278 };

test("Find Patchi matches the All table for every Pirai, thithi, bird and Jamam", () => {
  const report = runFindPatchiAudit(answers);
  assert.equal(report.total, 2 * 15 * 5 * 10 + 2 * 15 * 5);
  assert.deepEqual(report.failures.slice(0, 5), []);
  assert.equal(report.failed, 0);
  assert.equal(report.passed, report.total);
});

test("each Jamam has exactly one Find Patchi bird, and every thithi has an Athikara patchi", () => {
  for (const pakshaId of AUDIT_PIRAIS) {
    for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
      assert.ok(findPatchiAthikara(pakshaId, thithiNumber), `${pakshaId} ${thithiNumber}`);
      for (let jamamIndex = 1; jamamIndex <= 10; jamamIndex++) {
        assert.ok(expectedAllTableEater(pakshaId, thithiNumber, jamamIndex), `${pakshaId} ${thithiNumber} J${jamamIndex}`);
      }
    }
  }
  assert.equal(findPatchiAthikara("valarpirai", 0), null);
  assert.equal(findPatchiAthikara("theipirai", 16), null);
});

test("Pournami is Valarpirai thithi 15 and Amavasya is Theipirai thithi 15, each with a Find Patchi answer", () => {
  assert.equal(getThithiPatchiEntryForThithiNumber("valarpirai", 15).thithi.ta, "பௌர்ணமி");
  assert.equal(getThithiPatchiEntryForThithiNumber("theipirai", 15).thithi.ta, "அமாவாசை");
  assert.ok(findPatchiJamamBird("valarpirai", 15, 1, "day"));
  assert.ok(findPatchiJamamBird("theipirai", 15, 1, "day"));
});

test("Find Patchi follows the All table's thithi order: changing the All table's mapping changes Find Patchi", () => {
  const mapping = ALL_CHIP_THITHI_GROUP_SOURCE.valarpirai as number[];
  const saved = [...mapping];
  const before = findPatchiAthikara("valarpirai", 1);
  try {
    // Swap which group the first two blocks show; Find Patchi must still equal the All table.
    [mapping[0], mapping[1]] = [saved[1], saved[0]];
    const report = runFindPatchiAudit(answers);
    assert.equal(report.failed, 0);
    assert.notEqual(findPatchiAthikara("valarpirai", 1), before);
  } finally {
    saved.forEach((value, index) => {
      mapping[index] = value;
    });
  }
  assert.equal(findPatchiAthikara("valarpirai", 1), before);
});

test("Jamam transitions and sunrise boundaries give the All table's bird (Chennai and London)", () => {
  const days = [new Date(2026, 0, 15, 12), new Date(2026, 5, 21, 12), new Date(2026, 9, 18, 12)];
  for (const coords of [CHENNAI, LONDON]) {
    const report = runJamamBoundaryAudit(days, coords, answers);
    assert.equal(report.total, days.length * 10 * 3);
    assert.equal(report.wrongJamam, 0);
    assert.deepEqual(report.failures.slice(0, 3), []);
  }
});

const antharaAnswer: AntharaAnswer = (pakshaId, thithiNumber, moment, coords) => {
  const result = findPatchiAnthara({ pakshaId, thithiNumber, moment, coords });
  return result ? { bird: result.bird, index: result.index } : null;
};

test("Anthara patchi matches the All table for every Pirai, thithi, Jamam and Antharam (start, middle and end)", () => {
  const runs: [Date, GeoCoords][] = [
    [new Date(2026, 0, 15, 12), CHENNAI],
    [new Date(2026, 5, 21, 12), LONDON],
    [new Date(2026, 9, 18, 12), CHENNAI],
  ];
  for (const [day, coords] of runs) {
    const report = runAntharaAudit(day, coords, antharaAnswer);
    assert.equal(report.total, 2 * 15 * 10 * 10 * 3);
    assert.deepEqual(report.failures.slice(0, 3), []);
    assert.equal(report.passed, report.total);
  }
});

test("Anthara patchi changes at an Antharam boundary and is one of the five birds, for day and night Jamams", () => {
  const { allJamamSlots } = thithiScheduleActiveJamam(new Date(2026, 5, 21, 12), CHENNAI);
  for (const slot of [allJamamSlots[0], allJamamSlots[4], allJamamSlots[5], allJamamSlots[9]]) {
    const first = findPatchiAnthara({ pakshaId: "valarpirai", thithiNumber: 4, moment: slot.start, coords: CHENNAI });
    const justBefore = findPatchiAnthara({
      pakshaId: "valarpirai",
      thithiNumber: 4,
      moment: new Date(slot.end.getTime() - 1),
      coords: CHENNAI,
    });
    assert.equal(first?.index, 1, `Jamam ${slot.index} opens on Antharam 1`);
    assert.equal(justBefore?.index, 10, `Jamam ${slot.index} closes on Antharam 10`);
    assert.ok(first && PATCHI_ORDER.includes(first.bird));
    assert.equal(first?.start.getTime(), slot.start.getTime());
    assert.ok(justBefore && justBefore.end.getTime() === slot.end.getTime());
  }
});

test("Anthara patchi follows the All table's mapping and recalculates for a different time or thithi", () => {
  const mapping = ALL_CHIP_THITHI_GROUP_SOURCE.theipirai as number[];
  const saved = [...mapping];
  const day = new Date(2026, 9, 18, 12);
  const at = (hours: number) => new Date(2026, 9, 18, hours, 0, 0);
  const sample = () =>
    [8, 11, 14, 17, 20, 23].map(
      (hour) => findPatchiAnthara({ pakshaId: "theipirai", thithiNumber: 2, moment: at(hour), coords: CHENNAI })?.bird,
    );
  const before = sample();
  try {
    [mapping[0], mapping[1]] = [saved[1], saved[0]];
    assert.equal(runAntharaAudit(day, CHENNAI, antharaAnswer).failed, 0);
    assert.notDeepEqual(sample(), before);
  } finally {
    saved.forEach((value, index) => {
      mapping[index] = value;
    });
  }
  assert.deepEqual(sample(), before);
});
