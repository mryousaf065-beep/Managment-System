import React, { useState, useMemo } from 'react';
import {
  Search,
  Eye,
  Edit3,
  ShieldPlus,
  UserX,
  UserCheck,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  updateStudentByAdmin,
  changeUserRole,
} from '../../services/firestoreService';
import { AvatarInitials, AccountStatusText, RoleText } from '../../components/common/StatusBadge';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import { SearchableDepartmentSelect } from '../../components/common/SearchableDepartmentSelect';
import {
  getStudentVerificationLabel,
  mergeKustDepartments,
  normalizeStudentId,
} from '../../lib/studentIdConfig';
import type {
  AccountStatus,
  Complaint,
  Department,
  StudentVerificationStatus,
  UserProfile,
} from '../../types';

export function StudentManagementPage({
  users,
  complaints,
  departments,
}: {
  users: UserProfile[];
  complaints: Complaint[];
  departments: Department[];
}) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AccountStatus | 'all'>('all');
  const [verificationFilter, setVerificationFilter] = useState<StudentVerificationStatus | 'all'>('all');
  const [viewStudent, setViewStudent] = useState<UserProfile | null>(null);
  const [editStudent, setEditStudent] = useState<UserProfile | null>(null);
  const [grantAdminTarget, setGrantAdminTarget] = useState<UserProfile | null>(null);
  const [statusActionTarget, setStatusActionTarget] = useState<{
    user: UserProfile;
    nextStatus: AccountStatus;
    label: string;
    desc: string;
  } | null>(null);

  const [editName, setEditName] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editSid, setEditSid] = useState('');
  const [editVerification, setEditVerification] = useState<StudentVerificationStatus>('unverified');
  const [editPhone, setEditPhone] = useState('');
  const [busy, setBusy] = useState(false);

  const mergedDepartments = useMemo(
    () => mergeKustDepartments(departments),
    [departments]
  );

  const students = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (u.role !== 'student') return false;
      if (statusFilter !== 'all' && u.accountStatus !== statusFilter) return false;
      const vStatus = u.studentVerificationStatus || 'unverified';
      if (verificationFilter !== 'all' && vStatus !== verificationFilter) return false;
      if (
        q &&
        !(
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.studentId.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [users, search, statusFilter, verificationFilter]);

  if (!profile) return null;

  const openEdit = (u: UserProfile) => {
    setEditStudent(u);
    setEditName(u.fullName);
    setEditDept(u.department);
    setEditSid(u.studentId);
    setEditVerification(u.studentVerificationStatus || 'unverified');
    setEditPhone(u.phone);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStudent) return;
    setBusy(true);
    try {
      await updateStudentByAdmin(
        profile,
        editStudent,
        {
          fullName: editName,
          department: editDept,
          studentId: editSid,
          studentVerificationStatus: editVerification,
          phone: editPhone,
          accountStatus: editStudent.accountStatus,
        },
        mergedDepartments
      );
      showToast('Student Updated', `${editName}'s profile details were saved.`, 'success');
      setEditStudent(null);
    } catch (err: unknown) {
      showToast('Update Failed', err instanceof Error ? err.message : 'Unable to update student.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmStatusChange = async () => {
    if (!statusActionTarget) return;
    setBusy(true);
    try {
      await updateStudentByAdmin(
        profile,
        statusActionTarget.user,
        {
          fullName: statusActionTarget.user.fullName,
          department: statusActionTarget.user.department,
          studentId: statusActionTarget.user.studentId,
          studentVerificationStatus: statusActionTarget.user.studentVerificationStatus || 'unverified',
          phone: statusActionTarget.user.phone,
          accountStatus: statusActionTarget.nextStatus,
        },
        mergedDepartments
      );
      showToast(
        'Account Status Updated',
        `${statusActionTarget.user.fullName} is now ${statusActionTarget.nextStatus}.`,
        'success'
      );
      setStatusActionTarget(null);
    } catch (err: unknown) {
      showToast('Action Failed', err instanceof Error ? err.message : 'Unable to change status.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmGrantAdmin = async () => {
    if (!grantAdminTarget) return;
    setBusy(true);
    try {
      await changeUserRole(profile, grantAdminTarget, 'admin');
      showToast(
        'Admin Access Granted',
        `${grantAdminTarget.fullName} now has Administrator access and was notified.`,
        'success'
      );
      setGrantAdminTarget(null);
    } catch (err: unknown) {
      showToast('Role Change Failed', err instanceof Error ? err.message : 'Unable to grant access.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const viewStudentComplaints = viewStudent
    ? complaints.filter((c) => c.studentId === viewStudent.uid)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
          Student Management
        </h1>
        <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] mt-1">
          View registered KUST students, manage account status, and grant verified Administrator permissions.
        </p>
      </div>

      <div className="royal-glass rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-[#55665D] dark:text-[#A9B7A8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, email, ID, or department…"
            className="w-full rounded-xl border pl-9 pr-3 py-2 text-xs royal-input"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as AccountStatus | 'all')}
          className="rounded-xl border px-3 py-2 text-xs royal-input"
        >
          <option value="all">All Account Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="deleted">Soft-Deleted</option>
        </select>

        <select
          value={verificationFilter}
          onChange={(e) => setVerificationFilter(e.target.value as StudentVerificationStatus | 'all')}
          className="rounded-xl border px-3 py-2 text-xs royal-input"
        >
          <option value="all">All Verification States</option>
          <option value="verified">ID Verified</option>
          <option value="pending_review">Pending Review</option>
          <option value="unverified">Unverified</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="royal-glass rounded-2xl overflow-hidden">
        {students.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#55665D] dark:text-[#A9B7A8]">
            No student accounts match your filter.
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#123D32]/12 dark:border-[#D6B66B]/15 bg-[#123D32]/5 dark:bg-[#0D1612]/50 text-xs font-semibold text-[#4C5E55] dark:text-[#A9B7A8]">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Student ID</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Verification</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#123D32]/10 dark:divide-[#D6B66B]/12 text-sm">
                  {students.map((s) => {
                    const verInfo = getStudentVerificationLabel(s.studentVerificationStatus);
                    return (
                    <tr key={s.uid} className="hover:bg-[#123D32]/5 dark:hover:bg-[#1E2E27]/60">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <AvatarInitials name={s.fullName} size="sm" />
                          <div>
                            <p className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                              {s.fullName}
                            </p>
                            <p className="text-[11px] text-[#55665D] dark:text-[#A9B7A8]">
                              {s.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#123D32] dark:text-[#D6B66B] font-semibold">
                        {s.studentId || '—'}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#4C5E55] dark:text-[#C5D1C5]">
                        {s.department || '—'}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <span className={`font-semibold whitespace-nowrap ${verInfo.cls}`}>
                          {verInfo.label}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <AccountStatusText status={s.accountStatus} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewStudent(s)}
                            className="p-1.5 rounded-lg border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-[#4C5E55] dark:text-[#C5D1C5] hover:bg-white dark:hover:bg-[#1E2E27]"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(s)}
                            className="p-1.5 rounded-lg border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-[#4C5E55] dark:text-[#C5D1C5] hover:bg-white dark:hover:bg-[#1E2E27]"
                            title="Edit Student"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {s.accountStatus === 'active' && (
                            <button
                              type="button"
                              onClick={() => setGrantAdminTarget(s)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-xs font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682]"
                            >
                              <ShieldPlus className="w-3.5 h-3.5" />
                              Grant Admin
                            </button>
                          )}

                          {s.accountStatus === 'active' ? (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusActionTarget({
                                  user: s,
                                  nextStatus: 'suspended',
                                  label: 'Suspend Student',
                                  desc: `Suspend ${s.fullName}? Suspended students cannot submit new complaints while retaining their existing records.`,
                                })
                              }
                              className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                              title="Suspend Student"
                            >
                              <UserX className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusActionTarget({
                                  user: s,
                                  nextStatus: 'active',
                                  label: s.accountStatus === 'deleted' ? 'Restore Student' : 'Activate Student',
                                  desc: `Restore active portal access for ${s.fullName}?`,
                                })
                              }
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                              title="Activate / Restore Student"
                            >
                              {s.accountStatus === 'deleted' ? (
                                <RotateCcw className="w-3.5 h-3.5" />
                              ) : (
                                <UserCheck className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}

                          {s.accountStatus !== 'deleted' && (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusActionTarget({
                                  user: s,
                                  nextStatus: 'deleted',
                                  label: 'Soft-Delete Student',
                                  desc: `Soft-delete ${s.fullName}? Associated complaint history and audit logs will be preserved safely.`,
                                })
                              }
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                              title="Soft-Delete Student"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="lg:hidden divide-y divide-[#123D32]/12 dark:divide-[#D6B66B]/12">
              {students.map((s) => {
                const verInfo = getStudentVerificationLabel(s.studentVerificationStatus);
                return (
                <div key={s.uid} className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarInitials name={s.fullName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#18251F] dark:text-[#F5F1E7] truncate">
                          {s.fullName}
                        </p>
                        <p className="text-xs text-[#55665D] dark:text-[#A9B7A8] truncate">{s.email}</p>
                      </div>
                    </div>
                    <AccountStatusText status={s.accountStatus} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4C5E55] dark:text-[#C5D1C5]">
                    <span className="font-mono font-semibold text-[#123D32] dark:text-[#D6B66B]">
                      {s.studentId || 'No Student ID'}
                    </span>
                    <span>·</span>
                    <span>{s.department || 'No Department'}</span>
                    <span>·</span>
                    <span className={`font-semibold ${verInfo.cls}`}>{verInfo.label}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setViewStudent(s)}
                      className="px-3 py-1.5 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-xs font-medium"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      className="px-3 py-1.5 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-xs font-medium"
                    >
                      Edit
                    </button>
                    {s.accountStatus === 'active' && (
                      <button
                        type="button"
                        onClick={() => setGrantAdminTarget(s)}
                        className="px-3 py-1.5 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-xs font-semibold"
                      >
                        Grant Admin Access
                      </button>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* View Student Modal */}
      <Modal
        open={Boolean(viewStudent)}
        onClose={() => setViewStudent(null)}
        title="Student Profile Details"
      >
        {viewStudent && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <AvatarInitials name={viewStudent.fullName} size="lg" />
              <div>
                <p className="font-semibold text-[#18251F] dark:text-[#F5F1E7]">{viewStudent.fullName}</p>
                <p className="text-xs text-[#55665D] dark:text-[#A9B7A8]">{viewStudent.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <RoleText role={viewStudent.role} />
                  <span>·</span>
                  <AccountStatusText status={viewStudent.accountStatus} />
                </div>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs border-t border-[#123D32]/12 dark:border-[#D6B66B]/15 pt-3">
              <div>
                <dt className="text-[#55665D] dark:text-[#A9B7A8]">Department</dt>
                <dd className="font-medium mt-0.5">{viewStudent.department || 'Not set'}</dd>
              </div>
              <div>
                <dt className="text-[#55665D] dark:text-[#A9B7A8]">Student ID</dt>
                <dd className="font-mono font-medium mt-0.5">{viewStudent.studentId || 'Not set'}</dd>
              </div>
              <div>
                <dt className="text-[#55665D] dark:text-[#A9B7A8]">ID Verification</dt>
                <dd
                  className={`font-semibold mt-0.5 ${
                    getStudentVerificationLabel(viewStudent.studentVerificationStatus).cls
                  }`}
                >
                  {getStudentVerificationLabel(viewStudent.studentVerificationStatus).label}
                </dd>
              </div>
              <div>
                <dt className="text-[#55665D] dark:text-[#A9B7A8]">Phone</dt>
                <dd className="font-medium mt-0.5">{viewStudent.phone || 'Not set'}</dd>
              </div>
              <div>
                <dt className="text-[#55665D] dark:text-[#A9B7A8]">Complaints Filed</dt>
                <dd className="font-semibold tabular-nums mt-0.5">{viewStudentComplaints.length}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Edit Student Modal */}
      <Modal
        open={Boolean(editStudent)}
        onClose={() => setEditStudent(null)}
        title="Edit Student Information"
      >
        <form onSubmit={handleSaveStudent} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Full Name</label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Department</label>
            <SearchableDepartmentSelect
              departments={mergedDepartments}
              value={editDept}
              onChange={setEditDept}
              placeholder="Select department"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Student ID</label>
            <input
              type="text"
              value={editSid}
              onChange={(e) => setEditSid(normalizeStudentId(e.target.value))}
              placeholder="e.g. DS120262049"
              className="w-full rounded-xl border px-3 py-2 text-sm font-mono uppercase royal-input"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Student ID Verification Status</label>
            <select
              value={editVerification}
              onChange={(e) => setEditVerification(e.target.value as StudentVerificationStatus)}
              className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
            >
              <option value="unverified">Unverified</option>
              <option value="pending_review">Pending Review</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Phone</label>
            <input
              type="text"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditStudent(null)}
              className="px-4 py-2 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-xs font-semibold"
            >
              {busy ? 'Saving…' : 'Save Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Grant Admin Access Confirmation */}
      <ConfirmDialog
        open={Boolean(grantAdminTarget)}
        onClose={() => setGrantAdminTarget(null)}
        onConfirm={handleConfirmGrantAdmin}
        title="Grant Administrator Access?"
        description={
          grantAdminTarget
            ? `${grantAdminTarget.fullName} (${grantAdminTarget.email}) will receive full Administrator permissions across the KUST Complaint Management System, including viewing all student complaints, updating statuses, managing departments, and auditing logs. This role elevation will be permanently logged.`
            : ''
        }
        confirmLabel="Grant Admin Access"
        tone="primary"
        loading={busy}
      />

      {/* Account Status Confirmation */}
      <ConfirmDialog
        open={Boolean(statusActionTarget)}
        onClose={() => setStatusActionTarget(null)}
        onConfirm={handleConfirmStatusChange}
        title={statusActionTarget?.label || 'Confirm Account Change'}
        description={statusActionTarget?.desc || ''}
        confirmLabel={statusActionTarget?.label || 'Confirm'}
        tone={statusActionTarget?.nextStatus === 'active' ? 'primary' : 'danger'}
        loading={busy}
      />
    </div>
  );
}
