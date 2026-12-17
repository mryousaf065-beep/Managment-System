import React, { useState, useMemo } from 'react';
import { Search, ShieldOff, Crown, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { changeUserRole } from '../../services/firestoreService';
import { AvatarInitials, RoleText, AccountStatusText } from '../../components/common/StatusBadge';
import { ConfirmDialog } from '../../components/common/Modal';
import type { ActivityLog, UserProfile, UserRole } from '../../types';

export function AdminManagementPage({
  users,
  activityLogs,
}: {
  users: UserProfile[];
  activityLogs: ActivityLog[];
}) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [roleAction, setRoleAction] = useState<{
    target: UserProfile;
    newRole: UserRole;
    title: string;
    description: string;
    confirmLabel: string;
    tone: 'danger' | 'primary';
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const admins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (u.role !== 'admin' && u.role !== 'super_admin') return false;
      if (
        q &&
        !(
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [users, search]);

  const roleHistory = useMemo(
    () =>
      activityLogs.filter((l) =>
        ['ADMIN_ACCESS_GRANTED', 'ADMIN_ACCESS_REVOKED', 'SUPER_ADMIN_GRANTED'].includes(l.actionType)
      ),
    [activityLogs]
  );

  if (!profile) return null;
  const isSuper = profile.role === 'super_admin';

  const handleConfirmRoleChange = async () => {
    if (!roleAction) return;
    setBusy(true);
    try {
      await changeUserRole(profile, roleAction.target, roleAction.newRole);
      showToast(
        'Permissions Updated',
        `${roleAction.target.fullName} is now assigned ${roleAction.newRole.replace('_', ' ')}.`,
        'success'
      );
      setRoleAction(null);
    } catch (err: unknown) {
      showToast('Permission Error', err instanceof Error ? err.message : 'Unable to update role.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
          Administrator Access Management
        </h1>
        <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] mt-1">
          Audit active administrators, revoke admin privileges, and manage protected Super Admin ownership.
        </p>
      </div>

      <div className="royal-glass rounded-2xl p-4 flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-[#55665D] dark:text-[#A9B7A8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search administrators by name, email, or department…"
            className="w-full rounded-xl border pl-9 pr-3 py-2 text-xs royal-input"
          />
        </div>
      </div>

      <div className="royal-glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#123D32]/12 dark:border-[#D6B66B]/15 bg-[#123D32]/5 dark:bg-[#0D1612]/50 text-xs font-semibold text-[#4C5E55] dark:text-[#A9B7A8]">
                <th className="py-3 px-4">Administrator</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Governance Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#123D32]/10 dark:divide-[#D6B66B]/12 text-sm">
              {admins.map((a) => {
                const isSelf = a.uid === profile.uid;
                const canRevoke =
                  !isSelf && (isSuper || a.role === 'admin');
                const canPromoteSuper = isSuper && !isSelf && a.role === 'admin';

                return (
                  <tr key={a.uid} className="hover:bg-[#123D32]/5 dark:hover:bg-[#1E2E27]/60">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <AvatarInitials name={a.fullName} size="sm" />
                        <div>
                          <p className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                            {a.fullName} {isSelf ? '(You)' : ''}
                          </p>
                          <p className="text-[11px] text-[#55665D] dark:text-[#A9B7A8]">{a.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <RoleText role={a.role} />
                    </td>
                    <td className="py-3 px-4 text-xs text-[#4C5E55] dark:text-[#C5D1C5]">
                      {a.department || 'Central Administration'}
                    </td>
                    <td className="py-3 px-4">
                      <AccountStatusText status={a.accountStatus} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {canPromoteSuper && (
                          <button
                            type="button"
                            onClick={() =>
                              setRoleAction({
                                target: a,
                                newRole: 'super_admin',
                                title: 'Grant Super Admin Ownership?',
                                description: `Promote ${a.fullName} to Super Admin? Super Admins have highest-level authority to manage all administrators and protected settings.`,
                                confirmLabel: 'Grant Super Admin',
                                tone: 'primary',
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D6B66B]/45 text-[#9A792F] dark:text-[#D6B66B] text-xs font-semibold hover:bg-[#D6B66B]/10"
                          >
                            <Crown className="w-3.5 h-3.5" />
                            Make Super Admin
                          </button>
                        )}
                        {canRevoke && (
                          <button
                            type="button"
                            onClick={() =>
                              setRoleAction({
                                target: a,
                                newRole: 'student',
                                title: 'Revoke Administrator Access?',
                                description: `Revoke administrative privileges for ${a.fullName} (${a.email})? Their account will revert to standard Student access immediately.`,
                                confirmLabel: 'Revoke Admin Access',
                                tone: 'danger',
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-50 dark:hover:bg-red-950/30"
                          >
                            <ShieldOff className="w-3.5 h-3.5" />
                            Revoke Access
                          </button>
                        )}
                        {isSelf && (
                          <span className="text-xs text-[#55665D] dark:text-[#A9B7A8]">Protected Self Session</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Change History */}
      <div className="royal-glass rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#9A792F] dark:text-[#D6B66B]" />
          <h2 className="text-base font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
            Role Change Audit History
          </h2>
        </div>

        {roleHistory.length === 0 ? (
          <p className="text-xs text-[#55665D] dark:text-[#A9B7A8]">No role transitions logged yet.</p>
        ) : (
          <div className="divide-y divide-[#123D32]/10 dark:divide-[#D6B66B]/12">
            {roleHistory.slice(0, 15).map((item) => (
              <div key={item.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <div>
                  <span className="font-mono font-semibold text-[#123D32] dark:text-[#D6B66B] mr-2">
                    {item.actionType}
                  </span>
                  <span className="text-[#4C5E55] dark:text-[#C5D1C5]">{item.description}</span>
                </div>
                <span className="text-[#55665D] dark:text-[#A9B7A8] font-mono tabular-nums shrink-0">
                  {item.createdAt ? item.createdAt.toLocaleString() : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(roleAction)}
        onClose={() => setRoleAction(null)}
        onConfirm={handleConfirmRoleChange}
        title={roleAction?.title || ''}
        description={roleAction?.description || ''}
        confirmLabel={roleAction?.confirmLabel || 'Confirm'}
        tone={roleAction?.tone || 'primary'}
        loading={busy}
      />
    </div>
  );
}
