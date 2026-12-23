/** Fresh device read. A previous failure or cached fix must not satisfy a refresh. */
export const DEVICE_GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15_000,
  maximumAge: 0,
};

export type LocationReadFailure = {
  code: number;
  permissionDenied: boolean;
};

/** Always retry. A dismissed alert or earlier error does not skip the next read. */
export function shouldRetryDeviceLocation(_previousFailure: LocationReadFailure | null): boolean {
  return true;
}
