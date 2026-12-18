import { useId, useRef, useState } from 'react';
import { useAuthStore } from '../../auth/useAuthStore.js';
import { useI18n } from '../../i18n/index.js';
import { NavHomeIcon } from '../../map/ui/icons.jsx';
import './auth.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function EyeIcon({ off }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M4 4l16 16" />}
    </svg>
  );
}

/**
 * Login card, centered over the (locked) front view of the residence.
 * Front-end demo only: it calls `login()` of the auth store (swap for OAuth later).
 * On success the store flips `authed`; this overlay fades out through CSS (see auth.css) while
 * the app shell fades the navigation and the map controls in.
 */
export function LoginOverlay() {
  const { t } = useI18n();
  const authed = useAuthStore((s) => s.authed);
  const login = useAuthStore((s) => s.login);
  const ids = { email: useId(), password: useId(), error: useId() };
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({}); // { email?, password?, form? } → translation keys
  const [shake, setShake] = useState(0);

  const fail = (next, focus) => {
    setErrors(next);
    setShake((n) => n + 1);
    focus?.current?.focus();
  };

  const errorKey = errors.email ?? errors.password ?? errors.form;

  const onSubmit = async (event) => {
    event.preventDefault();
    if (busy) return;
    if (!EMAIL_RE.test(email.trim())) return fail({ email: 'auth.errorEmail' }, emailRef);
    if (!password) return fail({ password: 'auth.errorPassword' }, passwordRef);

    setErrors({});
    setBusy(true);
    const result = await login(email, password);
    setBusy(false);
    if (result.ok) {
      setPassword(''); // the form never keeps the password once it is used
    } else {
      setPassword('');
      fail({ form: 'auth.errorCredentials' }, passwordRef);
    }
  };

  return (
    <div className="login" data-open={!authed} inert={authed} aria-hidden={authed}>
      <div className="login__enter">
        <form
          // two identical keyframes, alternated, restart the shake without remounting the form
          className={`login__card${errorKey ? ` login__card--shake-${shake % 2 ? 'a' : 'b'}` : ''}`}
          onSubmit={onSubmit}
          noValidate
          aria-label={t('auth.label')}
        >
          <div className="login__badge" aria-hidden="true">
            <NavHomeIcon width={26} height={26} />
          </div>
          <h1 className="login__title">{t('auth.title')}</h1>
          <p className="login__subtitle">{t('auth.subtitle')}</p>

          <label className="login__field" htmlFor={ids.email}>
            <span>{t('auth.email')}</span>
            <input
              ref={emailRef}
              id={ids.email}
              type="email"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={t('auth.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? ids.error : undefined}
              disabled={busy}
            />
          </label>

          <label className="login__field" htmlFor={ids.password}>
            <span>{t('auth.password')}</span>
            <span className="login__password">
              <input
                ref={passwordRef}
                id={ids.password}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder={t('auth.passwordPlaceholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(errors.password || errors.form)}
                aria-describedby={errors.password || errors.form ? ids.error : undefined}
                disabled={busy}
              />
              <button
                type="button"
                className="login__eye"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t('auth.hide') : t('auth.show')}
                title={showPassword ? t('auth.hide') : t('auth.show')}
              >
                <EyeIcon off={showPassword} />
              </button>
            </span>
          </label>

          <p id={ids.error} className="login__error" role="alert" aria-live="polite">
            {errorKey ? t(errorKey) : ''}
          </p>

          <button type="submit" className="login__submit" disabled={busy}>
            {busy ? <span className="login__spinner" aria-hidden="true" /> : null}
            {busy ? t('auth.submitting') : t('auth.submit')}
          </button>
        </form>
      </div>
    </div>
  );
}
