import assert from "node:assert/strict";
import test from "node:test";
import { geocodePlace, searchPlaces } from "./geocode.ts";

test("place search still finds saved cities when the network lookup fails", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    throw new Error("offline");
  }) as typeof fetch;

  try {
    const suggestions = await searchPlaces("Thanjavur");
    assert.ok(suggestions.some((place) => place.placeName.startsWith("Thanjavur")));

    const resolved = await geocodePlace("Ooty");
    assert.equal(resolved?.placeName, "Ooty, Tamil Nadu, India");
    assert.equal(resolved?.latitude, 11.4064);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
