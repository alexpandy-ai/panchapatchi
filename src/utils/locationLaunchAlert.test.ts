import assert from "node:assert/strict";
import test from "node:test";
import {
  FIREFOX_SITE_LOCATION_MESSAGE,
  LOCATION_LAUNCH_MESSAGE,
  LOCATION_UNAVAILABLE_MESSAGE,
  createLocationLaunchAlert,
  locationLaunchAlertMessage,
} from "./locationLaunchAlert.ts";
import {
  DEVICE_GEOLOCATION_FALLBACK_OPTIONS,
  DEVICE_GEOLOCATION_OPTIONS,
  LOCATION_RETRY_DELAYS_MS,
  shouldResumeDeviceLocation,
  shouldRetryDeviceLocation,
  shouldRetryWithoutHighAccuracy,
} from "./locationRetry.ts";

const FIREFOX_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0";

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

test("Firefox permission denied asks to check the site permission", () => {
  assert.equal(
    locationLaunchAlertMessage({
      userAgent: FIREFOX_UA,
      errorCode: 1,
    }),
    FIREFOX_SITE_LOCATION_MESSAGE,
  );
  assert.equal(
    FIREFOX_SITE_LOCATION_MESSAGE,
    "Check Firefox’s site permission for location, then refresh.",
  );
});

test("unavailable or timed out location asks that the location could not be read", () => {
  assert.equal(
    locationLaunchAlertMessage({
      userAgent: FIREFOX_UA,
      errorCode: 2,
    }),
    LOCATION_UNAVAILABLE_MESSAGE,
  );
  assert.equal(
    locationLaunchAlertMessage({
      userAgent: FIREFOX_UA,
      errorCode: 3,
    }),
    LOCATION_UNAVAILABLE_MESSAGE,
  );
  assert.equal(LOCATION_UNAVAILABLE_MESSAGE, "Couldn't get your location");
});

test("other browsers keep the existing permission-denied launch message", () => {
  assert.equal(
    locationLaunchAlertMessage({
      userAgent: "Mozilla/5.0 Chrome/120.0.0.0",
      errorCode: 1,
    }),
    LOCATION_LAUNCH_MESSAGE,
  );
  assert.equal(
    locationLaunchAlertMessage({
      userAgent: "Mozilla/5.0 Chrome/120.0.0.0",
      errorCode: 3,
    }),
    LOCATION_UNAVAILABLE_MESSAGE,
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

test("a high-accuracy timeout retries with a coarse location read", () => {
  assert.equal(shouldRetryWithoutHighAccuracy(2), true);
  assert.equal(shouldRetryWithoutHighAccuracy(3), true);
  assert.equal(shouldRetryWithoutHighAccuracy(1), false);
  assert.equal(DEVICE_GEOLOCATION_FALLBACK_OPTIONS.enableHighAccuracy, false);
  assert.equal(DEVICE_GEOLOCATION_FALLBACK_OPTIONS.maximumAge, 0);
});

test("returning to the page retries location until a device or manual fix is applied", () => {
  assert.equal(
    shouldResumeDeviceLocation({
      hasDeviceCoords: false,
      manualLocation: false,
      visible: true,
      pending: false,
    }),
    true,
  );
  assert.equal(
    shouldResumeDeviceLocation({
      hasDeviceCoords: true,
      manualLocation: false,
      visible: true,
      pending: false,
    }),
    false,
  );
  assert.equal(
    shouldResumeDeviceLocation({
      hasDeviceCoords: false,
      manualLocation: true,
      visible: true,
      pending: false,
    }),
    false,
  );
  assert.deepEqual([...LOCATION_RETRY_DELAYS_MS], [2_000, 5_000]);
});
