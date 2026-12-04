import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const css = readFileSync(new URL("../index.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** Every selector of every innermost rule, including rules nested in @media blocks. */
function selectors(source: string): string[] {
  return [...source.matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap((match) =>
    match[1].split(",").map((selector) => selector.trim()),
  );
}

test("pirai button hover styles never apply to the selected pirai", () => {
  const hoverSelectors = selectors(css).filter(
    (selector) => selector.includes(".sheet-picker__btn") && selector.includes(":hover"),
  );

  assert.ok(hoverSelectors.length > 0, "expected a hover style for the pirai buttons");
  for (const selector of hoverSelectors) {
    assert.match(selector, /:not\(\.sheet-picker__btn--active\)/, `${selector} would repaint the selected pirai`);
  }
});

test("the selected pirai has the active fill", () => {
  assert.ok(selectors(css).includes(".sheet-picker__btn--active"));
});
