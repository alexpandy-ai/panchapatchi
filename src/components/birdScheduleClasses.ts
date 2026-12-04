import type { ActivityTone } from "../utils/activityTone";

/**
 * Class list of a schedule cell. Individual bird tables and the All / Valarpirai / Theipirai tables share it, so a
 * given activity gets the same colour in both. The colours themselves live in BirdScheduleTables.css.
 */
export function birdScheduleCellClass(
  tone: ActivityTone | null,
  selected: boolean,
  extra?: string,
): string {
  return [
    "bird-schedule__cell",
    tone ? `bird-schedule__cell--${tone}` : "",
    selected ? "bird-schedule__cell--selected" : "",
    extra ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}
