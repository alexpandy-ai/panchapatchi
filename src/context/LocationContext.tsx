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
  DEVICE_GEOLOCATION_FALLBACK_OPTIONS,
  DEVICE_GEOLOCATION_OPTIONS,
  LOCATION_RETRY_DELAYS_MS,
  shouldResumeDeviceLocation,
  shouldRetryDeviceLocation,
  shouldRetryWithoutHighAccuracy,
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
  const coordsRef = useRef<GeoCoords | null>(null);
  const sourceRef = useRef<LocationSource>("fallback");
  const pendingRef = useRef(true);
  const retryTimers = useRef<number[]>([]);
  const delayedRetryCount = useRef(0);

  coordsRef.current = coords;
  sourceRef.current = source;
  pendingRef.current = geoPending;

  const clearRetryTimers = useCallback(() => {
    for (const timer of retryTimers.current) {
      window.clearTimeout(timer);
    }
    retryTimers.current = [];
  }, []);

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

  const announceFailure = useCallback((announce: boolean, errorCode: number) => {
    if (!announce) return;
    const message = locationLaunchAlertMessage({
      userAgent: navigator.userAgent,
      errorCode,
    });
    showLocationLaunchAlert((text) => window.alert(text), message);
  }, []);

  const readDeviceLocation = useCallback((announce: boolean, highAccuracy = true) => {
    if (!shouldRetryDeviceLocation(lastFailure.current)) return;

    if (!navigator.geolocation) {
      announceFailure(announce, 2);
      lastFailure.current = { code: 0, permissionDenied: false };
      applyDeviceFallback("unsupported", "Geolocation is not supported");
      return;
    }

    const requestId = locationRequestId.current + 1;
    locationRequestId.current = requestId;
    setGeoPending(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        if (requestId !== locationRequestId.current) return;
        const nextCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        if (!isValidCoords(nextCoords.lat, nextCoords.lng)) {
          lastFailure.current = { code: 2, permissionDenied: false };
          announceFailure(announce, 2);
          applyDeviceFallback("prompt", "Location coordinates were invalid");
          return;
        }

        clearRetryTimers();
        delayedRetryCount.current = 0;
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
        if (highAccuracy && shouldRetryWithoutHighAccuracy(error.code)) {
          readDeviceLocation(announce, false);
          return;
        }

        const permissionDenied = error.code === error.PERMISSION_DENIED;
        lastFailure.current = { code: error.code, permissionDenied };
        announceFailure(announce, error.code);
        applyDeviceFallback(
          permissionDenied ? "denied" : "prompt",
          error.message || "Location is not available",
        );
        void syncPermissionState();
      },
      highAccuracy ? DEVICE_GEOLOCATION_OPTIONS : DEVICE_GEOLOCATION_FALLBACK_OPTIONS,
    );
  }, [announceFailure, applyDeviceFallback, clearRetryTimers, syncPermissionState]);

  const resumeDeviceLocation = useCallback(() => {
    if (
      !shouldResumeDeviceLocation({
        hasDeviceCoords: coordsRef.current !== null && sourceRef.current === "geolocation",
        manualLocation: sourceRef.current === "manual",
        visible: typeof document === "undefined" || document.visibilityState === "visible",
        pending: pendingRef.current,
      })
    ) {
      return;
    }
    void syncPermissionState();
    readDeviceLocation(false);
  }, [readDeviceLocation, syncPermissionState]);

  const scheduleFailedReadRetries = useCallback(() => {
    if (delayedRetryCount.current >= LOCATION_RETRY_DELAYS_MS.length) return;
    clearRetryTimers();
    const delay = LOCATION_RETRY_DELAYS_MS[delayedRetryCount.current];
    delayedRetryCount.current += 1;
    retryTimers.current = [
      window.setTimeout(() => {
        resumeDeviceLocation();
      }, delay),
    ];
  }, [clearRetryTimers, resumeDeviceLocation]);

  const requestGeolocation = useCallback(() => {
    clearRetryTimers();
    delayedRetryCount.current = 0;
    lastFailure.current = null;
    readDeviceLocation(false);
  }, [clearRetryTimers, readDeviceLocation]);

  useEffect(() => {
    void syncPermissionState();
    readDeviceLocation(true);

    function retryAfterRefresh(event: PageTransitionEvent) {
      if (!event.persisted) return;
      void syncPermissionState();
      lastFailure.current = null;
      readDeviceLocation(false);
    }

    function retryWhenVisible() {
      resumeDeviceLocation();
    }

    window.addEventListener("pageshow", retryAfterRefresh);
    window.addEventListener("focus", retryWhenVisible);
    document.addEventListener("visibilitychange", retryWhenVisible);
    return () => {
      window.removeEventListener("pageshow", retryAfterRefresh);
      window.removeEventListener("focus", retryWhenVisible);
      document.removeEventListener("visibilitychange", retryWhenVisible);
      clearRetryTimers();
    };
  }, [clearRetryTimers, readDeviceLocation, resumeDeviceLocation, syncPermissionState]);

  useEffect(() => {
    if (geoPending || coords !== null || source === "manual" || lastFailure.current === null) {
      return;
    }
    scheduleFailedReadRetries();
    return () => {
      clearRetryTimers();
    };
  }, [clearRetryTimers, coords, geoPending, scheduleFailedReadRetries, source]);

  useEffect(() => {
    let cancelled = false;
    let status: PermissionStatus | null = null;

    async function watchPermission() {
      try {
        const permissions = navigator.permissions;
        if (!permissions?.query) return;
        status = await permissions.query({ name: "geolocation" as PermissionName });
        if (cancelled) return;
        status.onchange = () => {
          setGeoPermission(status?.state as GeoPermissionState);
          resumeDeviceLocation();
        };
      } catch {
        // Permissions API may be unavailable; focus and refresh still retry.
      }
    }

    void watchPermission();
    return () => {
      cancelled = true;
      if (status) status.onchange = null;
    };
  }, [resumeDeviceLocation]);

  const applyLocation = useCallback(({
    countryId: nextCountryId = null,
    lat = null,
    lng = null,
    placeName: nextPlaceName = null,
  }: ApplyLocationInput) => {
    if (lat !== null && lng !== null && isValidCoords(lat, lng)) {
      const nextCoords = { lat, lng };
      clearRetryTimers();
      delayedRetryCount.current = 0;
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
  }, [clearRetryTimers]);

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
