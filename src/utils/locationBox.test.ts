import assert from "node:assert/strict";
import test from "node:test";
import { bi } from "./bilingual.ts";
import { LOCATION_DISPLAY, locationBoxText, locationDisplayLabel } from "./location.ts";

test("the Location box asks for a place and never shows the 6:00 fallback", () => {
  const fallback = locationDisplayLabel("fallback", null, false, null, null);
  assert.equal(locationBoxText(fallback), null);
  assert.equal(LOCATION_DISPLAY.placeholder.ta, "இடத்தைத் தேர்ந்தெடுக்கவும்");
  assert.equal(LOCATION_DISPLAY.placeholder.en, "Select location");
  assert.equal(LOCATION_DISPLAY.fallback.en, "6:00 AM default");

  const named = locationDisplayLabel("manual", null, false, { lat: 13.08, lng: 80.27 }, bi("சென்னை", "Chennai"));
  assert.deepEqual(locationBoxText(named), bi("சென்னை", "Chennai"));

  const detecting = locationDisplayLabel("fallback", null, true, null, null);
  assert.equal(locationBoxText(detecting)?.en, "Detecting location…");
});
