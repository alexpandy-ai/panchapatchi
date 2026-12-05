import { ALTERNATE_NIGHT_ACTIVITY_TA } from "./alternateCalculation";
import { PANCHA_ACTIVITY_TA, PATCHI_ORDER } from "./bilingual";
import { followingThithi, expectedAllTableActivity, AUDIT_PIRAIS } from "./findPatchiAudit";
import { splitJamamStartTimes, yamaFromJamamIndex } from "./jamam";
import type { GeoCoords } from "./location";
import type { PakshaId } from "./paksha";
import type { MasterDayFacts } from "./scheduleMaster";
import { getThithiPatchiEntryForThithiNumber } from "./thithi";
import {
  getThithiCellPosition,
  getThithiPlanetDay,
  THITHI_PATCHI_BY_PAKSHA,
} from "./thithiPatchi";
import { thithiScheduleActiveJamam, type ThithiScheduleBird } from "./thithiSchedule";

/** What Home shows for one chip (bird) at an instant, for a Pirai / thithi. */
export interface HomeChipAnswer {
  jamamIndex: number;
  jamamActivity: string | null;
  antharamIndex: number;
  antharamActivity: string | null;
  antharamStart: number;
  antharamEnd: number;
}

export interface HomeAnswers {
  chip(
    pakshaId: PakshaId,
    thithiNumber: number,
    bird: ThithiScheduleBird,
    moment: Date,
    coords: GeoCoords | null,
  ): HomeChipAnswer | null;
  dayFacts(pakshaId: PakshaId, thithiNumber: number): MasterDayFacts | null;
}

/**
 * The bird's activity in Antharam `antharam` (0 to 9) of Jamam `jamamIndex`, worked out from the All table's
 * bird grids: parts 1 to 5 rotate the Jamam's own activity cycle from the bird's Jamam activity; parts 6 to 10
 * are the bird's activity in the same day's night Jamams (day Jamam) or the next thithi's morning Jamams
 * (night Jamam), starting at the clicked Jamam's yama.
 */
export function expectedAntharamActivity(
  pakshaId: PakshaId,
  thithiNumber: number,
  bird: ThithiScheduleBird,
  jamamIndex: number,
  antharam: number,
): string | null {
  const { yama, period } = yamaFromJamamIndex(jamamIndex);
  if (antharam < 5) {
    const order: readonly string[] = period === "day" ? PANCHA_ACTIVITY_TA : ALTERNATE_NIGHT_ACTIVITY_TA;
    const own = expectedAllTableActivity(pakshaId, thithiNumber, bird, jamamIndex);
    const ownIndex = own === null ? -1 : order.indexOf(own);
    return ownIndex < 0 ? null : order[(ownIndex + antharam) % 5];
  }
  const rotatedYama = ((yama - 1 + (antharam - 5)) % 5) + 1;
  if (period === "day") return expectedAllTableActivity(pakshaId, thithiNumber, bird, 5 + rotatedYama);
  const next = followingThithi(pakshaId, thithiNumber);
  return expectedAllTableActivity(next.pakshaId, next.thithiNumber, bird, rotatedYama);
}

/** Thithi Naal from the Thithi Patchi table itself: the planet day of the group that lists the thithi. */
export function expectedThithiNaal(pakshaId: PakshaId, thithiNumber: number) {
  const { groupIndex } = getThithiCellPosition(thithiNumber);
  return getThithiPlanetDay(THITHI_PATCHI_BY_PAKSHA[pakshaId][groupIndex].planet);
}

export interface HomeCase {
  check: string;
  where: string;
  pakshaId: PakshaId;
  thithiNumber: number;
  expected: string;
  actual: string;
}

export interface HomeReport {
  total: number;
  passed: number;
  failed: number;
  failures: HomeCase[];
  /** Checks and failures per kind of check (Athikara, Padu, Antharam timing, ...). */
  byCheck: Record<string, { total: number; failed: number }>;
}

/**
 * Home against the All table, for one day at one place: every Pirai x thithi (1 to 15) x bird x Jamam (1 to 10)
 * x Antharam (1 to 10), at the Antharam's first instant and its last millisecond. Each case compares the
 * Jamam number, the bird's Jamam activity, the Antharam serial, the bird's Antharam activity and the Antharam
 * start and end times. Per thithi it also compares the Athikara and Padu patchi (eating and sleeping in Jamam 1)
 * and the Thithi Naal.
 */
export function runHomeAudit(day: Date, coords: GeoCoords | null, home: HomeAnswers): HomeReport {
  const { allJamamSlots } = thithiScheduleActiveJamam(day, coords);
  const failures: HomeCase[] = [];
  const byCheck: HomeReport["byCheck"] = {};
  let total = 0;
  const record = (
    ok: boolean,
    check: string,
    where: string,
    pakshaId: PakshaId,
    thithiNumber: number,
    expected: string,
    actual: string,
  ) => {
    total++;
    const entry = (byCheck[check] ??= { total: 0, failed: 0 });
    entry.total++;
    if (!ok) {
      entry.failed++;
      failures.push({ check, where, pakshaId, thithiNumber, expected, actual });
    }
  };

  for (const pakshaId of AUDIT_PIRAIS) {
    for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
      const label = `${pakshaId} ${thithiNumber}`;
      const facts = home.dayFacts(pakshaId, thithiNumber);
      const expectedAthikara = PATCHI_ORDER.find(
        (bird) => expectedAllTableActivity(pakshaId, thithiNumber, bird, 1) === "ஊண்",
      );
      const expectedPadu = PATCHI_ORDER.find(
        (bird) => expectedAllTableActivity(pakshaId, thithiNumber, bird, 1) === "துயில்",
      );
      record(facts?.athikara === expectedAthikara, "athikara", label, pakshaId, thithiNumber, expectedAthikara ?? "—", facts?.athikara ?? "—");
      record(facts?.padu === expectedPadu, "padu", label, pakshaId, thithiNumber, expectedPadu ?? "—", facts?.padu ?? "—");
      const naal = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber).day;
      const expectedNaal = expectedThithiNaal(pakshaId, thithiNumber);
      record(naal.ta === expectedNaal.ta && naal.en === expectedNaal.en, "thithiNaal", label, pakshaId, thithiNumber, `${expectedNaal.en}`, `${naal.en}`);

      for (const slot of allJamamSlots) {
        const starts = splitJamamStartTimes(slot.start, slot.end, 10);
        starts.forEach((start, antharam) => {
          const end = antharam < 9 ? starts[antharam + 1] : slot.end;
          const instants = [
            { where: "start", moment: start },
            { where: "end -1 ms", moment: new Date(end.getTime() - 1) },
          ];
          for (const bird of PATCHI_ORDER) {
            const expectedJamam = expectedAllTableActivity(pakshaId, thithiNumber, bird, slot.index);
            const expectedAntharam = expectedAntharamActivity(pakshaId, thithiNumber, bird, slot.index, antharam);
            for (const instant of instants) {
              const where = `${label} ${bird} Jamam ${slot.index} Antharam ${antharam + 1} ${instant.where}`;
              const actual = home.chip(pakshaId, thithiNumber, bird, instant.moment, coords);
              const expectedWindow = `${start.getTime()}-${end.getTime()}`;
              record(
                actual?.jamamIndex === slot.index && actual.jamamActivity === expectedJamam,
                "jamamActivity",
                where,
                pakshaId,
                thithiNumber,
                `J${slot.index} ${expectedJamam}`,
                actual ? `J${actual.jamamIndex} ${actual.jamamActivity}` : "—",
              );
              record(
                actual?.antharamIndex === antharam + 1 && actual.antharamActivity === expectedAntharam,
                "antharamActivity",
                where,
                pakshaId,
                thithiNumber,
                `A${antharam + 1} ${expectedAntharam}`,
                actual ? `A${actual.antharamIndex} ${actual.antharamActivity}` : "—",
              );
              record(
                actual !== null && `${actual.antharamStart}-${actual.antharamEnd}` === expectedWindow,
                "antharamTiming",
                where,
                pakshaId,
                thithiNumber,
                expectedWindow,
                actual ? `${actual.antharamStart}-${actual.antharamEnd}` : "—",
              );
            }
          }
        });
      }
    }
  }
  return { total, passed: total - failures.length, failed: failures.length, failures, byCheck };
}

/**
 * Home and Find Patchi for identical inputs: at every Antharam instant, the Home chip that is eating in the
 * Jamam is Find Patchi's Jamam patchi, the one eating in the Antharam is Find Patchi's Anthara patchi, and
 * Home's Athikara is Find Patchi's Athikara.
 */
export interface FindPatchiAgreement {
  jamamPatchi(pakshaId: PakshaId, thithiNumber: number, yama: number, period: "day" | "night"): ThithiScheduleBird | null;
  antharaPatchi(
    pakshaId: PakshaId,
    thithiNumber: number,
    moment: Date,
    coords: GeoCoords | null,
  ): { bird: ThithiScheduleBird; index: number } | null;
  athikara(pakshaId: PakshaId, thithiNumber: number): ThithiScheduleBird | null;
}

export function runHomeVersusFindPatchi(
  day: Date,
  coords: GeoCoords | null,
  home: HomeAnswers,
  findPatchi: FindPatchiAgreement,
): HomeReport {
  const { allJamamSlots } = thithiScheduleActiveJamam(day, coords);
  const failures: HomeCase[] = [];
  const byCheck: HomeReport["byCheck"] = {};
  let total = 0;
  const record = (
    ok: boolean,
    check: string,
    where: string,
    pakshaId: PakshaId,
    thithiNumber: number,
    expected: string | null,
    actual: string | null,
  ) => {
    total++;
    const entry = (byCheck[check] ??= { total: 0, failed: 0 });
    entry.total++;
    if (!ok) {
      entry.failed++;
      failures.push({ check, where, pakshaId, thithiNumber, expected: expected ?? "—", actual: actual ?? "—" });
    }
  };
  for (const pakshaId of AUDIT_PIRAIS) {
    for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
      const findPatchiAthikara = findPatchi.athikara(pakshaId, thithiNumber);
      const homeAthikara = home.dayFacts(pakshaId, thithiNumber)?.athikara ?? null;
      record(homeAthikara === findPatchiAthikara, "athikara", `${pakshaId} ${thithiNumber}`, pakshaId, thithiNumber, findPatchiAthikara, homeAthikara);
      for (const slot of allJamamSlots) {
        const { yama, period } = yamaFromJamamIndex(slot.index);
        splitJamamStartTimes(slot.start, slot.end, 10).forEach((moment, antharam) => {
          const chips = PATCHI_ORDER.map((bird) => ({
            bird,
            chip: home.chip(pakshaId, thithiNumber, bird, moment, coords),
          }));
          const homeJamamEater = chips.find((entry) => entry.chip?.jamamActivity === "ஊண்")?.bird ?? null;
          const homeAntharamEater = chips.find((entry) => entry.chip?.antharamActivity === "ஊண்")?.bird ?? null;
          const findPatchiJamam = findPatchi.jamamPatchi(pakshaId, thithiNumber, yama, period);
          const findPatchiAnthara = findPatchi.antharaPatchi(pakshaId, thithiNumber, moment, coords)?.bird ?? null;
          const where = `${pakshaId} ${thithiNumber} Jamam ${slot.index} Antharam ${antharam + 1}`;
          record(homeJamamEater === findPatchiJamam, "jamamPatchi", where, pakshaId, thithiNumber, findPatchiJamam, homeJamamEater);
          record(homeAntharamEater === findPatchiAnthara, "antharaPatchi", where, pakshaId, thithiNumber, findPatchiAnthara, homeAntharamEater);
        });
      }
    }
  }
  return { total, passed: total - failures.length, failed: failures.length, failures, byCheck };
}