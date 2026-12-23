import assert from "node:assert/strict";
import test from "node:test";
import {
  FIREFOX_SITE_LOCATION_MESSAGE,
  LOCATION_LAUNCH_MESSAGE,
  createLocationLaunchAlert,
  locationLaunchAlertMessage,
} from "./locationLaunchAlert.ts";
import { DEVICE_GEOLOCATION_OPTIONS, shouldRetryDeviceLocation } from "./locationRetry.ts";

test("a launch shows the location alert once, and a later failure in that launch stays quiet", () => {
  const show = createLocationLaunchAlert();
  const messages: string[] = [];
  const notify = (message: string) => {
    messages.push(message);
  };

  assert.equal(show(notify), true);
  assert.equal(show(notify), false);
  assert.deepEqual(messages, ["Please turn on location for accurate local timings."]);
  assert.equal(LOCATION_LAUNCH_MESSAGE, "Please turn on location for accurate local timings.");
});

test("Firefox site block asks to allow location for this site, then refresh", () => {
  assert.equal(
    locationLaunchAlertMessage({
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0",
      permission: "denied",
    }),
    FIREFOX_SITE_LOCATION_MESSAGE,
  );
  assert.equal(
    FIREFOX_SITE_LOCATION_MESSAGE,
    "Allow location for this site in Firefox, then refresh.",
  );
});

test("device location off still asks to turn on location, including in Firefox", () => {
  assert.equal(
    locationLaunchAlertMessage({
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0",
      permission: "prompt",
    }),
    LOCATION_LAUNCH_MESSAGE,
  );
  assert.equal(
    locationLaunchAlertMessage({
      userAgent: "Mozilla/5.0 Chrome/120.0.0.0",
      permission: "denied",
    }),
    LOCATION_LAUNCH_MESSAGE,
  );
});

test("a refresh retries geolocation even after a previous failure", () => {
  assert.equal(shouldRetryDeviceLocation(null), true);
  assert.equal(
    shouldRetryDeviceLocation({ code: 1, permissionDenied: true }),
    true,
  );
  assert.equal(DEVICE_GEOLOCATION_OPTIONS.maximumAge, 0);
});
