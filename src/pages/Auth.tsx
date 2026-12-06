
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { Brand } from '../components/Shell';
import { KolamHalo } from '../components/Motifs';

import {
  AuthError,
  login,
  loginDemo,
  signup,
  type Level,
} from '../lib/store';

import { supabase } from '../lib/supabase';

import { demoSeed } from '../lib/stats';
import { bharatanatyamStyles, levelInfo, levels } from '../data/adavus';
import { IconEye } from '../components/Icons';

import './Auth.css';

/* ------------------------------ Auth Layout ------------------------------ */

function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth-art">
        <KolamHalo className="auth-halo" />

        <div className="auth-art-inner">
          <Brand to="/" />

          <blockquote>
            <p className="sloka">
              आङ्गिकं भुवनं यस्य वाचिकं सर्ववाङ्मयम् ।
              <br />
              आहार्यं चन्द्रतारादि तं नुमः सात्त्विकं शिवम् ॥
            </p>

            <p className="sloka-tr">
              We bow to Shiva, whose body is the universe, whose speech
              is all language, and whose ornaments are the moon and the stars.
            </p>

            <cite>
              Abhinaya Darpanam, the opening invocation
            </cite>
          </blockquote>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-mobile-brand">
          <Brand to="/" />
        </div>

        {children}
      </main>
    </div>
  );
}

/* ----------------------------- Password Input ---------------------------- */

function PasswordInput({
  value,
  onChange,
  invalid,
  autoComplete,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  invalid?: boolean;
  autoComplete: string;
  id: string;
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="pw">
      <input
        id={id}
        className="input"
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid}
        autoComplete={autoComplete}
      />

      <button
        type="button"
        className="icon-btn pw-toggle"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        aria-pressed={show}
      >
        <IconEye />
      </button>
    </div>
  );
}

/* ------------------------------- Demo Login ------------------------------ */

function useDemo() {
  const navigate = useNavigate();

  return async () => {
    await loginDemo(demoSeed);
    navigate('/dashboard');
  };
}

/* ---------------------------------- Login -------------------------------- */

export function Login() {
  const navigate = useNavigate();
  const loc = useLocation();

  const from =
    (loc.state as { from?: string } | null)?.from ?? '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const demo = useDemo();

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    const errs: Record<string, string> = {};

    if (!email.trim()) {
      errs.email = 'Enter your email address.';
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      errs.email = 'Enter an email like name@example.com.';
    }

    if (!password) {
      errs.password = 'Enter your password.';
    }

    setErrors(errs);

    if (Object.keys(errs).length) return;

    setBusy(true);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof AuthError) {
        setErrors({
          [err.field ?? 'form']: err.message,
        });
      } else {
        setErrors({
          form: 'Log in failed. Try again.',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={submit} noValidate>
        <h1>Welcome back</h1>

        <p className="auth-lede">
          Log in to pick up your practice where you left it.
        </p>

        <label className="field">
          <span>Email</span>

          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            autoComplete="email"
            autoFocus
          />

          {errors.email && (
            <small className="field-error">{errors.email}</small>
          )}
        </label>

        <div className="field">
          <label htmlFor="login-pw">
            <span>Password</span>
          </label>

          <PasswordInput
            id="login-pw"
            value={password}
            onChange={setPassword}
            invalid={!!errors.password}
            autoComplete="current-password"
          />

          {errors.password && (
            <small className="field-error">{errors.password}</small>
          )}
        </div>

        <p className="auth-switch">
          <Link to="/forgot-password">Forgot password?</Link>
        </p>

        {errors.form && (
          <p className="field-error">{errors.form}</p>
        )}

        <button
          className="btn btn-lg auth-submit"
          disabled={busy}
        >
          {busy ? 'Logging in…' : 'Log in'}
        </button>

        <div className="auth-or">
          <span>or</span>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-lg auth-submit"
          onClick={demo}
        >
          Explore as a demo dancer
        </button>

        <p className="auth-switch">
          New to Natyam? <Link to="/signup">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

/* ----------------------------- Forgot Password ---------------------------- */

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }

    setBusy(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (error) {
        throw error;
      }

      setSuccess(
        'If an account exists for this email, you will receive a password reset link. Please check your inbox.'
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send the recovery email. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={submit} noValidate>
        <h1>Forgot password?</h1>

        <p className="auth-lede">
          Enter your registered email address and we'll send you a link
          to reset your password.
        </p>

        <label className="field">
          <span>Email</span>

          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>

        {error && (
          <p className="field-error">{error}</p>
        )}

        {success && (
          <p className="field-hint" role="status">
            {success}
          </p>
        )}

        <button
          className="btn btn-lg auth-submit"
          disabled={busy}
        >
          {busy ? 'Sending email…' : 'Send reset link'}
        </button>

        <p className="auth-switch">
          Remember your password? <Link to="/login">Log in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

/* --------------------------- Password Strength -------------------------- */

function strength(pw: string) {
  let s = 0;

  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;

  return s;
}

const strengthLabel = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

/* --------------------------------- Signup -------------------------------- */

export function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const [level, setLevel] = useState<Level>('Beginner');
  const [style, setStyle] = useState(bharatanatyamStyles[0]);
  const [goal, setGoal] = useState(20);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const demo = useDemo();
  const st = password ? strength(password) : 0;

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    const errs: Record<string, string> = {};

    if (name.trim().length < 2) {
      errs.name = 'Enter your name (at least 2 letters).';
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      errs.email = 'Enter an email like name@example.com.';
    }

    if (password.length < 8) {
      errs.password = 'Use at least 8 characters.';
    } else if (st < 2) {
      errs.password =
        'Add a number or a capital letter to make it stronger.';
    }

    if (confirm !== password) {
      errs.confirm = 'The passwords do not match.';
    }

    setErrors(errs);
    setSuccess('');

    if (Object.keys(errs).length) return;

    setBusy(true);

    try {
      await signup({
        name,
        email,
        password,
        level,
        style,
        dailyGoal: goal,
      });

      navigate('/dashboard', {
        replace: true,
        state: { welcome: true },
      });
    } catch (err) {
      if (err instanceof AuthError && err.field === 'confirmation') {
        setSuccess(err.message);
        setErrors({});
      } else if (err instanceof AuthError) {
        setErrors({
          [err.field ?? 'form']: err.message,
        });
      } else {
        setErrors({
          form: 'Sign up failed. Try again.',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <form
        className="auth-form auth-form-wide"
        onSubmit={submit}
        noValidate
      >
        <h1>Create your account</h1>

        <p className="auth-lede">
          Your practice log, streaks and combinations are saved to your account.
        </p>

        <div className="auth-grid">
          <label className="field">
            <span>Full name</span>

            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={!!errors.name}
              autoComplete="name"
              autoFocus
            />

            {errors.name && (
              <small className="field-error">{errors.name}</small>
            )}
          </label>

          <label className="field">
            <span>Email</span>

            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!errors.email}
              autoComplete="email"
            />

            {errors.email && (
              <small className="field-error">{errors.email}</small>
            )}
          </label>

          <div className="field">
            <label htmlFor="su-pw">
              <span>Password</span>
            </label>

            <PasswordInput
              id="su-pw"
              value={password}
              onChange={setPassword}
              invalid={!!errors.password}
              autoComplete="new-password"
            />

            {password && (
              <div className={`pw-meter s${st}`} aria-live="polite">
                <i />
                <i />
                <i />
                <i />
                <span>{strengthLabel[st]}</span>
              </div>
            )}

            {errors.password && (
              <small className="field-error">{errors.password}</small>
            )}
          </div>

          <div className="field">
            <label htmlFor="su-pw2">
              <span>Confirm password</span>
            </label>

            <PasswordInput
              id="su-pw2"
              value={confirm}
              onChange={setConfirm}
              invalid={!!errors.confirm}
              autoComplete="new-password"
            />

            {errors.confirm && (
              <small className="field-error">{errors.confirm}</small>
            )}
          </div>
        </div>

        <fieldset className="field level-pick">
          <legend>
            <span>Your level</span>
          </legend>

          <div className="level-tiles">
            {levels.map((l) => (
              <label
                key={l}
                className={`level-tile lvl-${l} ${
                  level === l ? 'is-on' : ''
                }`}
              >
                <input
                  type="radio"
                  name="level"
                  value={l}
                  checked={level === l}
                  onChange={() => setLevel(l)}
                />

                <strong>{l}</strong>

                <small className="tamil">
                  {levelInfo[l].tamil}
                </small>

                <span>{levelInfo[l].blurb}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="auth-grid">
          <label className="field">
            <span>Bani (style)</span>

            <select
              className="input"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
            >
              {bharatanatyamStyles.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Daily practice goal</span>

            <select
              className="input"
              value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
            >
              {[10, 15, 20, 30, 45, 60].map((g) => (
                <option key={g} value={g}>
                  {g} minutes
                </option>
              ))}
            </select>
          </label>
        </div>

        {success && (
          <p className="field-hint" role="status">
            {success}
          </p>
        )}

        {errors.form && (
          <p className="field-error">{errors.form}</p>
        )}

        <button
          className="btn btn-lg auth-submit"
          disabled={busy}
        >
          {busy ? 'Creating your account…' : 'Create account'}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>

          <span className="auth-sep" />

          <button
            type="button"
            className="linklike"
            onClick={demo}
          >
            Explore as a demo dancer instead
          </button>
        </p>

        <p className="field-hint">
          Your account is securely managed through Supabase Authentication.
        </p>
      </form>
    </AuthLayout>
  );
}
