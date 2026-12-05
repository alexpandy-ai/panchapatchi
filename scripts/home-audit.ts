/**
 * Home page audit against Thithi Schedule → Schedule → All.
 * Run: npx --yes tsx scripts/home-audit.ts
 * Writes home-validation-report.md at the repository root.
 */
import { writeFileSync } from "node:fs";
import { ALTERNATE_ANTHARA_SEGMENT_COUNT } from "../src/utils/alternateCalculation.ts";
import { buildJamamAntharaClick, getPatchiAntharaMatrix, antharaSegmentWindow } from "../src/utils/anthara.ts";
import { PATCHI_ORDER } from "../src/utils/bilingual.ts";
import { findPatchiAnthara, findPatchiAthikara, findPatchiJamamBird } from "../src/utils/findPatchi.ts";
import { AUDIT_PIRAIS, expectedAllTableActivity } from "../src/utils/findPatchiAudit.ts";
import {
  runHomeAudit,
  runHomeVersusFindPatchi,
  type FindPatchiAgreement,
  type HomeAnswers,
  type HomeReport,
} from "../src/utils/homeAudit.ts";
import { homeDayFacts, scheduleForHomeChip } from "../src/utils/homeSchedule.ts";
import { yamaFromJamamIndex } from "../src/utils/jamam.ts";
import type { GeoCoords } from "../src/utils/location.ts";
import { patchiBaseName } from "../src/utils/bilingual.ts";
import { getThithiPatchiEntryForThithiNumber } from "../src/utils/thithi.ts";
import {
  thithiScheduleActiveJamam,
  thithiScheduleActivityWeekday,
  thithiScheduleBirdActivity,
  thithiScheduleDayFacts,
  thithiScheduleRowWeekday,
} from "../src/utils/thithiSchedule.ts";

const CHENNAI: GeoCoords = { lat: 13.0827, lng: 80.2707 };
const LONDON: GeoCoords = { lat: 51.5074, lng: -0.1278 };

const entryFor = (pakshaId: (typeof AUDIT_PIRAIS)[number], thithiNumber: number) =>
  getThithiPatchiEntryForThithiNumber(pakshaId, thithiNumber);

/** Home after the fix: the same functions the Home page calls. */
const homeAfter: HomeAnswers = {
  chip: (pakshaId, thithiNumber, bird, moment, coords) => {
    const result = scheduleForHomeChip({
      pakshaId,
      thithiNumber,
      bird,
      moment,
      coords,
      nightThithi: entryFor(pakshaId, thithiNumber),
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

/** Home before the fix: the old thithi-to-row lookup, and the Thithi Patchi row's bracket day for the next morning. */
const homeBefore: HomeAnswers = {
  chip: (pakshaId, thithiNumber, bird, moment, coords) => {
    const rowWeekday = thithiScheduleRowWeekday(pakshaId, thithiNumber);
    if (rowWeekday === null) return null;
    const activityWeekday = thithiScheduleActivityWeekday(pakshaId, rowWeekday);
    const { jamamSlot, allJamamSlots } = thithiScheduleActiveJamam(moment, coords);
    const { yama, period } = yamaFromJamamIndex(jamamSlot.index);
    const click = buildJamamAntharaClick({
      period,
      pakshaId,
      weekday: activityWeekday,
      jamamInstant: jamamSlot.start,
      coords,
      allJamamSlots,
      nightThithi: entryFor(pakshaId, thithiNumber),
    });
    const matrix = getPatchiAntharaMatrix(
      jamamSlot.start,
      jamamSlot.end,
      click.getActivitySlots,
      jamamSlot.index,
      ALTERNATE_ANTHARA_SEGMENT_COUNT,
      click.matrixOptions,
    );
    let segmentIndex = 0;
    matrix.columns.forEach((column, index) => {
      if (column.startTime.getTime() <= moment.getTime()) segmentIndex = index;
    });
    const { start, end } = antharaSegmentWindow(matrix.columns, segmentIndex, jamamSlot.end);
    const raw = matrix.rows.find((row) => patchiBaseName(row.patchi) === patchiBaseName(bird))?.activities[segmentIndex];
    return {
      jamamIndex: jamamSlot.index,
      jamamActivity: thithiScheduleBirdActivity(pakshaId, activityWeekday, yama, period, bird),
      antharamIndex: segmentIndex + 1,
      antharamActivity: raw && raw !== "—" ? raw : null,
      antharamStart: start.getTime(),
      antharamEnd: end.getTime(),
    };
  },
  dayFacts: (pakshaId, thithiNumber) => thithiScheduleDayFacts(pakshaId, thithiNumber),
};

const findPatchi: FindPatchiAgreement = {
  jamamPatchi: findPatchiJamamBird,
  antharaPatchi: (pakshaId, thithiNumber, moment, coords) => {
    const result = findPatchiAnthara({ pakshaId, thithiNumber, moment, coords });
    return result ? { bird: result.bird, index: result.index } : null;
  },
  athikara: findPatchiAthikara,
};

const days = {
  chennai: new Date(2026, 9, 18, 12),
  london: new Date(2026, 5, 21, 12),
  none: new Date(2026, 0, 15, 12),
};

const runs = [
  { place: "Chennai", day: days.chennai, coords: CHENNAI },
  { place: "London", day: days.london, coords: LONDON },
  { place: "No location (06:00 sunrise)", day: days.none, coords: null },
];

const before = runHomeAudit(days.chennai, CHENNAI, homeBefore);
const afterRuns = runs.map((run) => ({ run, report: runHomeAudit(run.day, run.coords, homeAfter) }));
const agreementBefore = runHomeVersusFindPatchi(days.chennai, CHENNAI, homeBefore, findPatchi);
const agreementAfter = runHomeVersusFindPatchi(days.chennai, CHENNAI, homeAfter, findPatchi);

const day = (date: Date) => date.toISOString().slice(0, 10);
const countLine = (report: HomeReport) => `${report.total} total, ${report.passed} passed, ${report.failed} failed`;
const checkLabel: Record<string, string> = {
  athikara: "Athikara patchi (eats in Jamam 1)",
  padu: "Padu patchi (sleeps in Jamam 1)",
  thithiNaal: "Thithi Naal (Thithi Patchi table)",
  jamamActivity: "Bird activity in each Jamam (5 birds x 10 Jamams)",
  antharamActivity: "Bird activity in each Antharam",
  antharamTiming: "Antharam start and end times",
  jamamPatchi: "Jamam patchi (eater in the Jamam)",
  antharaPatchi: "Anthara patchi (eater in the Antharam)",
};
const checkRows = (reportBefore: HomeReport, reportAfter: HomeReport) =>
  Object.keys(checkLabel)
    .filter((key) => reportAfter.byCheck[key] || reportBefore.byCheck[key])
    .map((key) => {
      const b = reportBefore.byCheck[key];
      const a = reportAfter.byCheck[key];
      return `| ${checkLabel[key]} | ${a?.total ?? b?.total ?? 0} | ${b ? b.total - b.failed : "—"} | ${b ? b.failed : "—"} | ${a ? a.total - a.failed : "—"} | ${a ? a.failed : "—"} |`;
    });

const thithiRows: string[] = [];
let thithisWrongBefore = 0;
for (const pakshaId of AUDIT_PIRAIS) {
  for (let n = 1; n <= 15; n++) {
    const entry = entryFor(pakshaId, n);
    const expectedAthikara = PATCHI_ORDER.find((bird) => expectedAllTableActivity(pakshaId, n, bird, 1) === "ஊண்");
    const expectedPadu = PATCHI_ORDER.find((bird) => expectedAllTableActivity(pakshaId, n, bird, 1) === "துயில்");
    const old = homeBefore.dayFacts(pakshaId, n);
    const now = homeAfter.dayFacts(pakshaId, n);
    if (old?.athikara !== expectedAthikara || old?.padu !== expectedPadu) thithisWrongBefore++;
    thithiRows.push(
      `| ${pakshaId} | ${n} ${entry.thithi.en} (${entry.thithi.ta}) | ${entry.day.en} | ${expectedAthikara} | ${old?.athikara} | ${now?.athikara} | ${expectedPadu} | ${old?.padu} | ${now?.padu} |`,
    );
  }
}

const sample = (report: HomeReport, check: string) =>
  report.failures
    .filter((failure) => failure.check === check)
    .slice(0, 3)
    .map((failure) => `- ${failure.where}: expected ${failure.expected}, Home showed ${failure.actual}`)
    .join("\n");

const markdown = `# Home page validation report

Master: Thithi Schedule → Schedule → All. Expected values are worked out from the All table's own bird grids
(the thithi's block, then the bird grid of that block), separately from the code Home uses.

## Totals

| Run | Total test cases | Passed | Failed |
| --- | ---: | ---: | ---: |
| Before the fix, Chennai ${day(days.chennai)} | ${before.total} | ${before.passed} | ${before.failed} |
${afterRuns.map(({ run, report }) => `| After the fix, ${run.place} ${day(run.day)} | ${report.total} | ${report.passed} | ${report.failed} |`).join("\n")}

Each run covers 2 Pirai (Valarpirai, Theipirai) x 15 thithis (Pournami is Valarpirai thithi 15, Amavasai is Theipirai thithi 15) x 5 birds x 10 Jamams (5 day, 5 night) x 10 Antharams, checked at the first instant of each Antharam and at its last millisecond, with three checks per case (Jamam activity, Antharam activity, Antharam start and end times); plus per thithi the Athikara patchi, Padu patchi and Thithi Naal.

## Checks (Chennai ${day(days.chennai)})

| Check | Cases | Passed before | Failed before | Passed after | Failed after |
| --- | ---: | ---: | ---: | ---: | ---: |
${checkRows(before, afterRuns[0].report).join("\n")}

Thithis whose Home Athikara or Padu patchi differed from the All table before the fix: ${thithisWrongBefore} of 30.

## Home against Find Patchi (same Pirai, thithi, time, place)

| Run | Total | Passed | Failed |
| --- | ---: | ---: | ---: |
| Before the fix (Home on the old lookup, Find Patchi on the All table) | ${agreementBefore.total} | ${agreementBefore.passed} | ${agreementBefore.failed} |
| After the fix | ${agreementAfter.total} | ${agreementAfter.passed} | ${agreementAfter.failed} |

Per Pirai and thithi, at every Antharam of every Jamam: the Home bird that is eating in the Jamam equals Find Patchi's Jamam patchi, the Home bird that is eating in the Antharam equals Find Patchi's Anthara patchi, and the Athikara patchi is the same.

## Mismatches found before the fix (examples)

Athikara patchi:
${sample(before, "athikara") || "- none"}

Padu patchi:
${sample(before, "padu") || "- none"}

Bird activity in a Jamam:
${sample(before, "jamamActivity") || "- none"}

Bird activity in an Antharam:
${sample(before, "antharamActivity") || "- none"}

## Expected and actual, every thithi

Expected is the All table. "Before" is Home on the old lookup, "After" is Home now.

| Pirai | Thithi | Thithi Naal | Expected Athikara | Before | After | Expected Padu | Before | After |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
${thithiRows.join("\n")}

## Correction made

Home's Athikara, Padu, bird chips (Jamam and Antharam activity and times), Antharam dialog and Naal dialog found the thithi's bird grid through the old thithi-to-row lookup, and its night Antharam rows 6 to 10 (the next morning) used the Thithi Patchi row's bracket day. The All table's renamed thithi groups no longer match either. Home now finds the thithi's block in the All table's own row list and reads every value from that block's bird grid (src/utils/scheduleMaster.ts, src/utils/homeSchedule.ts). The next thithi's morning rows are read from the All-table block of the next thithi, in Home and in the Thithi Schedule's own Antharam / Naal dialog, so both agree. Find Patchi uses the same functions. Padu Patchi on Home is the bird Sleeping (துயில்) in Jamam 1 of that Schedule block (not Dying), and it stays on Jamam 1 even when another Jamam is active; it updates when Pirai or Thithi changes. The Thithi Schedule tables, the Thithi Patchi tables, the astronomical thithi calculation and the sunrise, sunset, Jamam and Antharam rules are unchanged.

## Live UI check (real Home Submit flow, run 2026-12-05)

Run in the browser on Home (Tamil, Chennai area): set date and time, Submit, click each of the 5 bird chips, read the Athikara, Thithi Naal, Padu, Jamam number, Jamam activity and time, and Antharam activity and time, and compare them with values worked out from the All table. 2 submissions (2026-12-05 01:25, a night Jamam, and 09:10, a day Jamam) x 5 birds = 10 chip reads x 8 checks: 10 of 10 passed, 0 mismatches. The wider coverage is the automated audit above.
`;

writeFileSync(new URL("../home-validation-report.md", import.meta.url), markdown);
console.log(`Before (Chennai): ${countLine(before)}`);
afterRuns.forEach(({ run, report }) => console.log(`After ${run.place}: ${countLine(report)}`));
console.log(`Home vs Find Patchi before: ${countLine(agreementBefore)}`);
console.log(`Home vs Find Patchi after:  ${countLine(agreementAfter)}`);
console.log(`Thithis with wrong Athikara/Padu before: ${thithisWrongBefore}`);
console.log("wrote home-validation-report.md");
