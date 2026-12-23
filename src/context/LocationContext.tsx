import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  countryBilingual,
  getLocationCountry,
  isValidCoords,
  locationDisplayLabel,
  type GeoCoords,
  type LocationSource,
} from "../utils/location";
import {
  formatPlaceLabel,
  placeNameBilingual,
  reverseGeocodeCoordinates,
} from "../utils/geocode";
import type { Bilingual } from "../utils/bilingual";
import {
  locationLaunchAlertMessage,
  showLocationLaunchAlert,
} from "../utils/locationLaunchAlert";
import {
  DEVICE_GEOLOCATION_OPTIONS,
  shouldRetryDeviceLocation,
  type LocationReadFailure,
} from "../utils/locationRetry";

export type GeoPermissionState = "granted" | "denied" | "prompt" | "unsupported";

export interface ApplyLocationInput {
  countryId?: string | null;
  lat?: number | null;
  lng?: number | null;
  placeName?: string | null;
}

export interface LocationContextValue {
  /** Coords used for sunrise / jamam calculations (applied on load or submit). */
  coords: GeoCoords | null;
  geoCoords: GeoCoords | null;
  manualCoords: GeoCoords | null;
  source: LocationSource;
  countryId: string | null;
  countryName: Bilingual | null;
  placeName: Bilingual | null;
  locationDisplay: Bilingual;
  geoPermission: GeoPermissionState;
  geoPending: boolean;
  geoError: string | null;
  applyLocation: (input: ApplyLocationInput) => void;
  requestGeolocation: () => void;
}

const LocationContext = createContext<LocationContextValue | null>(null);

async function readGeoPermission(): Promise<GeoPermissionState> {
  if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
    return "unsupported";
  }

  try {
    const permissions = navigator.permissions;
    if (!permissions?.query) return "prompt";
    const status = await permissions.query({ name: "geolocation" as PermissionName });
    if (status.state === "granted" || status.state === "denied" || status.state === "prompt") {
      return status.state;
    }
  } catch {
    // Permissions API may be unavailable; keep a prompt-style retry.
  }

  return "prompt";
}

export function LocationProvider({ children }: { children: ReactNode }) {
  const [coords, setCoords] = useState<GeoCoords | null>(null);
  const [geoCoords, setGeoCoords] = useState<GeoCoords | null>(null);
  const [manualCoords, setManualCoords] = useState<GeoCoords | null>(null);
  const [source, setSource] = useState<LocationSource>("fallback");
  const [countryId, setCountryIdState] = useState<string | null>(null);
  const [resolvedPlaceName, setResolvedPlaceName] = useState<string | null>(null);
  const [geoPending, setGeoPending] = useState(true);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [geoPermission, setGeoPermission] = useState<GeoPermissionState>(() =>
    typeof navigator !== "undefined" && "geolocation" in navigator ? "prompt" : "unsupported",
  );
  const locationRequestId = useRef(0);
  const lastFailure = useRef<LocationReadFailure | null>(null);

  const syncPermissionState = useCallback(async () => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGeoPermission("unsupported");
      return;
    }

    try {
      const permissions = navigator.permissions;
      if (!permissions?.query) return;
      const status = await permissions.query({ name: "geolocation" as PermissionName });
      setGeoPermission(status.state as GeoPermissionState);
      status.onchange = () => {
        setGeoPermission(status.state as GeoPermissionState);
      };
    } catch {
      // Permissions API may be unavailable; keep last known state.
    }
  }, []);

  const applyDeviceFallback = useCallback((permission: GeoPermissionState, errorMessage: string) => {
    setGeoCoords(null);
    setCoords(null);
    setSource("fallback");
    setCountryIdState(null);
    setManualCoords(null);
    setResolvedPlaceName(null);
    setGeoPending(false);
    setGeoPermission(permission);
    setGeoError(errorMessage);
  }, []);

  const readDeviceLocation = useCallback((announce: boolean) => {
    if (!shouldRetryDeviceLocation(lastFailure.current)) return;

    if (!navigator.geolocation) {
      if (announce) showLocationLaunchAlert((message) => window.alert(message));
      lastFailure.current = { code: 0, permissionDenied: false };
      applyDeviceFallback("unsupported", "Geolocation is not supported");
      return;
    }

    const requestId = locationRequestId.current + 1;
    locationRequestId.current = requestId;
    setGeoPending(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (requestId !== locationRequestId.current) return;
        const nextCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        if (!isValidCoords(nextCoords.lat, nextCoords.lng)) {
          lastFailure.current = { code: 2, permissionDenied: false };
          applyDeviceFallback("prompt", "Location coordinates were invalid");
          return;
        }

        lastFailure.current = null;
        setGeoError(null);
        setGeoCoords(nextCoords);
        setCoords(nextCoords);
        setSource("geolocation");
        setCountryIdState(null);
        setManualCoords(null);
        setResolvedPlaceName(null);
        setGeoPermission("granted");

        const placeName = await reverseGeocodeCoordinates(nextCoords.lat, nextCoords.lng);
        if (requestId !== locationRequestId.current) return;
        setResolvedPlaceName(formatPlaceLabel(placeName));
        setGeoPending(false);
        void syncPermissionState();
      },
      (error) => {
        if (requestId !== locationRequestId.current) return;
        const permissionDenied = error.code === error.PERMISSION_DENIED;
        lastFailure.current = { code: error.code, permissionDenied };
        void (async () => {
          const permission = await readGeoPermission();
          if (requestId !== locationRequestId.current) return;
          if (announce) {
            const message = locationLaunchAlertMessage({
              userAgent: navigator.userAgent,
              permission,
            });
            showLocationLaunchAlert((text) => window.alert(text), message);
          }
          applyDeviceFallback(
            permissionDenied ? "denied" : "prompt",
            error.message || "Location is not available",
          );
          void syncPermissionState();
        })();
      },
      DEVICE_GEOLOCATION_OPTIONS,
    );
  }, [applyDeviceFallback, syncPermissionState]);

  const requestGeolocation = useCallback(() => {
    readDeviceLocation(false);
  }, [readDeviceLocation]);

  useEffect(() => {
    void syncPermissionState();
    readDeviceLocation(true);

    function retryAfterRefresh(event: PageTransitionEvent) {
      if (!event.persisted) return;
      void syncPermissionState();
      readDeviceLocation(false);
    }

    window.addEventListener("pageshow", retryAfterRefresh);
    return () => {
      window.removeEventListener("pageshow", retryAfterRefresh);
    };
  }, [readDeviceLocation, syncPermissionState]);

  const applyLocation = useCallback(({
    countryId: nextCountryId = null,
    lat = null,
    lng = null,
    placeName: nextPlaceName = null,
  }: ApplyLocationInput) => {
    if (lat !== null && lng !== null && isValidCoords(lat, lng)) {
      const nextCoords = { lat, lng };
      setCoords(nextCoords);
      setManualCoords(nextCoords);
      setSource("manual");
      setCountryIdState(nextCountryId);
      setResolvedPlaceName(nextPlaceName?.trim() || null);
      setGeoPending(false);
      setGeoError(null);
      return;
    }

    setCoords(null);
    setManualCoords(null);
    setSource("fallback");
    setCountryIdState(null);
    setResolvedPlaceName(null);
    setGeoPending(false);
  }, []);

  const countryName = useMemo(
    () => (countryId ? countryBilingual(getLocationCountry(countryId)) : null),
    [countryId],
  );

  const placeName = useMemo(
    () => (resolvedPlaceName ? placeNameBilingual(resolvedPlaceName) : null),
    [resolvedPlaceName],
  );

  const locationDisplay = useMemo(
    () => locationDisplayLabel(source, countryName, geoPending, coords, placeName),
    [source, countryName, geoPending, coords, placeName],
  );

  const value = useMemo(
    () => ({
      coords,
      geoCoords,
      manualCoords,
      source,
      countryId,
      countryName,
      placeName,
      locationDisplay,
      geoPermission,
      geoPending,
      geoError,
      applyLocation,
      requestGeolocation,
    }),
    [
      coords,
      geoCoords,
      manualCoords,
      source,
      countryId,
      countryName,
      placeName,
      locationDisplay,
      geoPermission,
      geoPending,
      geoError,
      applyLocation,
      requestGeolocation,
    ],
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocation(): LocationContextValue {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within a LocationProvider");
  }
  return context;
}
