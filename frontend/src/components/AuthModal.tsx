import { FormEvent, useEffect, useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import { api } from '../api';
import { User } from '../types';

type Props = {
  open: boolean;
  initialRegisterMode: boolean;
  onClose: () => void;
  onAuthenticated: (result: { token: string; user: User }) => void;
};

export default function AuthModal({
  open,
  initialRegisterMode,
  onClose,
  onAuthenticated,
}: Props) {
  const [registering, setRegistering] = useState(initialRegisterMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setRegistering(initialRegisterMode);
    setError(null);
  }, [initialRegisterMode, open]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (registering && name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await api<{ token: string; user: User }>(
        registering ? '/auth/register' : '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify(
            registering ? { name: name.trim(), email: email.trim(), password } : { email: email.trim(), password },
          ),
        },
      );
      onAuthenticated(result);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141f1c]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onMouseDown={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-[#e4e6dc] bg-[#f8f8f4] p-7 shadow-2xl sm:p-8"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#5c6965] hover:bg-[#e8eae2] hover:text-[#182522]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1b7469]">
          {registering ? 'Join cue' : 'Welcome back'}
        </p>
        <h2 id="auth-modal-title" className="mt-2 text-2xl font-bold tracking-tight text-[#182522]">
          {registering ? 'Create your account' : 'Sign in to cue'}
        </h2>
        <p className="mt-1.5 text-sm text-[#5c6965]">
          {registering
            ? 'Book tickets in seconds and manage your upcoming plans.'
            : 'Access your bookings and reserve seats for upcoming events.'}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-[#e7cfc6] bg-[#fdf5f1] px-3.5 py-2.5 text-xs font-medium text-[#993e22]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {registering && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-[#182522]">
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Mehta"
                className="mt-1.5 w-full rounded-lg border border-[#d6d9cf] bg-white px-3.5 py-2.5 text-sm text-[#182522] placeholder:text-[#9aa39e] focus:border-[#1b7469] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-[#182522]">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-lg border border-[#d6d9cf] bg-white px-3.5 py-2.5 text-sm text-[#182522] placeholder:text-[#9aa39e] focus:border-[#1b7469] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-[#182522]">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-[#d6d9cf] bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#182522] placeholder:text-[#9aa39e] focus:border-[#1b7469] focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#828e8a] hover:text-[#182522]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#182522] py-2.5 text-sm font-semibold text-white transition hover:bg-[#1b7469] disabled:opacity-60"
          >
            {submitting
              ? registering
                ? 'Creating account…'
                : 'Signing in…'
              : registering
                ? 'Create account'
                : 'Sign in'}
          </button>
        </form>

        <div className="mt-5 border-t border-[#e4e6dc] pt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setRegistering(!registering);
              setError(null);
            }}
            className="text-xs font-semibold text-[#1b7469] hover:underline"
          >
            {registering
              ? 'Already have an account? Sign in'
              : 'New to cue? Create an account'}
          </button>
        </div>
      </div>
    </div>
  );
}
