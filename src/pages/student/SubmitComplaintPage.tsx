import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Send,
  Upload,
  X,
  Sparkles,
  AlertTriangle,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  validateAttachmentFile,
  validateComplaintInput,
  VALIDATION_LIMITS,
} from '../../lib/validation';
import {
  aiAnalyzeComplaint,
  submitComplaint,
} from '../../services/firestoreService';
import type { UploadProgressSummary } from '../../services/storageService';
import type {
  AiAnalysisResult,
  Category,
  Complaint,
  ComplaintPriority,
  Department,
  SystemSettings,
} from '../../types';

export function SubmitComplaintPage({
  categories,
  departments,
  existingComplaints,
  settings,
  onSuccess,
}: {
  categories: Category[];
  departments: Department[];
  existingComplaints: Complaint[];
  settings: SystemSettings | null;
  onSuccess: (complaintId: string) => void;
}) {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadAbortRef = useRef<AbortController | null>(null);

  const activeCategories = categories.filter((c) => c.isActive);
  const activeDepartments = departments.filter((d) => d.isActive);
  const maxFileSizeMB = Math.min(
    VALIDATION_LIMITS.hardMaxFileSizeMB,
    settings?.maxAttachmentSizeMB || VALIDATION_LIMITS.defaultMaxFileSizeMB
  );

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<ComplaintPriority>('medium');
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitStage, setSubmitStage] = useState<'idle' | 'validating' | 'uploading' | 'saving'>('idle');
  const [uploadProgress, setUploadProgress] = useState<UploadProgressSummary | null>(null);
  const [formError, setFormError] = useState('');

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiAnalysisResult | null>(null);
  const [aiError, setAiError] = useState('');

  const previewUrls = useMemo(
    () =>
      files.map((f) =>
        f.type.startsWith('image/') && typeof URL !== 'undefined' && URL.createObjectURL
          ? URL.createObjectURL(f)
          : ''
      ),
    [files]
  );

  useEffect(() => {
    return () => {
      for (const u of previewUrls) {
        if (u) URL.revokeObjectURL(u);
      }
    };
  }, [previewUrls]);

  if (!profile) return null;

  const handleCategoryChange = (newCatId: string) => {
    setCategoryId(newCatId);
    const matched = activeCategories.find((c) => c.id === newCatId);
    if (matched?.defaultDepartmentId && !departmentId) {
      const deptExists = activeDepartments.some((d) => d.id === matched.defaultDepartmentId);
      if (deptExists) setDepartmentId(matched.defaultDepartmentId);
    }
  };

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;

    const nextFiles = [...files];
    for (const f of selected) {
      if (nextFiles.length >= VALIDATION_LIMITS.maxAttachments) {
        showToast(
          'Attachment Limit Reached',
          `You can attach up to ${VALIDATION_LIMITS.maxAttachments} files per complaint.`,
          'error'
        );
        break;
      }
      const err = validateAttachmentFile(f, maxFileSizeMB);
      if (err) {
        showToast('Invalid File', err, 'error');
        continue;
      }
      nextFiles.push(f);
    }
    setFiles(nextFiles);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRunAiAssistant = async () => {
    setAiError('');
    if (title.trim().length < 3 && description.trim().length < 10) {
      setAiError('Enter a short title or draft description first so the AI assistant can help.');
      return;
    }
    setAiLoading(true);
    try {
      const res = await aiAnalyzeComplaint({
        title,
        description,
        categories: activeCategories,
        departments: activeDepartments,
        recentComplaints: existingComplaints,
      });
      setAiResult(res);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI assistant.');
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiSuggestions = () => {
    if (!aiResult) return;
    if (activeCategories.some((c) => c.id === aiResult.suggestedCategoryId)) {
      setCategoryId(aiResult.suggestedCategoryId);
    }
    if (activeDepartments.some((d) => d.id === aiResult.suggestedDepartmentId)) {
      setDepartmentId(aiResult.suggestedDepartmentId);
    }
    if (['low', 'medium', 'high', 'urgent'].includes(aiResult.suggestedPriority)) {
      setPriority(aiResult.suggestedPriority);
    }
    if (aiResult.improvedDescription && aiResult.improvedDescription.length >= 20) {
      setDescription(aiResult.improvedDescription);
    }
    showToast('Suggestions Applied', 'Review the updated fields before submitting.', 'info');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (profile.accountStatus !== 'active') {
      setFormError('Your account is currently suspended. Contact KUST Student Affairs.');
      return;
    }

    const validationErr = validateComplaintInput({
      title,
      description,
      categoryId,
      departmentId,
    });
    if (validationErr) {
      setFormError(validationErr);
      return;
    }

    const category = activeCategories.find((c) => c.id === categoryId);
    const department = activeDepartments.find((d) => d.id === departmentId);
    if (!category || !department) {
      setFormError('Selected category or department is no longer active.');
      return;
    }

    const controller = new AbortController();
    uploadAbortRef.current = controller;

    setSubmitting(true);
    setSubmitStage('validating');
    setUploadProgress(null);
    try {
      const { complaintId, trackingId } = await submitComplaint({
        student: profile,
        title,
        description,
        category,
        department,
        priority,
        files,
        trackingPrefix: settings?.trackingPrefix || 'KUST',
        maxFileSizeMB,
        signal: controller.signal,
        onStageChange: setSubmitStage,
        onUploadProgress: setUploadProgress,
      });
      showToast(
        `Complaint Submitted (${trackingId})`,
        'Your grievance has been recorded and routed to the department.',
        'success'
      );
      onSuccess(complaintId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to submit complaint.';
      setFormError(msg);
      showToast('Submission Failed', msg, 'error');
    } finally {
      uploadAbortRef.current = null;
      setSubmitting(false);
      setSubmitStage('idle');
    }
  };

  const metadataEmpty = activeCategories.length === 0 || activeDepartments.length === 0;

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
          Submit a Complaint
        </h1>
        <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] mt-1">
          Provide clear factual details and supporting documents. A unique KUST tracking ID will be issued immediately.
        </p>
      </div>

      {metadataEmpty && (
        <div className="rounded-2xl border border-[#D6B66B]/35 bg-[#D6B66B]/12 dark:bg-[#D6B66B]/10 p-4 flex items-start gap-3 text-sm text-[#6B5119] dark:text-[#E5C97B]">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-[#9A792F] dark:text-[#D6B66B]" />
          <div>
            <p className="font-semibold">Departments & Categories Pending Initialization</p>
            <p className="text-xs mt-1">
              University departments and categories have not been configured yet. An authorized KUST administrator must sign in to initialize the campus directory before complaints can be submitted.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 royal-glass rounded-2xl p-5 sm:p-6 space-y-5"
        >
          {formError && (
            <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300">
              {formError}
            </div>
          )}

          {/* Automatically Associated Student Identity */}
          <div className="royal-glass-subtle rounded-xl px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <p className="text-[#55665D] dark:text-[#A9B7A8]">Submitted By</p>
              <p className="font-semibold text-[#18251F] dark:text-[#F5F1E7] truncate mt-0.5">
                {profile.fullName}
              </p>
            </div>
            <div>
              <p className="text-[#55665D] dark:text-[#A9B7A8]">Student ID</p>
              <p className="font-mono font-semibold text-[#123D32] dark:text-[#D6B66B] mt-0.5">
                {profile.studentId || '—'}
              </p>
            </div>
            <div>
              <p className="text-[#55665D] dark:text-[#A9B7A8]">Student Department</p>
              <p className="font-semibold text-[#18251F] dark:text-[#F5F1E7] truncate mt-0.5">
                {profile.department || '—'}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
              Complaint Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={VALIDATION_LIMITS.titleMax}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Wi-Fi outage in Computer Science Lab 3 during morning sessions"
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm royal-input"
            />
            <p className="text-[11px] text-[#55665D] dark:text-[#A9B7A8] tabular-nums">
              {title.length}/{VALIDATION_LIMITS.titleMax} characters
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                Complaint Category <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm royal-input"
              >
                <option value="">Select a category</option>
                {activeCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                Target Department <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm royal-input"
              >
                <option value="">Select department</option>
                {activeDepartments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
              Priority Level <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'low', label: 'Low' },
                  { id: 'medium', label: 'Medium' },
                  { id: 'high', label: 'High' },
                  { id: 'urgent', label: 'Urgent' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPriority(p.id)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                    priority === p.id
                      ? 'border-[#123D32] dark:border-[#D6B66B] bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F]'
                      : 'border-[#123D32]/15 dark:border-[#D6B66B]/20 text-[#4C5E55] dark:text-[#C5D1C5] hover:bg-white/80 dark:hover:bg-[#1E2E27]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
              Detailed Description <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={6}
              minLength={VALIDATION_LIMITS.descriptionMin}
              maxLength={VALIDATION_LIMITS.descriptionMax}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what occurred, when and where it happened, and what resolution you are requesting (minimum 20 characters)..."
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed royal-input"
            />
            <div className="flex justify-between text-[11px] text-[#55665D] dark:text-[#A9B7A8] tabular-nums">
              <span>Minimum {VALIDATION_LIMITS.descriptionMin} characters</span>
              <span>
                {description.length}/{VALIDATION_LIMITS.descriptionMax}
              </span>
            </div>
          </div>

          {/* File Attachments */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7]">
              Attachments (Optional — JPG, JPEG, PNG, WebP, or PDF up to {maxFileSizeMB} MB each, max {VALIDATION_LIMITS.maxAttachments} files)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              disabled={submitting}
              accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
              onChange={handleFileAdd}
              className="hidden"
            />
            <button
              type="button"
              disabled={submitting}
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-xl border border-dashed border-[#123D32]/25 dark:border-[#D6B66B]/30 bg-white/50 dark:bg-[#0D1612]/40 p-5 text-center hover:border-[#123D32] dark:hover:border-[#D6B66B] transition-colors disabled:opacity-60"
            >
              <Upload className="w-5 h-5 mx-auto text-[#9A792F] dark:text-[#D6B66B] mb-1.5" />
              <p className="text-xs font-medium text-[#18251F] dark:text-[#F5F1E7]">
                Click to attach screenshots, photos, or PDF documents
              </p>
            </button>

            {files.length > 0 && (
              <div className="space-y-2 pt-1">
                {files.map((f, idx) => {
                  const fileState = uploadProgress?.files[idx];
                  const thumbUrl = previewUrls[idx];
                  return (
                    <div
                      key={`${f.name}_${idx}`}
                      className="royal-glass-subtle rounded-xl px-3 py-2 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {thumbUrl ? (
                            <img
                              src={thumbUrl}
                              alt={f.name}
                              className="w-8 h-8 rounded object-cover border border-[#123D32]/15 dark:border-[#D6B66B]/20 shrink-0"
                            />
                          ) : (
                            <FileText className="w-4 h-4 text-red-600 shrink-0" />
                          )}
                          <span className="truncate font-medium text-[#18251F] dark:text-[#F5F1E7]">
                            {f.name}
                          </span>
                          <span className="text-[#55665D] dark:text-[#A9B7A8] tabular-nums shrink-0">
                            ({f.size >= 1024 * 1024
                              ? `${(f.size / (1024 * 1024)).toFixed(2)} MB`
                              : `${Math.max(1, Math.round(f.size / 1024))} KB`})
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {fileState && (
                            <span className="tabular-nums font-medium text-[#4C5E55] dark:text-[#C5D1C5]">
                              {fileState.status === 'completed'
                                ? 'Uploaded'
                                : fileState.status === 'uploading'
                                ? `${fileState.percent}%`
                                : fileState.status === 'canceled'
                                ? 'Canceled'
                                : 'Queued'}
                            </span>
                          )}
                          {!submitting && (
                            <button
                              type="button"
                              onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                              className="text-[#55665D] hover:text-red-600 p-1"
                              aria-label={`Remove ${f.name}`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      {fileState && fileState.status !== 'pending' && (
                        <div className="h-1.5 w-full rounded-full bg-[#123D32]/10 dark:bg-[#0D1612] overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${
                              fileState.status === 'completed'
                                ? 'bg-emerald-600'
                                : fileState.status === 'canceled' || fileState.status === 'error'
                                ? 'bg-red-500'
                                : 'bg-[#123D32] dark:bg-[#D6B66B]'
                            }`}
                            style={{ width: `${fileState.percent}%` }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {submitting && uploadProgress && submitStage === 'uploading' && (
              <div className="rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 bg-[#123D32]/8 dark:bg-[#D6B66B]/10 p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2 font-medium text-[#123D32] dark:text-[#D6B66B]">
                  <span className="truncate">
                    Uploading attachment {uploadProgress.currentFileIndex + 1} of{' '}
                    {uploadProgress.totalFiles}: {uploadProgress.currentFileName}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="tabular-nums">{uploadProgress.overallPercent}%</span>
                    <button
                      type="button"
                      onClick={() => uploadAbortRef.current?.abort()}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-red-300 dark:border-red-800 bg-white dark:bg-[#18251F] text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-[11px] font-semibold"
                    >
                      <X className="w-3 h-3" />
                      Cancel Upload
                    </button>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-[#123D32]/15 dark:bg-[#0D1612] overflow-hidden">
                  <div
                    className="h-full bg-[#123D32] dark:bg-[#D6B66B] transition-all duration-200"
                    style={{ width: `${uploadProgress.overallPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={submitting || metadataEmpty}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-sm font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682] transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {submitting
                ? submitStage === 'uploading'
                  ? `Uploading Attachments (${uploadProgress?.overallPercent ?? 0}%)…`
                  : submitStage === 'saving'
                  ? 'Saving Complaint…'
                  : 'Validating…'
                : 'Submit Complaint'}
            </button>
          </div>
        </form>

        {/* AI Complaint Assistant Panel */}
        <aside className="lg:col-span-4 royal-glass rounded-2xl p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#123D32] dark:text-[#D6B66B] shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
                AI Complaint Assistant
              </h2>
              <p className="text-xs text-[#55665D] dark:text-[#A9B7A8] mt-0.5 leading-relaxed">
                Optional helper to suggest category, department, clearer wording, and detect similar existing complaints. All decisions remain strictly human-reviewed.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={aiLoading || metadataEmpty}
            onClick={() => void handleRunAiAssistant()}
            className="w-full py-2.5 px-3 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7] hover:bg-white dark:hover:bg-[#1E2E27] transition-colors disabled:opacity-50"
          >
            {aiLoading ? 'Analyzing Draft…' : 'Analyze Draft with AI'}
          </button>

          {aiError && (
            <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300">
              {aiError}
            </div>
          )}

          {aiResult && (
            <div className="space-y-3 pt-2 border-t border-[#123D32]/12 dark:border-[#D6B66B]/15 text-xs">
              <div className="space-y-1">
                <p className="text-[#55665D] dark:text-[#A9B7A8]">Suggested Routing</p>
                <p className="font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                  {aiResult.suggestedCategoryName} · {aiResult.suggestedDepartmentName}
                </p>
                <p className="text-[#4C5E55] dark:text-[#C5D1C5]">
                  Priority:{' '}
                  <span className="uppercase font-semibold text-[#9A792F] dark:text-[#D6B66B]">
                    {aiResult.suggestedPriority}
                  </span>
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-[#55665D] dark:text-[#A9B7A8]">Clarity Guidance</p>
                <p className="text-[#4C5E55] dark:text-[#C5D1C5] leading-relaxed">
                  {aiResult.clarityFeedback}
                </p>
              </div>

              {aiResult.potentialDuplicates?.length > 0 && (
                <div className="rounded-xl border border-[#D6B66B]/35 bg-[#D6B66B]/12 p-2.5 space-y-1">
                  <p className="font-semibold text-[#6B5119] dark:text-[#E5C97B]">
                    Possible Similar Complaints
                  </p>
                  {aiResult.potentialDuplicates.map((dup) => (
                    <p key={dup.trackingId} className="text-[#6B5119] dark:text-[#D6B66B]">
                      <span className="font-mono font-semibold">{dup.trackingId}</span>: {dup.title} — {dup.reason}
                    </p>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={applyAiSuggestions}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682] transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Apply Category, Dept & Draft
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
