import React, { useState } from 'react';
import { RotateCcw, Trash2, Archive } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  restoreComplaint,
  permanentlyDeleteComplaint,
} from '../../services/firestoreService';
import { StatusIndicator } from '../../components/common/StatusBadge';
import { ConfirmDialog } from '../../components/common/Modal';
import type { Complaint } from '../../types';

export function RecycleBinPage({ deletedComplaints }: { deletedComplaints: Complaint[] }) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [restoreTarget, setRestoreTarget] = useState<Complaint | null>(null);
  const [permDeleteTarget, setPermDeleteTarget] = useState<Complaint | null>(null);
  const [busy, setBusy] = useState(false);

  if (!profile) return null;

  const handleRestore = async () => {
    if (!restoreTarget) return;
    setBusy(true);
    try {
      await restoreComplaint(profile, restoreTarget);
      showToast('Complaint Restored', `${restoreTarget.trackingId} is active again.`, 'success');
      setRestoreTarget(null);
    } catch (err: unknown) {
      showToast('Restore Failed', err instanceof Error ? err.message : 'Unable to restore.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handlePermanentDelete = async () => {
    if (!permDeleteTarget) return;
    setBusy(true);
    try {
      await permanentlyDeleteComplaint(profile, permDeleteTarget);
      showToast(
        'Permanently Deleted',
        `${permDeleteTarget.trackingId} was permanently purged.`,
        'info'
      );
      setPermDeleteTarget(null);
    } catch (err: unknown) {
      showToast('Delete Failed', err instanceof Error ? err.message : 'Unable to purge.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18251F] dark:text-[#F5F1E7]">
          Deleted Complaints / Recycle Bin
        </h1>
        <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] mt-1">
          Soft-deleted complaints remain recoverable here until permanently purged by an authorized administrator.
        </p>
      </div>

      <div className="royal-glass rounded-2xl divide-y divide-[#123D32]/10 dark:divide-[#D6B66B]/15 overflow-hidden">
        {deletedComplaints.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Archive className="w-8 h-8 text-[#9A792F]/50 dark:text-[#D6B66B]/50 mx-auto" />
            <p className="text-sm font-medium text-[#18251F] dark:text-[#F5F1E7]">
              Recycle Bin is empty
            </p>
            <p className="text-xs text-[#4C5E55] dark:text-[#A9B7A8]">
              Soft-deleted complaints will appear here with restore options.
            </p>
          </div>
        ) : (
          deletedComplaints.map((c) => (
            <div
              key={c.complaintId}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#123D32]/[0.025] dark:hover:bg-[#D6B66B]/[0.03] transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#123D32] dark:text-[#D6B66B] tabular-nums">
                    {c.trackingId}
                  </span>
                  <StatusIndicator status={c.status} />
                  <span className="text-[#A9B7A8]">·</span>
                  <span className="text-[#4C5E55] dark:text-[#A9B7A8] tabular-nums">
                    Deleted {c.deletedAt ? c.deletedAt.toLocaleString() : 'recently'}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#18251F] dark:text-[#F5F1E7] truncate">
                  {c.title}
                </p>
                <p className="text-xs text-[#4C5E55] dark:text-[#A9B7A8]">
                  Student: {c.studentName} ({c.studentEmail}) · {c.departmentName}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setRestoreTarget(c)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-xs font-medium text-[#123D32] dark:text-[#F5F1E7] hover:bg-[#123D32]/10 dark:hover:bg-[#D6B66B]/10 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-emerald-600 dark:text-[#D6B66B]" />
                  Restore
                </button>
                <button
                  type="button"
                  onClick={() => setPermDeleteTarget(c)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Permanently
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(restoreTarget)}
        onClose={() => setRestoreTarget(null)}
        onConfirm={handleRestore}
        title="Restore Complaint?"
        description={`Restore ${restoreTarget?.trackingId} ("${restoreTarget?.title}") back into active complaints?`}
        confirmLabel="Restore Complaint"
        tone="primary"
        loading={busy}
      />

      <ConfirmDialog
        open={Boolean(permDeleteTarget)}
        onClose={() => setPermDeleteTarget(null)}
        onConfirm={handlePermanentDelete}
        title="Permanently Delete Complaint?"
        description={`This action is irreversible. Permanently remove ${permDeleteTarget?.trackingId} ("${permDeleteTarget?.title}") and its attached files from attachment storage?`}
        confirmLabel="Permanently Delete"
        tone="danger"
        loading={busy}
        requireConfirmationText="DELETE"
      />
    </div>
  );
}
