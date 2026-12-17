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
import { sanitizeSafeHttpsUrl } from '../../services/storageService';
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
  const safeLegacyUrl = sanitizeSafeHttpsUrl(attachment.url);
  const [signedUrl, setSignedUrl] = useState<string>(() => (isSupabase ? '' : safeLegacyUrl));
  const [loadingUrl, setLoadingUrl] = useState<boolean>(isSupabase);
  const [urlError, setUrlError] = useState<string>('');
  const [imgError, setImgError] = useState(false);

  const loadSignedUrl = useCallback(async () => {
    if (!isSupabase) {
      setSignedUrl(safeLegacyUrl);
      setLoadingUrl(false);
      setUrlError(safeLegacyUrl ? '' : 'Attachment URL unavailable or invalid.');
      return;
    }

    setLoadingUrl(true);
    setUrlError('');
    setImgError(false);
    try {
      const url = await getComplaintAttachmentSignedUrl(attachment);
      setSignedUrl(sanitizeSafeHttpsUrl(url));
    } catch (err: unknown) {
      setSignedUrl('');
      setUrlError(err instanceof Error ? err.message : 'Unable to generate secure file link.');
    } finally {
      setLoadingUrl(false);
    }
  }, [attachment, isSupabase, safeLegacyUrl]);

  useEffect(() => {
    let active = true;
    if (!isSupabase) {
      setSignedUrl(safeLegacyUrl);
      setLoadingUrl(false);
      setUrlError(safeLegacyUrl ? '' : 'Attachment URL unavailable or invalid.');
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
  }, [attachment, isSupabase, safeLegacyUrl]);

  const mime = attachment.mimeType || attachment.type || '';
  const isImage = mime.startsWith('image/');
  const sizeText =
    attachment.size >= 1024 * 1024
      ? `${(attachment.size / (1024 * 1024)).toFixed(2)} MB`
      : `${Math.max(1, Math.round(attachment.size / 1024))} KB`;
  const thumbSize = compact ? 'w-9 h-9' : 'w-10 h-10';

  return (
    <div
      className={`rounded-xl border border-[#123D32]/14 dark:border-[#D6B66B]/18 ${
        compact ? 'p-2.5' : 'p-3'
      } text-xs bg-[#F5F1E7]/50 dark:bg-[#0F1A15]/70 space-y-1.5 transition-colors hover:border-[#123D32]/30 dark:hover:border-[#D6B66B]/35`}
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
                  className={`${thumbSize} rounded-lg object-cover border border-[#123D32]/15 dark:border-[#D6B66B]/20 shrink-0 bg-white dark:bg-[#18251F]`}
                />
              ) : (
                <div
                  className={`${thumbSize} rounded-lg bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#123D32] dark:text-[#D6B66B] flex items-center justify-center shrink-0`}
                >
                  <ImageIcon className="w-4 h-4" />
                </div>
              )
            ) : (
              <div
                className={`${thumbSize} rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0`}
              >
                <FileText className="w-4 h-4" />
              </div>
            )}
            <span className="min-w-0">
              <span className="block truncate font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                {attachment.name}
              </span>
              <span className="block text-[11px] text-[#55665D] dark:text-[#A9B7A8] tabular-nums mt-0.5">
                {isImage ? 'Image' : 'PDF'} · {sizeText}
              </span>
            </span>
          </a>
        ) : (
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div
              className={`${thumbSize} rounded-lg bg-[#123D32]/8 dark:bg-[#1E2E27] text-[#55665D] dark:text-[#A9B7A8] flex items-center justify-center shrink-0`}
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
              <p className="truncate font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                {attachment.name}
              </p>
              <p className="text-[11px] text-[#55665D] dark:text-[#A9B7A8] tabular-nums mt-0.5">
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
              className="inline-flex items-center gap-1 p-1.5 rounded-lg text-[#123D32] dark:text-[#D6B66B] hover:bg-[#123D32]/10 dark:hover:bg-[#D6B66B]/10 transition-colors"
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
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-[11px] font-medium text-[#18251F] dark:text-[#F5F1E7] hover:bg-white dark:hover:bg-[#1E2E27]"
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
              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors disabled:opacity-50"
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
        <p className="flex items-center gap-1.5 text-[11px] text-[#8F6510] dark:text-[#D6B66B] leading-snug pt-0.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{urlError}</span>
        </p>
      )}
    </div>
  );
}
