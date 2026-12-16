export const VALIDATION_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 120,
  titleMin: 5,
  titleMax: 200,
  descriptionMin: 20,
  descriptionMax: 5000,
  remarksMax: 2000,
  rejectionMin: 5,
  rejectionMax: 2000,
  feedbackCommentMax: 2000,
  departmentNameMin: 2,
  departmentNameMax: 120,
  departmentCodeMin: 2,
  departmentCodeMax: 20,
  categoryNameMin: 2,
  categoryNameMax: 120,
  maxAttachments: 5,
  defaultMaxFileSizeMB: 10,
  hardMaxFileSizeMB: 10,
  profileImageMaxFileSizeMB: 5,
} as const;

export const ALLOWED_ATTACHMENT_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export const ALLOWED_PROFILE_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

const EXTENSION_MIME_MAP: Record<string, (typeof ALLOWED_ATTACHMENT_MIME_TYPES)[number]> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  pdf: 'application/pdf',
};

const PROFILE_IMAGE_EXTENSION_MIME_MAP: Record<
  string,
  (typeof ALLOWED_PROFILE_IMAGE_MIME_TYPES)[number]
> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export function resolveAttachmentContentType(file: Pick<File, 'name' | 'type'>): string | null {
  const rawMime = (file.type || '').toLowerCase().trim();
  if (rawMime === 'image/jpg') return 'image/jpeg';
  if (
    ALLOWED_ATTACHMENT_MIME_TYPES.includes(
      rawMime as (typeof ALLOWED_ATTACHMENT_MIME_TYPES)[number]
    )
  ) {
    return rawMime;
  }
  if (rawMime && rawMime !== 'application/octet-stream') {
    return null;
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return EXTENSION_MIME_MAP[ext] || null;
}

export function resolveProfileImageContentType(file: Pick<File, 'name' | 'type'>): string | null {
  const rawMime = (file.type || '').toLowerCase().trim();
  if (rawMime === 'image/jpg') return 'image/jpeg';
  if (
    ALLOWED_PROFILE_IMAGE_MIME_TYPES.includes(
      rawMime as (typeof ALLOWED_PROFILE_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return rawMime;
  }
  if (rawMime && rawMime !== 'application/octet-stream') {
    return null;
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return PROFILE_IMAGE_EXTENSION_MIME_MAP[ext] || null;
}

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidTrackingId(id: string): boolean {
  return /^[A-Z0-9]{2,16}-[0-9]{4}-[0-9]{4,}$/.test(id.trim().toUpperCase());
}

export function validateProfileImageFile(
  file: Pick<File, 'name' | 'type' | 'size'>
): string | null {
  const resolvedType = resolveProfileImageContentType(file);
  if (!resolvedType) {
    return `"${file.name}" has an unsupported image format. Only JPG, JPEG, PNG, and WEBP images are allowed.`;
  }
  if (file.size <= 0) {
    return `"${file.name}" appears to be empty (0 bytes) and cannot be uploaded.`;
  }
  const maxBytes = VALIDATION_LIMITS.profileImageMaxFileSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return `"${file.name}" (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds the ${VALIDATION_LIMITS.profileImageMaxFileSizeMB} MB profile picture limit.`;
  }
  return null;
}

export function validateAttachmentFile(
  file: File,
  maxSizeMB: number = VALIDATION_LIMITS.defaultMaxFileSizeMB
): string | null {
  const effectiveMaxMB = Math.min(
    VALIDATION_LIMITS.hardMaxFileSizeMB,
    Math.max(1, maxSizeMB || VALIDATION_LIMITS.defaultMaxFileSizeMB)
  );
  const resolvedType = resolveAttachmentContentType(file);
  if (!resolvedType) {
    return `"${file.name}" has an unsupported format. Only JPG, JPEG, PNG, WebP, and PDF files are allowed.`;
  }
  if (file.size <= 0) {
    return `"${file.name}" appears to be empty (0 bytes) and cannot be uploaded.`;
  }
  const maxBytes = effectiveMaxMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return `"${file.name}" (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds the ${effectiveMaxMB} MB file size limit.`;
  }
  return null;
}

export function validateComplaintInput(input: {
  title: string;
  description: string;
  categoryId: string;
  departmentId: string;
}): string | null {
  const title = input.title.trim();
  const description = input.description.trim();

  if (title.length < VALIDATION_LIMITS.titleMin) {
    return `Complaint title must be at least ${VALIDATION_LIMITS.titleMin} characters.`;
  }
  if (title.length > VALIDATION_LIMITS.titleMax) {
    return `Complaint title cannot exceed ${VALIDATION_LIMITS.titleMax} characters.`;
  }
  if (!input.categoryId) {
    return 'Please select a complaint category.';
  }
  if (!input.departmentId) {
    return 'Please select the relevant department.';
  }
  if (description.length < VALIDATION_LIMITS.descriptionMin) {
    return `Complaint description must be at least ${VALIDATION_LIMITS.descriptionMin} characters so administrators can investigate effectively.`;
  }
  if (description.length > VALIDATION_LIMITS.descriptionMax) {
    return `Complaint description cannot exceed ${VALIDATION_LIMITS.descriptionMax} characters.`;
  }
  return null;
}
