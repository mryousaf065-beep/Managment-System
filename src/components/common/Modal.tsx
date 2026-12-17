import React, { useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0D1612]/65 backdrop-blur-[3px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            transition={{ duration: 0.18 }}
            className={`relative z-10 w-full ${maxWidth} rounded-2xl border border-[#123D32]/15 dark:border-[#D6B66B]/20 bg-white dark:bg-[#15201B] text-[#18251F] dark:text-[#F5F1E7] shadow-2xl overflow-hidden my-auto`}
          >
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#123D32]/10 dark:border-[#D6B66B]/15 bg-[#F5F1E7]/50 dark:bg-[#18251F]/80">
              <div className="min-w-0">
                <h3 className="text-base font-bold font-display text-[#18251F] dark:text-[#F5F1E7] leading-snug">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-xs text-[#4C5E55] dark:text-[#A9B7A8] mt-0.5">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#4C5E55] dark:text-[#A9B7A8] hover:text-[#18251F] dark:hover:text-[#F5F1E7] hover:bg-[#123D32]/8 dark:hover:bg-[#D6B66B]/10 transition-colors shrink-0"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
  requireConfirmationText,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  loading?: boolean;
  requireConfirmationText?: string;
}) {
  const [typedText, setTypedText] = React.useState('');

  useEffect(() => {
    if (!open) setTypedText('');
  }, [open]);

  const canConfirm =
    !requireConfirmationText ||
    typedText.trim().toUpperCase() === requireConfirmationText.toUpperCase();

  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div
            className={`p-2 rounded-lg shrink-0 ${
              tone === 'danger'
                ? 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400'
                : 'bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#123D32] dark:text-[#D6B66B]'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">{description}</p>
        </div>

        {requireConfirmationText && (
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#18251F] dark:text-[#F5F1E7]">
              Type <span className="font-mono font-semibold">{requireConfirmationText}</span> to confirm:
            </label>
            <input
              type="text"
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              placeholder={requireConfirmationText}
              className="w-full rounded-lg border px-3 py-2 text-sm royal-input"
            />
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-lg border border-[#123D32]/20 dark:border-[#A9B7A8]/20 text-sm font-medium text-[#18251F] dark:text-[#F5F1E7] hover:bg-[#F5F1E7] dark:hover:bg-[#1E2E27] transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading || !canConfirm}
            onClick={() => void onConfirm()}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 ${
              tone === 'danger'
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-[#123D32] hover:bg-[#0D2E26] text-white dark:bg-[#D6B66B] dark:text-[#18251F] dark:hover:bg-[#E2C682]'
            }`}
          >
            {loading ? 'Processing…' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
