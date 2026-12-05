import { bi, type Bilingual } from "./bilingual";

/** Column order for Patchi Information tables (book sheet order). */
export const PATCHI_INFORMATION_BIRDS = ["மயில்", "ஆந்தை", "கோழி", "வல்லூறு", "காகம்"] as const;

export type PatchiInformationBird = (typeof PATCHI_INFORMATION_BIRDS)[number];

export interface PatchiInformationCell {
  /** One or more lines shown in the same table cell. */
  lines: readonly Bilingual[];
  /** Marked when the book photo spelling needs a human check. */
  needsReview?: boolean;
}

export interface PatchiInformationTable {
  id: string;
  heading: Bilingual;
  /** Values in PATCHI_INFORMATION_BIRDS column order. */
  cells: readonly [
    PatchiInformationCell,
    PatchiInformationCell,
    PatchiInformationCell,
    PatchiInformationCell,
    PatchiInformationCell,
  ];
}

function cell(...lines: Bilingual[]): PatchiInformationCell {
  return { lines };
}

function reviewCell(...lines: Bilingual[]): PatchiInformationCell {
  return { lines, needsReview: true };
}

/**
 * Patchi Information correspondence tables from the reference sheet.
 * Each category is its own table; bird columns stay மயில் → ஆந்தை → கோழி → வல்லூறு → காகம்.
 */
export const PATCHI_INFORMATION_TABLES: readonly PatchiInformationTable[] = [
  {
    id: "kiragam",
    heading: bi("கிரகம்", "Planet"),
    cells: [
      cell(bi("சனி", "Saturn")),
      cell(bi("வியாழன்", "Jupiter")),
      cell(bi("செவ்வாய்", "Mars")),
      cell(bi("வெள்ளி", "Venus")),
      cell(bi("புதன்", "Mercury")),
    ],
  },
  {
    id: "panchabootham",
    heading: bi("பஞ்சபூதம்", "Five elements"),
    cells: [
      cell(bi("ஆகாயம்", "Sky / Ether")),
      cell(bi("காற்று", "Air")),
      cell(bi("நிலம்", "Earth")),
      cell(bi("நெருப்பு", "Fire")),
      cell(bi("நீர்", "Water")),
    ],
  },
  {
    id: "thinai",
    heading: bi("திணை / நில வகை", "Tinai / land type"),
    cells: [
      cell(bi("குறிஞ்சி", "Kurinji")),
      cell(bi("முல்லை", "Mullai")),
      cell(bi("மருதம்", "Marutham")),
      cell(bi("பாலை", "Paalai")),
      cell(bi("நெய்தல்", "Neithal")),
    ],
  },
  {
    id: "nilasoozhal",
    heading: bi("நிலச்சூழல்", "Landscape"),
    cells: [
      cell(bi("மலை", "Mountain")),
      cell(bi("காடு", "Forest")),
      cell(bi("வயல்", "Field")),
      cell(bi("மண்", "Soil / desert")),
      cell(bi("கடல்", "Sea")),
    ],
  },
  {
    id: "unarvu",
    heading: bi("உணர்வு உறுப்பு", "Sense organ"),
    cells: [
      cell(bi("தோல்", "Skin")),
      cell(bi("காது", "Ear")),
      cell(bi("மூக்கு", "Nose")),
      cell(bi("கண்", "Eye")),
      cell(bi("நாக்கு", "Tongue")),
    ],
  },
  {
    id: "iyarkai",
    heading: bi("இயற்கைக் கூறு", "Nature aspect"),
    cells: [
      cell(bi("முருகன்", "Murugan")),
      cell(bi("மாயோன்", "Mayon")),
      cell(bi("வேந்தன்", "Vendhan")),
      cell(bi("கொற்றவை", "Kotravai")),
      cell(bi("வருணன்", "Varunan")),
    ],
  },
  {
    id: "niram",
    heading: bi("நிறம்", "Colour"),
    cells: [
      cell(bi("நீலம்", "Blue")),
      cell(bi("பச்சை", "Green")),
      cell(bi("மஞ்சள்", "Yellow")),
      cell(bi("சிவப்பு", "Red")),
      cell(bi("ஊதா", "Purple")),
    ],
  },
  {
    id: "suvai",
    heading: bi("சுவை", "Taste"),
    cells: [
      cell(bi("கசப்பு", "Bitter")),
      cell(bi("கார்ப்பு", "Pungent")),
      cell(bi("இனிப்பு", "Sweet")),
      cell(bi("புளிப்பு", "Sour")),
      cell(bi("துவர்ப்பு", "Astringent")),
    ],
  },
  {
    id: "paal",
    heading: bi("பால் சார்ந்த உணவு", "Dairy food"),
    cells: [
      cell(bi("நெய்", "Ghee")),
      cell(bi("வெண்ணெய்", "Butter")),
      cell(bi("மோர்", "Buttermilk")),
      cell(bi("தயிர்", "Curd")),
      cell(bi("பால்", "Milk")),
    ],
  },
  {
    id: "thisai",
    heading: bi("திசை / இடம்", "Direction / place"),
    cells: [
      cell(bi("வடக்கு", "North")),
      cell(bi("மேற்கு", "West")),
      cell(bi("நடு", "Centre")),
      cell(bi("தெற்கு", "South")),
      cell(bi("கிழக்கு", "East")),
    ],
  },
  {
    id: "thinai-deivam",
    heading: bi("திணைத் தெய்வம்", "Tinai deity"),
    cells: [
      reviewCell(bi("உரோமரிஷி", "Uromarishi")),
      cell(bi("தன்வந்திரி", "Dhanvantari")),
      cell(bi("போகர்", "Bogar")),
      cell(bi("அகத்தியர்", "Agasthiyar")),
      cell(bi("காகபுஜண்டர்", "Kagabhujandar")),
    ],
  },
  {
    id: "siddhar",
    heading: bi("சித்தர் / முனிவர்", "Siddhar / sage"),
    cells: [
      cell(bi("தர்மர்", "Dharman")),
      cell(bi("பீமன்", "Bheeman")),
      cell(bi("அர்ஜுனன்", "Arjunan")),
      cell(bi("நகுலன்", "Nakulan")),
      cell(bi("சகாதேவன்", "Sahadevan")),
    ],
  },
  {
    id: "pandavar",
    heading: bi("பாண்டவர்", "Pandavas"),
    cells: [
      reviewCell(bi("கருப்புசாமி", "Karuppusami"), bi("கௌமாரி", "Kowmari")),
      cell(
        bi("வனதுர்க்கை", "Vanadurgai"),
        bi("சாமுண்டி", "Chamundi"),
        bi("பிராமி", "Brahmi"),
      ),
      cell(
        bi("ரேணுகாதேவி", "Renukadevi"),
        bi("வாராகி", "Varahi"),
        bi("இந்திராணி", "Indrani"),
      ),
      cell(bi("திரௌபதி", "Draupadi"), bi("மாரியம்மன்", "Mariyamman")),
      reviewCell(bi("முனீஸ்வரன்", "Muneeswaran"), bi("நாராயணி", "Narayani")),
    ],
  },
  {
    id: "amman",
    heading: bi("அம்மன் / காவல் தெய்வங்கள்", "Amman / guardian deities"),
    cells: [
      cell(bi("மயூநாதர்", "Mayuranathar"), bi("மயிலாடுதுறை", "Mayiladuthurai")),
      cell(bi("விசுவநாதர்", "Viswanathar"), bi("தென்காசி", "Tenkasi")),
      reviewCell(
        bi("முல்லைவனநாதர்", "Mullaivananathar"),
        bi("திருக்கருக்காவூர்", "Thirukkarukavur"),
      ),
      cell(bi("சக்ரபாணி", "Chakrapani"), bi("கும்பகோணம்", "Kumbakonam")),
      cell(bi("ஆதிகும்பேஸ்வரர்", "Adikumbeswarar"), bi("கும்பகோணம்", "Kumbakonam")),
    ],
  },
  {
    id: "thodarpu",
    heading: bi("தொடர்புடைய தெய்வம்", "Related deity"),
    cells: [
      cell(
        bi("நடராஜர்", "Natarajar"),
        bi("சிவகாம சுந்தரி", "Sivakami Sundari"),
        bi("சிதம்பரம்", "Chidambaram"),
      ),
      reviewCell(
        bi("காளகஸ்தீஸ்வரர்", "Kalagastheeswarar"),
        bi("ஞான பிரசன்னாம்பிகை", "Gnana Prasannambikai"),
        bi("காளஹஸ்தி", "Kalahasti"),
      ),
      cell(
        bi("ஏகாம்பரேஸ்வரர்", "Ekambareswarar"),
        bi("ஏலவார் குழலி", "Elavar Kuzhali"),
        bi("காஞ்சிபுரம்", "Kanchipuram"),
      ),
      reviewCell(
        bi("அண்ணாமலையார்", "Annamalaiyar"),
        bi("உண்ணாமலை அம்மன்", "Unnamalai Amman"),
        bi("அபீத குஜலாம்பாள்", "Abheetha Gujalambal"),
        bi("திருவண்ணாமலை", "Thiruvannamalai"),
      ),
      cell(
        bi("ஜம்புகேஸ்வரர்", "Jambukeswarar"),
        bi("அகிலாண்டேஸ்வரி", "Akilandeswari"),
        bi("திருவானைக் காவல்", "Thiruvanaikaval"),
      ),
    ],
  },
  {
    id: "thirumal",
    heading: bi("திருமால் வடிவம் / பெயர்", "Thirumal form / name"),
    cells: [
      cell(bi("விநாயாகர்", "Vinayagar")),
      cell(bi("ஹனுமான்", "Hanuman")),
      cell(bi("தண்டாயுதபாணி", "Dandayudhapani")),
      cell(bi("சிவன்", "Shivan")),
      cell(bi("ரங்கநாதர்", "Ranganathar")),
    ],
  },
  {
    id: "devar",
    heading: bi("தேவர்", "Deva"),
    cells: [
      cell(bi("கிருஷ்ணர்", "Krishnan")),
      cell(bi("பெருமாள்", "Perumal")),
      cell(bi("வாமனன்", "Vamanan")),
      cell(bi("நரசிம்மன்", "Narasimman")),
      cell(bi("நாராயணன்", "Narayanan")),
    ],
  },
  {
    id: "thiruthalam-1",
    heading: bi("திருத்தலம் 1", "Sacred place 1"),
    cells: [
      cell(bi("யமன்", "Yaman")),
      cell(bi("வாயு", "Vayu")),
      cell(bi("இந்திரன்", "Indran")),
      cell(bi("அக்னி", "Agni")),
      cell(bi("வருணன்", "Varunan")),
    ],
  },
  {
    id: "thiruthalam-2",
    heading: bi("திருத்தலம் 2", "Sacred place 2"),
    cells: [
      cell(bi("மேகம்", "Cloud")),
      cell(bi("இடி", "Thunder")),
      cell(bi("மண்", "Earth")),
      cell(bi("மின்னல்", "Lightning")),
      cell(bi("மழை", "Rain")),
    ],
  },
];

/** One of the ten Patchi Information tables (two category rows, or one for திருத்தலம் 2). */
export type PatchiInformationTableId =
  | "kiragam-panchabootham"
  | "thinai-nilam"
  | "uruppu-kadavul"
  | "niram-suvai"
  | "unavu-thisai"
  | "siddhar-pandavar"
  | "deivam-kovil"
  | "deivam-thirumal"
  | "devar-thiruthalam-1"
  | "thiruthalam-2";

/** Top-level Patchi Information submenu (each shows two stacked tables). */
export type PatchiInformationSection =
  | "kiragam-thinai"
  | "uruppu-niram"
  | "unavu-siddhar"
  | "deivam-thirumal"
  | "devar-thiruthalam";

export interface PatchiInformationTableGroup {
  id: PatchiInformationTableId;
  label: Bilingual;
  /** Category ids from PATCHI_INFORMATION_TABLES, in row order. */
  categoryIds: readonly string[];
}

export interface PatchiInformationMenu {
  id: PatchiInformationSection;
  label: Bilingual;
  /** Two table ids shown stacked under this submenu. */
  tableIds: readonly [PatchiInformationTableId, PatchiInformationTableId];
}

/**
 * The ten Patchi Information tables. Category headings and bird values are unchanged;
 * pairings follow the five-menu layout (சித்தர்+பாண்டவர், தேவர்+திருத்தலம் 1, திருத்தலம் 2 alone, …).
 */
export const PATCHI_INFORMATION_TABLE_GROUPS: readonly PatchiInformationTableGroup[] = [
  {
    id: "kiragam-panchabootham",
    label: bi("கிரகம் மற்றும் பஞ்சபூதம்", "Planet and five elements"),
    categoryIds: ["kiragam", "panchabootham"],
  },
  {
    id: "thinai-nilam",
    label: bi("திணை மற்றும் நிலம்", "Tinai and land"),
    categoryIds: ["thinai", "nilasoozhal"],
  },
  {
    id: "uruppu-kadavul",
    label: bi("உறுப்பு மற்றும் கடவுள்", "Organ and deity"),
    categoryIds: ["unarvu", "iyarkai"],
  },
  {
    id: "niram-suvai",
    label: bi("நிறம் மற்றும் சுவை", "Colour and taste"),
    categoryIds: ["niram", "suvai"],
  },
  {
    id: "unavu-thisai",
    label: bi("உணவு மற்றும் திசை", "Food and direction"),
    categoryIds: ["paal", "thisai"],
  },
  {
    id: "siddhar-pandavar",
    label: bi("சித்தர் மற்றும் பாண்டவர்கள்", "Siddhars and Pandavas"),
    categoryIds: ["siddhar", "pandavar"],
  },
  {
    id: "deivam-kovil",
    label: bi("தெய்வங்கள் மற்றும் கோயில்கள்", "Deities and temples"),
    categoryIds: ["thinai-deivam", "amman"],
  },
  {
    id: "deivam-thirumal",
    label: bi("தெய்வங்கள் மற்றும் திருமால் வடிவங்கள்", "Deities and Thirumal forms"),
    categoryIds: ["thodarpu", "thirumal"],
  },
  {
    id: "devar-thiruthalam-1",
    label: bi("தேவர்கள் மற்றும் திருத்தலம் 1", "Devas and sacred place 1"),
    categoryIds: ["devar", "thiruthalam-1"],
  },
  {
    id: "thiruthalam-2",
    label: bi("திருத்தலம் 2", "Sacred place 2"),
    categoryIds: ["thiruthalam-2"],
  },
];

/** Five Patchi Information submenus; each opens two stacked tables. */
export const PATCHI_INFORMATION_MENUS: readonly PatchiInformationMenu[] = [
  {
    id: "kiragam-thinai",
    label: bi("கிரகம், பஞ்சபூதம், திணை மற்றும் நிலம்", "Planet, elements, tinai and land"),
    tableIds: ["kiragam-panchabootham", "thinai-nilam"],
  },
  {
    id: "uruppu-niram",
    label: bi("உறுப்பு, கடவுள், நிறம் மற்றும் சுவை", "Organ, deity, colour and taste"),
    tableIds: ["uruppu-kadavul", "niram-suvai"],
  },
  {
    id: "unavu-siddhar",
    label: bi("உணவு, திசை, சித்தர் மற்றும் பாண்டவர்கள்", "Food, direction, siddhars and Pandavas"),
    tableIds: ["unavu-thisai", "siddhar-pandavar"],
  },
  {
    id: "deivam-thirumal",
    label: bi("தெய்வங்கள், கோயில்கள் மற்றும் திருமால் வடிவங்கள்", "Deities, temples and Thirumal forms"),
    tableIds: ["deivam-kovil", "deivam-thirumal"],
  },
  {
    id: "devar-thiruthalam",
    label: bi("தேவர்கள் மற்றும் திருத்தலங்கள்", "Devas and sacred places"),
    tableIds: ["devar-thiruthalam-1", "thiruthalam-2"],
  },
];

/** @deprecated Use PATCHI_INFORMATION_TABLE_GROUPS / MENUS. Kept as an alias for older imports. */
export const PATCHI_INFORMATION_GROUPS = PATCHI_INFORMATION_TABLE_GROUPS;

export function getPatchiInformationMenu(
  section: PatchiInformationSection,
): PatchiInformationMenu {
  return PATCHI_INFORMATION_MENUS.find((menu) => menu.id === section) ?? PATCHI_INFORMATION_MENUS[0];
}

export function getPatchiInformationTableGroup(
  tableId: PatchiInformationTableId,
): PatchiInformationTableGroup {
  const group = PATCHI_INFORMATION_TABLE_GROUPS.find((entry) => entry.id === tableId);
  if (!group) throw new Error(`Missing Patchi Information table: ${tableId}`);
  return group;
}

export function getPatchiInformationCategoriesForTable(
  tableId: PatchiInformationTableId,
): readonly PatchiInformationTable[] {
  return getPatchiInformationTableGroup(tableId).categoryIds.map((id) => {
    const table = PATCHI_INFORMATION_TABLES.find((entry) => entry.id === id);
    if (!table) throw new Error(`Missing Patchi Information category: ${id}`);
    return table;
  });
}

export function getPatchiInformationTablesForSection(
  section: PatchiInformationSection,
): readonly PatchiInformationTableGroup[] {
  return getPatchiInformationMenu(section).tableIds.map(getPatchiInformationTableGroup);
}
