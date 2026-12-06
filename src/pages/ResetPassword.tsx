
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

//import { AuthLayout } from './Auth';

import { supabase } from '../lib/supabase';
import { IconEye } from '../components/Icons';

import './Auth.css';

export default function ResetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setBusy(true);

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !sessionData.session) {
        throw new Error(
          'Your password reset link is invalid or has expired. Please request a new one.'
        );
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        throw updateError;
      }

      setSuccess(
        'Your password has been updated successfully. You can now log in using your new password.'
      );

      setPassword('');
      setConfirmPassword('');

      await supabase.auth.signOut();

      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 2500);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reset your password. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <main className="auth-main">
        <form className="auth-form" onSubmit={submit} noValidate>
          <h1>Reset your password</h1>

          <p className="auth-lede">
            Choose a new password for your Natyam account.
          </p>

          <div className="field">
            <label htmlFor="new-password">
              New password
            </label>

            <div className="pw">
              <input
                id="new-password"
                className="input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="icon-btn pw-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <IconEye />
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="confirm-password">
              Confirm new password
            </label>

            <div className="pw">
              <input
                id="confirm-password"
                className="input"
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="icon-btn pw-toggle"
                onClick={() => setShowConfirm((value) => !value)}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
              >
                <IconEye />
              </button>
            </div>
          </div>

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="field-hint" role="status">
              {success}
            </p>
          )}

          <button
            className="btn btn-lg auth-submit"
            disabled={busy || !!success}
          >
            {busy ? 'Updating password…' : 'Update password'}
          </button>

          <p className="auth-switch">
            <Link to="/login">Back to Login</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
