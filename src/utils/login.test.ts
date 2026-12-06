import assert from "node:assert/strict";
import test from "node:test";
import {
  LOGIN_PASSWORD_MIN,
  loginEmailError,
  loginPasswordError,
  normalizeLoginEmail,
} from "./login.ts";

test("email is required, must contain a name and a domain, and is trimmed", () => {
  assert.equal(loginEmailError(""), "required");
  assert.equal(loginEmailError("   "), "required");
  assert.equal(loginEmailError("alex"), "invalid");
  assert.equal(loginEmailError("alex@example"), "invalid");
  assert.equal(loginEmailError(" alex@example.com "), null);
});

test("password is required and must meet the minimum length", () => {
  assert.equal(loginPasswordError(""), "required");
  assert.equal(loginPasswordError("a".repeat(LOGIN_PASSWORD_MIN - 1)), "short");
  assert.equal(loginPasswordError("a".repeat(LOGIN_PASSWORD_MIN)), null);
});

test("a signed-in email is stored in lower case without surrounding spaces", () => {
  assert.equal(normalizeLoginEmail("  Alex@Example.com "), "alex@example.com");
});
