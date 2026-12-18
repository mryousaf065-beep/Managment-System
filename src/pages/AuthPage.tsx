import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  RefreshCw,
  LogOut,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  Loader2,
  ShieldCheck,
  FileCheck2,
  BellRing,
  IdCard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isValidEmail } from '../lib/validation';
import {
  mergeKustDepartments,
  normalizeStudentId,
  resolveDepartmentPrefixRule,
  validateStudentIdForDepartment,
} from '../lib/studentIdConfig';
import { SearchableDepartmentSelect } from '../components/common/SearchableDepartmentSelect';
import { KustBrandMark } from '../components/public/KustBrandMark';
import { KUST_HERO_CAMPUS_URL, KustCampusImage, Tilt3DCard } from '../components/common/AcademicMotion';
import type { Department } from '../types';

const AUTH_DIGITAL_UNIVERSE_VIDEO = '/assets/aistudio/KUST_University_3D_animation_ae443e0a_2da555da.mp4';

export type AuthMode = 'login' | 'signup' | 'forgot' | 'complete_profile';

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
  if (combined.includes('auth/unauthorized-domain')) {
    const currentHost =
      typeof window !== 'undefined' && window.location?.hostname
        ? window.location.hostname
        : 'this domain';
    return `Google Sign-In is not authorized for "${currentHost}". Add "${currentHost}" in Firebase Console → Authentication → Settings → Authorized domains, then try again.`;
  }
  if (combined.includes('auth/popup-blocked')) {
    return 'Google sign-in popup was blocked and redirect could not complete in this browser context. Please allow popups for this site or open the portal in a full browser tab.';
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
      textColor: 'text-red-600',
    };
  }
  if (score === 3) {
    return {
      label: 'Fair',
      score: 3,
      barColor: 'bg-amber-500',
      textColor: 'text-amber-600',
    };
  }
  return {
    label: 'Strong',
    score: 4,
    barColor: 'bg-emerald-600',
    textColor: 'text-emerald-700',
  };
}

export function AuthPage({
  initialMode = 'login',
  departments = [],
  onBackHome,
}: {
  initialMode?: AuthMode;
  departments?: Department[];
  onBackHome: () => void;
}) {
  const {
    firebaseUser,
    profile,
    profileSyncError,
    authRedirectError,
    clearAuthRedirectError,
    signInWithGoogle,
    loginWithEmail,
    signupWithEmail,
    completeStudentProfile,
    requestPasswordReset,
    retryProfileSync,
    logout,
  } = useAuth();
  const { showToast } = useToast();

  const departmentOptions = useMemo(
    () => mergeKustDepartments(departments),
    [departments]
  );

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const prefersReducedMotion = useReducedMotion();
  const [authVideoError, setAuthVideoError] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );
  const authVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktopViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const video = authVideoRef.current;
    if (!video || authVideoError || prefersReducedMotion || !isDesktopViewport) return;
    video.defaultMuted = true;
    video.muted = true;

    const syncPlayback = () => {
      if (document.hidden) {
        video.pause();
        return;
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Fallback poster image handles environments where autoplay is restricted
        });
      }
    };

    document.addEventListener('visibilitychange', syncPlayback);
    syncPlayback();
    return () => document.removeEventListener('visibilitychange', syncPlayback);
  }, [authVideoError, prefersReducedMotion, isDesktopViewport]);

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setNotice('');
  }, [initialMode]);

  useEffect(() => {
    if (mode === 'complete_profile' && (profile || firebaseUser)) {
      setFullName(profile?.fullName || firebaseUser?.displayName || '');
      setDepartment(profile?.department || '');
      setStudentId(profile?.studentId || '');
    }
  }, [mode, profile, firebaseUser]);

  const strength = getPasswordStrength(password);
  const selectedDeptRule = useMemo(
    () => resolveDepartmentPrefixRule(department, departmentOptions),
    [department, departmentOptions]
  );

  useEffect(() => {
    if (!authRedirectError) return;
    setError(formatAuthError(authRedirectError));
    clearAuthRedirectError();
  }, [authRedirectError, clearAuthRedirectError]);

  const handleGoogleAuth = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    let redirecting = false;
    try {
      const outcome = await signInWithGoogle();
      if (outcome === 'redirect') {
        redirecting = true;
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      if (!redirecting) {
        setLoading(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (mode === 'complete_profile') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name (minimum 2 characters).');
        return;
      }
      if (!department.trim()) {
        setError('Please select your university department.');
        return;
      }
      const sidCheck = validateStudentIdForDepartment(
        studentId,
        department,
        departmentOptions
      );
      if (!sidCheck.valid) {
        setError(sidCheck.error || 'Please enter a valid Student ID.');
        return;
      }

      setLoading(true);
      try {
        await completeStudentProfile({
          fullName: fullName.trim(),
          studentId: sidCheck.normalizedId,
          department: department.trim(),
          departments: departmentOptions,
        });
        showToast(
          'Student Profile Completed',
          'Welcome to the KUST University Complaint Portal.',
          'success'
        );
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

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
      if (!department.trim()) {
        setError('Please select your department.');
        return;
      }
      const sidCheck = validateStudentIdForDepartment(
        studentId,
        department,
        departmentOptions
      );
      if (!sidCheck.valid) {
        setError(sidCheck.error || 'Please enter a valid Student ID.');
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
        await signupWithEmail(
          fullName,
          email,
          password,
          sidCheck.normalizedId,
          department.trim(),
          departmentOptions
        );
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
      <div className="min-h-screen bg-[#F4EBDD] academic-grid-bg flex items-center justify-center p-4">
        <div className="max-w-md w-full royal-glass rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 text-amber-700 border border-amber-500/25 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold font-display text-[#451322]">
              Complete Account Setup
            </h1>
            <p className="text-sm text-[#5E4D54] leading-relaxed">
              Your authentication account (
              <span className="font-semibold text-[#30252A]">
                {firebaseUser.email}
              </span>
              ) is active, but your university profile record could not finish syncing to Firestore.
            </p>
          </div>

          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 flex items-start gap-2">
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
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#641E32] text-[#FFFFFF] text-sm font-semibold hover:bg-[#4E1626] transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Retry Profile Setup
            </button>

            <button
              type="button"
              onClick={() => void logout()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-[#6E5B63] hover:text-[#30252A]"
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
    <div className="min-h-screen bg-[#F4EBDD] flex flex-col lg:flex-row">
      {/* Left Architectural Showcase Panel (Desktop Split-Screen) */}
      <aside className="hidden lg:flex lg:w-[46%] xl:w-1/2 emerald-panel relative overflow-hidden flex-col justify-between p-10 xl:p-14 text-[#F4EBDD]">
        {/* Ambient Royal Gold light accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#D4AF7F]/14 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#8C2D47]/35 blur-3xl"
        />

        {/* Crest & University Lockup */}
        <div className="relative z-10 flex items-center gap-3.5">
          <KustBrandMark className="w-11 h-11 shrink-0" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D4AF7F]">
              Kohat University of Science and Technology
            </p>
            <p className="text-sm font-bold font-display text-[#F4EBDD]">
              Complaint Management System
            </p>
          </div>
        </div>

        {/* Interactive 3D Campus Visual */}
        <div className="relative z-10 my-auto py-8 space-y-6">
          <Tilt3DCard maxTilt={5}>
            <div className="rounded-2xl p-2 bg-white/8 border border-[#D4AF7F]/25 backdrop-blur-md shadow-2xl">
              <div className="relative h-60 xl:h-72 rounded-xl overflow-hidden bg-[#2E0B15]">
                {isDesktopViewport && !prefersReducedMotion && !authVideoError ? (
                  <video
                    ref={authVideoRef}
                    src={AUTH_DIGITAL_UNIVERSE_VIDEO}
                    poster={KUST_HERO_CAMPUS_URL}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    disablePictureInPicture
                    onError={() => setAuthVideoError(true)}
                    aria-label="Digital KUST University 3D campus animation"
                    className="w-full h-full object-cover object-center pointer-events-none"
                  />
                ) : (
                  <KustCampusImage className="w-full h-full object-cover object-center" />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2E0B15]/80 via-[#481421]/15 to-transparent" />
                <div className="absolute z-10 bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D4AF7F]">
                      Official University Portal
                    </p>
                    <h2 className="text-xl font-bold font-display text-[#F4EBDD] leading-snug">
                      Academic Grievance & Governance
                    </h2>
                  </div>
                </div>
              </div>
            </div>
          </Tilt3DCard>

          <div className="grid grid-cols-1 gap-3">
            {[
              {
                icon: ShieldCheck,
                title: 'Verified Institutional Security',
                desc: 'Firebase Authentication with role-isolated student and admin access.',
              },
              {
                icon: FileCheck2,
                title: 'Documented Case Evidence',
                desc: 'Sequential KUST tracking numbers with encrypted image and PDF storage.',
              },
              {
                icon: BellRing,
                title: 'Live Resolution Tracking',
                desc: 'Instant status updates, departmental routing, and official administrative remarks.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl bg-white/7 border border-[#D4AF7F]/18 backdrop-blur-sm px-4 py-3 flex items-start gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#D4AF7F]/15 text-[#D4AF7F] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#F4EBDD] font-display">{item.title}</p>
                    <p className="text-xs text-[#E6D8CE] leading-relaxed mt-0.5">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-xs text-[#C7B2A8]">
          © {new Date().getFullYear()} Kohat University of Science & Technology · Student Affairs & Governance
        </p>
      </aside>

      {/* Right Authentication Workspace */}
      <main className="flex-1 academic-grid-bg flex flex-col justify-between p-4 sm:p-6 lg:p-10">
        {/* Top Utility Bar */}
        <div className="max-w-md w-full mx-auto flex items-center justify-between py-2">
          {mode === 'complete_profile' ? (
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5E4D54] hover:text-[#641E32] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5E4D54] hover:text-[#641E32] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to KUST Home</span>
            </button>
          )}
        </div>

        {/* Mobile Compact Campus Header Banner */}
        <div className="lg:hidden max-w-md w-full mx-auto mt-2">
          <div className="emerald-panel rounded-2xl p-3 flex items-center gap-3.5 text-[#F4EBDD]">
            <div className="w-16 h-12 rounded-xl overflow-hidden shrink-0 border border-[#D4AF7F]/25">
              <KustCampusImage className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D4AF7F] truncate">
                Kohat University of Science & Technology
              </p>
              <p className="text-sm font-bold font-display truncate">
                Complaint Management Portal
              </p>
            </div>
          </div>
        </div>

        {/* Auth Glass Card */}
        <div className="max-w-md w-full mx-auto my-auto py-5">
          <div className="royal-glass rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <KustBrandMark className="w-9 h-9 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8C6535]">
                    KUST University Portal
                  </p>
                </div>
              </div>
              <h1 className="text-2xl font-bold font-display text-[#451322]">
                {mode === 'complete_profile'
                  ? 'Complete Student Information'
                  : mode === 'login'
                  ? 'Sign in to your account'
                  : mode === 'signup'
                  ? 'Create Student Account'
                  : 'Reset your password'}
              </h1>
              <p className="text-sm text-[#5E4D54]">
                {mode === 'complete_profile'
                  ? 'Provide your official KUST Student ID and Department to activate dashboard access.'
                  : mode === 'login'
                  ? 'Access your student complaint dashboard or administrative console.'
                  : mode === 'signup'
                  ? 'New accounts automatically receive Student privileges.'
                  : 'Enter your registered email to receive a password reset link.'}
              </p>
            </div>

            {mode === 'complete_profile' && firebaseUser && (
              <div className="rounded-xl border border-[#641E32]/15 bg-[#641E32]/5 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2">
                <span className="text-[#6E5B63]">Signed in as</span>
                <span className="font-semibold text-[#30252A] truncate">
                  {profile?.email || firebaseUser.email}
                </span>
              </div>
            )}

            {(mode === 'login' || mode === 'signup') && (
              <>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#641E32]/8 border border-[#641E32]/10">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                      setNotice('');
                    }}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
                      mode === 'login'
                        ? 'bg-[#641E32] text-[#FFFFFF] shadow-xs'
                        : 'text-[#5E4D54] hover:text-[#30252A]'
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
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
                      mode === 'signup'
                        ? 'bg-[#641E32] text-[#FFFFFF] shadow-xs'
                        : 'text-[#5E4D54] hover:text-[#30252A]'
                    }`}
                  >
                    Student Sign Up
                  </button>
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleGoogleAuth()}
                  className="w-full inline-flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl border border-[#641E32]/18 bg-white/85 text-sm font-semibold text-[#30252A] hover:bg-white transition-colors disabled:opacity-50"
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
                  <div className="border-t border-[#641E32]/12 w-full" />
                  <span className="px-3 text-xs text-[#6E5B63] whitespace-nowrap">
                    or with email
                  </span>
                  <div className="border-t border-[#641E32]/12 w-full" />
                </div>
              </>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 flex items-start gap-2 leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700 flex items-start gap-2 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{notice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {(mode === 'signup' || mode === 'complete_profile') && (
                <>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#30252A]">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ayesha Khan"
                      autoComplete="name"
                      className="w-full rounded-xl border px-3.5 py-2.5 text-sm royal-input"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="kust-signup-department"
                      className="block text-xs font-semibold text-[#30252A]"
                    >
                      Department <span className="text-red-500">*</span>
                    </label>
                    <SearchableDepartmentSelect
                      id="kust-signup-department"
                      departments={departmentOptions}
                      value={department}
                      onChange={(nextDept) => {
                        setDepartment(nextDept);
                        if (error) setError('');
                      }}
                      placeholder="Search and select department…"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-semibold text-[#30252A]">
                        Student ID <span className="text-red-500">*</span>
                      </label>
                      {selectedDeptRule && (
                        <span className="text-[11px] font-mono text-[#8C6535]">
                          Prefix: {selectedDeptRule.prefixes.join(' / ')}
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <IdCard className="w-4 h-4 text-[#8C6535] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={studentId}
                        onChange={(e) => {
                          setStudentId(normalizeStudentId(e.target.value));
                          if (error) setError('');
                        }}
                        placeholder={selectedDeptRule ? selectedDeptRule.exampleId : 'DS120262049'}
                        className="w-full rounded-xl border pl-10 pr-3.5 py-2.5 text-sm font-mono uppercase royal-input"
                      />
                    </div>
                    <p className="text-[11px] text-[#6E5B63]">
                      {selectedDeptRule
                        ? `Example for ${selectedDeptRule.name}: ${selectedDeptRule.exampleId}`
                        : 'Select your department first, then enter your university registration ID.'}
                    </p>
                  </div>
                </>
              )}

              {mode !== 'complete_profile' && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#30252A]">
                    Email Address {mode === 'signup' && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@kust.edu.pk"
                    autoComplete="email"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm royal-input"
                  />
                </div>
              )}

              {(mode === 'login' || mode === 'signup') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-[#30252A]">
                      Password {mode === 'signup' && <span className="text-red-500">*</span>}
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('forgot');
                          setError('');
                          setNotice('');
                        }}
                        className="text-xs text-[#641E32] hover:underline font-semibold"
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
                      className="w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm royal-input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E5B63] hover:text-[#641E32] p-1"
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
                                : 'bg-[#641E32]/15'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#6E5B63]">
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
                  <label className="block text-xs font-semibold text-[#30252A]">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-sm royal-input"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#641E32] text-[#FFFFFF] text-sm font-semibold hover:bg-[#4E1626] transition-colors disabled:opacity-50 shadow-sm"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
                <span>
                  {loading
                    ? mode === 'complete_profile'
                      ? 'Saving Student Information…'
                      : mode === 'login'
                      ? 'Signing In…'
                      : mode === 'signup'
                      ? 'Creating Account…'
                      : 'Sending Reset Email…'
                    : mode === 'complete_profile'
                    ? 'Save & Continue to Dashboard'
                    : mode === 'login'
                    ? 'Sign In'
                    : mode === 'signup'
                    ? 'Create Account'
                    : 'Send Reset Email'}
                </span>
              </button>

              {mode === 'complete_profile' && (
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#5E4D54] hover:underline pt-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out and use another account
                </button>
              )}

              {mode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setNotice('');
                  }}
                  className="w-full text-center text-xs font-medium text-[#5E4D54] hover:underline pt-1"
                >
                  Return to Sign In
                </button>
              )}
            </form>
          </div>
        </div>

        <p className="text-center text-xs text-[#6E5B63] py-2">
          KUST University Complaint Management System · Secured by Firebase Authentication
        </p>
      </main>
    </div>
  );
}
