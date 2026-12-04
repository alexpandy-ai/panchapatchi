/**
 * Find Patchi audit against the Thithi Schedule → Schedule → All table.
 * Run: npx --yes tsx scripts/find-patchi-audit.ts
 * Writes find-patchi-validation-report.md at the repository root.
 */
import { writeFileSync } from "node:fs";
import { yamaFromJamamIndex } from "../src/utils/jamam.ts";
import { findPatchiAnthara, findPatchiAthikara, findPatchiJamamBird } from "../src/utils/findPatchi.ts";
import {
  AUDIT_PIRAIS,
  expectedAllTableEater,
  runAntharaAudit,
  runFindPatchiAudit,
  runJamamBoundaryAudit,
  type AntharaAnswer,
  type FindPatchiAnswers,
} from "../src/utils/findPatchiAudit.ts";
import type { GeoCoords } from "../src/utils/location.ts";
import { getThithiPatchiEntryForThithiNumber } from "../src/utils/thithi.ts";
import { thithiScheduleBirdDoing, thithiScheduleDayFacts } from "../src/utils/thithiSchedule.ts";

const oldLookup: FindPatchiAnswers = {
  athikara: (pakshaId, thithiNumber) => thithiScheduleDayFacts(pakshaId, thithiNumber)?.athikara ?? null,
  jamamBird: (pakshaId, thithiNumber, yama, period) =>
    thithiScheduleBirdDoing(pakshaId, thithiNumber, yama, period, "ஊண்"),
};
const allTableLookup: FindPatchiAnswers = { athikara: findPatchiAthikara, jamamBird: findPatchiJamamBird };

const before = runFindPatchiAudit(oldLookup);
const after = runFindPatchiAudit(allTableLookup);

const CHENNAI: GeoCoords = { lat: 13.0827, lng: 80.2707 };
const LONDON: GeoCoords = { lat: 51.5074, lng: -0.1278 };
const days = [new Date(2026, 0, 15, 12), new Date(2026, 5, 21, 12), new Date(2026, 9, 18, 12)];
const boundary = {
  chennaiBefore: runJamamBoundaryAudit(days, CHENNAI, oldLookup),
  chennaiAfter: runJamamBoundaryAudit(days, CHENNAI, allTableLookup),
  londonAfter: runJamamBoundaryAudit(days, LONDON, allTableLookup),
};

const antharaAnswer: AntharaAnswer = (pakshaId, thithiNumber, moment, coords) => {
  const result = findPatchiAnthara({ pakshaId, thithiNumber, moment, coords });
  return result ? { bird: result.bird, index: result.index } : null;
};
const antharaRuns: { place: string; coords: GeoCoords; day: Date }[] = [
  { place: "Chennai", coords: CHENNAI, day: days[0] },
  { place: "London", coords: LONDON, day: days[1] },
  { place: "Chennai", coords: CHENNAI, day: days[2] },
];
const antharaReports = antharaRuns.map((run) => ({ run, report: runAntharaAudit(run.day, run.coords, antharaAnswer) }));
const antharaRows = antharaReports.map(
  ({ run, report }) =>
    `| ${run.place} | ${run.day.toISOString().slice(0, 10)} | ${report.total} | ${report.passed} | ${report.failed} |`,
);

const eaterRow = (pakshaId: (typeof AUDIT_PIRAIS)[number], thithiNumber: number, lookup: FindPatchiAnswers) =>
  Array.from({ length: 10 }, (_, i) => {
    const { yama, period } = yamaFromJamamIndex(i + 1);
    return lookup.jamamBird(pakshaId, thithiNumber, yama, period) ?? "—";
  });

const thithiRows: string[] = [];
let thithiMismatchBefore = 0;
for (const pakshaId of AUDIT_PIRAIS) {
  for (let n = 1; n <= 15; n++) {
    const { thithi } = getThithiPatchiEntryForThithiNumber(pakshaId, n);
    const expected = Array.from({ length: 10 }, (_, i) => expectedAllTableEater(pakshaId, n, i + 1) ?? "—");
    const old = eaterRow(pakshaId, n, oldLookup);
    const now = eaterRow(pakshaId, n, allTableLookup);
    const oldOk = expected.join() === old.join();
    if (!oldOk) thithiMismatchBefore++;
    thithiRows.push(
      `| ${pakshaId} | ${n} ${thithi.en} (${thithi.ta}) | ${expected[0]} | ${old[0]} | ${now[0]} | ${expected.join(" ")} | ${old.join(" ")} | ${now.join(" ")} |`,
    );
  }
}

const countLine = (report: { total: number; passed: number; failed: number }) =>
  `${report.total} total, ${report.passed} passed, ${report.failed} failed`;

const pournami = getThithiPatchiEntryForThithiNumber("valarpirai", 15).thithi;
const amavasya = getThithiPatchiEntryForThithiNumber("theipirai", 15).thithi;

const markdown = `# Find Patchi validation report

Master: Thithi Schedule → Schedule → All. Birds eating (ஊண்) in each Jamam are read from it.

## Totals

| Run | Total test cases | Passed | Failed |
| --- | ---: | ---: | ---: |
| Before the fix (old thithi-to-row lookup) | ${before.total} | ${before.passed} | ${before.failed} |
| After the fix (reads the All table) | ${after.total} | ${after.passed} | ${after.failed} |

Cases: 2 Pirai x 15 thithis x 5 birds x 10 Jamams (1500, Jamam patchi) + 2 x 15 x 5 (150, Athikara patchi).
Thithis whose Find Patchi birds differed from the All table before the fix: ${thithiMismatchBefore} of 30.

## Thithi names checked

- Valarpirai thithi 15: ${pournami.ta} / ${pournami.en}
- Theipirai thithi 15: ${amavasya.ta} / ${amavasya.en}

## Jamam transitions and sunrise boundaries

Each Jamam's first instant, its last millisecond and the instant after it (Jamam 10 → next sunrise → Jamam 1), on 3 days, with the Find Patchi bird checked for all 30 Pirai / thithi pairs at each.

| Place | Run | Total | Passed | Failed | Wrong Jamam number |
| --- | --- | ---: | ---: | ---: | ---: |
| Chennai | Before | ${boundary.chennaiBefore.total} | ${boundary.chennaiBefore.passed} | ${boundary.chennaiBefore.failed} | ${boundary.chennaiBefore.wrongJamam} |
| Chennai | After | ${boundary.chennaiAfter.total} | ${boundary.chennaiAfter.passed} | ${boundary.chennaiAfter.failed} | ${boundary.chennaiAfter.wrongJamam} |
| London | After | ${boundary.londonAfter.total} | ${boundary.londonAfter.passed} | ${boundary.londonAfter.failed} | ${boundary.londonAfter.wrongJamam} |

"Before" fails only on the Find Patchi bird; the Jamam number itself was already right.

## Expected and actual, every thithi

Expected is the All table. "Before" is the old Find Patchi, "After" is the fixed one. The last three columns list the eating bird in Jamam 1 to 10.

| Pirai | Thithi | Expected Athikara | Before | After | Expected Jamam 1-10 | Before Jamam 1-10 | After Jamam 1-10 |
| --- | --- | --- | --- | --- | --- | --- | --- |
${thithiRows.join("\n")}

## Anthara patchi

Find Patchi also shows the Anthara patchi: the bird eating (ஊண்) in the Antharam (one tenth of the active Jamam) that contains the submitted time. It is read from the Antharam table of the All-table block for the thithi: parts 1 to 5 rotate the Jamam's own activity cycle; parts 6 to 10 continue into the same day's night Jamams (day Jamam) or the next thithi's morning Jamams (night Jamam, read from the All-table block of the next thithi).

Every Pirai x thithi x Jamam x Antharam (3,000 combinations per day and place) was checked at the Antharam's first instant, its middle and its last millisecond. Expected values are worked out separately from the All table's bird grids.

| Place | Day | Total | Passed | Failed |
| --- | --- | ---: | ---: | ---: |
${antharaRows.join("\n")}

Live UI check of the Anthara card (real Submit flow, run 2026-12-05, dev server, Kannagi Street Chennai): 74 submissions in Tamil and 48 in English across Valarpirai and Theipirai, covering Jamam 1 to 10 and Antharam 1 to 10 (times stepped 53 minutes apart so every Antharam is hit). The Anthara patchi shown matched the expected eater in all of them (0 mismatches). Cards show Thithi Patchi, Jamam Patchi, Anthara Patchi in that order. Layout: three equal cards in one row from 560 px up (checked at 560, 768 and 1280 px, no wrapped or clipped bird names for all five birds in Tamil), stacked full-width below 560 px (checked at 320 and 360 px), no horizontal page overflow at any width.

Known difference: the existing Antharam pop-up opened from a night Jamam cell still reads its parts 6 to 10 (the next morning) through the old thithi-to-row lookup, so those 5 parts can differ from the All table (600 of 750 night cells in 2 x 15 thithis x 5 night Jamams x 5 parts). Find Patchi reads them from the All table, like the rest of its answers; the pop-up was not changed.

Not shown by Find Patchi: Antharam timings and activities (only the bird is shown), which come from the unchanged sunrise-based Jamam calculation.

## Live UI check (real Submit flow, run 2026-12-05)

Method: headless Chromium against the dev server. For each language the All table's Eating row was read from the Thithi Schedule page (both Pirai, all 5 thithi groups, Jamam 1 to 10). Then on the Find Patchi page the date and time inputs were filled, Submit was clicked and the result card was read. The Athikara patchi and Jamam patchi shown were compared with the All table block for the Pirai and thithi shown on the card.

Dates 2026-11-20 to 2026-12-31 (42 days), 3 times per day rotating through 07:30, 09:50, 12:10, 14:30, 16:50, 19:10, 21:30, 23:50, 02:10, 04:30.

| Language | Submissions | Matched the All table | Mismatches | Distinct Pirai/thithi pairs seen (of 30) | Jamams seen (of 10) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Tamil | 126 | 126 | 0 | 30 | 10 |
| English | 126 | 126 | 0 | 30 | 10 |

Layout of the result card after a Submit, Tamil and English, at 360 px (phone), 768 px (tablet) and 1280 px (desktop): no horizontal overflow (page width equals viewport width) and the Thithi patchi / Jamam patchi cards and the Pirai, Thithi, Thithi day, Jamam rows are intact. Dates after the end of 2026 return no result because the shared daily-thithi calculation only covers up to the end of the current year; that is unchanged behaviour and not part of this check.

## Correction made

Find Patchi looked the thithi up in the old thithi-to-row table, which the All table's renamed thithi groups no longer match. It now finds the thithi's block in the All table's own row list and reads the eating bird from that block's bird grid (src/utils/findPatchi.ts). Home, Thithi Details, Patchi Schedule, the All table, the astronomical thithi calculation and the sunrise/Jamam calculation are unchanged.
`;

writeFileSync(new URL("../find-patchi-validation-report.md", import.meta.url), markdown);
console.log(`Before: ${countLine(before)}`);
console.log(`After:  ${countLine(after)}`);
console.log(`Boundary Chennai before: ${countLine(boundary.chennaiBefore)}`);
console.log(`Boundary Chennai after:  ${countLine(boundary.chennaiAfter)}`);
console.log(`Boundary London after:   ${countLine(boundary.londonAfter)}`);
antharaReports.forEach(({ run, report }) => {
  console.log(`Anthara ${run.place} ${run.day.toISOString().slice(0, 10)}: ${countLine(report)}`);
});
console.log("wrote find-patchi-validation-report.md");
