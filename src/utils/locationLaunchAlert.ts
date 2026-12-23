/** Shown once when a fresh launch cannot read the device location. */
export const LOCATION_LAUNCH_MESSAGE = "Please turn on location for accurate local timings.";

/** Shown once when Firefox is still blocking location for this site. */
export const FIREFOX_SITE_LOCATION_MESSAGE =
  "Allow location for this site in Firefox, then refresh.";

export function isFirefoxUserAgent(userAgent: string): boolean {
  return /firefox|fxios/i.test(userAgent) && !/seamonkey/i.test(userAgent);
}

/** Firefox site Block is distinct from device Location Services being off. */
export function locationLaunchAlertMessage(options: {
  userAgent: string;
  permission: string;
}): string {
  if (isFirefoxUserAgent(options.userAgent) && options.permission === "denied") {
    return FIREFOX_SITE_LOCATION_MESSAGE;
  }
  return LOCATION_LAUNCH_MESSAGE;
}

/**
 * One alert per JavaScript launch. A new app open creates a new gate;
 * page changes and a still-open app do not.
 */
export function createLocationLaunchAlert() {
  let shown = false;

  return function showLocationLaunchAlert(
    notify: (message: string) => void,
    message = LOCATION_LAUNCH_MESSAGE,
  ): boolean {
    if (shown) return false;
    shown = true;
    notify(message);
    return true;
  };
}

export const showLocationLaunchAlert = createLocationLaunchAlert();
