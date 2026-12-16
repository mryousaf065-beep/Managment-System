import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  RefreshCw,
  LogOut,
  AlertCircle,
  CheckCircle2,
  Sun,
  Moon,
  ShieldAlert,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { isValidEmail } from '../lib/validation';
import { KustBrandMark } from '../components/public/KustBrandMark';

export type AuthMode = 'login' | 'signup' | 'forgot';

export function formatAuthError(err: unknown): string {
  const code =
    typeof (err as { code?: unknown })?.code === 'string'
      ? (err as { code: string }).code
      : '';
  const raw = err instanceof Error ? err.message : String(err);
  const combined = `${code} ${raw}`;

  if (
    combined.includes('auth/operation-not-allowed') ||
    combined.includes('OPERATION_NOT_ALLOWED') ||
    combined.includes('PASSWORD_LOGIN_DISABLED')
  ) {
    return 'Email/Password sign-in is disabled on Firebase project zinc-iris-sg33w. Enable the Email/Password provider in Firebase Console → Authentication → Sign-in method, or use Continue with Google.';
  }
  if (combined.includes('auth/email-already-in-use')) {
    return 'An account with this email address already exists. Please sign in or reset your password.';
  }
  if (combined.includes('auth/account-exists-with-different-credential')) {
    return 'An account with this email already exists using a different sign-in method. Please sign in with that provider.';
  }
  if (
    combined.includes('auth/invalid-credential') ||
    combined.includes('auth/invalid-login-credentials') ||
    combined.includes('auth/wrong-password') ||
    combined.includes('auth/user-not-found')
  ) {
    return 'Invalid email address or password. Please check your credentials and try again.';
  }
  if (combined.includes('auth/invalid-email')) {
    return 'Please enter a valid email address format.';
  }
  if (combined.includes('auth/missing-password')) {
    return 'Please enter your password.';
  }
  if (combined.includes('auth/user-disabled')) {
    return 'This account has been disabled by administration.';
  }
  if (combined.includes('auth/weak-password')) {
    return 'Password is too weak. Please use at least 8 characters including letters and numbers.';
  }
  if (combined.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in popup was closed before completion.';
  }
  if (combined.includes('auth/popup-blocked')) {
    return 'Google sign-in popup was blocked by your browser. Allow popups for this site and try again.';
  }
  if (combined.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a few minutes before trying again.';
  }
  if (combined.includes('auth/network-request-failed')) {
    return 'Network connection error. Please check your internet connection and try again.';
  }
  return raw.replace('Firebase: ', '');
}

function getPasswordStrength(password: string): {
  label: 'Weak' | 'Fair' | 'Strong';
  score: number;
  barColor: string;
  textColor: string;
} {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (password.length < 8 || score <= 2) {
    return {
      label: 'Weak',
      score: Math.max(1, Math.min(2, score)),
      barColor: 'bg-red-500',
      textColor: 'text-red-600 dark:text-red-400',
    };
  }
  if (score === 3) {
    return {
      label: 'Fair',
      score: 3,
      barColor: 'bg-amber-500',
      textColor: 'text-amber-600 dark:text-amber-400',
    };
  }
  return {
    label: 'Strong',
    score: 4,
    barColor: 'bg-emerald-600',
    textColor: 'text-emerald-600 dark:text-emerald-400',
  };
}

export function AuthPage({
  initialMode = 'login',
  onBackHome,
}: {
  initialMode?: AuthMode;
  onBackHome: () => void;
}) {
  const {
    firebaseUser,
    profileSyncError,
    signInWithGoogle,
    loginWithEmail,
    signupWithEmail,
    requestPasswordReset,
    retryProfileSync,
    logout,
  } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setNotice('');
  }, [initialMode]);

  const strength = getPasswordStrength(password);

  const handleGoogleAuth = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setLoading(true);
      try {
        await requestPasswordReset(email);
        setNotice(
          'Password reset email sent. Check your inbox (and spam folder) for the Firebase reset link.'
        );
        showToast('Reset Email Sent', 'Check your inbox for password recovery instructions.', 'success');
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name (minimum 2 characters).');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        setError('Password should contain at least one letter and one number.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Password and confirmation do not match.');
        return;
      }
      setLoading(true);
      try {
        await signupWithEmail(fullName, email, password);
        showToast(
          'Registration Successful',
          'Welcome to KUST University Complaint Portal.',
          'success'
        );
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      await loginWithEmail(email, password);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  // Safe recovery state if Firebase Auth succeeded but Firestore user document creation failed
  if (firebaseUser && profileSyncError) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Complete Account Setup
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Your authentication account (<span className="font-semibold text-slate-900 dark:text-slate-100">{firebaseUser.email}</span>) is active, but your university profile record could not finish syncing to Firestore.
            </p>
          </div>

          <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error || profileSyncError}</span>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                setLoading(true);
                setError('');
                try {
                  await retryProfileSync();
                  showToast('Profile Synced', 'Redirecting to your dashboard.', 'success');
                } catch (err) {
                  setError(formatAuthError(err));
                } finally {
                  setLoading(false);
                }
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-sm font-medium hover:bg-[#173A66] dark:hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Retry Profile Setup
            </button>

            <button
              type="button"
              onClick={() => void logout()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out and return to login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-md w-full mx-auto flex items-center justify-between py-2">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to KUST Home
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      <div className="max-w-md w-full mx-auto my-auto py-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <KustBrandMark className="w-8 h-8" />
              <p className="text-xs font-semibold text-[#0F294A] dark:text-blue-400">
                KUST University Portal
              </p>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {mode === 'login'
                ? 'Sign in to your account'
                : mode === 'signup'
                ? 'Create Student Account'
                : 'Reset your password'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {mode === 'login'
                ? 'Access your student complaint dashboard or administrative console.'
                : mode === 'signup'
                ? 'New accounts automatically receive Student privileges.'
                : 'Enter your registered email to receive a password reset link.'}
            </p>
          </div>

          {mode !== 'forgot' && (
            <>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setNotice('');
                  }}
                  className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${
                    mode === 'login'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                    setNotice('');
                  }}
                  className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${
                    mode === 'signup'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Student Sign Up
                </button>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => void handleGoogleAuth()}
                className="w-full inline-flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                ) : (
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                )}
                <span>Continue with Google</span>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
                <span className="bg-white dark:bg-slate-900 px-3 text-xs text-slate-400 whitespace-nowrap">
                  or with email
                </span>
                <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
              </div>
            </>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300 flex items-start gap-2 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ayesha Khan"
                  autoComplete="name"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@kust.edu.pk"
                autoComplete="email"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
              />
            </div>

            {mode !== 'forgot' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setNotice('');
                      }}
                      className="text-xs text-[#0F294A] dark:text-blue-400 hover:underline font-medium"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {mode === 'signup' && password.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((idx) => (
                        <div
                          key={idx}
                          className={`h-1 rounded-full transition-colors ${
                            idx <= strength.score
                              ? strength.barColor
                              : 'bg-slate-200 dark:bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">
                        Use 8+ chars with letters & numbers
                      </span>
                      <span className={`font-semibold ${strength.textColor}`}>{strength.label}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-sm font-semibold hover:bg-[#173A66] dark:hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
              <span>
                {loading
                  ? mode === 'login'
                    ? 'Signing In…'
                    : mode === 'signup'
                    ? 'Creating Account…'
                    : 'Sending Reset Email…'
                  : mode === 'login'
                  ? 'Sign In'
                  : mode === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Email'}
              </span>
            </button>

            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setNotice('');
                }}
                className="w-full text-center text-xs font-medium text-slate-600 dark:text-slate-400 hover:underline pt-1"
              >
                Return to Sign In
              </button>
            )}
          </form>
        </div>
      </div>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400 py-2">
        KUST University Complaint Management System · Secured by Firebase Authentication
      </p>
    </div>
  );
}
