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
      className={`rounded-xl border border-[#641E32]/14 ${
        compact ? 'p-2.5' : 'p-3'
      } text-xs bg-[#F4EBDD]/50 space-y-1.5 transition-colors hover:border-[#641E32]/30`}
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
                  className={`${thumbSize} rounded-lg object-cover border border-[#641E32]/15 shrink-0 bg-white`}
                />
              ) : (
                <div
                  className={`${thumbSize} rounded-lg bg-[#641E32]/10 text-[#641E32] flex items-center justify-center shrink-0`}
                >
                  <ImageIcon className="w-4 h-4" />
                </div>
              )
            ) : (
              <div
                className={`${thumbSize} rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0`}
              >
                <FileText className="w-4 h-4" />
              </div>
            )}
            <span className="min-w-0">
              <span className="block truncate font-semibold text-[#30252A]">
                {attachment.name}
              </span>
              <span className="block text-[11px] text-[#6E5B63] tabular-nums mt-0.5">
                {isImage ? 'Image' : 'PDF'} · {sizeText}
              </span>
            </span>
          </a>
        ) : (
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div
              className={`${thumbSize} rounded-lg bg-[#641E32]/8 text-[#6E5B63] flex items-center justify-center shrink-0`}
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
              <p className="truncate font-semibold text-[#30252A]">
                {attachment.name}
              </p>
              <p className="text-[11px] text-[#6E5B63] tabular-nums mt-0.5">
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
              className="inline-flex items-center gap-1 p-1.5 rounded-lg text-[#641E32] hover:bg-[#641E32]/10 transition-colors"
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
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#641E32]/20 text-[11px] font-medium text-[#30252A] hover:bg-white"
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
              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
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
        <p className="flex items-center gap-1.5 text-[11px] text-[#8C6535] leading-snug pt-0.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{urlError}</span>
        </p>
      )}
    </div>
  );
}
