import assert from "node:assert/strict";
import test from "node:test";
import {
  PATCHI_INFORMATION_BIRDS,
  PATCHI_INFORMATION_MENUS,
  PATCHI_INFORMATION_TABLES,
  PATCHI_INFORMATION_TABLE_GROUPS,
  getPatchiInformationCategoriesForTable,
  getPatchiInformationTablesForSection,
} from "./patchiDetails.ts";

const EXPECTED_CATEGORY_HEADINGS_TA = [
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

const EXPECTED_MENU_LABELS_TA = [
  "கிரகம், பஞ்சபூதம், திணை மற்றும் நிலம்",
  "உறுப்பு, கடவுள், நிறம் மற்றும் சுவை",
  "உணவு, திசை, சித்தர் மற்றும் பாண்டவர்கள்",
  "தெய்வங்கள், கோயில்கள் மற்றும் திருமால் வடிவங்கள்",
  "தேவர்கள் மற்றும் திருத்தலங்கள்",
] as const;

const EXPECTED_TABLE_LABELS_TA = [
  "கிரகம் மற்றும் பஞ்சபூதம்",
  "திணை மற்றும் நிலம்",
  "உறுப்பு மற்றும் கடவுள்",
  "நிறம் மற்றும் சுவை",
  "உணவு மற்றும் திசை",
  "சித்தர் மற்றும் பாண்டவர்கள்",
  "தெய்வங்கள் மற்றும் கோயில்கள்",
  "தெய்வங்கள் மற்றும் திருமால் வடிவங்கள்",
  "தேவர்கள் மற்றும் திருத்தலம் 1",
  "திருத்தலம் 2",
] as const;

test("Patchi Information has five submenus each showing exactly two stacked tables", () => {
  assert.equal(PATCHI_INFORMATION_MENUS.length, 5);
  assert.deepEqual(
    PATCHI_INFORMATION_MENUS.map((menu) => menu.label.ta),
    [...EXPECTED_MENU_LABELS_TA],
  );
  for (const menu of PATCHI_INFORMATION_MENUS) {
    assert.equal(menu.tableIds.length, 2, menu.label.ta);
    assert.equal(getPatchiInformationTablesForSection(menu.id).length, 2, menu.label.ta);
  }
});

test("all ten Patchi Information tables appear exactly once across the five menus", () => {
  assert.equal(PATCHI_INFORMATION_TABLE_GROUPS.length, 10);
  assert.deepEqual(
    PATCHI_INFORMATION_TABLE_GROUPS.map((table) => table.label.ta),
    [...EXPECTED_TABLE_LABELS_TA],
  );
  const tableIds = PATCHI_INFORMATION_MENUS.flatMap((menu) => [...menu.tableIds]);
  assert.equal(tableIds.length, 10);
  assert.deepEqual([...new Set(tableIds)].sort(), [...tableIds].sort());
  assert.deepEqual(
    [...tableIds].sort(),
    PATCHI_INFORMATION_TABLE_GROUPS.map((table) => table.id).sort(),
  );
});

test("all 19 categories appear exactly once with bird values in மயில்→காகம் order", () => {
  assert.deepEqual([...PATCHI_INFORMATION_BIRDS], ["மயில்", "ஆந்தை", "கோழி", "வல்லூறு", "காகம்"]);
  assert.equal(PATCHI_INFORMATION_TABLES.length, 19);
  assert.deepEqual(
    PATCHI_INFORMATION_TABLES.map((table) => table.heading.ta),
    [...EXPECTED_CATEGORY_HEADINGS_TA],
  );

  const groupedCategoryIds = PATCHI_INFORMATION_TABLE_GROUPS.flatMap((table) => [
    ...table.categoryIds,
  ]);
  assert.equal(groupedCategoryIds.length, 19);
  assert.deepEqual([...new Set(groupedCategoryIds)].sort(), [...groupedCategoryIds].sort());
  assert.deepEqual(
    [...groupedCategoryIds].sort(),
    PATCHI_INFORMATION_TABLES.map((table) => table.id).sort(),
  );

  for (const table of PATCHI_INFORMATION_TABLE_GROUPS) {
    const categories = getPatchiInformationCategoriesForTable(table.id);
    assert.equal(categories.length, table.categoryIds.length, table.label.ta);
    for (const category of categories) {
      assert.equal(category.cells.length, 5, `${table.label.ta} / ${category.heading.ta}`);
      category.cells.forEach((cell, index) => {
        assert.ok(cell.lines.length >= 1, `${category.heading.ta} ${PATCHI_INFORMATION_BIRDS[index]}`);
      });
    }
  }
});

test("Patchi Information keeps transcription-review flags on uncertain cells", () => {
  const flagged = PATCHI_INFORMATION_TABLES.flatMap((table) =>
    table.cells
      .filter((cell) => cell.needsReview)
      .map((cell) => `${table.heading.ta}:${cell.lines[0]?.ta}`),
  );
  assert.ok(flagged.includes("திணைத் தெய்வம்:உரோமரிஷி"));
  assert.ok(flagged.length >= 4);
});
