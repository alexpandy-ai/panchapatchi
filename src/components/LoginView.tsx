import { useState, type FormEvent } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useNavigation } from "../context/NavigationContext";
import {
  pickBilingual,
  UI,
  type Bilingual,
} from "../utils/bilingual";
import {
  clearLoginEmail,
  loginEmailError,
  loginPasswordError,
  readLoginEmail,
  saveLoginEmail,
  type LoginEmailError,
  type LoginPasswordError,
} from "../utils/login";
import { BilingualText } from "./BilingualText";
import "./LoginView.css";

function emailMessage(error: LoginEmailError): Bilingual {
  switch (error) {
    case "required":
      return UI.emailRequired;
    case "invalid":
      return UI.emailInvalid;
    default: {
      const unreachable: never = error;
      return unreachable;
    }
  }
}

function passwordMessage(error: LoginPasswordError): Bilingual {
  switch (error) {
    case "required":
      return UI.passwordRequired;
    case "short":
      return UI.passwordShort;
    default: {
      const unreachable: never = error;
      return unreachable;
    }
  }
}

export function LoginView() {
  const { language } = useLanguage();
  const { setView } = useNavigation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<LoginEmailError | null>(null);
  const [passwordError, setPasswordError] = useState<LoginPasswordError | null>(null);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(() => readLoginEmail());

  function signOut() {
    clearLoginEmail();
    setSignedInEmail(null);
    setPassword("");
    setEmailError(null);
    setPasswordError(null);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextEmailError = loginEmailError(email);
    const nextPasswordError = loginPasswordError(password);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError || nextPasswordError) {
      const id = nextEmailError ? "login-email" : "login-password";
      document.getElementById(id)?.focus();
      return;
    }
    saveLoginEmail(email);
    setSignedInEmail(readLoginEmail() ?? email.trim().toLowerCase());
    setPassword("");
  }

  if (signedInEmail) {
    return (
      <section className="login-page" aria-labelledby="login-status-title">
        <div className="login-page__card">
          <p id="login-status-title" className="login-page__status">
            <BilingualText text={UI.signedInAs} />
          </p>
          <p className="login-page__email">{signedInEmail}</p>
          <div className="login-page__actions">
            <button type="button" className="login-page__submit" onClick={() => setView("home")}>
              <BilingualText text={UI.goHome} />
            </button>
            <button type="button" className="login-page__secondary" onClick={signOut}>
              <BilingualText text={UI.signOut} />
            </button>
          </div>
        </div>
      </section>
    );
  }

  const passwordToggle = showPassword ? UI.hidePassword : UI.showPassword;
  const passwordToggleShort = showPassword ? UI.hidePasswordShort : UI.showPasswordShort;

  return (
    <section className="login-page">
      <div className="login-page__card">
        <p className="login-page__lead">
          <BilingualText text={UI.signInLead} />
        </p>
        <form className="login-form" onSubmit={onSubmit} noValidate>
          <div className="login-field">
            <label className="login-field__label" htmlFor="login-email">
              <BilingualText text={UI.email} />
            </label>
            <input
              id="login-email"
              className="login-field__input"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? "login-email-error" : undefined}
              onChange={(event) => {
                setEmail(event.target.value);
                if (emailError) setEmailError(loginEmailError(event.target.value));
              }}
            />
            {emailError ? (
              <p id="login-email-error" className="login-field__error" role="alert">
                <BilingualText text={emailMessage(emailError)} />
              </p>
            ) : null}
          </div>

          <div className="login-field">
            <label className="login-field__label" htmlFor="login-password">
              <BilingualText text={UI.password} />
            </label>
            <div className="login-field__control">
              <input
                id="login-password"
                className="login-field__input"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                value={password}
                aria-invalid={passwordError ? true : undefined}
                aria-describedby={passwordError ? "login-password-error" : undefined}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (passwordError) setPasswordError(loginPasswordError(event.target.value));
                }}
              />
              <button
                type="button"
                className="login-field__toggle"
                aria-pressed={showPassword}
                aria-label={pickBilingual(passwordToggle, language)}
                onClick={() => setShowPassword((current) => !current)}
              >
                <BilingualText text={passwordToggleShort} />
              </button>
            </div>
            {passwordError ? (
              <p id="login-password-error" className="login-field__error" role="alert">
                <BilingualText text={passwordMessage(passwordError)} />
              </p>
            ) : null}
          </div>

          <button type="submit" className="login-page__submit">
            <BilingualText text={UI.signIn} />
          </button>
        </form>
      </div>
    </section>
  );
}
