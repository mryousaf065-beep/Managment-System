import { auth } from '../lib/firebase';
import { isSupabaseConfigured, SUPABASE_BUCKETS } from '../lib/supabaseClient';
import { resolveProfileImageContentType, validateProfileImageFile } from '../lib/validation';
import {
  buildUniqueFileName,
  createSignedStorageUrl,
  deleteStorageObject,
  normalizeObjectKey,
  StorageUploadError,
  uploadObjectToSupabase,
} from './storageService';

export interface UploadedProfilePictureResult {
  storageProvider: 'supabase';
  bucket: typeof SUPABASE_BUCKETS.profilePictures;
  path: string;
  fileName: string;
  mimeType: string;
  size: number;
  signedUrl: string;
}

export async function uploadProfilePicture(
  uid: string,
  file: File,
  options?: {
    onProgress?: (percent: number) => void;
    signal?: AbortSignal;
  }
): Promise<UploadedProfilePictureResult> {
  if (!isSupabaseConfigured) {
    throw new StorageUploadError({
      code: 'storage/unconfigured',
      userMessage:
        'Supabase Storage is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY before uploading a profile picture.',
      technicalDetail: 'isSupabaseConfigured is false.',
    });
  }

  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== uid || currentUser.isAnonymous) {
    throw new StorageUploadError({
      code: 'storage/unauthenticated',
      userMessage: 'You must be signed in to your own account to upload a profile picture.',
      technicalDetail: 'auth.currentUser missing, anonymous, or UID mismatch.',
      statusCode: 401,
    });
  }

  const validationError = validateProfileImageFile(file);
  if (validationError) {
    throw new StorageUploadError({
      code: 'storage/invalid-argument',
      userMessage: validationError,
      technicalDetail: validationError,
    });
  }

  const contentType = resolveProfileImageContentType(file);
  if (!contentType) {
    throw new StorageUploadError({
      code: 'storage/invalid-argument',
      userMessage: 'Profile picture must be a JPG, JPEG, PNG, or WEBP image.',
      technicalDetail: `Unsupported image type: ${file.type}`,
    });
  }

  const uniqueFileName = buildUniqueFileName(file.name);
  const objectKey = `${uid}/${uniqueFileName}`;

  const uploaded = await uploadObjectToSupabase({
    bucket: SUPABASE_BUCKETS.profilePictures,
    objectKey,
    file,
    contentType,
    kind: 'profile',
    signal: options?.signal,
    onBytesProgress: (bytesTransferred, totalBytes) => {
      if (options?.onProgress && totalBytes > 0) {
        options.onProgress(Math.min(100, Math.round((bytesTransferred / totalBytes) * 100)));
      }
    },
  });

  const signedUrl = await createSignedStorageUrl(
    SUPABASE_BUCKETS.profilePictures,
    uploaded.objectKey,
    3600
  );

  return {
    storageProvider: 'supabase',
    bucket: SUPABASE_BUCKETS.profilePictures,
    path: uploaded.canonicalPath,
    fileName: uniqueFileName,
    mimeType: contentType,
    size: file.size,
    signedUrl,
  };
}

export async function getProfilePictureSignedUrl(
  storagePath: string,
  expiresInSeconds = 3600
): Promise<string> {
  return createSignedStorageUrl(SUPABASE_BUCKETS.profilePictures, storagePath, expiresInSeconds);
}

export async function removeProfilePictureFile(
  storagePath: string,
  expectedUserUid?: string
): Promise<boolean> {
  if (!storagePath || !isSupabaseConfigured) return false;
  if (!storagePath.startsWith(`${SUPABASE_BUCKETS.profilePictures}/`)) {
    return false;
  }

  try {
    const key = normalizeObjectKey(storagePath, SUPABASE_BUCKETS.profilePictures);
    if (expectedUserUid && !key.startsWith(`${expectedUserUid}/`)) {
      console.warn('[Profile Storage Cleanup Skipped] Path does not belong to user:', storagePath);
      return false;
    }
    return await deleteStorageObject(SUPABASE_BUCKETS.profilePictures, key);
  } catch {
    return false;
  }
}
