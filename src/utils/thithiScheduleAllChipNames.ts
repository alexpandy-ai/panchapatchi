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
