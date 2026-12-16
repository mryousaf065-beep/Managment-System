import { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  AlertCircle,
  RotateCw,
  Trash2,
} from 'lucide-react';
import {
  getComplaintAttachmentSignedUrl,
  isSupabaseAttachment,
} from '../../services/complaintAttachmentService';
import type { ComplaintAttachment } from '../../types';

export function AttachmentCard({
  attachment,
  onDelete,
  deleting = false,
  compact = false,
}: {
  attachment: ComplaintAttachment;
  onDelete?: () => void;
  deleting?: boolean;
  compact?: boolean;
}) {
  const isSupabase = isSupabaseAttachment(attachment);
  const [signedUrl, setSignedUrl] = useState<string>(() =>
    isSupabase ? '' : attachment.url || ''
  );
  const [loadingUrl, setLoadingUrl] = useState<boolean>(isSupabase);
  const [urlError, setUrlError] = useState<string>('');
  const [imgError, setImgError] = useState(false);

  const loadSignedUrl = useCallback(async () => {
    if (!isSupabase) {
      setSignedUrl(attachment.url || '');
      setLoadingUrl(false);
      setUrlError(attachment.url ? '' : 'Attachment URL unavailable.');
      return;
    }

    setLoadingUrl(true);
    setUrlError('');
    setImgError(false);
    try {
      const url = await getComplaintAttachmentSignedUrl(attachment);
      setSignedUrl(url);
    } catch (err: unknown) {
      setSignedUrl('');
      setUrlError(err instanceof Error ? err.message : 'Unable to generate secure file link.');
    } finally {
      setLoadingUrl(false);
    }
  }, [attachment, isSupabase]);

  useEffect(() => {
    let active = true;
    if (!isSupabase) {
      setSignedUrl(attachment.url || '');
      setLoadingUrl(false);
      setUrlError(attachment.url ? '' : 'Attachment URL unavailable.');
      return;
    }

    setLoadingUrl(true);
    setUrlError('');
    setImgError(false);
    void getComplaintAttachmentSignedUrl(attachment)
      .then((url) => {
        if (active) {
          setSignedUrl(url);
          setLoadingUrl(false);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setSignedUrl('');
          setUrlError(
            err instanceof Error ? err.message : 'Unable to generate secure attachment link.'
          );
          setLoadingUrl(false);
        }
      });

    return () => {
      active = false;
    };
  }, [attachment, isSupabase]);

  const mime = attachment.mimeType || attachment.type || '';
  const isImage = mime.startsWith('image/');
  const sizeText =
    attachment.size >= 1024 * 1024
      ? `${(attachment.size / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.max(1, Math.round(attachment.size / 1024))} KB`;
  const thumbSize = compact ? 'w-9 h-9' : 'w-10 h-10';

  return (
    <div
      className={`rounded-lg border border-slate-200 dark:border-slate-700 ${
        compact ? 'p-2' : 'p-2.5'
      } text-xs bg-white dark:bg-slate-900/50 space-y-1.5`}
    >
      <div className="flex items-center justify-between gap-2.5">
        {signedUrl ? (
          <a
            href={signedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 min-w-0 flex-1 hover:opacity-90 transition-opacity"
          >
            {isImage ? (
              !imgError ? (
                <img
                  src={signedUrl}
                  alt={attachment.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className={`${thumbSize} rounded-md object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100 dark:bg-slate-800`}
                />
              ) : (
                <div
                  className={`${thumbSize} rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0`}
                >
                  <ImageIcon className="w-4 h-4" />
                </div>
              )
            ) : (
              <div
                className={`${thumbSize} rounded-md bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0`}
              >
                <FileText className="w-4 h-4" />
              </div>
            )}
            <span className="min-w-0">
              <span className="block truncate font-medium text-slate-800 dark:text-slate-200">
                {attachment.name}
              </span>
              <span className="block text-[11px] text-slate-400 tabular-nums mt-0.5">
                {isImage ? 'Image' : 'PDF'} · {sizeText}
              </span>
            </span>
          </a>
        ) : (
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div
              className={`${thumbSize} rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center shrink-0`}
            >
              {loadingUrl ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isImage ? (
                <ImageIcon className="w-4 h-4" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-800 dark:text-slate-200">
                {attachment.name}
              </p>
              <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                {loadingUrl ? 'Preparing secure preview…' : `${isImage ? 'Image' : 'PDF'} · ${sizeText}`}
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          {signedUrl && (
            <a
              href={signedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 p-1.5 rounded-md text-[#0F294A] dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={`Open ${attachment.name}`}
              aria-label={`Open ${attachment.name}`}
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {urlError && !loadingUrl && (
            <button
              type="button"
              onClick={() => void loadSignedUrl()}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Retry signed URL"
            >
              <RotateCw className="w-3 h-3" />
              Retry
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              disabled={deleting}
              onClick={onDelete}
              className="p-1.5 rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors disabled:opacity-50"
              title={`Delete ${attachment.name}`}
              aria-label={`Delete ${attachment.name}`}
            >
              {deleting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {urlError && (
        <p className="flex items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-400 leading-snug pt-0.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{urlError}</span>
        </p>
      )}
    </div>
  );
}
