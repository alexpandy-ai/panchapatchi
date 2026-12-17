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
  "திணை",
  "நிலம்",
  "உறுப்பு",
  "கடவுள்",
  "நிறம்",
  "சுவை",
  "எண்கள்",
  "உணவு",
  "திசை",
  "சித்தர்கள்",
  "பாண்டவர்கள்",
  "தெய்வங்கள்",
  "கோயில்கள்",
  "கோயில்கள்",
  "கடவுள்",
  "திருமால்",
  "தேவர்கள்",
  "வான் இயல்",
] as const;

const EXPECTED_MENU_LABELS_TA = [
  "கிரகம், பஞ்சபூதம் · திணை, நிலம்",
  "உறுப்பு, வான் இயல் · நிறம், எண்கள்",
  "கடவுள் · திருமால் பெயர்கள், தேவர்கள்",
  "உணவு, திசை · பாண்டவர்கள், தெய்வங்கள்",
  "சித்தர்கள், சுவை · கோயில்கள்",
] as const;

const EXPECTED_TABLE_LABELS_TA = [
  "கிரகம், பஞ்சபூதம்",
  "திணை, நிலம்",
  "உறுப்பு, வான் இயல்",
  "கடவுள்",
  "நிறம், எண்கள்",
  "உணவு, திசை",
  "பாண்டவர்கள், தெய்வங்கள்",
  "சித்தர்கள், சுவை",
  "கோயில்கள்",
  "திருமால் பெயர்கள், தேவர்கள்",
] as const;

test("Patchi Information has five submenus", () => {
  assert.equal(PATCHI_INFORMATION_MENUS.length, 5);
  assert.deepEqual(
    PATCHI_INFORMATION_MENUS.map((menu) => menu.label.ta),
    [...EXPECTED_MENU_LABELS_TA],
  );
  for (const menu of PATCHI_INFORMATION_MENUS) {
    assert.ok(menu.tableIds.length >= 1, menu.label.ta);
    assert.equal(
      getPatchiInformationTablesForSection(menu.id).length,
      menu.tableIds.length,
      menu.label.ta,
    );
  }
});

test("வான் இயல் shares the உறுப்பு table", () => {
  const tables = getPatchiInformationTablesForSection("uruppu-niram");
  assert.deepEqual(
    tables.map((table) => table.id),
    ["uruppu-kadavul", "niram-enakkal"],
  );

  const combined = getPatchiInformationCategoriesForTable("uruppu-kadavul");
  assert.deepEqual(
    combined.map((category) => category.heading.ta),
    ["உறுப்பு", "வான் இயல்"],
  );
  assert.deepEqual(
    combined[0]?.cells.map((cell) => cell.lines[0]?.ta),
    ["தோல்", "காது", "மூக்கு", "கண்", "நாக்கு"],
  );
  assert.deepEqual(
    combined[1]?.cells.map((cell) => cell.lines[0]?.ta),
    ["மேகம்", "இடி", "மண்", "மின்னல்", "மழை"],
  );

  const thirumalNames = getPatchiInformationCategoriesForTable("devar-thiruthalam-1");
  assert.deepEqual(
    thirumalNames.map((category) => category.heading.ta),
    ["திருமால்", "தேவர்கள்"],
  );
  assert.equal(
    thirumalNames.some((category) => category.id === "thiruthalam-2"),
    false,
  );
});

test("temple names from both கோயில்கள் tables stay with their bird", () => {
  const tables = getPatchiInformationTablesForSection("deivam-thirumal");
  assert.deepEqual(
    tables.map((table) => table.id),
    ["siddhar-pandavar", "koilgal"],
  );
  assert.equal(tables[1]?.combineColumns, true);

  const siddhars = getPatchiInformationCategoriesForTable("siddharkal");
  assert.deepEqual(
    siddhars[0]?.cells.map((cell) => cell.lines[0]?.ta),
    ["உரோமரிஷி", "தன்வந்திரி", "போகர்", "அகத்தியர்", "காகபுஜண்டர்"],
  );

  const temples = getPatchiInformationCategoriesForTable("koilgal");
  assert.deepEqual(
    temples.map((category) => category.id),
    ["amman", "thodarpu"],
  );
  assert.deepEqual(
    temples[0]?.cells[0]?.lines.map((line) => line.ta),
    ["மயூநாதர்", "மயிலாடுதுறை"],
  );
  assert.deepEqual(
    temples[1]?.cells[0]?.lines.map((line) => line.ta),
    ["நடராஜர்", "சிவகாம சுந்தரி", "சிதம்பரம்"],
  );
  assert.deepEqual(
    temples[0]?.cells[4]?.lines.map((line) => line.ta),
    ["ஆதிகும்பேஸ்வரர்", "கும்பகோணம்"],
  );
  assert.deepEqual(
    temples[1]?.cells[4]?.lines.map((line) => line.ta),
    ["ஜம்புகேஸ்வரர்", "அகிலாண்டேஸ்வரி", "திருவானைக் காவல்"],
  );
});

test("கடவுள் and திருமால் பெயர்கள் share one submenu", () => {
  const tables = getPatchiInformationTablesForSection("kadavul");
  assert.deepEqual(
    tables.map((table) => table.id),
    ["kadavul", "devar-thiruthalam-1"],
  );
  assert.equal(tables[0]?.combineColumns, true);

  const kadavul = getPatchiInformationCategoriesForTable("kadavul");
  assert.deepEqual(
    kadavul.map((category) => category.id),
    ["iyarkai", "thirumal"],
  );
  assert.deepEqual(
    kadavul[0]?.cells.map((cell) => cell.lines[0]?.ta),
    ["முருகன்", "மாயோன்", "வேந்தன்", "கொற்றவை", "வருணன்"],
  );
  assert.deepEqual(
    kadavul[1]?.cells.map((cell) => cell.lines[0]?.ta),
    ["விநாயாகர்", "ஹனுமான்", "தண்டாயுதபாணி", "சிவன்", "ரங்கநாதர்"],
  );

  const thirumalNames = getPatchiInformationCategoriesForTable("devar-thiruthalam-1");
  assert.deepEqual(
    thirumalNames[0]?.cells.map((cell) => cell.lines[0]?.ta),
    ["கிருஷ்ணர்", "பெருமாள்", "வாமனன்", "நரசிம்மன்", "நாராயணன்"],
  );
  assert.deepEqual(
    thirumalNames[1]?.cells.map((cell) => cell.lines[0]?.ta),
    ["யமன்", "வாயு", "இந்திரன்", "அக்னி", "வருணன்"],
  );

  assert.equal(
    getPatchiInformationTablesForSection("uruppu-niram").some((table) =>
      table.categoryIds.includes("iyarkai"),
    ),
    false,
  );
  assert.equal(
    getPatchiInformationTablesForSection("deivam-thirumal").some((table) =>
      table.categoryIds.includes("thirumal"),
    ),
    false,
  );
});

test("all Patchi Information tables appear exactly once across the menus", () => {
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

test("சுவை sits beside சித்தர்கள் and எண்கள் sits beside நிறம்", () => {
  const colours = getPatchiInformationCategoriesForTable("niram-enakkal");
  assert.deepEqual(
    colours.map((category) => category.heading.ta),
    ["நிறம்", "எண்கள்"],
  );
  assert.deepEqual(
    colours[0]?.cells.map((cell) => cell.lines[0]?.ta),
    ["நீலம்", "பச்சை", "மஞ்சள்", "சிவப்பு", "ஊதா"],
  );
  assert.deepEqual(
    colours[1]?.cells.map((cell) => cell.lines[0]?.ta),
    ["5", "4", "1", "2", "3"],
  );

  const siddhars = getPatchiInformationCategoriesForTable("siddharkal");
  assert.deepEqual(
    siddhars.map((category) => category.heading.ta),
    ["சித்தர்கள்", "சுவை"],
  );
  assert.deepEqual(
    siddhars[1]?.cells.map((cell) => cell.lines[0]?.ta),
    ["கசப்பு", "கார்ப்பு", "இனிப்பு", "புளிப்பு", "துவர்ப்பு"],
  );

  const koilgal = getPatchiInformationTablesForSection("deivam-thirumal")[1];
  assert.equal(koilgal?.id, "koilgal");
  assert.deepEqual(koilgal?.categoryIds, ["amman", "thodarpu"]);

  assert.deepEqual(
    getPatchiInformationTablesForSection("unavu-siddhar").map((table) => table.id),
    ["unavu-thisai", "siddharkal"],
  );
  assert.deepEqual(
    getPatchiInformationTablesForSection("deivam-thirumal").map((table) => table.id),
    ["siddhar-pandavar", "koilgal"],
  );
  assert.deepEqual(
    getPatchiInformationCategoriesForTable("siddhar-pandavar").map((category) => category.heading.ta),
    ["பாண்டவர்கள்", "தெய்வங்கள்"],
  );
});

test("all categories appear exactly once with bird values in மயில்→காகம் order", () => {
  assert.deepEqual([...PATCHI_INFORMATION_BIRDS], ["மயில்", "ஆந்தை", "கோழி", "வல்லூறு", "காகம்"]);
  assert.equal(PATCHI_INFORMATION_TABLES.length, 20);
  assert.deepEqual(
    PATCHI_INFORMATION_TABLES.map((table) => table.heading.ta),
    [...EXPECTED_CATEGORY_HEADINGS_TA],
  );

  const groupedCategoryIds = PATCHI_INFORMATION_TABLE_GROUPS.flatMap((table) => [
    ...table.categoryIds,
  ]);
  assert.equal(groupedCategoryIds.length, 20);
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

test("தெய்வங்கள், சித்தர்கள், and கோயில்கள் have no review marks", () => {
  for (const id of ["pandavar", "thinai-deivam", "amman", "thodarpu"]) {
    const table = PATCHI_INFORMATION_TABLES.find((entry) => entry.id === id);
    assert.ok(table, id);
    assert.equal(
      table.cells.some((cell) => cell.needsReview),
      false,
      id,
    );
    for (const cell of table.cells) {
      for (const line of cell.lines) {
        assert.equal(line.ta.includes("?"), false, line.ta);
        assert.equal(line.en.includes("?"), false, line.en);
      }
    }
  }
});
