/** Shown once when a fresh launch cannot read the device location because permission was denied. */
export const LOCATION_LAUNCH_MESSAGE = "Please turn on location for accurate local timings.";

/** Shown once when Firefox denies location for this site. */
export const FIREFOX_SITE_LOCATION_MESSAGE =
  "Check Firefox’s site permission for location, then refresh.";

/** Shown once when the device location is unavailable or the request times out. */
export const LOCATION_UNAVAILABLE_MESSAGE = "Couldn't get your location";

export function isFirefoxUserAgent(userAgent: string): boolean {
  return /firefox|fxios/i.test(userAgent) && !/seamonkey/i.test(userAgent);
}

/**
 * Choose the launch message from the geolocation result.
 * A Permissions API `prompt` or unavailable result is not treated as location being off.
 */
export function locationLaunchAlertMessage(options: {
  userAgent: string;
  errorCode: number;
}): string {
  if (options.errorCode === 1) {
    if (isFirefoxUserAgent(options.userAgent)) {
      return FIREFOX_SITE_LOCATION_MESSAGE;
    }
    return LOCATION_LAUNCH_MESSAGE;
  }
  return LOCATION_UNAVAILABLE_MESSAGE;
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
