import type { Bilingual } from "./bilingual";
import type { PakshaId } from "./paksha";
import { THITHI_PATCHI_BY_PAKSHA } from "./thithiPatchi";

/**
 * Thithi Schedule → Schedule, "All" chip: Valarpirai and Theipirai tables.
 *
 * Display names only: each row keeps its bird activities, jamams and timings, but is headed by a different
 * thithi group of the same pirai. Keys are the group positions in THITHI_PATCHI_BY_PAKSHA[pirai]:
 *
 * Valarpirai
 *   0 பிரதமை, சஷ்டி, ஏகாதசி      → 3 சதுர்த்தி, நவமி, சதுர்தசி
 *   1 துவிதியை, சப்தமி, துவாதசி  → 0 பிரதமை, சஷ்டி, ஏகாதசி
 *   2 திரிதியை, அஷ்டமி, திரியோதசி → 2 (unchanged)
 *   3 சதுர்த்தி, நவமி, சதுர்தசி   → 4 பஞ்சமி, தசமி, பௌர்ணமி
 *   4 பஞ்சமி, தசமி, பௌர்ணமி     → 1 துவிதியை, சப்தமி, துவாதசி
 *
 * Theipirai
 *   0 பிரதமை, சஷ்டி, ஏகாதசி      → 1 துவிதியை, சப்தமி, துவாதசி
 *   1 துவிதியை, சப்தமி, துவாதசி  → 3 சதுர்த்தி, நவமி, சதுர்தசி
 *   2 திரிதியை, அஷ்டமி, திரியோதசி → 0 பிரதமை, சஷ்டி, ஏகாதசி
 *   3 சதுர்த்தி, நவமி, சதுர்தசி   → 2 திரிதியை, அஷ்டமி, திரியோதசி
 *   4 பஞ்சமி, தசமி, அமாவாசை     → 4 (unchanged)
 *
 * Every replacement is looked up from the original groups at once, so no replaced name is replaced again, and
 * because each table is a permutation no group is duplicated or dropped. The shared Thithi Patchi data
 * (Home, Thithi Details, calculations, Information) is not changed.
 *
 * After the names are applied, the All chip renders those tables in canonical thithi order
 * (Prathamai, Dwitiyai, Trithiyai, Chathurthi, Panchami). Each table moves as one unit, so its
 * bird activities stay with the heading the mapping gave it. Valarpirai's fifth heading is
 * Panchami, Dasami, Pournami; Theipirai's fifth heading is Panchami, Dasami, Amavasya.
 */
export const ALL_CHIP_THITHI_GROUP_SOURCE: Record<PakshaId, readonly number[]> = {
  valarpirai: [3, 0, 2, 4, 1],
  theipirai: [1, 3, 0, 2, 4],
};

function sameGroup(left: readonly Bilingual[], right: readonly Bilingual[]): boolean {
  return (
    left.length === right.length &&
    left.every((thithi, index) => thithi.ta === right[index].ta && thithi.en === right[index].en)
  );
}

/** Thithi names shown for one row of the Thithi Schedule "All" chip table. */
export function thithiScheduleAllChipHeadings(
  pakshaId: PakshaId,
  headings: readonly Bilingual[],
): readonly Bilingual[] {
  const groups = THITHI_PATCHI_BY_PAKSHA[pakshaId];
  const groupIndex = groups.findIndex((group) => sameGroup(group.thithis, headings));
  if (groupIndex < 0) return headings;
  return groups[ALL_CHIP_THITHI_GROUP_SOURCE[pakshaId][groupIndex]].thithis;
}

/** Canonical All-chip order, keyed by the first shown thithi. The fifth group differs only in its last name. */
const ALL_CHIP_DISPLAY_LEAD_TA = ["பிரதமை", "துவிதியை", "திரிதியை", "சதுர்த்தி", "பஞ்சமி"] as const;

/** Position of a shown heading in the All-chip display order, or -1 when it is not one of the five groups. */
export function thithiScheduleAllChipDisplayRank(headings: readonly Bilingual[]): number {
  const lead = headings[0]?.ta ?? "";
  return ALL_CHIP_DISPLAY_LEAD_TA.indexOf(lead as (typeof ALL_CHIP_DISPLAY_LEAD_TA)[number]);
}

/**
 * Thithi Schedule All chip only: order complete tables by their shown thithi group.
 * The heading and the section's activity data move together; nothing inside a table changes.
 */
export function orderThithiScheduleAllChipSections<T extends { headings: readonly Bilingual[] }>(
  sections: readonly T[],
): T[] {
  return sections
    .map((section, index) => ({ section, index }))
    .sort((left, right) => {
      const leftRank = thithiScheduleAllChipDisplayRank(left.section.headings);
      const rightRank = thithiScheduleAllChipDisplayRank(right.section.headings);
      const leftKey = leftRank < 0 ? left.index + sections.length : leftRank;
      const rightKey = rightRank < 0 ? right.index + sections.length : rightRank;
      return leftKey - rightKey || left.index - right.index;
    })
    .map((item) => item.section);
}
