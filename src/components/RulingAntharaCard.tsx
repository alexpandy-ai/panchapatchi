import { useEffect, useState } from "react";
import { TD } from "../thithiCalendar/labels";
import { useLocation } from "../context/LocationContext";
import { patchiEmoji, patchiLabelBilingual, UI } from "../utils/bilingual";
import {
  rulingAntharaCardModel,
  rulingAntharaWakeDelay,
  type RulingAntharaCardModel,
} from "../utils/rulingAntharaPatchi";
import type { ThithiPatchiEntry } from "../utils/thithi";
import { BilingualText } from "./BilingualText";

interface RulingAntharaCardProps {
  /** Effective Pirai / Thithi shown on Home. Null when none is assigned. */
  nightThithi: ThithiPatchiEntry | null;
  /** Thithi is still calculating. */
  pending: boolean;
  /**
   * When set, the badge uses this instant instead of the live clock.
   * Activities by Time passes the shared Home time so preview stays fixed.
   */
  moment?: Date;
}

function RulingBadgeFace({ model }: { model: RulingAntharaCardModel }) {
  switch (model.kind) {
    case "pending":
      return <BilingualText text={TD.computing} />;
    case "unavailable":
      return <BilingualText text={UI.unavailable} />;
    case "bird": {
      const emoji = patchiEmoji(model.bird);
      return (
        <>
          {emoji ? (
            <span className="ruling-anthara-badge__icon" aria-hidden="true">
              {emoji}
            </span>
          ) : null}
          <span className="ruling-anthara-badge__name">
            <span className="ruling-anthara-badge__label">
              <BilingualText text={patchiLabelBilingual(model.bird)} />
            </span>
            <span
              className={[
                "ruling-anthara-badge__number",
                model.number == null ? "ruling-anthara-badge__number--missing" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {model.number != null ? model.number : <BilingualText text={UI.unavailable} />}
            </span>
          </span>
          {model.color?.status === "ready" ? null : (
            <span className="ruling-anthara-badge__color-missing">
              <BilingualText text={UI.color} block={false} />
              {" · "}
              <BilingualText text={UI.unavailable} block={false} />
            </span>
          )}
        </>
      );
    }
    default: {
      const unreachable: never = model;
      return unreachable;
    }
  }
}

/**
 * Chip-sized live result for the bird ruling in the current Antharam.
 * It sits in the home chip grid and is not one of the selectable bird chips.
 * The moment is the live clock; jamam boundaries use the configured place.
 * Pirai and Thithi are whatever Home is showing.
 */
export function RulingAntharaBadge({
  nightThithi,
  pending,
  moment: fixedMoment,
}: RulingAntharaCardProps) {
  const { coords } = useLocation();
  const lat = coords?.lat ?? null;
  const lng = coords?.lng ?? null;
  const [liveMoment, setLiveMoment] = useState(() => new Date());
  const followLive = fixedMoment == null;
  const moment = fixedMoment ?? liveMoment;

  useEffect(() => {
    if (!followLive) return;
    let cancelled = false;
    let timer = 0;
    const place = lat !== null && lng !== null ? { lat, lng } : null;

    const wake = () => {
      if (cancelled) return;
      const now = new Date();
      setLiveMoment(now);
      const model = rulingAntharaCardModel({
        pending,
        nightThithi,
        moment: now,
        coords: place,
      });
      timer = window.setTimeout(wake, rulingAntharaWakeDelay(model.antharamEnd, now));
    };

    wake();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [followLive, pending, nightThithi, lat, lng]);

  const model = rulingAntharaCardModel({ pending, nightThithi, moment, coords });
  const painted = model.kind === "bird" && model.color?.status === "ready" ? model.color : null;

  return (
    <div
      className={[
        "ruling-anthara-badge",
        painted ? "ruling-anthara-badge--painted" : "ruling-anthara-badge--plain",
      ].join(" ")}
      style={
        painted
          ? { backgroundColor: painted.background, color: painted.text }
          : undefined
      }
      role="status"
      aria-live="polite"
      aria-busy={model.kind === "pending"}
    >
      <span className="visually-hidden">
        <BilingualText text={UI.rulingAntharaPatchi} />
      </span>
      <RulingBadgeFace model={model} />
    </div>
  );
}
