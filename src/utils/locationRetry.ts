/** Fresh device read. A previous failure or cached fix must not satisfy a refresh. */
export const DEVICE_GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15_000,
  maximumAge: 0,
};

/** Firefox can time out on a high-accuracy Windows read; a coarse read still updates sunrise. */
export const DEVICE_GEOLOCATION_FALLBACK_OPTIONS: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 15_000,
  maximumAge: 0,
};

/** After a failed launch read, try again shortly in case Location Services just came on. */
export const LOCATION_RETRY_DELAYS_MS = [2_000, 5_000] as const;

export type LocationReadFailure = {
  code: number;
  permissionDenied: boolean;
};

/** Always retry. A dismissed alert or earlier error does not skip the next read. */
export function shouldRetryDeviceLocation(_previousFailure: LocationReadFailure | null): boolean {
  return true;
}

/** High-accuracy timeout or unavailable should fall back to a coarse device read. */
export function shouldRetryWithoutHighAccuracy(code: number): boolean {
  return code === 2 || code === 3;
}

/** Resume a device read when the page is back and Home still has no device fix. */
export function shouldResumeDeviceLocation(options: {
  hasDeviceCoords: boolean;
  manualLocation: boolean;
  visible: boolean;
  pending: boolean;
}): boolean {
  if (!options.visible || options.pending) return false;
  if (options.hasDeviceCoords || options.manualLocation) return false;
  return true;
}
