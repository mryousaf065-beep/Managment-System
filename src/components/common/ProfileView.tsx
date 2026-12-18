import React, { useState, useEffect } from 'react';
import {
  Save,
  Lock,
  Building2,
  Mail,
  Phone,
  IdCard,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { updateOwnProfile } from '../../services/firestoreService';
import {
  getStudentVerificationLabel,
  mergeKustDepartments,
  normalizeStudentId,
} from '../../lib/studentIdConfig';
import { SearchableDepartmentSelect } from './SearchableDepartmentSelect';
import { AvatarInitials, RoleText, AccountStatusText } from './StatusBadge';
import type { Department } from '../../types';

export function ProfileView({ departments }: { departments: Department[] }) {
  const { profile, firebaseUser, changePassword, resendVerificationEmail, checkVerificationStatus } =
    useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [department, setDepartment] = useState(profile?.department || '');
  const [studentId, setStudentId] = useState(profile?.studentId || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [saving, setSaving] = useState(false);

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
  }, [profile]);

  if (!profile) return null;

  const mergedDepartments = mergeKustDepartments(departments);
  const isPasswordAccount = firebaseUser?.providerData.some((p) => p.providerId === 'password');
  const isEmailVerified = Boolean(firebaseUser?.emailVerified);
  const isStudentLocked = profile.role === 'student' && Boolean(profile.studentId.trim());
  const verificationInfo = getStudentVerificationLabel(profile.studentVerificationStatus);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Validation Error', 'Full name must be at least 2 characters.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateOwnProfile(
        profile.uid,
        profile,
        {
          fullName: fullName.trim(),
          department,
          studentId,
          phone,
        },
        mergedDepartments
      );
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
        <h1 className="text-2xl font-bold font-display text-[#451322]">
          My Profile
        </h1>
        <p className="text-sm text-[#5E4D54] mt-1">
          Manage your KUST University identity, contact details, and security credentials.
        </p>
      </div>

      {/* Account Overview & Initials Avatar (No profile photo uploads) */}
      <div className="emerald-panel rounded-2xl p-6 text-[#F4EBDD]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <AvatarInitials name={profile.fullName} size="lg" />
            <div className="min-w-0">
              <h2 className="text-lg font-bold font-display text-[#F4EBDD] truncate">
                {profile.fullName}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#E6D8CE] mt-1">
                <span className="truncate">{profile.email}</span>
                <span>·</span>
                <span className="text-[#D4AF7F] font-semibold">
                  {profile.role === 'super_admin'
                    ? 'Super Admin'
                    : profile.role === 'admin'
                    ? 'Administrator'
                    : 'Student'}
                </span>
                <span>·</span>
                <AccountStatusText status={profile.accountStatus} />
              </div>
              {(profile.department || profile.studentId) && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#C7B2A8] mt-1">
                  {profile.department && <span>{profile.department}</span>}
                  {profile.department && profile.studentId && <span>·</span>}
                  {profile.studentId && <span className="font-mono text-[#D4AF7F]">{profile.studentId}</span>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-2 royal-glass rounded-2xl p-6 space-y-4"
        >
          <h3 className="text-base font-bold font-display text-[#451322]">
            Personal & Academic Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#30252A] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#8C6535]" />
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#30252A] flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#8C6535]" />
                University Email
              </label>
              <input
                type="email"
                disabled
                value={profile.email}
                className="w-full rounded-xl border border-[#641E32]/12 bg-[#641E32]/5 px-3 py-2 text-sm text-[#6E5B63] cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#30252A] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#8C6535]" />
                Department
              </label>
              <SearchableDepartmentSelect
                departments={mergedDepartments}
                value={department}
                onChange={setDepartment}
                disabled={isStudentLocked}
                placeholder="Select department"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#30252A] flex items-center gap-1.5">
                <IdCard className="w-3.5 h-3.5 text-[#8C6535]" />
                {profile.role === 'student' ? 'Student Registration ID' : 'Staff / Admin ID'}
              </label>
              <input
                type="text"
                disabled={isStudentLocked}
                value={studentId}
                onChange={(e) => setStudentId(normalizeStudentId(e.target.value))}
                placeholder="e.g. DS120262049"
                className={`w-full rounded-xl border px-3 py-2 text-sm font-mono uppercase royal-input ${
                  isStudentLocked ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              />
              {isStudentLocked && (
                <p className="text-[11px] text-[#6E5B63]">
                  Student ID & Department are locked after registration. Contact Administration for corrections.
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-[#30252A] flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#8C6535]" />
                Contact Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 0000000"
                className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#641E32] text-[#FFFFFF] text-sm font-semibold hover:bg-[#4E1626] transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>

        {/* Password & Account Info */}
        <div className="space-y-6">
          <div className="royal-glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold font-display text-[#451322]">
                Account Metadata
              </h3>
              <RoleText role={profile.role} />
            </div>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[#6E5B63]">User UID</dt>
                <dd className="font-mono text-[#30252A] truncate max-w-[150px]">
                  {profile.uid}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6E5B63]">Member Since</dt>
                <dd className="tabular-nums text-[#30252A]">
                  {profile.createdAt ? profile.createdAt.toLocaleDateString() : '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6E5B63]">Email Status</dt>
                <dd
                  className={`font-semibold ${
                    isEmailVerified
                      ? 'text-emerald-700'
                      : 'text-amber-600'
                  }`}
                >
                  {isEmailVerified ? 'Verified' : 'Pending verification'}
                </dd>
              </div>
              {profile.role === 'student' && (
                <div className="flex justify-between gap-2">
                  <dt className="text-[#6E5B63]">ID Verification</dt>
                  <dd className={`font-semibold ${verificationInfo.cls}`}>
                    {verificationInfo.label}
                  </dd>
                </div>
              )}
            </dl>
            {!isEmailVerified && (
              <div className="pt-2 border-t border-[#641E32]/10 flex flex-wrap gap-2">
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
                  className="text-xs font-semibold text-[#641E32] hover:underline"
                >
                  Send verification link
                </button>
                <span className="text-[#C7B2A8]">·</span>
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
                  className="text-xs font-medium text-[#5E4D54] hover:underline"
                >
                  Refresh status
                </button>
              </div>
            )}
          </div>

          <div className="royal-glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#8C6535]" />
              <h3 className="text-sm font-bold font-display text-[#451322]">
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
                  className="w-full rounded-xl border px-3 py-2 text-xs royal-input"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  className="w-full rounded-xl border px-3 py-2 text-xs royal-input"
                />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full rounded-xl border px-3 py-2 text-xs royal-input"
                />
                <button
                  type="submit"
                  disabled={updatingPwd}
                  className="w-full px-3 py-2 rounded-xl bg-[#641E32] text-[#FFFFFF] text-xs font-semibold hover:bg-[#4E1626] transition-colors"
                >
                  {updatingPwd ? 'Updating…' : 'Update Password'}
                </button>
              </form>
            ) : (
              <p className="text-xs text-[#5E4D54] leading-relaxed">
                This account signs in through Google Authentication. Password settings are managed via your Google Account.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
