import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { ActivitySlot } from "../types";

import type { GeoCoords } from "../utils/location";

import type { JamamSlot, PeriodId } from "../utils/jamam";

import type { PatchiAntharaMatrixOptions } from "../utils/anthara";

import { JamamSegmentsPanel, type NaalActivitySelection } from "./JamamSegmentsPanel";
import { NaalDialog } from "./NaalDialog";

export interface JamamAntharaDialogProps {
  open: boolean;
  jamamSlot: JamamSlot;
  getActivitySlots: (yama: number, period: PeriodId) => ActivitySlot[];
  highlightPatchi: string;
  highlightThozhil: string;
  highlightSegmentIndex?: number;
  /** When set, show only this bird's activity column (Home anthara dialog). */
  onlyPatchi?: string;
  onClose: () => void;
  coords?: GeoCoords | null;
  jamamSlots?: JamamSlot[];
  cycleStart?: Date;
  segmentCount?: number;
  matrixOptions?: PatchiAntharaMatrixOptions;
  /** Home-only presentation; does not change dialog data or click behavior. */
  homeLayout?: boolean;
}

export function JamamAntharaDialog({
  open,
  jamamSlot,
  getActivitySlots,
  highlightPatchi,
  highlightThozhil,
  highlightSegmentIndex,
  onlyPatchi,
  onClose,
  coords,
  jamamSlots,
  cycleStart,
  segmentCount,
  matrixOptions,
  homeLayout = false,
}: JamamAntharaDialogProps) {
  const [naalSelection, setNaalSelection] = useState<NaalActivitySelection | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) setNaalSelection(null);
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog?.closest(".app--thithi-schedule")) return;

    const syncStickyOffset = () => {
      const anthara = dialog.querySelector(".jamam-segments-table__segment-number-col");
      if (!(anthara instanceof HTMLElement)) return;
      dialog.style.setProperty("--dialog-anthara-col", `${anthara.getBoundingClientRect().width}px`);
    };

    syncStickyOffset();
    const observer = new ResizeObserver(syncStickyOffset);
    const anthara = dialog.querySelector(".jamam-segments-table__segment-number-col");
    if (anthara) observer.observe(anthara);
    return () => observer.disconnect();
  }, [open, jamamSlot, highlightPatchi, highlightThozhil]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (naalSelection) {
        setNaalSelection(null);
        return;
      }
      onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, naalSelection]);

  if (!open) return null;

  return (
    <>
      <div
        className={["anthara-dialog-overlay", homeLayout ? "anthara-dialog-overlay--home" : ""]
          .filter(Boolean)
          .join(" ")}
        role="presentation"
        onClick={onClose}
      >
        <div
          ref={dialogRef}
          className={["anthara-dialog", homeLayout ? "anthara-dialog--home" : ""]
            .filter(Boolean)
            .join(" ")}
          role="dialog"
          aria-modal="true"
          onClick={(event) => event.stopPropagation()}
        >
          <JamamSegmentsPanel
            jamamSlot={jamamSlot}
            getActivitySlots={getActivitySlots}
            highlightPatchi={highlightPatchi}
            highlightThozhil={highlightThozhil}
            highlightSegmentIndex={highlightSegmentIndex}
            onlyPatchi={onlyPatchi}
            onClose={onClose}
            onActivityClick={setNaalSelection}
            coords={coords}
            jamamSlots={jamamSlots}
            cycleStart={cycleStart}
            segmentCount={segmentCount}
            matrixOptions={matrixOptions}
          />
        </div>
      </div>

      {naalSelection ? (
        <NaalDialog
          open
          segmentStart={naalSelection.segmentStart}
          segmentEnd={naalSelection.segmentEnd}
          antharaSerial={naalSelection.antharaSerial}
          patchi={naalSelection.patchi}
          activity={naalSelection.activity}
          birdRows={naalSelection.birdRows}
          period={naalSelection.period}
          repeatActivity={naalSelection.repeatActivity}
          appendNextDayMorning={naalSelection.appendNextDayMorning}
          nextDayMorningByBird={naalSelection.nextDayMorningByBird}
          appendNextDayNight={naalSelection.appendNextDayNight}
          nextDayNightByBird={naalSelection.nextDayNightByBird}
          appendNightJamam={naalSelection.appendNightJamam}
          nightJamamByBird={naalSelection.nightJamamByBird}
          appendedJamamSerials={naalSelection.appendedJamamSerials}
          antharaJamamSerials={naalSelection.antharaJamamSerials}
          homeLayout={homeLayout}
          onClose={() => setNaalSelection(null)}
        />
      ) : null}
    </>
  );
}
