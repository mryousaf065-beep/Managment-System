import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Paperclip,
  Edit3,
  Star,
  Sparkles,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  subscribeComplaintById,
  subscribeComplaintUpdates,
  subscribeComplaintFeedback,
  updateComplaintByStudent,
  submitComplaintFeedback,
  aiSummarizeComplaint,
} from '../../services/firestoreService';
import { StatusIndicator, PriorityIndicator } from '../../components/common/StatusBadge';
import { AttachmentCard } from '../../components/common/AttachmentCard';
import { ComplaintStatusTimeline } from '../../components/common/VisualFlowcharts';
import { Modal } from '../../components/common/Modal';
import type {
  AiComplaintSummary,
  Complaint,
  ComplaintUpdate,
  FeedbackItem,
  SystemSettings,
} from '../../types';

export function ComplaintDetailPage({
  complaintId,
  settings,
  onBack,
}: {
  complaintId: string;
  settings: SystemSettings | null;
  onBack: () => void;
}) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [updates, setUpdates] = useState<ComplaintUpdate[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem | null>(null);
  const [loading, setLoading] = useState(true);

  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const [aiSummary, setAiSummary] = useState<AiComplaintSummary | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!profile || !complaintId) return;
    setLoading(true);
    const unsubC = subscribeComplaintById(complaintId, (item) => {
      setComplaint(item);
      setLoading(false);
    });
    const unsubU = subscribeComplaintUpdates(complaintId, profile.uid, false, setUpdates);
    const unsubF = subscribeComplaintFeedback(complaintId, setFeedback);

    return () => {
      unsubC();
      unsubU();
      unsubF();
    };
  }, [complaintId, profile]);

  if (!profile) return null;

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-40 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="h-48 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      </div>
    );
  }

  if (!complaint || complaint.isDeleted) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
        <p className="text-base font-semibold text-slate-900 dark:text-white">
          Complaint Not Found
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          This complaint does not exist or is no longer accessible.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-lg bg-[#0F294A] text-white text-xs font-medium"
        >
          Back to My Complaints
        </button>
      </div>
    );
  }

  const canStudentEdit =
    complaint.status === 'pending' &&
    complaint.studentId === profile.uid &&
    (settings?.allowStudentEditPending ?? true);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editTitle.trim().length < 5 || editDesc.trim().length < 20) {
      showToast('Validation Error', 'Title (min 5) and description (min 20) are required.', 'error');
      return;
    }
    setSavingEdit(true);
    try {
      await updateComplaintByStudent(profile, complaint, {
        title: editTitle,
        description: editDesc,
      });
      setEditOpen(false);
      showToast('Complaint Updated', 'Your pending complaint was updated.', 'success');
    } catch (err: unknown) {
      showToast('Update Failed', err instanceof Error ? err.message : 'Unable to update.', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      await submitComplaintFeedback({
        student: profile,
        complaint,
        rating,
        comment: comment.trim() || 'Resolved satisfactorily.',
      });
      showToast('Thank You', 'Your feedback has been recorded for KUST Administration.', 'success');
    } catch (err: unknown) {
      showToast('Feedback Failed', err instanceof Error ? err.message : 'Could not submit feedback.', 'error');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handleAiSummary = async () => {
    setAiLoading(true);
    try {
      const res = await aiSummarizeComplaint({ complaint, updates });
      setAiSummary(res);
    } catch (err: unknown) {
      showToast('AI Assistant', err instanceof Error ? err.message : 'Unable to generate summary.', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Complaints
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={aiLoading}
            onClick={() => void handleAiSummary()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            {aiLoading ? 'Summarizing…' : 'AI Case Summary'}
          </button>

          {canStudentEdit && (
            <button
              type="button"
              onClick={() => {
                setEditTitle(complaint.title);
                setEditDesc(complaint.description);
                setEditOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-medium hover:bg-[#173A66]"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Pending Complaint
            </button>
          )}
        </div>
      </div>

      {/* Main Header Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-semibold text-[#0F294A] dark:text-blue-400">
                {complaint.trackingId}
              </span>
              <span>·</span>
              <span>{complaint.categoryName}</span>
              <span>·</span>
              <span>{complaint.departmentName}</span>
              <span>·</span>
              <PriorityIndicator priority={complaint.priority} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {complaint.title}
            </h1>
          </div>
          <StatusIndicator status={complaint.status} />
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap pt-2 border-t border-slate-100 dark:border-slate-800">
          {complaint.description}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Assigned Department</p>
            <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {complaint.departmentName}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Handling Officer</p>
            <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {complaint.assignedAdminName || 'Queued for assignment'}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Submitted On</p>
            <p className="font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
              {complaint.createdAt ? complaint.createdAt.toLocaleString() : '—'}
            </p>
          </div>
        </div>

        {/* Official Outcome Banners */}
        {complaint.status === 'resolved' && complaint.resolutionNotes && (
          <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-emerald-900 dark:text-emerald-200">
                Resolution Notes
              </p>
              <p className="text-emerald-800 dark:text-emerald-300 mt-1 leading-relaxed">
                {complaint.resolutionNotes}
              </p>
            </div>
          </div>
        )}

        {complaint.status === 'rejected' && complaint.rejectionReason && (
          <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-4 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-red-900 dark:text-red-200">Rejection Reason</p>
              <p className="text-red-800 dark:text-red-300 mt-1 leading-relaxed">
                {complaint.rejectionReason}
              </p>
            </div>
          </div>
        )}

        {/* Attachments */}
        {complaint.attachments.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5" />
              Uploaded Attachments ({complaint.attachments.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {complaint.attachments.map((att, i) => (
                <AttachmentCard
                  key={`${att.path || att.storagePath || att.name}_${i}`}
                  attachment={att}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {aiSummary && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-5 space-y-2">
          <p className="text-xs font-semibold text-[#0F294A] dark:text-blue-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            AI Case Brief
          </p>
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            {aiSummary.executiveSummary}
          </p>
          {aiSummary.keyPoints?.length > 0 && (
            <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              {aiSummary.keyPoints.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Visual Status Timeline */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <ComplaintStatusTimeline currentStatus={complaint.status} updates={updates} />
      </div>

      {/* Post-Resolution Feedback */}
      {complaint.status === 'resolved' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Resolution Satisfaction Feedback
          </h2>

          {feedback ? (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 space-y-2">
              <div className="flex items-center gap-1 text-amber-500">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${n <= feedback.rating ? 'fill-current' : 'opacity-25'}`}
                  />
                ))}
                <span className="ml-2 text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                  {feedback.rating} / 5 Submitted
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300">{feedback.comment}</p>
            </div>
          ) : (
            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Rate how satisfied you are with the resolution:
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className={`p-2 rounded-lg border transition-colors ${
                        rating >= n
                          ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-500'
                          : 'border-slate-200 dark:border-slate-700 text-slate-400'
                      }`}
                      aria-label={`Rate ${n} stars`}
                    >
                      <Star className={`w-5 h-5 ${rating >= n ? 'fill-current' : ''}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Written Feedback & Comments
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with how the department handled your complaint…"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submittingFeedback}
                className="px-4 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173A66]"
              >
                {submittingFeedback ? 'Submitting…' : 'Submit Feedback'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Edit Pending Complaint Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Pending Complaint"
        subtitle={`Tracking ID: ${complaint.trackingId}`}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">Title</label>
            <input
              type="text"
              required
              minLength={5}
              maxLength={200}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Description
            </label>
            <textarea
              required
              rows={5}
              minLength={20}
              maxLength={5000}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingEdit}
              className="px-4 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-semibold"
            >
              {savingEdit ? 'Saving…' : 'Save Updates'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
