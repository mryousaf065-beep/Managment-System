import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Trash2,
  Save,
  Lock,
  Building2,
  Mail,
  Phone,
  IdCard,
  User,
  Upload,
  X,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { updateProfile } from 'firebase/auth';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { auth } from '../../lib/firebase';
import { validateProfileImageFile } from '../../lib/validation';
import {
  updateOwnProfile,
  uploadProfilePicture,
  removeProfilePictureFile,
  verifyImageUrlLoadable,
} from '../../services/firestoreService';
import { AvatarInitials, RoleText, AccountStatusText } from './StatusBadge';
import type { Department, UserProfile } from '../../types';

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ProfileView({ departments }: { departments: Department[] }) {
  const { profile, firebaseUser, changePassword, resendVerificationEmail, checkVerificationStatus } =
    useAuth();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadAbortRef = useRef<AbortController | null>(null);

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [department, setDepartment] = useState(profile?.department || '');
  const [studentId, setStudentId] = useState(profile?.studentId || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || '');
  const [photoStorageProvider, setPhotoStorageProvider] = useState<
    NonNullable<UserProfile['photoStorageProvider']>
  >(profile?.photoStorageProvider || '');
  const [photoStoragePath, setPhotoStoragePath] = useState(profile?.photoStoragePath || '');
  const [saving, setSaving] = useState(false);

  const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string>('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [removingAvatar, setRemovingAvatar] = useState(false);
  const [avatarProgress, setAvatarProgress] = useState(0);
  const [avatarStatusText, setAvatarStatusText] = useState('');
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarSuccess, setAvatarSuccess] = useState<string | null>(null);

  const [verifyingEmail, setVerifyingEmail] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPwd, setUpdatingPwd] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.fullName || '');
    setDepartment(profile.department || '');
    setStudentId(profile.studentId || '');
    setPhone(profile.phone || '');
    setPhotoURL(profile.photoURL || '');
    setPhotoStorageProvider(profile.photoStorageProvider || '');
    setPhotoStoragePath(profile.photoStoragePath || '');
  }, [profile]);

  useEffect(() => {
    return () => {
      if (pendingPreviewUrl) {
        URL.revokeObjectURL(pendingPreviewUrl);
      }
    };
  }, [pendingPreviewUrl]);

  if (!profile) return null;

  const isPasswordAccount = firebaseUser?.providerData.some((p) => p.providerId === 'password');
  const isEmailVerified = Boolean(firebaseUser?.emailVerified);

  const clearPendingAvatar = () => {
    if (pendingPreviewUrl) {
      URL.revokeObjectURL(pendingPreviewUrl);
    }
    setPendingAvatarFile(null);
    setPendingPreviewUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAvatarFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarError(null);
    setAvatarSuccess(null);

    const validationError = validateProfileImageFile(file);
    if (validationError) {
      setAvatarError(validationError);
      showToast('Invalid Image', validationError, 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (pendingPreviewUrl) {
      URL.revokeObjectURL(pendingPreviewUrl);
    }
    const previewObjectUrl = URL.createObjectURL(file);
    setPendingAvatarFile(file);
    setPendingPreviewUrl(previewObjectUrl);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const hasExistingAvatar = Boolean(
    (photoStorageProvider === 'supabase' && photoStoragePath) || photoURL
  );

  const handleConfirmAvatarUpload = async () => {
    if (!pendingAvatarFile || uploadingAvatar) return;

    const fileToUpload = pendingAvatarFile;
    const previousStoragePath = profile.photoStoragePath || photoStoragePath;
    const controller = new AbortController();
    uploadAbortRef.current = controller;

    setAvatarError(null);
    setAvatarSuccess(null);
    setUploadingAvatar(true);
    setAvatarProgress(0);
    setAvatarStatusText('Uploading image to Supabase Storage…');

    let uploadedPath = '';
    try {
      // 1. Upload to private Supabase Storage bucket `profile-pictures/{uid}/{uniqueFileName}`
      // 2. Obtain short-lived signed URL for verification & display (never saved to Firestore)
      const uploaded = await uploadProfilePicture(profile.uid, fileToUpload, {
        signal: controller.signal,
        onProgress: (pct) => {
          setAvatarProgress(pct);
        },
      });
      uploadedPath = uploaded.path;

      // 3. Verify signed image preview loads cleanly before committing metadata
      setAvatarStatusText('Verifying private image preview…');
      const newImageLoaded = await verifyImageUrlLoadable(uploaded.signedUrl);
      if (!newImageLoaded) {
        await removeProfilePictureFile(uploadedPath, profile.uid);
        throw new Error(
          'Uploaded image could not be loaded via signed URL. Confirm Supabase Third-Party Auth and RLS policies are configured.'
        );
      }

      // 4. Persist Supabase storage path metadata in Firestore (no temporary signed URL stored)
      setAvatarStatusText('Saving profile picture metadata to your account…');
      try {
        await updateOwnProfile(profile.uid, profile, {
          fullName: fullName.trim() || profile.fullName,
          department,
          studentId,
          phone,
          photoURL: '',
          photoStorageProvider: 'supabase',
          photoStoragePath: uploadedPath,
          updatePhotoTimestamp: true,
        });
      } catch (firestoreErr) {
        await removeProfilePictureFile(uploadedPath, profile.uid);
        throw firestoreErr;
      }

      setPhotoURL('');
      setPhotoStorageProvider('supabase');
      setPhotoStoragePath(uploadedPath);

      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: '' }).catch((authErr) => {
          console.warn('Non-blocking Firebase Auth photoURL sync notice:', authErr);
        });
      }

      // 5. Delete old Supabase profile picture ONLY after upload + verification + Firestore succeed
      if (previousStoragePath && previousStoragePath !== uploadedPath) {
        await removeProfilePictureFile(previousStoragePath, profile.uid);
      }

      clearPendingAvatar();
      setAvatarSuccess('Your profile picture has been updated securely in Supabase Storage.');
      showToast('Profile Photo Updated', 'Your new profile picture has been saved.', 'success');
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to upload profile picture. Please try again.';
      setAvatarError(msg);
      showToast('Upload Failed', msg, 'error');
    } finally {
      uploadAbortRef.current = null;
      setUploadingAvatar(false);
      setAvatarProgress(0);
      setAvatarStatusText('');
    }
  };

  const handleRemoveAvatar = async () => {
    if (removingAvatar || uploadingAvatar) return;
    const previousStoragePath = profile.photoStoragePath || photoStoragePath;

    setAvatarError(null);
    setAvatarSuccess(null);
    setRemovingAvatar(true);
    try {
      await updateOwnProfile(profile.uid, profile, {
        fullName: fullName.trim() || profile.fullName,
        department,
        studentId,
        phone,
        photoURL: '',
        photoStorageProvider: '',
        photoStoragePath: '',
        updatePhotoTimestamp: true,
      });

      setPhotoURL('');
      setPhotoStorageProvider('');
      setPhotoStoragePath('');

      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: '' }).catch((authErr) => {
          console.warn('Non-blocking Firebase Auth photoURL clear failed:', authErr);
        });
      }

      if (previousStoragePath) {
        await removeProfilePictureFile(previousStoragePath, profile.uid);
      }

      clearPendingAvatar();
      setAvatarSuccess('Profile picture removed. Reverted to institutional initials.');
      showToast('Avatar Removed', 'Reverted to institutional monogram.', 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not remove avatar.';
      setAvatarError(msg);
      showToast('Update Failed', msg, 'error');
    } finally {
      setRemovingAvatar(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Validation Error', 'Full name must be at least 2 characters.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateOwnProfile(profile.uid, profile, {
        fullName: fullName.trim(),
        department,
        studentId,
        phone,
        photoURL,
        photoStorageProvider,
        photoStoragePath,
      });
      showToast('Profile Saved', 'Your account details have been updated.', 'success');
    } catch (err: unknown) {
      showToast('Save Failed', err instanceof Error ? err.message : 'Could not save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast('Weak Password', 'New password must be at least 8 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Mismatch', 'New password and confirmation do not match.', 'error');
      return;
    }
    setUpdatingPwd(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password Updated', 'Your password has been changed securely.', 'success');
    } catch (err: unknown) {
      showToast(
        'Password Update Failed',
        err instanceof Error ? err.message : 'Please verify your current password.',
        'error'
      );
    } finally {
      setUpdatingPwd(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">My Profile</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Manage your KUST University identity, contact details, and security credentials.
        </p>
      </div>

      {/* Account Overview & Avatar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <AvatarInitials
              name={profile.fullName}
              photoURL={photoURL}
              photoStorageProvider={photoStorageProvider}
              photoStoragePath={photoStoragePath}
              size="lg"
            />
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {profile.fullName}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                <span>{profile.email}</span>
                <span>·</span>
                <RoleText role={profile.role} />
                <span>·</span>
                <AccountStatusText status={profile.accountStatus} />
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Accepted formats: JPG, JPEG, PNG, WEBP · Max 5 MB
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={handleAvatarFileSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingAvatar || removingAvatar}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              <Camera className="w-4 h-4" />
              {hasExistingAvatar ? 'Change Photo' : 'Upload Photo'}
            </button>
            {hasExistingAvatar && (
              <button
                type="button"
                disabled={uploadingAvatar || removingAvatar}
                onClick={handleRemoveAvatar}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors disabled:opacity-50"
              >
                {removingAvatar ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                {removingAvatar ? 'Removing…' : 'Remove'}
              </button>
            )}
          </div>
        </div>

        {/* Image Preview Before Upload */}
        {pendingAvatarFile && pendingPreviewUrl && (
          <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/20 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={pendingPreviewUrl}
                  alt="Selected profile picture preview"
                  className="w-16 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-white dark:bg-slate-900"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Preview New Profile Picture
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">
                    {pendingAvatarFile.name} · {formatFileSize(pendingAvatarFile.size)}
                  </p>
                  <p className="text-[11px] text-blue-700 dark:text-blue-400 mt-0.5">
                    {uploadingAvatar
                      ? avatarStatusText || `Uploading (${avatarProgress}%)…`
                      : 'Review your preview and click Upload Picture to save.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (uploadingAvatar) {
                      uploadAbortRef.current?.abort();
                    } else {
                      clearPendingAvatar();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  {uploadingAvatar ? 'Cancel Upload' : 'Cancel'}
                </button>
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={handleConfirmAvatarUpload}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173A66] dark:hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {uploadingAvatar ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {uploadingAvatar ? `Uploading ${avatarProgress}%…` : 'Upload Picture'}
                </button>
              </div>
            </div>

            {uploadingAvatar && (
              <div className="space-y-1">
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-[#0F294A] dark:bg-blue-500 transition-all duration-150"
                    style={{ width: `${avatarProgress}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                  <span>{avatarStatusText}</span>
                  <span>{avatarProgress}%</span>
                </div>
              </div>
            )}
          </div>
        )}

        {avatarError && (
          <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-0.5">
              <p className="font-semibold">Profile Picture Upload Failed</p>
              <p className="leading-relaxed">{avatarError}</p>
            </div>
            <button
              type="button"
              onClick={() => setAvatarError(null)}
              className="text-red-500 hover:text-red-700 dark:hover:text-red-200"
              aria-label="Dismiss error"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {avatarSuccess && (
          <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 p-3 flex items-start gap-2.5 text-xs text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="flex-1 font-medium">{avatarSuccess}</p>
            <button
              type="button"
              onClick={() => setAvatarSuccess(null)}
              className="text-emerald-600 hover:text-emerald-800 dark:hover:text-emerald-200"
              aria-label="Dismiss notice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Personal & Academic Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                University Email
              </label>
              <input
                type="email"
                disabled
                value={profile.email}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/60 px-3 py-2 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <IdCard className="w-3.5 h-3.5" />
                {profile.role === 'student' ? 'Student Registration ID' : 'Staff / Admin ID'}
              </label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. KUST-CS-2024-041"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                Contact Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 0000000"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-sm font-medium hover:bg-[#173A66] dark:hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>

        {/* Password & Account Info */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Account Metadata
            </h3>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">User UID</dt>
                <dd className="font-mono text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
                  {profile.uid}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Member Since</dt>
                <dd className="tabular-nums text-slate-800 dark:text-slate-200">
                  {profile.createdAt ? profile.createdAt.toLocaleDateString() : '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Email Status</dt>
                <dd
                  className={`font-medium ${
                    isEmailVerified
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {isEmailVerified ? 'Verified' : 'Pending verification'}
                </dd>
              </div>
            </dl>
            {!isEmailVerified && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={verifyingEmail}
                  onClick={async () => {
                    setVerifyingEmail(true);
                    try {
                      await resendVerificationEmail();
                      showToast('Email Sent', 'Check your inbox for the verification link.', 'success');
                    } catch (err: unknown) {
                      showToast(
                        'Request Failed',
                        err instanceof Error ? err.message : 'Unable to send verification email.',
                        'error'
                      );
                    } finally {
                      setVerifyingEmail(false);
                    }
                  }}
                  className="text-xs font-medium text-[#0F294A] dark:text-blue-400 hover:underline"
                >
                  Send verification link
                </button>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <button
                  type="button"
                  disabled={verifyingEmail}
                  onClick={async () => {
                    setVerifyingEmail(true);
                    try {
                      const ok = await checkVerificationStatus();
                      showToast(
                        ok ? 'Email Verified' : 'Not Verified Yet',
                        ok
                          ? 'Your email address is now verified.'
                          : 'Click the verification link in your inbox first.',
                        ok ? 'success' : 'info'
                      );
                    } finally {
                      setVerifyingEmail(false);
                    }
                  }}
                  className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:underline"
                >
                  Refresh status
                </button>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Password Management
              </h3>
            </div>
            {isPasswordAccount ? (
              <form onSubmit={handlePasswordChange} className="space-y-3">
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={updatingPwd}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
                >
                  {updatingPwd ? 'Updating…' : 'Update Password'}
                </button>
              </form>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                This account signs in through Google Authentication. Password settings are managed via your Google Account.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
