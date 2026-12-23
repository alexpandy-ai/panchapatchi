import {
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { PATCHI_ORDER } from "../utils/bilingual";
import type { GeoCoords } from "../utils/location";
import type { PakshaId } from "../utils/paksha";

export type HomeChip = (typeof PATCHI_ORDER)[number] | null;

/** Temporary Pirai / Thithi chosen on Home. A new date, time, or place clears it. */
export interface HomeThithiOverride {
  pakshaId: PakshaId;
  thithiNumber: number;
  coords: GeoCoords | null;
}

interface HomeSelectionValue {
  chip: HomeChip;
  setChip: Dispatch<SetStateAction<HomeChip>>;
  thithiOverride: HomeThithiOverride | null;
  setThithiOverride: Dispatch<SetStateAction<HomeThithiOverride | null>>;
}

const HomeSelectionContext = createContext<HomeSelectionValue | null>(null);

export function HomeSelectionProvider({ children }: { children: ReactNode }) {
  const [chip, setChip] = useState<HomeChip>(null);
  const [thithiOverride, setThithiOverride] = useState<HomeThithiOverride | null>(null);
  const value = useMemo(
    () => ({ chip, setChip, thithiOverride, setThithiOverride }),
    [chip, thithiOverride],
  );
  return <HomeSelectionContext.Provider value={value}>{children}</HomeSelectionContext.Provider>;
}

export function useHomeSelection(): HomeSelectionValue {
  const context = useContext(HomeSelectionContext);
  if (!context) {
    throw new Error("useHomeSelection must be used within a HomeSelectionProvider");
  }
  return context;
}
