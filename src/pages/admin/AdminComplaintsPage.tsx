import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Trash2,
  SlidersHorizontal,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Paperclip,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  subscribeComplaintUpdates,
  updateComplaintByAdmin,
  softDeleteComplaint,
  deleteComplaintAttachmentByAdmin,
  aiSummarizeComplaint,
} from '../../services/firestoreService';
import { StatusIndicator, PriorityIndicator } from '../../components/common/StatusBadge';
import { AttachmentCard } from '../../components/common/AttachmentCard';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import { ComplaintStatusTimeline } from '../../components/common/VisualFlowcharts';
import type {
  AiComplaintSummary,
  Category,
  Complaint,
  ComplaintPriority,
  ComplaintStatus,
  ComplaintUpdate,
  Department,
} from '../../types';

const PAGE_SIZE = 10;

export function AdminComplaintsPage({
  complaints,
  categories,
  departments,
  initialComplaintId,
  onClearInitialComplaint,
}: {
  complaints: Complaint[];
  categories: Category[];
  departments: Department[];
  initialComplaintId?: string | null;
  onClearInitialComplaint?: () => void;
}) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'all'>('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState<ComplaintPriority | 'all'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] = useState<string | null>(initialComplaintId || null);
  const [deleteTarget, setDeleteTarget] = useState<Complaint | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteAttachmentTarget, setDeleteAttachmentTarget] = useState<{
    complaint: Complaint;
    index: number;
    name: string;
  } | null>(null);
  const [deletingAttachment, setDeletingAttachment] = useState(false);

  useEffect(() => {
    if (initialComplaintId) {
      setSelectedId(initialComplaintId);
    }
  }, [initialComplaintId]);

  const selectedComplaint = useMemo(
    () => complaints.find((c) => c.complaintId === selectedId) || null,
    [complaints, selectedId]
  );

  // Inspector state
  const [updates, setUpdates] = useState<ComplaintUpdate[]>([]);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editDepartmentId, setEditDepartmentId] = useState('');
  const [editPriority, setEditPriority] = useState<ComplaintPriority>('medium');
  const [newStatus, setNewStatus] = useState<ComplaintStatus>('pending');
  const [remarks, setRemarks] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'internal'>('public');
  const [rejectionReason, setRejectionReason] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [assignToSelf, setAssignToSelf] = useState(true);
  const [saving, setSaving] = useState(false);

  const [aiSummary, setAiSummary] = useState<AiComplaintSummary | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!selectedComplaint) {
      setUpdates([]);
      setAiSummary(null);
      return;
    }
    setEditTitle(selectedComplaint.title);
    setEditDescription(selectedComplaint.description);
    setEditCategoryId(selectedComplaint.categoryId);
    setEditDepartmentId(selectedComplaint.departmentId);
    setEditPriority(selectedComplaint.priority);
    setNewStatus(selectedComplaint.status);
    setRemarks('');
    setVisibility('public');
    setRejectionReason(selectedComplaint.rejectionReason || '');
    setResolutionNotes(selectedComplaint.resolutionNotes || '');
    setAiSummary(null);

    const unsub = subscribeComplaintUpdates(
      selectedComplaint.complaintId,
      null,
      true,
      setUpdates
    );
    return unsub;
  }, [selectedComplaint]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const fromMs = dateFrom ? new Date(dateFrom).getTime() : null;
    const toMs = dateTo ? new Date(`${dateTo}T23:59:59`).getTime() : null;

    return complaints.filter((c) => {
      if (
        q &&
        !(
          c.trackingId.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.studentName.toLowerCase().includes(q) ||
          c.studentEmail.toLowerCase().includes(q) ||
          (c.studentRegistrationId || '').toLowerCase().includes(q) ||
          (c.studentDepartment || '').toLowerCase().includes(q) ||
          c.departmentName.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (departmentFilter !== 'all' && c.departmentId !== departmentFilter) return false;
      if (categoryFilter !== 'all' && c.categoryId !== categoryFilter) return false;
      if (priorityFilter !== 'all' && c.priority !== priorityFilter) return false;
      if (fromMs && c.createdAt && c.createdAt.getTime() < fromMs) return false;
      if (toMs && c.createdAt && c.createdAt.getTime() > toMs) return false;
      return true;
    });
  }, [complaints, search, statusFilter, departmentFilter, categoryFilter, priorityFilter, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  if (!profile) return null;

  const handleSaveAdminUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    if (newStatus === 'rejected' && rejectionReason.trim().length < 5) {
      showToast(
        'Rejection Reason Required',
        'You must provide a clear written reason (at least 5 characters) when rejecting a complaint.',
        'error'
      );
      return;
    }

    const cat = categories.find((c) => c.id === editCategoryId);
    const dept = departments.find((d) => d.id === editDepartmentId);

    setSaving(true);
    try {
      await updateComplaintByAdmin(profile, selectedComplaint, {
        title: editTitle,
        description: editDescription,
        categoryId: cat?.id || selectedComplaint.categoryId,
        categoryName: cat?.name || selectedComplaint.categoryName,
        departmentId: dept?.id || selectedComplaint.departmentId,
        departmentName: dept?.name || selectedComplaint.departmentName,
        priority: editPriority,
        status: newStatus,
        remarks,
        visibility,
        rejectionReason,
        resolutionNotes,
        assignToSelf,
      });
      showToast(
        'Complaint Updated',
        `${selectedComplaint.trackingId} has been updated successfully.`,
        'success'
      );
      setRemarks('');
    } catch (err: unknown) {
      showToast('Update Failed', err instanceof Error ? err.message : 'Unable to save update.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmSoftDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await softDeleteComplaint(profile, deleteTarget);
      showToast(
        'Moved to Recycle Bin',
        `${deleteTarget.trackingId} was soft-deleted and can be restored from the Recycle Bin.`,
        'info'
      );
      if (selectedId === deleteTarget.complaintId) {
        setSelectedId(null);
      }
      setDeleteTarget(null);
    } catch (err: unknown) {
      showToast('Delete Failed', err instanceof Error ? err.message : 'Could not delete complaint.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmDeleteAttachment = async () => {
    if (!deleteAttachmentTarget) return;
    setDeletingAttachment(true);
    try {
      await deleteComplaintAttachmentByAdmin(
        profile,
        deleteAttachmentTarget.complaint,
        deleteAttachmentTarget.index
      );
      showToast(
        'Attachment Deleted',
        `"${deleteAttachmentTarget.name}" has been removed from ${deleteAttachmentTarget.complaint.trackingId}.`,
        'info'
      );
      setDeleteAttachmentTarget(null);
    } catch (err: unknown) {
      showToast(
        'Attachment Delete Failed',
        err instanceof Error ? err.message : 'Could not delete attachment.',
        'error'
      );
    } finally {
      setDeletingAttachment(false);
    }
  };

  const handleRunAiSummary = async () => {
    if (!selectedComplaint) return;
    setAiLoading(true);
    try {
      const res = await aiSummarizeComplaint({ complaint: selectedComplaint, updates });
      setAiSummary(res);
    } catch (err: unknown) {
      showToast('AI Summary', err instanceof Error ? err.message : 'Failed to summarize.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
          Complaint Management
        </h1>
        <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] mt-1">
          Inspect, triage, edit, assign departments, update statuses, and archive student complaints.
        </p>
      </div>

      {/* Search & Multi-Filter Bar */}
      <div className="royal-glass rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[#55665D] dark:text-[#A9B7A8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ID, student name, email, title…"
              className="w-full rounded-xl border pl-9 pr-3 py-2 text-xs royal-input"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as ComplaintStatus | 'all');
              setPage(1);
            }}
            className="rounded-xl border px-3 py-2 text-xs royal-input"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="under_review">Under Review</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border px-3 py-2 text-xs royal-input"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border px-3 py-2 text-xs royal-input"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value as ComplaintPriority | 'all');
              setPage(1);
            }}
            className="rounded-xl border px-3 py-2 text-xs royal-input"
          >
            <option value="all">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="text-[#55665D] dark:text-[#A9B7A8]">Date Range:</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-xl border px-2.5 py-1.5 text-xs royal-input"
          />
          <span className="text-[#A9B7A8]">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-xl border px-2.5 py-1.5 text-xs royal-input"
          />
          {(search || statusFilter !== 'all' || departmentFilter !== 'all' || categoryFilter !== 'all' || priorityFilter !== 'all' || dateFrom || dateTo) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setDepartmentFilter('all');
                setCategoryFilter('all');
                setPriorityFilter('all');
                setDateFrom('');
                setDateTo('');
                setPage(1);
              }}
              className="text-[#123D32] dark:text-[#D6B66B] font-semibold hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Complaints Table */}
      <div className="royal-glass rounded-2xl overflow-hidden">
        {paginated.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#55665D] dark:text-[#A9B7A8]">
            No complaints match the active filters.
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#123D32]/12 dark:border-[#D6B66B]/15 bg-[#123D32]/5 dark:bg-[#0D1612]/50 text-xs font-semibold text-[#4C5E55] dark:text-[#A9B7A8]">
                    <th className="py-3 px-4">Tracking ID</th>
                    <th className="py-3 px-4">Complaint</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Submitted</th>
                    <th className="py-3 px-4 text-right">Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#123D32]/10 dark:divide-[#D6B66B]/12 text-sm">
                  {paginated.map((c) => (
                    <tr
                      key={c.complaintId}
                      className="hover:bg-[#123D32]/5 dark:hover:bg-[#1E2E27]/60 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#123D32] dark:text-[#D6B66B] whitespace-nowrap">
                        {c.trackingId}
                      </td>
                      <td className="py-3 px-4 max-w-xs">
                        <p className="font-medium text-[#18251F] dark:text-[#F5F1E7] truncate">
                          {c.title}
                        </p>
                        <p className="text-xs text-[#55665D] dark:text-[#A9B7A8] truncate">
                          {c.categoryName}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                          {c.studentName}
                        </p>
                        <p className="text-[11px] text-[#55665D] dark:text-[#A9B7A8]">
                          {c.studentRegistrationId ? (
                            <>
                              <span className="font-mono font-semibold text-[#123D32] dark:text-[#D6B66B]">
                                {c.studentRegistrationId}
                              </span>
                              {c.studentDepartment ? ` · ${c.studentDepartment}` : ''}
                            </>
                          ) : (
                            c.studentEmail
                          )}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#4C5E55] dark:text-[#C5D1C5] whitespace-nowrap">
                        {c.departmentName}
                      </td>
                      <td className="py-3 px-4">
                        <PriorityIndicator priority={c.priority} />
                      </td>
                      <td className="py-3 px-4">
                        <StatusIndicator status={c.status} />
                      </td>
                      <td className="py-3 px-4 text-xs text-[#55665D] dark:text-[#A9B7A8] tabular-nums whitespace-nowrap">
                        {c.createdAt ? c.createdAt.toLocaleDateString() : '—'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedId(c.complaintId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-xs font-semibold text-[#123D32] dark:text-[#D6B66B] hover:bg-white dark:hover:bg-[#1E2E27]"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            Manage
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                            aria-label={`Delete ${c.trackingId}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile/Tablet Cards */}
            <div className="lg:hidden divide-y divide-[#123D32]/12 dark:divide-[#D6B66B]/12">
              {paginated.map((c) => (
                <div key={c.complaintId} className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#123D32] dark:text-[#D6B66B]">
                      {c.trackingId}
                    </span>
                    <StatusIndicator status={c.status} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                      {c.title}
                    </p>
                    <p className="text-xs text-[#55665D] dark:text-[#A9B7A8] mt-0.5">
                      {c.studentName}
                      {c.studentRegistrationId ? ` (${c.studentRegistrationId})` : ''} ·{' '}
                      {c.departmentName} · <PriorityIndicator priority={c.priority} />
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedId(c.complaintId)}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-xs font-semibold"
                    >
                      Inspect & Manage
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(c)}
                      className="py-2 px-3 rounded-xl border border-red-200 dark:border-red-900 text-red-600 text-xs font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="px-4 py-3 border-t border-[#123D32]/12 dark:border-[#D6B66B]/15 flex items-center justify-between text-xs text-[#55665D] dark:text-[#A9B7A8]">
          <span className="tabular-nums">
            Showing {paginated.length} of {filtered.length} (Page {safePage} / {totalPages})
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-[#123D32]/20 dark:border-[#D6B66B]/25 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-[#123D32]/20 dark:border-[#D6B66B]/25 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Full Complaint Control Modal */}
      <Modal
        open={Boolean(selectedComplaint)}
        onClose={() => {
          setSelectedId(null);
          if (onClearInitialComplaint) onClearInitialComplaint();
        }}
        title={selectedComplaint ? `Case Control · ${selectedComplaint.trackingId}` : ''}
        subtitle={
          selectedComplaint
            ? `Submitted by ${selectedComplaint.studentName}${
                selectedComplaint.studentRegistrationId
                  ? ` · ID: ${selectedComplaint.studentRegistrationId}`
                  : ''
              }${
                selectedComplaint.studentDepartment
                  ? ` (${selectedComplaint.studentDepartment})`
                  : ''
              } · ${selectedComplaint.studentEmail}`
            : ''
        }
        maxWidth="max-w-4xl"
      >
        {selectedComplaint && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StatusIndicator status={selectedComplaint.status} />
                <PriorityIndicator priority={selectedComplaint.priority} />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => void handleRunAiSummary()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7] hover:bg-white dark:hover:bg-[#1E2E27]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#9A792F] dark:text-[#D6B66B]" />
                  {aiLoading ? 'Analyzing…' : 'AI Case Summary'}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selectedComplaint)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 dark:border-red-900 text-red-600 text-xs font-medium hover:bg-red-50 dark:hover:bg-red-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Complaint
                </button>
              </div>
            </div>

            {aiSummary && (
              <div className="royal-glass-subtle rounded-xl p-4 space-y-2 text-xs">
                <p className="font-semibold text-[#123D32] dark:text-[#D6B66B]">
                  AI Administrative Brief (Advisory Only)
                </p>
                <p className="text-[#18251F] dark:text-[#F5F1E7] leading-relaxed">
                  {aiSummary.executiveSummary}
                </p>
                <p className="text-[#4C5E55] dark:text-[#C5D1C5]">
                  <span className="font-semibold">Recommended Next Step:</span>{' '}
                  {aiSummary.recommendedAction}
                </p>
              </div>
            )}

            {selectedComplaint.attachments.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7] flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5 text-[#9A792F] dark:text-[#D6B66B]" />
                  Evidence Attachments ({selectedComplaint.attachments.length})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedComplaint.attachments.map((att, idx) => (
                    <AttachmentCard
                      key={`${att.path || att.storagePath || att.name}_${idx}`}
                      attachment={att}
                      compact
                      deleting={
                        deletingAttachment && deleteAttachmentTarget?.index === idx
                      }
                      onDelete={() =>
                        setDeleteAttachmentTarget({
                          complaint: selectedComplaint,
                          index: idx,
                          name: att.name,
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSaveAdminUpdate} className="space-y-4 border-t border-[#123D32]/12 dark:border-[#D6B66B]/15 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                    Complaint Title
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                    Complaint Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                    Department
                  </label>
                  <select
                    value={editDepartmentId}
                    onChange={(e) => setEditDepartmentId(e.target.value)}
                    className="w-full rounded-xl border px-3 py-2 text-xs royal-input"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                    Category
                  </label>
                  <select
                    value={editCategoryId}
                    onChange={(e) => setEditCategoryId(e.target.value)}
                    className="w-full rounded-xl border px-3 py-2 text-xs royal-input"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                    Priority
                  </label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as ComplaintPriority)}
                    className="w-full rounded-xl border px-3 py-2 text-xs royal-input"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                    New Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as ComplaintStatus)}
                    className="w-full rounded-xl border px-3 py-2 text-xs font-semibold royal-input"
                  >
                    <option value="pending">Pending</option>
                    <option value="under_review">Under Review</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              {newStatus === 'rejected' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-red-700 dark:text-red-400">
                    Mandatory Rejection Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    required
                    minLength={5}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Provide clear written justification visible to the student…"
                    className="w-full rounded-xl border border-red-300 dark:border-red-800 bg-white dark:bg-[#0D1612] px-3 py-2 text-sm"
                  />
                </div>
              )}

              {newStatus === 'resolved' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Resolution Summary Notes
                  </label>
                  <textarea
                    rows={2}
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    placeholder="Summarize the corrective actions taken to resolve this complaint…"
                    className="w-full rounded-xl border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-[#0D1612] px-3 py-2 text-sm"
                  />
                </div>
              )}

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                    Add Administrative Remark
                  </label>
                  <div className="flex items-center gap-1 p-0.5 rounded-xl bg-[#123D32]/8 dark:bg-[#0D1612]">
                    <button
                      type="button"
                      onClick={() => setVisibility('public')}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg ${
                        visibility === 'public'
                          ? 'bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] shadow-xs'
                          : 'text-[#55665D] dark:text-[#A9B7A8]'
                      }`}
                    >
                      Student-Visible
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibility('internal')}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg ${
                        visibility === 'internal'
                          ? 'bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] shadow-xs'
                          : 'text-[#55665D] dark:text-[#A9B7A8]'
                      }`}
                    >
                      Internal Only
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder={
                    visibility === 'internal'
                      ? 'Private internal admin note (never visible to the student)…'
                      : 'Public remark that will notify the student…'
                  }
                  className="w-full rounded-xl border px-3 py-2 text-sm royal-input"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-[#4C5E55] dark:text-[#C5D1C5]">
                  <input
                    type="checkbox"
                    checked={assignToSelf}
                    onChange={(e) => setAssignToSelf(e.target.checked)}
                    className="rounded border-[#123D32]/30 accent-[#123D32] dark:accent-[#D6B66B]"
                  />
                  Assign this complaint to me ({profile.fullName})
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-xs font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682] transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving Changes…' : 'Save & Update Complaint'}
                </button>
              </div>
            </form>

            <div className="border-t border-[#123D32]/12 dark:border-[#D6B66B]/15 pt-4">
              <ComplaintStatusTimeline currentStatus={selectedComplaint.status} updates={updates} />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmSoftDelete}
        title="Move Complaint to Recycle Bin?"
        description={
          deleteTarget
            ? `You are about to soft-delete complaint ${deleteTarget.trackingId} ("${deleteTarget.title}"). It will be moved to the Recycle Bin with an audit log entry and can be restored later.`
            : ''
        }
        confirmLabel="Move to Recycle Bin"
        tone="danger"
        loading={deleting}
      />

      <ConfirmDialog
        open={Boolean(deleteAttachmentTarget)}
        onClose={() => setDeleteAttachmentTarget(null)}
        onConfirm={handleConfirmDeleteAttachment}
        title="Delete Attachment?"
        description={
          deleteAttachmentTarget
            ? `Permanently delete "${deleteAttachmentTarget.name}" from complaint ${deleteAttachmentTarget.complaint.trackingId} and remove it from Supabase Storage?`
            : ''
        }
        confirmLabel="Delete Attachment"
        tone="danger"
        loading={deletingAttachment}
      />
    </div>
  );
}
