import { useState, type FormEvent } from 'react';
import type { InsForgeClient } from '@insforge/sdk';
import { KeyRound, LogOut, MailCheck, ShieldCheck } from 'lucide-react';
import { ensureUserProfile, normalizeInsForgeError, type RuntimeBackendConfig } from '../../lib/insforge';
import type { AccentPreference, AuthUserSummary } from '../../types/workspace';
import { Button } from '../ui/Button';
import { SectionHeader, Surface } from '../ui/Surface';

interface AuthPanelProps {
  insforge: InsForgeClient | null;
  runtimeConfig: RuntimeBackendConfig;
  currentUser: AuthUserSummary | null;
  accent: AccentPreference;
  onAuthenticated: (user: AuthUserSummary) => void;
  onSignedOut: () => void;
}

type AuthMode = 'signin' | 'signup' | 'verify';

export function AuthPanel({
  insforge,
  runtimeConfig,
  currentUser,
  accent,
  onAuthenticated,
  onSignedOut,
}: AuthPanelProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [pending, setPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    if (!insforge) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg('Enter both email and password.');
      return;
    }

    setPending(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const { data, error } = await insforge.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error || !data?.user) {
        setErrorMsg(normalizeInsForgeError(error, 'Invalid email or password.'));
        return;
      }

      const summary = await ensureUserProfile(insforge, {
        id: data.user.id,
        email: data.user.email,
        name:
          typeof data.user.profile?.name === 'string' ? data.user.profile.name : undefined,
      });
      onAuthenticated(summary);
      setPassword('');
    } catch (err) {
      setErrorMsg(normalizeInsForgeError(err));
    } finally {
      setPending(false);
    }
  };

  const handleSignUp = async (event: FormEvent) => {
    event.preventDefault();
    if (!insforge) return;

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();
    if (!trimmedEmail || password.length < 6) {
      setErrorMsg('Enter a valid email and a password of at least 6 characters.');
      return;
    }

    setPending(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const { data, error } = await insforge.auth.signUp({
        email: trimmedEmail,
        password,
        name: trimmedName || undefined,
      });

      if (error) {
        setErrorMsg(normalizeInsForgeError(error, 'Could not create account.'));
        return;
      }

      if (data?.accessToken && data.user) {
        const summary = await ensureUserProfile(insforge, {
          id: data.user.id,
          email: data.user.email,
          name: trimmedName || undefined,
        });
        onAuthenticated(summary);
        setPassword('');
        return;
      }

      setMode('verify');
      setStatusMsg('Verification code sent to your email. Enter the 6-digit code below.');
    } catch (err) {
      setErrorMsg(normalizeInsForgeError(err));
    } finally {
      setPending(false);
    }
  };

  const handleVerifyEmail = async (event: FormEvent) => {
    event.preventDefault();
    if (!insforge) return;

    const trimmedEmail = email.trim();
    const trimmedOtp = otp.trim();
    if (!trimmedEmail || !trimmedOtp) {
      setErrorMsg('Enter your email and the verification code.');
      return;
    }

    setPending(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const { data, error } = await insforge.auth.verifyEmail({
        email: trimmedEmail,
        otp: trimmedOtp,
      });

      if (error || !data?.user) {
        setErrorMsg(normalizeInsForgeError(error, 'Invalid or expired verification code.'));
        return;
      }

      const summary = await ensureUserProfile(insforge, {
        id: data.user.id,
        email: data.user.email,
        name: name.trim() || undefined,
      });
      onAuthenticated(summary);
      setOtp('');
      setPassword('');
    } catch (err) {
      setErrorMsg(normalizeInsForgeError(err));
    } finally {
      setPending(false);
    }
  };

  const handleResendCode = async () => {
    if (!insforge || !email.trim()) return;
    setPending(true);
    setErrorMsg(null);
    try {
      const { error } = await insforge.auth.resendVerificationEmail({ email: email.trim() });
      if (error) {
        setErrorMsg(normalizeInsForgeError(error, 'Unable to resend verification code.'));
      } else {
        setStatusMsg('A fresh verification code has been sent.');
      }
    } finally {
      setPending(false);
    }
  };

  const handleSignOut = async () => {
    if (!insforge) return;
    setPending(true);
    setErrorMsg(null);
    try {
      await insforge.auth.signOut();
      onSignedOut();
    } finally {
      setPending(false);
    }
  };

  if (!runtimeConfig.insforgeConfigured || !insforge) {
    return (
      <Surface>
        <SectionHeader
          title="Account & InsForge Authentication"
          meta="Stage 2 Infrastructure · Awaiting runtime Secrets"
        />
        <div className="space-y-3 p-5 md:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#161922] text-[#A1A7B5]">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-[#F4F5F8]">
                InsForge environment variables not configured in runtime Secrets
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#A1A7B5]">
                Add <code className="font-mono text-[#F4F5F8]">INSFORGE_BASE_URL</code>,{' '}
                <code className="font-mono text-[#F4F5F8]">INSFORGE_ANON_KEY</code>, and{' '}
                <code className="font-mono text-[#F4F5F8]">INSFORGE_API_KEY</code> in the Secrets
                panel (or <code className="font-mono text-[#F4F5F8]">VITE_INSFORGE_URL</code> /{' '}
                <code className="font-mono text-[#F4F5F8]">VITE_INSFORGE_ANON_KEY</code> in{' '}
                <code className="font-mono text-[#F4F5F8]">.env</code>) to activate live sign-in and
                PostgreSQL Row Level Security.
              </p>
            </div>
          </div>
        </div>
      </Surface>
    );
  }

  if (currentUser) {
    return (
      <Surface>
        <SectionHeader
          title="Account & Active Session"
          meta={`InsForge Authenticated · Role: ${currentUser.role}`}
          action={
            <Button
              variant="secondary"
              accent={accent}
              disabled={pending}
              onClick={handleSignOut}
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{pending ? 'Signing out...' : 'Sign Out'}</span>
            </Button>
          }
        />
        <div className="flex items-center gap-3 px-5 py-4 md:px-6">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#16A34A]/30 bg-[#16A34A]/10 text-[#86EFAC]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#F4F5F8]">{currentUser.name}</p>
            <p className="truncate text-xs text-[#6E7585]">
              {currentUser.email}
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>{currentUser.emailVerified ? 'Verified' : 'Pending verification'}</span>
            </p>
          </div>
        </div>
      </Surface>
    );
  }

  return (
    <Surface>
      <SectionHeader
        title="Account & InsForge Authentication"
        meta="PostgreSQL Row Level Security session"
        action={
          <div
            role="group"
            aria-label="Authentication mode"
            className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0C0D12] p-0.5"
          >
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg(null);
                setStatusMsg(null);
              }}
              aria-pressed={mode === 'signin'}
              className={`min-h-[32px] rounded-md px-2.5 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'signin'
                  ? 'bg-[#161922] text-[#F4F5F8]'
                  : 'text-[#6E7585] hover:text-[#A1A7B5]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg(null);
                setStatusMsg(null);
              }}
              aria-pressed={mode === 'signup'}
              className={`min-h-[32px] rounded-md px-2.5 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#161922] text-[#F4F5F8]'
                  : 'text-[#6E7585] hover:text-[#A1A7B5]'
              }`}
            >
              Create Account
            </button>
          </div>
        }
      />

      {mode === 'verify' ? (
        <form onSubmit={handleVerifyEmail} noValidate className="space-y-4 p-5 md:p-6">
          <div className="flex items-center gap-2 text-xs text-[#A1A7B5]">
            <MailCheck className="h-4 w-4 text-[#8B5CF6]" aria-hidden="true" />
            <span>Verifying {email}</span>
          </div>
          <div>
            <label htmlFor="auth-otp" className="block text-xs font-medium text-[#F4F5F8]">
              6-Digit Verification Code
            </label>
            <input
              id="auth-otp"
              type="text"
              inputMode="numeric"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
              className="mt-1.5 min-h-[40px] w-full max-w-xs rounded-lg border border-white/[0.1] bg-[#0C0D12] px-3 font-mono text-xs text-[#F4F5F8] focus:border-[#8B5CF6]/70 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="primary" accent={accent} disabled={pending}>
              {pending ? 'Verifying...' : 'Verify Email'}
            </Button>
            <Button type="button" variant="secondary" disabled={pending} onClick={handleResendCode}>
              Resend Code
            </Button>
          </div>
          {errorMsg ? (
            <p role="alert" className="text-xs text-[#F87171]">
              {errorMsg}
            </p>
          ) : null}
          {statusMsg ? (
            <p role="status" className="text-xs text-[#86EFAC]">
              {statusMsg}
            </p>
          ) : null}
        </form>
      ) : (
        <form
          onSubmit={mode === 'signin' ? handleSignIn : handleSignUp}
          noValidate
          className="space-y-4 p-5 md:p-6"
        >
          {mode === 'signup' ? (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-medium text-[#F4F5F8]">
                Display Name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-white/[0.1] bg-[#0C0D12] px-3 text-xs text-[#F4F5F8] focus:border-[#8B5CF6]/70 focus:outline-none"
              />
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-[#F4F5F8]">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-white/[0.1] bg-[#0C0D12] px-3 text-xs text-[#F4F5F8] focus:border-[#8B5CF6]/70 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="auth-password" className="block text-xs font-medium text-[#F4F5F8]">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-white/[0.1] bg-[#0C0D12] px-3 text-xs text-[#F4F5F8] focus:border-[#8B5CF6]/70 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="primary" accent={accent} disabled={pending}>
              {pending
                ? 'Authenticating...'
                : mode === 'signin'
                  ? 'Sign In'
                  : 'Create Account'}
            </Button>
            {mode === 'signin' ? (
              <button
                type="button"
                onClick={() => {
                  setMode('verify');
                  setErrorMsg(null);
                  setStatusMsg(null);
                }}
                className="text-xs text-[#A1A7B5] underline-offset-4 hover:text-[#F4F5F8] hover:underline cursor-pointer"
              >
                Have a verification code?
              </button>
            ) : null}
          </div>

          {errorMsg ? (
            <p role="alert" className="text-xs text-[#F87171]">
              {errorMsg}
            </p>
          ) : null}
          {statusMsg ? (
            <p role="status" className="text-xs text-[#86EFAC]">
              {statusMsg}
            </p>
          ) : null}
        </form>
      )}
    </Surface>
  );
}
