/** Shown once when a fresh launch cannot read the device location. */
export const LOCATION_LAUNCH_MESSAGE = "Please turn on location for accurate local timings.";

/**
 * One alert per JavaScript launch. A new app open creates a new gate;
 * page changes and a still-open app do not.
 */
export function createLocationLaunchAlert() {
  let shown = false;

  return function showLocationLaunchAlert(notify: (message: string) => void): boolean {
    if (shown) return false;
    shown = true;
    notify(LOCATION_LAUNCH_MESSAGE);
    return true;
  };
}

export const showLocationLaunchAlert = createLocationLaunchAlert();
