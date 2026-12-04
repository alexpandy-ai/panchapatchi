import type { PATCHI_ORDER } from "../utils/bilingual";
import type { PeriodId } from "../utils/jamam";

export type AlternatePatchiName = (typeof PATCHI_ORDER)[number];

/** The schedule cell whose antharam dialog is open. */
export interface AlternateAntharaSelection {
  weekday: number;
  yama: number;
  period: PeriodId;
  patchi: AlternatePatchiName;
  thozhil: string;
  sectionKey?: string;
}

export function isAlternateAntharaCellSelected(
  selection: AlternateAntharaSelection | null,
  weekday: number,
  yama: number,
  period: PeriodId,
  patchi: AlternatePatchiName,
  thozhil: string,
  sectionKey?: string,
): boolean {
  if (!selection) return false;
  return (
    selection.weekday === weekday &&
    selection.yama === yama &&
    selection.period === period &&
    selection.patchi === patchi &&
    selection.thozhil === thozhil &&
    (selection.sectionKey ?? "") === (sectionKey ?? "")
  );
}
