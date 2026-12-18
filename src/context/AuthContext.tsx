import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  auth,
  authPersistenceReady,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  completeStudentRegistrationProfile,
  ensureUserProfile,
  seedInitialUniversityData,
} from '../services/firestoreService';
import { validateStudentIdForDepartment } from '../lib/studentIdConfig';
import type { Department, StudentVerificationStatus, UserProfile } from '../types';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  authReady: boolean;
  profileSyncError: string | null;
  authRedirectError: unknown | null;
  clearAuthRedirectError: () => void;
  signInWithGoogle: () => Promise<'popup' | 'redirect' | 'cancelled'>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (
    fullName: string,
    email: string,
    password: string,
    studentId: string,
    department: string,
    departments?: Department[]
  ) => Promise<void>;
  completeStudentProfile: (input: {
    fullName: string;
    studentId: string;
    department: string;
    departments?: Department[];
  }) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  checkVerificationStatus: () => Promise<boolean>;
  retryProfileSync: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileSyncError, setProfileSyncError] = useState<string | null>(null);
  const [authRedirectError, setAuthRedirectError] = useState<unknown | null>(null);

  const clearAuthRedirectError = useCallback(() => {
    setAuthRedirectError(null);
  }, []);

  // Deduplicate concurrent profile initialization calls and preserve signup student details across onAuthStateChanged
  const pendingSignupRef = useRef<{
    email: string;
    fullName: string;
    studentId: string;
    department: string;
    departments?: Department[];
  } | null>(null);
  const inFlightSyncRef = useRef<Map<string, Promise<UserProfile>>>(new Map());

  const syncUserAccount = useCallback(
    async (
      user: FirebaseUser,
      override?: {
        fullName?: string;
        studentId?: string;
        department?: string;
        departments?: Department[];
      }
    ) => {
      const existingPromise = inFlightSyncRef.current.get(user.uid);
      if (existingPromise) {
        return existingPromise;
      }

      const matchedPending =
        pendingSignupRef.current &&
        user.email &&
        pendingSignupRef.current.email === user.email.toLowerCase()
          ? pendingSignupRef.current
          : null;

      const effectiveDetails = {
        fullName: override?.fullName?.trim() || matchedPending?.fullName,
        studentId: override?.studentId?.trim() || matchedPending?.studentId,
        department: override?.department?.trim() || matchedPending?.department,
        departments: override?.departments || matchedPending?.departments,
      };

      const run = (async () => {
        setProfileSyncError(null);
        const ensured = await ensureUserProfile(user, effectiveDetails);
        setProfile(ensured);
        if (ensured.role === 'admin' || ensured.role === 'super_admin') {
          const seedFlagKey = `kust_seed_checked_${ensured.uid}`;
          const alreadyChecked =
            typeof sessionStorage !== 'undefined' && sessionStorage.getItem(seedFlagKey) === '1';
          if (!alreadyChecked) {
            await seedInitialUniversityData(ensured.uid);
            if (typeof sessionStorage !== 'undefined') {
              sessionStorage.setItem(seedFlagKey, '1');
            }
          }
        }
        if (matchedPending) {
          pendingSignupRef.current = null;
        }
        return ensured;
      })();

      inFlightSyncRef.current.set(user.uid, run);
      try {
        return await run;
      } finally {
        inFlightSyncRef.current.delete(user.uid);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    let unsubAuth: (() => void) | undefined;

    const initAuth = async () => {
      await authPersistenceReady;
      if (!active) return;

      // Resolve any returning Google OAuth redirect BEFORE registering the auth gate
      try {
        const redirectResult = await getRedirectResult(auth);
        if (!active) return;
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('kust_google_redirect_pending');
        }
        if (redirectResult?.user) {
          setFirebaseUser(redirectResult.user);
          try {
            await syncUserAccount(redirectResult.user);
          } catch (syncErr) {
            if (active) {
              const message =
                syncErr instanceof Error
                  ? syncErr.message
                  : 'Unable to initialize your Firestore user profile. Please retry.';
              console.error('Error synchronizing user profile after redirect:', syncErr);
              setProfileSyncError(message);
            }
          }
        }
      } catch (redirectErr) {
        if (!active) return;
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('kust_google_redirect_pending');
        }
        const code =
          typeof (redirectErr as { code?: unknown })?.code === 'string'
            ? (redirectErr as { code: string }).code
            : '';
        if (
          code !== 'auth/popup-closed-by-user' &&
          code !== 'auth/cancelled-popup-request' &&
          code !== 'auth/redirect-cancelled-by-user'
        ) {
          console.error('Google redirect authentication error:', redirectErr);
          setAuthRedirectError(redirectErr);
        }
      }

      if (!active) return;

      unsubAuth = onAuthStateChanged(auth, async (user) => {
        if (!active) return;
        setFirebaseUser(user);
        if (!user) {
          setProfile(null);
          setProfileSyncError(null);
          setAuthReady(true);
          return;
        }

        if (user.isAnonymous) {
          await signOut(auth).catch(() => {});
          setProfile(null);
          setProfileSyncError(null);
          setAuthReady(true);
          return;
        }

        try {
          await syncUserAccount(user);
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : 'Unable to initialize your Firestore user profile. Please retry.';
          console.error('Error synchronizing user profile:', err);
          setProfileSyncError(message);
        } finally {
          setAuthReady(true);
        }
      });
    };

    void initAuth();

    return () => {
      active = false;
      if (unsubAuth) unsubAuth();
    };
  }, [syncUserAccount]);

  // Keep live Firestore profile listener attached whenever user profile is ready (including after retryProfileSync)
  const activeUid = firebaseUser?.uid || null;
  const hasProfile = Boolean(profile);
  useEffect(() => {
    if (!activeUid || !hasProfile) return;
    const unsubProfile = onSnapshot(
      doc(db, 'users', activeUid),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          const role = d.role || 'student';
          setProfile({
            uid: String(d.uid || activeUid),
            fullName: String(d.fullName || ''),
            email: String(d.email || ''),
            role,
            department: String(d.department || ''),
            studentId: String(d.studentId || ''),
            studentVerificationStatus:
              (d.studentVerificationStatus as StudentVerificationStatus) ||
              (role === 'student' ? 'unverified' : undefined),
            phone: String(d.phone || ''),
            accountStatus: d.accountStatus || 'active',
            createdAt: d.createdAt?.toDate ? d.createdAt.toDate() : null,
            updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate() : null,
            deletedAt: d.deletedAt?.toDate ? d.deletedAt.toDate() : null,
            deletedBy: String(d.deletedBy || ''),
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${activeUid}`)
    );
    return () => unsubProfile();
  }, [activeUid, hasProfile]);

  const signInWithGoogle = async (): Promise<'popup' | 'redirect' | 'cancelled'> => {
    setProfileSyncError(null);
    setAuthRedirectError(null);
    try {
      // Invoke signInWithPopup synchronously inside click handler to preserve browser user activation
      const cred = await signInWithPopup(auth, googleProvider);
      try {
        await syncUserAccount(cred.user);
      } catch (syncErr) {
        const message =
          syncErr instanceof Error
            ? syncErr.message
            : 'Signed in, but your Firestore profile could not be loaded.';
        setProfileSyncError(message);
        throw syncErr;
      }
      return 'popup';
    } catch (err) {
      const code =
        typeof (err as { code?: unknown })?.code === 'string'
          ? (err as { code: string }).code
          : '';
      const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();

      // User closed or superseded popup — return gracefully without erroring
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        return 'cancelled';
      }

      // Browser blocked popup or popup unsupported -> automatic redirect fallback
      const shouldFallbackToRedirect =
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        (msg.includes('popup') && msg.includes('blocked'));

      if (shouldFallbackToRedirect) {
        await authPersistenceReady;
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('kust_google_redirect_pending', '1');
        }
        await signInWithRedirect(auth, googleProvider);
        return 'redirect';
      }

      throw err;
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    setProfileSyncError(null);
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    try {
      await syncUserAccount(cred.user);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Signed in, but your Firestore profile could not be loaded.';
      setProfileSyncError(message);
      throw err;
    }
  };

  const signupWithEmail = async (
    fullName: string,
    email: string,
    password: string,
    studentId: string,
    department: string,
    departments: Department[] = []
  ) => {
    setProfileSyncError(null);
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanDept = department.trim();

    const sidValidation = validateStudentIdForDepartment(studentId, cleanDept, departments);
    if (!sidValidation.valid) {
      throw new Error(sidValidation.error || 'Please enter a valid Student ID.');
    }

    pendingSignupRef.current = {
      email: cleanEmail.toLowerCase(),
      fullName: cleanName,
      studentId: sidValidation.normalizedId,
      department: cleanDept,
      departments,
    };

    let cred;
    try {
      cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    } catch (authErr) {
      pendingSignupRef.current = null;
      throw authErr;
    }

    try {
      await updateProfile(cred.user, { displayName: cleanName });
    } catch (profileErr) {
      console.warn('Could not update Firebase Auth displayName:', profileErr);
    }

    // Create Firestore student profile & atomic Student ID reservation
    try {
      await syncUserAccount(cred.user, {
        fullName: cleanName,
        studentId: sidValidation.normalizedId,
        department: cleanDept,
        departments,
      });
    } catch (err) {
      pendingSignupRef.current = null;
      const errMsg =
        err instanceof Error
          ? err.message
          : 'Saving your student profile failed.';

      // Roll back newly created Firebase Auth user if Student ID uniqueness rejected the signup
      try {
        await cred.user.delete();
        setFirebaseUser(null);
        setProfile(null);
        setProfileSyncError(null);
      } catch {
        setProfileSyncError(errMsg);
      }
      throw new Error(errMsg);
    }

    // Send verification email in background so the student can verify at their convenience
    sendEmailVerification(cred.user).catch((verifyErr) => {
      console.warn('Non-blocking email verification dispatch failed:', verifyErr);
    });
  };

  const completeStudentProfile = async (input: {
    fullName: string;
    studentId: string;
    department: string;
    departments?: Department[];
  }) => {
    if (!auth.currentUser) {
      throw new Error('Your session expired. Please sign in again.');
    }
    setProfileSyncError(null);
    const updated = await completeStudentRegistrationProfile(
      auth.currentUser.uid,
      {
        fullName: input.fullName,
        studentId: input.studentId,
        department: input.department,
      },
      input.departments || []
    );
    try {
      await updateProfile(auth.currentUser, { displayName: updated.fullName });
    } catch {
      // Non-blocking displayName sync
    }
    setProfile(updated);
  };

  const requestPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  };

  const checkVerificationStatus = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    const updated = auth.currentUser;
    setFirebaseUser(updated);
    if (updated.emailVerified) {
      await syncUserAccount(updated);
      return true;
    }
    return false;
  };

  const retryProfileSync = async () => {
    if (!auth.currentUser) {
      throw new Error('No active session found. Please sign in again.');
    }
    await syncUserAccount(auth.currentUser);
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!auth.currentUser || !auth.currentUser.email) {
      throw new Error('No authenticated email account found.');
    }
    const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
    await reauthenticateWithCredential(auth.currentUser, credential);
    await updatePassword(auth.currentUser, newPassword);
  };

  const logout = async () => {
    pendingSignupRef.current = null;
    await signOut(auth);
    setProfile(null);
    setProfileSyncError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        authReady,
        profileSyncError,
        authRedirectError,
        clearAuthRedirectError,
        signInWithGoogle,
        loginWithEmail,
        signupWithEmail,
        completeStudentProfile,
        requestPasswordReset,
        resendVerificationEmail,
        checkVerificationStatus,
        retryProfileSync,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
