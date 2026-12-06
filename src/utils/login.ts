const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SESSION_KEY = "pancha-patchi-login-email";

export const LOGIN_PASSWORD_MIN = 8;

export type LoginEmailError = "required" | "invalid";
export type LoginPasswordError = "required" | "short";

export function loginEmailError(email: string): LoginEmailError | null {
  const value = email.trim();
  if (!value) return "required";
  if (!EMAIL_PATTERN.test(value)) return "invalid";
  return null;
}

export function loginPasswordError(password: string): LoginPasswordError | null {
  if (!password) return "required";
  if (password.length < LOGIN_PASSWORD_MIN) return "short";
  return null;
}

export function normalizeLoginEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** The email remembered for this browser tab. The password is never stored. */
export function readLoginEmail(): string | null {
  try {
    const value = sessionStorage.getItem(SESSION_KEY);
    return value && value.length > 0 ? value : null;
  } catch {
    return null;
  }
}

export function saveLoginEmail(email: string): void {
  try {
    sessionStorage.setItem(SESSION_KEY, normalizeLoginEmail(email));
  } catch {
    /* Private mode can refuse storage; the page still shows the signed-in state. */
  }
}

export function clearLoginEmail(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* Nothing to clear when storage is unavailable. */
  }
}
