import assert from "node:assert/strict";
import test from "node:test";
import { findPatchiAthikara, findPatchiJamamBird } from "./findPatchi.ts";
import {
  AUDIT_PIRAIS,
  expectedAllTableEater,
  runFindPatchiAudit,
  runJamamBoundaryAudit,
  type FindPatchiAnswers,
} from "./findPatchiAudit.ts";
import type { GeoCoords } from "./location.ts";
import { getThithiPatchiEntryForThithiNumber } from "./thithi.ts";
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
