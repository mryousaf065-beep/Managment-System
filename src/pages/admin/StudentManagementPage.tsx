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
import type { AccountStatus, Complaint, Department, UserProfile } from '../../types';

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
  const [editPhone, setEditPhone] = useState('');
  const [busy, setBusy] = useState(false);

  const students = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (u.role !== 'student') return false;
      if (statusFilter !== 'all' && u.accountStatus !== statusFilter) return false;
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
  }, [users, search, statusFilter]);

  if (!profile) return null;

  const openEdit = (u: UserProfile) => {
    setEditStudent(u);
    setEditName(u.fullName);
    setEditDept(u.department);
    setEditSid(u.studentId);
    setEditPhone(u.phone);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStudent) return;
    setBusy(true);
    try {
      await updateStudentByAdmin(profile, editStudent, {
        fullName: editName,
        department: editDept,
        studentId: editSid,
        phone: editPhone,
        accountStatus: editStudent.accountStatus,
      });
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
      await updateStudentByAdmin(profile, statusActionTarget.user, {
        fullName: statusActionTarget.user.fullName,
        department: statusActionTarget.user.department,
        studentId: statusActionTarget.user.studentId,
        phone: statusActionTarget.user.phone,
        accountStatus: statusActionTarget.nextStatus,
      });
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
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Student Management</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          View registered KUST students, manage account status, and grant verified Administrator permissions.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, email, ID, or department…"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-xs"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as AccountStatus | 'all')}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
        >
          <option value="all">All Account Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="deleted">Soft-Deleted</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {students.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-500">
            No student accounts match your filter.
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Student ID</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Joined</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {students.map((s) => (
                    <tr key={s.uid} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <AvatarInitials
                            name={s.fullName}
                            photoURL={s.photoURL}
                            photoStorageProvider={s.photoStorageProvider}
                            photoStoragePath={s.photoStoragePath}
                            size="sm"
                          />
                          <div>
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">
                              {s.fullName}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {s.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                        {s.studentId || '—'}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300">
                        {s.department || '—'}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">
                        {s.createdAt ? s.createdAt.toLocaleDateString() : '—'}
                      </td>
                      <td className="py-3 px-4">
                        <AccountStatusText status={s.accountStatus} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewStudent(s)}
                            className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(s)}
                            className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Edit Student"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {s.accountStatus === 'active' && (
                            <button
                              type="button"
                              onClick={() => setGrantAdminTarget(s)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-medium hover:bg-[#173A66]"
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
                              className="p-1.5 rounded-md text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30"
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
                              className="p-1.5 rounded-md text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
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
                              className="p-1.5 rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                              title="Soft-Delete Student"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="lg:hidden divide-y divide-slate-200 dark:divide-slate-800">
              {students.map((s) => (
                <div key={s.uid} className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarInitials
                        name={s.fullName}
                        photoURL={s.photoURL}
                        photoStorageProvider={s.photoStorageProvider}
                        photoStoragePath={s.photoStoragePath}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {s.fullName}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{s.email}</p>
                      </div>
                    </div>
                    <AccountStatusText status={s.accountStatus} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setViewStudent(s)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                    >
                      Edit
                    </button>
                    {s.accountStatus === 'active' && (
                      <button
                        type="button"
                        onClick={() => setGrantAdminTarget(s)}
                        className="px-3 py-1.5 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-medium"
                      >
                        Grant Admin Access
                      </button>
                    )}
                  </div>
                </div>
              ))}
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
              <AvatarInitials
                name={viewStudent.fullName}
                photoURL={viewStudent.photoURL}
                photoStorageProvider={viewStudent.photoStorageProvider}
                photoStoragePath={viewStudent.photoStoragePath}
                size="lg"
              />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{viewStudent.fullName}</p>
                <p className="text-xs text-slate-500">{viewStudent.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <RoleText role={viewStudent.role} />
                  <span>·</span>
                  <AccountStatusText status={viewStudent.accountStatus} />
                </div>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs border-t border-slate-200 dark:border-slate-800 pt-3">
              <div>
                <dt className="text-slate-500">Department</dt>
                <dd className="font-medium mt-0.5">{viewStudent.department || 'Not set'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Student ID</dt>
                <dd className="font-mono font-medium mt-0.5">{viewStudent.studentId || 'Not set'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Phone</dt>
                <dd className="font-medium mt-0.5">{viewStudent.phone || 'Not set'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Complaints Filed</dt>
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
            <label className="text-xs font-medium">Full Name</label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Department</label>
            <select
              value={editDept}
              onChange={(e) => setEditDept(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Student ID</label>
            <input
              type="text"
              value={editSid}
              onChange={(e) => setEditSid(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Phone</label>
            <input
              type="text"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditStudent(null)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-semibold"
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
