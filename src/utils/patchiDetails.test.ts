import assert from "node:assert/strict";
import test from "node:test";
import {
  PATCHI_INFORMATION_BIRDS,
  PATCHI_INFORMATION_TABLES,
} from "./patchiDetails.ts";

const EXPECTED_HEADINGS_TA = [
  "கிரகம்",
  "பஞ்சபூதம்",
  "திணை / நில வகை",
  "நிலச்சூழல்",
  "உணர்வு உறுப்பு",
  "இயற்கைக் கூறு",
  "நிறம்",
  "சுவை",
  "பால் சார்ந்த உணவு",
  "திசை / இடம்",
  "திணைத் தெய்வம்",
  "சித்தர் / முனிவர்",
  "பாண்டவர்",
  "அம்மன் / காவல் தெய்வங்கள்",
  "தொடர்புடைய தெய்வம்",
  "திருமால் வடிவம் / பெயர்",
  "தேவர்",
  "திருத்தலம் 1",
  "திருத்தலம் 2",
] as const;

test("Patchi Information has 19 category tables in the requested order", () => {
  assert.equal(PATCHI_INFORMATION_TABLES.length, 19);
  assert.deepEqual(
    PATCHI_INFORMATION_TABLES.map((table) => table.heading.ta),
    [...EXPECTED_HEADINGS_TA],
  );
});

test("every Patchi Information table has five bird columns with at least one value each", () => {
  assert.deepEqual([...PATCHI_INFORMATION_BIRDS], ["மயில்", "ஆந்தை", "கோழி", "வல்லூறு", "காகம்"]);
  for (const table of PATCHI_INFORMATION_TABLES) {
    assert.equal(table.cells.length, 5, table.heading.ta);
    table.cells.forEach((cell, index) => {
      assert.ok(cell.lines.length >= 1, `${table.heading.ta} ${PATCHI_INFORMATION_BIRDS[index]}`);
      for (const line of cell.lines) {
        assert.ok(line.ta.trim().length > 0, `${table.heading.ta} Tamil`);
        assert.ok(line.en.trim().length > 0, `${table.heading.ta} English`);
      }
    });
  }
});

test("Patchi Information keeps transcription-review flags on uncertain cells", () => {
  const flagged = PATCHI_INFORMATION_TABLES.flatMap((table) =>
    table.cells.filter((cell) => cell.needsReview).map((cell) => `${table.heading.ta}:${cell.lines[0]?.ta}`),
  );
  assert.ok(flagged.includes("திணைத் தெய்வம்:உரோமரிஷி"));
  assert.ok(flagged.length >= 4);
});
