import {
  ALTERNATE_NIGHT_ACTIVITY_TA,
  ALTERNATE_WEEKDAY_ORDER,
  getAlternateDayBirdForActivity,
  getAlternateNightBirdForActivity,
} from "./alternateCalculation";
import { PANCHA_ACTIVITY_TA, PATCHI_ORDER } from "./bilingual";
import { splitJamamStartTimes, yamaFromJamamIndex, type PeriodId } from "./jamam";
import type { PakshaId } from "./paksha";
import { getThithiHeadingsForScheduleWeekday, getThithiPatchiEntryForThithiNumber } from "./thithi";
import type { GeoCoords } from "./location";
import {
  thithiScheduleActivityWeekday,
  thithiScheduleActiveJamam,
  type ThithiScheduleBird,
} from "./thithiSchedule";
import { thithiScheduleAllChipHeadings } from "./thithiScheduleAllChipNames";

export const AUDIT_PIRAIS: readonly PakshaId[] = ["valarpirai", "theipirai"];

/** What Find Patchi answers for a Pirai / thithi: the Jamam 1 eater and the eater in each Jamam. */
export interface FindPatchiAnswers {
  athikara(pakshaId: PakshaId, thithiNumber: number): ThithiScheduleBird | null;
  jamamBird(pakshaId: PakshaId, thithiNumber: number, yama: number, period: PeriodId): ThithiScheduleBird | null;
}

/**
 * Activity (Tamil id) the All table shows for a bird, read the way the All table is drawn:
 * thithi name → the block it heads → that block's bird grid, row by activity.
 */
export function expectedAllTableActivity(
  pakshaId: PakshaId,
  thithiNumber: number,
  bird: ThithiScheduleBird,
  jamamIndex: number,
): string | null {
  const activityWeekday = allTableActivityWeekday(pakshaId, thithiNumber);
  if (activityWeekday === null) return null;
  const { yama, period } = yamaFromJamamIndex(jamamIndex);
  const activities = period === "day" ? PANCHA_ACTIVITY_TA : ALTERNATE_NIGHT_ACTIVITY_TA;
  const index = activities.findIndex((_, activityIndex) =>
    (period === "day"
      ? getAlternateDayBirdForActivity(pakshaId, activityWeekday, yama, activityIndex)
      : getAlternateNightBirdForActivity(pakshaId, activityWeekday, yama, activityIndex)) === bird,
  );
  return index < 0 ? null : activities[index];
}

/** The All table's eater (ஊண்) in a Jamam of a thithi's block, read the way the All table is drawn. */
export function expectedAllTableEater(
  pakshaId: PakshaId,
  thithiNumber: number,
  jamamIndex: number,
): ThithiScheduleBird | null {
  return (
    PATCHI_ORDER.find(
      (bird) => expectedAllTableActivity(pakshaId, thithiNumber, bird, jamamIndex) === "ஊண்",
    ) ?? null
  );
}

export interface BoundaryCase {
  moment: string;
  where: string;
  expectedJamam: number;
  actualJamam: number;
  /** Pirai/thithi combinations whose Find Patchi bird at this moment differs from the All table. */
  birdMismatches: number;
}

export interface BoundaryReport {
  total: number;
  passed: number;
  failed: number;
  /** Moments where the active Jamam number itself was wrong (independent of Find Patchi's bird). */
  wrongJamam: number;
  failures: BoundaryCase[];
}

/**
 * Jamam transitions and sunrise boundaries. For each given day: the first instant of a Jamam, the last
 * millisecond of it, and the instant after it must name the right Jamam (the instant after Jamam 10 is
 * Jamam 1 of the next sunrise cycle). At each, Find Patchi's bird for all 30 Pirai / thithi pairs must be
 * the All table's eater for that Jamam.
 */
export function runJamamBoundaryAudit(
  days: readonly Date[],
  coords: GeoCoords | null,
  answers: FindPatchiAnswers,
): BoundaryReport {
  const cases: BoundaryCase[] = [];
  const activeJamamIndexAt = (moment: Date) => {
    const { jamamSlot, allJamamSlots } = thithiScheduleActiveJamam(moment, coords);
    return { index: jamamSlot.index, slots: allJamamSlots };
  };
  const label = (moment: Date) => moment.toISOString();
  for (const day of days) {
    const { slots } = activeJamamIndexAt(day);
    slots.forEach((slot, position) => {
      const checks: { moment: Date; where: string; expectedJamam: number }[] = [
        { moment: slot.start, where: `start of Jamam ${slot.index}`, expectedJamam: slot.index },
        { moment: new Date(slot.end.getTime() - 1), where: `end of Jamam ${slot.index} (-1 ms)`, expectedJamam: slot.index },
        {
          moment: slot.end,
          where: position === slots.length - 1 ? "next sunrise" : `start of Jamam ${slot.index + 1}`,
          expectedJamam: position === slots.length - 1 ? 1 : slots[position + 1].index,
        },
      ];
      for (const check of checks) {
        const actualJamam = activeJamamIndexAt(check.moment).index;
        let birdMismatches = 0;
        for (const pakshaId of AUDIT_PIRAIS) {
          for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
            const { yama, period } = yamaFromJamamIndex(actualJamam);
            const actualBird = answers.jamamBird(pakshaId, thithiNumber, yama, period);
            if (actualBird !== expectedAllTableEater(pakshaId, thithiNumber, check.expectedJamam)) birdMismatches++;
          }
        }
        cases.push({
          moment: label(check.moment),
          where: check.where,
          expectedJamam: check.expectedJamam,
          actualJamam,
          birdMismatches,
        });
      }
    });
  }
  const failures = cases.filter((item) => item.expectedJamam !== item.actualJamam || item.birdMismatches > 0);
  return {
    total: cases.length,
    passed: cases.length - failures.length,
    failed: failures.length,
    wrongJamam: cases.filter((item) => item.expectedJamam !== item.actualJamam).length,
    failures,
  };
}

export interface AuditCase {
  check: "jamamPatchi" | "athikaraPatchi";
  pakshaId: PakshaId;
  thithiNumber: number;
  thithi: string;
  bird: ThithiScheduleBird;
  jamamIndex: number;
  expected: string;
  actual: string;
}

export interface AuditReport {
  total: number;
  passed: number;
  failed: number;
  failures: AuditCase[];
  cases: AuditCase[];
}

/**
 * Every Pirai × thithi (1–15) × bird × Jamam (1–10): the bird is Find Patchi's Jamam patchi exactly when the
 * All table shows it eating (ஊண்) in that Jamam; and every Pirai × thithi × bird: the bird is the Athikara
 * patchi exactly when the All table shows it eating in Jamam 1.
 */
export function runFindPatchiAudit(answers: FindPatchiAnswers): AuditReport {
  const cases: AuditCase[] = [];
  for (const pakshaId of AUDIT_PIRAIS) {
    for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
      const { thithi } = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber);
      const athikara = answers.athikara(pakshaId, thithiNumber);
      for (const bird of PATCHI_ORDER) {
        for (let jamamIndex = 1; jamamIndex <= 10; jamamIndex++) {
          const { yama, period } = yamaFromJamamIndex(jamamIndex);
          const expectedActivity = expectedAllTableActivity(pakshaId, thithiNumber, bird, jamamIndex);
          const actual = answers.jamamBird(pakshaId, thithiNumber, yama, period) === bird ? "ஊண்" : "—";
          cases.push({
            check: "jamamPatchi",
            pakshaId,
            thithiNumber,
            thithi: thithi.en,
            bird,
            jamamIndex,
            expected: expectedActivity === "ஊண்" ? "ஊண்" : "—",
            actual,
          });
        }
        const jamam1 = expectedAllTableActivity(pakshaId, thithiNumber, bird, 1);
        cases.push({
          check: "athikaraPatchi",
          pakshaId,
          thithiNumber,
          thithi: thithi.en,
          bird,
          jamamIndex: 1,
          expected: jamam1 === "ஊண்" ? "ஊண்" : "—",
          actual: athikara === bird ? "ஊண்" : "—",
        });
      }
    }
  }
  const failures = cases.filter((item) => item.expected !== item.actual);
  return {
    total: cases.length,
    passed: cases.length - failures.length,
    failed: failures.length,
    failures,
    cases,
  };
}

/** What Find Patchi answers for the Anthara patchi at an instant (bird eating in that Antharam, and which one). */
export type AntharaAnswer = (
  pakshaId: PakshaId,
  thithiNumber: number,
  moment: Date,
  coords: GeoCoords | null,
) => { bird: ThithiScheduleBird; index: number } | null;

function allTableActivityWeekday(pakshaId: PakshaId, thithiNumber: number): number | null {
  const { thithi } = getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber);
  const weekday = ALTERNATE_WEEKDAY_ORDER.find((day) =>
    thithiScheduleAllChipHeadings(pakshaId, getThithiHeadingsForScheduleWeekday(pakshaId, day) ?? []).some(
      (heading) => heading.ta === thithi.ta && heading.en === thithi.en,
    ),
  );
  return weekday === undefined ? null : thithiScheduleActivityWeekday(pakshaId, weekday);
}

/** The thithi after this one: thithi 15 hands over to Prathamai of the other Pirai. */
export function followingThithi(pakshaId: PakshaId, thithiNumber: number): { pakshaId: PakshaId; thithiNumber: number } {
  if (thithiNumber < 15) return { pakshaId, thithiNumber: thithiNumber + 1 };
  return { pakshaId: pakshaId === "valarpirai" ? "theipirai" : "valarpirai", thithiNumber: 1 };
}

/**
 * The Antharam table's eater (ஊண்) for Antharam `antharam` (0 to 9) of Jamam `jamamIndex`, worked out from the
 * All table's bird grids: parts 1 to 5 rotate the Jamam's own activity cycle; parts 6 to 10 are the same day's
 * night Jamams (day Jamam) or the next thithi's morning Jamams (night Jamam), starting at the clicked Jamam's
 * yama.
 */
export function expectedAntharaEater(
  pakshaId: PakshaId,
  thithiNumber: number,
  jamamIndex: number,
  antharam: number,
): ThithiScheduleBird | null {
  const weekday = allTableActivityWeekday(pakshaId, thithiNumber);
  if (weekday === null) return null;
  const { yama, period } = yamaFromJamamIndex(jamamIndex);
  const dayEat = PANCHA_ACTIVITY_TA.indexOf("ஊண்");
  const nightEat = ALTERNATE_NIGHT_ACTIVITY_TA.indexOf("ஊண்");
  if (antharam < 5) {
    const eatIndex = period === "day" ? dayEat : nightEat;
    const activityIndex = (((eatIndex - antharam) % 5) + 5) % 5;
    return period === "day"
      ? getAlternateDayBirdForActivity(pakshaId, weekday, yama, activityIndex)
      : getAlternateNightBirdForActivity(pakshaId, weekday, yama, activityIndex);
  }
  const rotatedYama = ((yama - 1 + (antharam - 5)) % 5) + 1;
  if (period === "day") {
    return getAlternateNightBirdForActivity(pakshaId, weekday, rotatedYama, nightEat);
  }
  const next = followingThithi(pakshaId, thithiNumber);
  const nextWeekday = allTableActivityWeekday(next.pakshaId, next.thithiNumber);
  if (nextWeekday === null) return null;
  return getAlternateDayBirdForActivity(next.pakshaId, nextWeekday, rotatedYama, dayEat);
}

export interface AntharaCase {
  where: string;
  pakshaId: PakshaId;
  thithiNumber: number;
  jamamIndex: number;
  antharam: number;
  expected: string;
  actual: string;
}

export interface AntharaReport {
  total: number;
  passed: number;
  failed: number;
  failures: AntharaCase[];
}

/**
 * Every Pirai x thithi x Jamam (1 to 10) x Antharam (1 to 10) on one day at one place, each checked at the
 * Antharam's first instant, its middle and its last millisecond (the instant after it is the next Antharam's
 * first instant). Find Patchi must name the same Antharam and the All table's eater for it.
 */
export function runAntharaAudit(day: Date, coords: GeoCoords | null, answer: AntharaAnswer): AntharaReport {
  const { allJamamSlots } = thithiScheduleActiveJamam(day, coords);
  const failures: AntharaCase[] = [];
  let total = 0;
  for (const slot of allJamamSlots) {
    const starts = splitJamamStartTimes(slot.start, slot.end, 10);
    starts.forEach((start, antharam) => {
      const end = antharam < 9 ? starts[antharam + 1] : slot.end;
      const instants: { where: string; moment: Date }[] = [
        { where: "start", moment: start },
        { where: "middle", moment: new Date((start.getTime() + end.getTime()) / 2) },
        { where: "end -1 ms", moment: new Date(end.getTime() - 1) },
      ];
      for (const pakshaId of AUDIT_PIRAIS) {
        for (let thithiNumber = 1; thithiNumber <= 15; thithiNumber++) {
          const expectedBird = expectedAntharaEater(pakshaId, thithiNumber, slot.index, antharam);
          for (const instant of instants) {
            const actual = answer(pakshaId, thithiNumber, instant.moment, coords);
            total++;
            if (actual !== null && actual.bird === expectedBird && actual.index === antharam + 1) continue;
            failures.push({
              where: `Jamam ${slot.index} Antharam ${antharam + 1} ${instant.where}`,
              pakshaId,
              thithiNumber,
              jamamIndex: slot.index,
              antharam: antharam + 1,
              expected: `${expectedBird ?? "—"} #${antharam + 1}`,
              actual: actual ? `${actual.bird} #${actual.index}` : "—",
            });
          }
        }
      }
    });
  }
  return { total, passed: total - failures.length, failed: failures.length, failures };
}
