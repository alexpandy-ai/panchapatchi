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
}

function RulingBirdValue({ model }: { model: Extract<RulingAntharaCardModel, { kind: "bird" }> }) {
  const emoji = patchiEmoji(model.bird);
  const painted = model.color?.status === "ready" ? model.color : null;
  const style = painted
    ? { backgroundColor: painted.background, color: painted.text }
    : undefined;

  return (
    <>
      <div
        className={[
          "ruling-anthara-card__bird",
          painted ? "" : "ruling-anthara-card__bird--plain",
        ]
          .filter(Boolean)
          .join(" ")}
        style={style}
      >
        {emoji ? (
          <span className="ruling-anthara-card__icon" aria-hidden="true">
            {emoji}
          </span>
        ) : null}
        <span
          className={[
            "ruling-anthara-card__name",
            model.number == null ? "ruling-anthara-card__name--missing-number" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <span className="ruling-anthara-card__label">
            <BilingualText text={patchiLabelBilingual(model.bird)} />
          </span>
          <span
            className={[
              "ruling-anthara-card__number",
              model.number == null ? "ruling-anthara-card__number--missing" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {model.number != null ? model.number : <BilingualText text={UI.unavailable} />}
          </span>
        </span>
      </div>
      {painted ? null : (
        <p className="ruling-anthara-card__status">
          <BilingualText text={UI.color} block={false} />
          {" · "}
          <BilingualText text={UI.unavailable} block={false} />
        </p>
      )}
    </>
  );
}

function RulingCardBody({ model }: { model: RulingAntharaCardModel }) {
  switch (model.kind) {
    case "pending":
      return (
        <p className="ruling-anthara-card__status">
          <BilingualText text={TD.computing} />
        </p>
      );
    case "unavailable":
      return (
        <p className="ruling-anthara-card__status">
          <BilingualText text={UI.unavailable} />
        </p>
      );
    case "bird":
      return <RulingBirdValue model={model} />;
    default: {
      const unreachable: never = model;
      return unreachable;
    }
  }
}

/**
 * Home card for the bird ruling in the current Antharam.
 * The moment is the live clock; jamam boundaries use the configured place.
 * Pirai and Thithi are whatever Home is showing.
 */
export function RulingAntharaCard({ nightThithi, pending }: RulingAntharaCardProps) {
  const { coords } = useLocation();
  const lat = coords?.lat ?? null;
  const lng = coords?.lng ?? null;
  const [moment, setMoment] = useState(() => new Date());

  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const place = lat !== null && lng !== null ? { lat, lng } : null;

    const wake = () => {
      if (cancelled) return;
      const now = new Date();
      setMoment(now);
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
  }, [pending, nightThithi, lat, lng]);

  const model = rulingAntharaCardModel({ pending, nightThithi, moment, coords });

  return (
    <section
      className="ruling-anthara-card"
      aria-labelledby="ruling-anthara-title"
      aria-busy={model.kind === "pending"}
    >
      <h2 id="ruling-anthara-title" className="ruling-anthara-card__title">
        <BilingualText text={UI.rulingAntharaPatchi} />
      </h2>
      <div className="ruling-anthara-card__body" aria-live="polite">
        <RulingCardBody model={model} />
      </div>
    </section>
  );
}
