import assert from "node:assert/strict";
import test from "node:test";
import { LOCATION_LAUNCH_MESSAGE, createLocationLaunchAlert } from "./locationLaunchAlert.ts";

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
