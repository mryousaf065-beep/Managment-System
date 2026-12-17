import { auth } from '../lib/firebase';
import { isSupabaseConfigured, SUPABASE_BUCKETS } from '../lib/supabaseClient';
import {
  resolveAttachmentContentType,
  validateAttachmentFile,
  VALIDATION_LIMITS,
} from '../lib/validation';
import type { ComplaintAttachment } from '../types';
import {
  buildUniqueFileName,
  createSignedStorageUrl,
  deleteStorageObject,
  sanitizeSafeHttpsUrl,
  StorageUploadError,
  uploadObjectToSupabase,
  type UploadFileProgress,
  type UploadProgressSummary,
} from './storageService';

export async function uploadComplaintAttachments(
  uid: string,
  complaintId: string,
  files: File[],
  options?: {
    maxSizeMB?: number;
    signal?: AbortSignal;
    onProgress?: (summary: UploadProgressSummary) => void;
  }
): Promise<ComplaintAttachment[]> {
  if (!files.length) return [];

  if (!isSupabaseConfigured) {
    throw new StorageUploadError({
      code: 'storage/unconfigured',
      userMessage:
        'Supabase Storage is not configured. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your environment settings before uploading attachments.',
      technicalDetail: 'isSupabaseConfigured is false.',
    });
  }

  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== uid || currentUser.isAnonymous) {
    throw new StorageUploadError({
      code: 'storage/unauthenticated',
      userMessage: 'You must be signed in as the submitting student to upload attachments.',
      technicalDetail: 'auth.currentUser missing, anonymous, or UID mismatch.',
      statusCode: 401,
    });
  }

  if (files.length > VALIDATION_LIMITS.maxAttachments) {
    throw new StorageUploadError({
      code: 'storage/invalid-argument',
      userMessage: `Maximum ${VALIDATION_LIMITS.maxAttachments} attachments are allowed per complaint.`,
      technicalDetail: `Provided ${files.length} files.`,
    });
  }

  const maxSizeMB = options?.maxSizeMB ?? VALIDATION_LIMITS.defaultMaxFileSizeMB;
  const resolvedFiles: Array<{ file: File; contentType: string }> = [];
  for (const file of files) {
    const validationErr = validateAttachmentFile(file, maxSizeMB);
    if (validationErr) {
      throw new StorageUploadError({
        code: 'storage/invalid-argument',
        userMessage: validationErr,
        technicalDetail: validationErr,
      });
    }
    const contentType = resolveAttachmentContentType(file);
    if (!contentType) {
      throw new StorageUploadError({
        code: 'storage/invalid-argument',
        userMessage: `"${file.name}" has an unsupported file type.`,
        technicalDetail: `Unresolved MIME type for ${file.name}`,
      });
    }
    resolvedFiles.push({ file, contentType });
  }

  const totalBytesAll = resolvedFiles.reduce((acc, item) => acc + item.file.size, 0) || 1;
  const fileStates: UploadFileProgress[] = resolvedFiles.map((item, idx) => ({
    fileIndex: idx,
    fileName: item.file.name,
    bytesTransferred: 0,
    totalBytes: item.file.size,
    percent: 0,
    status: 'pending',
  }));

  const emitProgress = (currentIdx: number) => {
    if (!options?.onProgress) return;
    const totalTransferred = fileStates.reduce((acc, s) => acc + s.bytesTransferred, 0);
    const overallPercent = Math.min(100, Math.round((totalTransferred / totalBytesAll) * 100));
    options.onProgress({
      overallPercent,
      currentFileIndex: currentIdx,
      totalFiles: resolvedFiles.length,
      currentFileName: fileStates[currentIdx]?.fileName || '',
      files: fileStates.map((s) => ({ ...s })),
    });
  };

  const uploadedAttachments: ComplaintAttachment[] = [];

  try {
    for (let i = 0; i < resolvedFiles.length; i++) {
      const { file, contentType } = resolvedFiles[i];
      const uniqueFileName = buildUniqueFileName(file.name);
      const objectKey = `${uid}/${complaintId}/${uniqueFileName}`;

      fileStates[i].status = 'uploading';
      emitProgress(i);

      const uploaded = await uploadObjectToSupabase({
        bucket: SUPABASE_BUCKETS.complaintAttachments,
        objectKey,
        file,
        contentType,
        kind: 'attachment',
        signal: options?.signal,
        onBytesProgress: (bytesTransferred, totalBytes) => {
          fileStates[i].bytesTransferred = bytesTransferred;
          fileStates[i].totalBytes = totalBytes;
          fileStates[i].percent =
            totalBytes > 0 ? Math.min(100, Math.round((bytesTransferred / totalBytes) * 100)) : 0;
          emitProgress(i);
        },
      });

      fileStates[i].bytesTransferred = file.size;
      fileStates[i].percent = 100;
      fileStates[i].status = 'completed';
      emitProgress(i);

      uploadedAttachments.push({
        name: file.name.slice(0, 200),
        url: '', // Private Supabase bucket: never store temporary signed URLs in Firestore
        type: contentType,
        size: file.size,
        storagePath: uploaded.canonicalPath,
        storageProvider: 'supabase',
        bucket: SUPABASE_BUCKETS.complaintAttachments,
        path: uploaded.canonicalPath,
        fileName: uniqueFileName,
        mimeType: contentType,
        uploadedAt: new Date(),
      });
    }

    return uploadedAttachments;
  } catch (err) {
    const currentIdx = Math.max(
      0,
      fileStates.findIndex((f) => f.status === 'uploading')
    );
    if (fileStates[currentIdx]) {
      fileStates[currentIdx].status =
        err instanceof StorageUploadError && err.code === 'storage/canceled'
          ? 'canceled'
          : 'error';
      emitProgress(currentIdx);
    }

    if (uploadedAttachments.length > 0) {
      console.info(
        `[Supabase Storage Rollback] Cleaning up ${uploadedAttachments.length} uploaded attachment(s) after failure/cancellation.`
      );
      await cleanupUploadedAttachments(uploadedAttachments);
    }
    throw err;
  }
}

export function isSupabaseAttachment(attachment: ComplaintAttachment): boolean {
  const path = attachment.path || attachment.storagePath || '';
  return (
    attachment.storageProvider === 'supabase' ||
    attachment.bucket === SUPABASE_BUCKETS.complaintAttachments ||
    path.startsWith(`${SUPABASE_BUCKETS.complaintAttachments}/`)
  );
}

export async function getComplaintAttachmentSignedUrl(
  attachment: ComplaintAttachment,
  expiresInSeconds = 300
): Promise<string> {
  if (isSupabaseAttachment(attachment)) {
    const path = attachment.path || attachment.storagePath;
    if (!path) {
      throw new StorageUploadError({
        code: 'storage/object-not-found',
        userMessage: `Attachment "${attachment.name}" does not have a valid Supabase Storage path.`,
        technicalDetail: 'Missing path/storagePath on Supabase attachment metadata.',
      });
    }
    return createSignedStorageUrl(SUPABASE_BUCKETS.complaintAttachments, path, expiresInSeconds);
  }

  // Backward compatibility for legacy records stored with direct HTTPS URLs
  const safeLegacyUrl = sanitizeSafeHttpsUrl(attachment.url);
  if (safeLegacyUrl) {
    return safeLegacyUrl;
  }

  throw new StorageUploadError({
    code: 'storage/object-not-found',
    userMessage: `Attachment "${attachment.name}" is unavailable or has no accessible URL.`,
    technicalDetail: 'No Supabase storage path or legacy HTTPS URL present.',
  });
}

export async function deleteComplaintAttachmentFile(
  attachment: ComplaintAttachment
): Promise<boolean> {
  if (!isSupabaseAttachment(attachment)) {
    return false;
  }
  const path = attachment.path || attachment.storagePath;
  if (!path) return false;
  return deleteStorageObject(SUPABASE_BUCKETS.complaintAttachments, path);
}

export async function cleanupUploadedAttachments(
  attachments: ComplaintAttachment[]
): Promise<void> {
  if (!attachments.length) return;
  await Promise.allSettled(attachments.map((att) => deleteComplaintAttachmentFile(att)));
}
