import type { Bilingual } from "./bilingual";
import type { PakshaId } from "./paksha";
import { THITHI_PATCHI_VALARPIRAI } from "./thithiPatchi";

/**
 * Thithi Schedule → Schedule, "All" chip, Valarpirai table only.
 *
 * Display names only: each row keeps its bird activities, jamams and timings, but is headed by a different
 * Valarpirai thithi group. Keys are the Valarpirai group positions in THITHI_PATCHI_VALARPIRAI:
 *
 *   0 பிரதமை, சஷ்டி, ஏகாதசி      → 3 சதுர்த்தி, நவமி, சதுர்தசி
 *   1 துவிதியை, சப்தமி, துவாதசி  → 0 பிரதமை, சஷ்டி, ஏகாதசி
 *   2 திரிதியை, அஷ்டமி, திரியோதசி → 2 (unchanged)
 *   3 சதுர்த்தி, நவமி, சதுர்தசி   → 4 பஞ்சமி, தசமி, பௌர்ணமி
 *   4 பஞ்சமி, தசமி, பௌர்ணமி     → 1 துவிதியை, சப்தமி, துவாதசி
 *
 * Every replacement is looked up from the original groups at once, so no replaced name is replaced again, and
 * because the table below is a permutation no group is duplicated or dropped. The shared Thithi Patchi data
 * (Home, Thithi Details, calculations, Information) is not changed.
 */
export const VALARPIRAI_ALL_CHIP_THITHI_GROUP_SOURCE: readonly number[] = [3, 0, 2, 4, 1];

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
  if (pakshaId !== "valarpirai") return headings;
  const groupIndex = THITHI_PATCHI_VALARPIRAI.findIndex((group) => sameGroup(group.thithis, headings));
  if (groupIndex < 0) return headings;
  return THITHI_PATCHI_VALARPIRAI[VALARPIRAI_ALL_CHIP_THITHI_GROUP_SOURCE[groupIndex]].thithis;
}
