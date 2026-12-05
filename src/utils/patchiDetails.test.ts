import assert from "node:assert/strict";
import test from "node:test";
import {
  PATCHI_INFORMATION_BIRDS,
  PATCHI_INFORMATION_GROUPS,
  PATCHI_INFORMATION_TABLES,
  getPatchiInformationCategories,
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

const EXPECTED_GROUP_LABELS_TA = [
  "கிரகம் மற்றும் பஞ்சபூதம்",
  "திணை மற்றும் நிலச்சூழல்",
  "உணர்வு உறுப்பு மற்றும் இயற்கைக் கூறு",
  "நிறம் மற்றும் சுவை",
  "உணவு மற்றும் திசை",
  "திணைத் தெய்வம் மற்றும் சித்தர்கள்",
  "பாண்டவர்கள் மற்றும் காவல் தெய்வங்கள்",
  "தெய்வங்கள் மற்றும் திருமால் வடிவங்கள்",
  "தேவர்கள்",
  "திருத்தலம்",
] as const;

test("Patchi Information keeps all 19 categories exactly once", () => {
  assert.equal(PATCHI_INFORMATION_TABLES.length, 19);
  assert.deepEqual(
    PATCHI_INFORMATION_TABLES.map((table) => table.heading.ta),
    [...EXPECTED_HEADINGS_TA],
  );

  const groupedIds = PATCHI_INFORMATION_GROUPS.flatMap((group) => [...group.categoryIds]);
  assert.equal(groupedIds.length, 19);
  assert.deepEqual([...new Set(groupedIds)].sort(), [...groupedIds].sort());
  assert.deepEqual(
    [...groupedIds].sort(),
    PATCHI_INFORMATION_TABLES.map((table) => table.id).sort(),
  );
});

test("Patchi Information has 10 submenus with the requested merged tables", () => {
  assert.equal(PATCHI_INFORMATION_GROUPS.length, 10);
  assert.deepEqual(
    PATCHI_INFORMATION_GROUPS.map((group) => group.label.ta),
    [...EXPECTED_GROUP_LABELS_TA],
  );
  assert.deepEqual(PATCHI_INFORMATION_GROUPS[8].categoryIds, ["devar"]);
  assert.deepEqual(PATCHI_INFORMATION_GROUPS[9].categoryIds, ["thiruthalam-2", "thiruthalam-1"]);
});

test("every submenu table keeps five bird columns with values in மயில்→காகம் order", () => {
  assert.deepEqual([...PATCHI_INFORMATION_BIRDS], ["மயில்", "ஆந்தை", "கோழி", "வல்லூறு", "காகம்"]);
  for (const group of PATCHI_INFORMATION_GROUPS) {
    const categories = getPatchiInformationCategories(group.id);
    assert.equal(categories.length, group.categoryIds.length, group.label.ta);
    for (const table of categories) {
      assert.equal(table.cells.length, 5, `${group.label.ta} / ${table.heading.ta}`);
      table.cells.forEach((cell, index) => {
        assert.ok(cell.lines.length >= 1, `${table.heading.ta} ${PATCHI_INFORMATION_BIRDS[index]}`);
      });
    }
  }
});

test("Patchi Information keeps transcription-review flags on uncertain cells", () => {
  const flagged = PATCHI_INFORMATION_TABLES.flatMap((table) =>
    table.cells.filter((cell) => cell.needsReview).map((cell) => `${table.heading.ta}:${cell.lines[0]?.ta}`),
  );
  assert.ok(flagged.includes("திணைத் தெய்வம்:உரோமரிஷி"));
  assert.ok(flagged.length >= 4);
});
