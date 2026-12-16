import {
  getFirebaseAccessToken,
  getSupabaseClient,
  isSupabaseConfigured,
  SUPABASE_BUCKETS,
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_URL,
  type SupabaseBucketName,
} from '../lib/supabaseClient';

export interface UploadFileProgress {
  fileIndex: number;
  fileName: string;
  bytesTransferred: number;
  totalBytes: number;
  percent: number;
  status: 'pending' | 'uploading' | 'completed' | 'error' | 'canceled';
}

export interface UploadProgressSummary {
  overallPercent: number;
  currentFileIndex: number;
  totalFiles: number;
  currentFileName: string;
  files: UploadFileProgress[];
}

export class StorageUploadError extends Error {
  readonly code: string;
  readonly userMessage: string;
  readonly technicalDetail: string;
  readonly statusCode?: number;

  constructor(params: {
    code: string;
    userMessage: string;
    technicalDetail: string;
    statusCode?: number;
  }) {
    super(params.userMessage);
    this.name = 'StorageUploadError';
    this.code = params.code;
    this.userMessage = params.userMessage;
    this.technicalDetail = params.technicalDetail;
    this.statusCode = params.statusCode;
  }
}

interface SignedUrlCacheEntry {
  url: string;
  expiresAtMs: number;
}

const signedUrlCache = new Map<string, SignedUrlCacheEntry>();

function createUniqueIdSegment(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 12);
  }
  return Math.random().toString(36).slice(2, 14);
}

export function buildUniqueFileName(originalName: string): string {
  const trimmed = originalName.trim() || 'attachment';
  const lastDot = trimmed.lastIndexOf('.');
  const rawBase = lastDot > 0 ? trimmed.slice(0, lastDot) : trimmed;
  const rawExt = lastDot > 0 ? trimmed.slice(lastDot + 1) : '';
  const safeBase =
    rawBase.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').slice(0, 72) || 'file';
  const safeExt = rawExt.replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 10);
  const stamp = `${Date.now()}_${createUniqueIdSegment()}`;
  return safeExt ? `${stamp}_${safeBase}.${safeExt}` : `${stamp}_${safeBase}`;
}

/**
 * Validates relative storage keys and rejects traversal attempts (`..`),
 * Windows backslashes, null bytes, or empty segments.
 */
export function isSafeStoragePath(rawPath: string): boolean {
  if (!rawPath || typeof rawPath !== 'string') return false;
  if (rawPath.includes('\0') || rawPath.includes('\\')) return false;
  const trimmed = rawPath.trim().replace(/^\/+/, '');
  if (!trimmed) return false;
  const segments = trimmed.split('/');
  if (segments.some((seg) => !seg || seg === '.' || seg === '..')) return false;
  return true;
}

/**
 * Normalizes either `{bucket}/{uid}/...` or `{uid}/...` into the exact Supabase
 * object key (`{uid}/...`) required by `supabase.storage.from(bucket)`.
 */
export function normalizeObjectKey(pathOrKey: string, bucket: SupabaseBucketName): string {
  if (!isSafeStoragePath(pathOrKey)) {
    throw new StorageUploadError({
      code: 'storage/invalid-path',
      userMessage: 'The requested file path is invalid or unsafe.',
      technicalDetail: `Unsafe storage path rejected: "${pathOrKey}"`,
    });
  }
  let clean = pathOrKey.trim().replace(/^\/+/, '');
  const prefix = `${bucket}/`;
  if (clean.startsWith(prefix)) {
    clean = clean.slice(prefix.length);
  }
  if (!isSafeStoragePath(clean)) {
    throw new StorageUploadError({
      code: 'storage/invalid-path',
      userMessage: 'The requested storage object key is empty or invalid.',
      technicalDetail: `Normalized key invalid for bucket "${bucket}": "${pathOrKey}"`,
    });
  }
  return clean;
}

export function toCanonicalStoragePath(bucket: SupabaseBucketName, objectKey: string): string {
  const normalized = normalizeObjectKey(objectKey, bucket);
  return `${bucket}/${normalized}`;
}

export function extractSupabaseErrorDetails(err: unknown): {
  statusCode?: number;
  errorName: string;
  rawMessage: string;
} {
  const obj = err as {
    statusCode?: number | string;
    status?: number;
    error?: string;
    message?: string;
  };
  const parsedStatus =
    typeof obj?.statusCode === 'number'
      ? obj.statusCode
      : typeof obj?.statusCode === 'string' && /^\d+$/.test(obj.statusCode)
      ? Number(obj.statusCode)
      : typeof obj?.status === 'number'
      ? obj.status
      : undefined;
  const errorName = typeof obj?.error === 'string' ? obj.error : '';
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof obj?.message === 'string'
      ? obj.message
      : String(err);
  return { statusCode: parsedStatus, errorName, rawMessage };
}

export function parseSupabaseStorageError(
  err: unknown,
  context: {
    bucket?: SupabaseBucketName | string;
    storagePath: string;
    fileName: string;
    fileSize?: number;
    fileType?: string;
    kind?: 'profile' | 'attachment' | 'signed-url' | 'delete';
  }
): StorageUploadError {
  if (err instanceof StorageUploadError) {
    return err;
  }

  const kind = context.kind || 'attachment';
  const itemLabel =
    kind === 'profile' ? 'Profile picture' : kind === 'signed-url' ? 'File preview' : 'Attachment';
  const { statusCode, errorName, rawMessage } = extractSupabaseErrorDetails(err);
  const text = `${errorName} ${rawMessage}`.toLowerCase();
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  console.error('[Supabase Storage Error]', {
    kind,
    bucket: context.bucket || '(unspecified)',
    storagePath: context.storagePath,
    fileName: context.fileName,
    fileSize: context.fileSize,
    fileType: context.fileType,
    statusCode,
    errorName,
    isOffline,
    rawMessage,
  });

  if (
    (err instanceof DOMException && err.name === 'AbortError') ||
    text.includes('abort') ||
    text.includes('canceled') ||
    text.includes('cancelled')
  ) {
    return new StorageUploadError({
      code: 'storage/canceled',
      userMessage:
        kind === 'profile'
          ? `Profile picture upload "${context.fileName}" was canceled.`
          : `Upload of "${context.fileName}" was canceled. No incomplete complaint was submitted.`,
      technicalDetail: rawMessage,
      statusCode,
    });
  }

  if (
    text.includes('supabase storage is not configured') ||
    text.includes('invalid api key') ||
    text.includes('no api key found') ||
    (!isSupabaseConfigured && statusCode === undefined)
  ) {
    return new StorageUploadError({
      code: 'storage/unconfigured',
      userMessage:
        'Supabase Storage is not configured with valid credentials. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your environment secrets and enable Firebase Third-Party Auth in Supabase.',
      technicalDetail: rawMessage,
      statusCode,
    });
  }

  if (isOffline || text.includes('network') || text.includes('failed to fetch') || text.includes('timeout')) {
    return new StorageUploadError({
      code: 'storage/network-error',
      userMessage: `${itemLabel} "${context.fileName}" could not be processed due to a network error. Check your internet connection and try again.`,
      technicalDetail: rawMessage,
      statusCode,
    });
  }

  if (text.includes('bucket not found') || (statusCode === 404 && text.includes('bucket'))) {
    return new StorageUploadError({
      code: 'storage/bucket-not-found',
      userMessage: `Supabase Storage bucket "${context.bucket}" does not exist yet. Run the SQL migration in supabase/migrations/001_storage_buckets_and_rls.sql in your Supabase SQL Editor.`,
      technicalDetail: rawMessage,
      statusCode: 404,
    });
  }

  if (text.includes('object not found') || statusCode === 404) {
    return new StorageUploadError({
      code: 'storage/object-not-found',
      userMessage: `The requested file "${context.fileName}" could not be found in Supabase Storage.`,
      technicalDetail: rawMessage,
      statusCode: 404,
    });
  }

  if (
    statusCode === 413 ||
    text.includes('maximum allowed size') ||
    text.includes('payload too large') ||
    text.includes('exceeded the maximum')
  ) {
    return new StorageUploadError({
      code: 'storage/file-too-large',
      userMessage: `"${context.fileName}" exceeds the allowed file size limit in Supabase Storage.`,
      technicalDetail: rawMessage,
      statusCode: statusCode ?? 413,
    });
  }

  if (text.includes('mime type') || text.includes('invalid mime')) {
    return new StorageUploadError({
      code: 'storage/unsupported-type',
      userMessage: `"${context.fileName}" has a file format not permitted by the Supabase Storage bucket policy.`,
      technicalDetail: rawMessage,
      statusCode,
    });
  }

  if (statusCode === 409 || text.includes('already exists') || text.includes('duplicate')) {
    return new StorageUploadError({
      code: 'storage/duplicate-path',
      userMessage: `A file with this path already exists for "${context.fileName}". Please retry.`,
      technicalDetail: rawMessage,
      statusCode: 409,
    });
  }

  if (
    statusCode === 401 ||
    text.includes('jwt') ||
    text.includes('token') ||
    text.includes('unauthenticated') ||
    text.includes('auth session')
  ) {
    return new StorageUploadError({
      code: 'storage/unauthenticated',
      userMessage:
        'Your Firebase authentication session was not accepted or has expired. Sign in again and confirm Firebase Third-Party Auth (project zinc-iris-sg33w) is enabled in Supabase.',
      technicalDetail: rawMessage,
      statusCode: statusCode ?? 401,
    });
  }

  if (
    statusCode === 403 ||
    text.includes('row-level security') ||
    text.includes('violates row-level security') ||
    text.includes('unauthorized') ||
    text.includes('permission denied')
  ) {
    return new StorageUploadError({
      code: 'storage/unauthorized',
      userMessage:
        kind === 'signed-url'
          ? `You do not have permission to access "${context.fileName}".`
          : `Storage security policy rejected "${context.fileName}". Ensure you are signed in to your own account and Supabase RLS policies from 001_storage_buckets_and_rls.sql are applied.`,
      technicalDetail: rawMessage,
      statusCode: statusCode ?? 403,
    });
  }

  return new StorageUploadError({
    code: 'storage/unknown',
    userMessage: `${itemLabel} "${context.fileName}" failed in Supabase Storage: ${rawMessage}`,
    technicalDetail: rawMessage,
    statusCode,
  });
}

export function invalidateSignedUrlCache(bucket: SupabaseBucketName, pathOrKey: string): void {
  try {
    const objectKey = normalizeObjectKey(pathOrKey, bucket);
    signedUrlCache.delete(`${bucket}:${objectKey}`);
  } catch {
    // Ignore invalid path on cache clear
  }
}

export function clearAllSignedUrlCache(): void {
  signedUrlCache.clear();
}

export async function uploadObjectToSupabase(params: {
  bucket: SupabaseBucketName;
  objectKey: string;
  file: File;
  contentType: string;
  kind: 'profile' | 'attachment';
  signal?: AbortSignal;
  onBytesProgress?: (bytesTransferred: number, totalBytes: number) => void;
}): Promise<{ bucket: SupabaseBucketName; objectKey: string; canonicalPath: string }> {
  if (!isSupabaseConfigured) {
    throw new StorageUploadError({
      code: 'storage/unconfigured',
      userMessage:
        'Supabase Storage is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your environment configuration.',
      technicalDetail: 'isSupabaseConfigured is false.',
    });
  }

  if (params.signal?.aborted) {
    throw parseSupabaseStorageError(new DOMException('Upload aborted', 'AbortError'), {
      bucket: params.bucket,
      storagePath: `${params.bucket}/${params.objectKey}`,
      fileName: params.file.name,
      fileSize: params.file.size,
      fileType: params.contentType,
      kind: params.kind,
    });
  }

  const normalizedKey = normalizeObjectKey(params.objectKey, params.bucket);
  const canonicalPath = toCanonicalStoragePath(params.bucket, normalizedKey);
  const accessToken = await getFirebaseAccessToken();

  if (!accessToken) {
    throw new StorageUploadError({
      code: 'storage/unauthenticated',
      userMessage: 'You must be signed in with an active Firebase account to upload files.',
      technicalDetail: 'getFirebaseAccessToken() returned null.',
      statusCode: 401,
    });
  }

  // Use XMLHttpRequest in the browser so users receive real byte-level upload progress
  // and true in-flight upload cancellation via AbortSignal.
  if (typeof XMLHttpRequest !== 'undefined') {
    const encodedPath = normalizedKey
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/');
    const endpoint = `${SUPABASE_URL}/storage/v1/object/${encodeURIComponent(params.bucket)}/${encodedPath}`;

    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      let settled = false;

      const cleanupAbort = () => {
        if (params.signal) {
          params.signal.removeEventListener('abort', handleAbort);
        }
      };

      const handleAbort = () => {
        if (settled) return;
        xhr.abort();
      };

      if (params.signal) {
        params.signal.addEventListener('abort', handleAbort, { once: true });
      }

      xhr.open('POST', endpoint, true);
      xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
      xhr.setRequestHeader('apikey', SUPABASE_PUBLISHABLE_KEY);
      xhr.setRequestHeader('Content-Type', params.contentType);
      xhr.setRequestHeader('x-upsert', 'false');
      xhr.setRequestHeader('cache-control', 'max-age=3600');

      xhr.upload.onprogress = (evt) => {
        if (!params.onBytesProgress) return;
        const total = evt.lengthComputable && evt.total > 0 ? evt.total : params.file.size;
        params.onBytesProgress(Math.min(evt.loaded, total), total);
      };

      xhr.onload = () => {
        if (settled) return;
        settled = true;
        cleanupAbort();

        if (xhr.status >= 200 && xhr.status < 300) {
          params.onBytesProgress?.(params.file.size, params.file.size);
          resolve();
          return;
        }

        let parsedMessage = xhr.responseText || xhr.statusText || `HTTP ${xhr.status}`;
        let parsedError = '';
        try {
          const json = JSON.parse(xhr.responseText || '{}') as {
            message?: string;
            error?: string;
            statusCode?: number | string;
          };
          parsedMessage = json.message || parsedMessage;
          parsedError = json.error || '';
        } catch {
          // Keep raw text
        }

        reject(
          parseSupabaseStorageError(
            {
              statusCode: xhr.status,
              error: parsedError,
              message: parsedMessage,
            },
            {
              bucket: params.bucket,
              storagePath: canonicalPath,
              fileName: params.file.name,
              fileSize: params.file.size,
              fileType: params.contentType,
              kind: params.kind,
            }
          )
        );
      };

      xhr.onerror = () => {
        if (settled) return;
        settled = true;
        cleanupAbort();
        reject(
          parseSupabaseStorageError(new Error('Network error during Supabase Storage upload'), {
            bucket: params.bucket,
            storagePath: canonicalPath,
            fileName: params.file.name,
            fileSize: params.file.size,
            fileType: params.contentType,
            kind: params.kind,
          })
        );
      };

      xhr.ontimeout = () => {
        if (settled) return;
        settled = true;
        cleanupAbort();
        reject(
          parseSupabaseStorageError(new Error('Supabase Storage upload timeout'), {
            bucket: params.bucket,
            storagePath: canonicalPath,
            fileName: params.file.name,
            fileSize: params.file.size,
            fileType: params.contentType,
            kind: params.kind,
          })
        );
      };

      xhr.onabort = () => {
        if (settled) return;
        settled = true;
        cleanupAbort();
        reject(
          parseSupabaseStorageError(new DOMException('Upload canceled by user', 'AbortError'), {
            bucket: params.bucket,
            storagePath: canonicalPath,
            fileName: params.file.name,
            fileSize: params.file.size,
            fileType: params.contentType,
            kind: params.kind,
          })
        );
      };

      xhr.send(params.file);
    });
  } else {
    const client = getSupabaseClient();
    params.onBytesProgress?.(0, params.file.size);
    const { error } = await client.storage.from(params.bucket).upload(normalizedKey, params.file, {
      contentType: params.contentType,
      upsert: false,
      cacheControl: '3600',
    });
    if (error) {
      throw parseSupabaseStorageError(error, {
        bucket: params.bucket,
        storagePath: canonicalPath,
        fileName: params.file.name,
        fileSize: params.file.size,
        fileType: params.contentType,
        kind: params.kind,
      });
    }
    params.onBytesProgress?.(params.file.size, params.file.size);
  }

  return {
    bucket: params.bucket,
    objectKey: normalizedKey,
    canonicalPath,
  };
}

export async function createSignedStorageUrl(
  bucket: SupabaseBucketName,
  pathOrKey: string,
  expiresInSeconds = 300
): Promise<string> {
  if (!isSupabaseConfigured) {
    throw new StorageUploadError({
      code: 'storage/unconfigured',
      userMessage:
        'Supabase Storage is not configured. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to view private files.',
      technicalDetail: 'isSupabaseConfigured is false.',
    });
  }

  const objectKey = normalizeObjectKey(pathOrKey, bucket);
  const cacheKey = `${bucket}:${objectKey}`;
  const now = Date.now();
  const cached = signedUrlCache.get(cacheKey);
  if (cached && cached.expiresAtMs - 30_000 > now) {
    return cached.url;
  }

  const client = getSupabaseClient();
  const { data, error } = await client.storage
    .from(bucket)
    .createSignedUrl(objectKey, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw parseSupabaseStorageError(
      error || new Error('Supabase did not return a signed URL.'),
      {
        bucket,
        storagePath: `${bucket}/${objectKey}`,
        fileName: objectKey.split('/').pop() || objectKey,
        kind: 'signed-url',
      }
    );
  }

  signedUrlCache.set(cacheKey, {
    url: data.signedUrl,
    expiresAtMs: now + expiresInSeconds * 1000,
  });

  return data.signedUrl;
}

export async function deleteStorageObject(
  bucket: SupabaseBucketName,
  pathOrKey: string
): Promise<boolean> {
  if (!pathOrKey || !isSupabaseConfigured) return false;

  try {
    const objectKey = normalizeObjectKey(pathOrKey, bucket);
    const client = getSupabaseClient();
    const { error } = await client.storage.from(bucket).remove([objectKey]);
    invalidateSignedUrlCache(bucket, objectKey);

    if (error) {
      const details = extractSupabaseErrorDetails(error);
      if (details.statusCode === 404 || details.rawMessage.toLowerCase().includes('not found')) {
        return true;
      }
      console.warn('[Supabase Storage Cleanup Warning]', bucket, objectKey, error);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('[Supabase Storage Cleanup Warning]', bucket, pathOrKey, err);
    return false;
  }
}

export function inferBucketFromStoragePath(storagePath: string): SupabaseBucketName | null {
  const clean = (storagePath || '').trim().replace(/^\/+/, '');
  if (clean.startsWith(`${SUPABASE_BUCKETS.profilePictures}/`)) {
    return SUPABASE_BUCKETS.profilePictures;
  }
  if (clean.startsWith(`${SUPABASE_BUCKETS.complaintAttachments}/`)) {
    return SUPABASE_BUCKETS.complaintAttachments;
  }
  return null;
}

export async function deleteStorageFile(storagePath: string): Promise<void> {
  if (!storagePath || !isSupabaseConfigured) return;
  const bucket = inferBucketFromStoragePath(storagePath);
  if (!bucket) return;
  await deleteStorageObject(bucket, storagePath);
}

export async function verifyImageUrlLoadable(url: string, timeoutMs = 8000): Promise<boolean> {
  if (!url || (!url.startsWith('https://') && !url.startsWith('http://'))) return false;
  if (typeof Image === 'undefined') return true;

  return new Promise<boolean>((resolve) => {
    const img = new Image();
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(false);
      }
    }, timeoutMs);

    img.onload = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(true);
      }
    };
    img.onerror = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(false);
      }
    };
    img.referrerPolicy = 'no-referrer';
    img.src = url;
  });
}
