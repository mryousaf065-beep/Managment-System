/**
 * Verification Suite for Supabase Complaint Attachment Storage, Initials Avatars, and Security Hardening
 * Run with: npx tsx supabase/tests/storageMigration.test.ts
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  buildUniqueFileName,
  inferBucketFromStoragePath,
  isSafeStoragePath,
  normalizeObjectKey,
  parseSupabaseStorageError,
  sanitizeSafeHttpsUrl,
  StorageUploadError,
  toCanonicalStoragePath,
} from '../../src/services/storageService';
import {
  getComplaintAttachmentSignedUrl,
  isSupabaseAttachment,
} from '../../src/services/complaintAttachmentService';
import { validateAttachmentFile } from '../../src/lib/validation';
import { isSupabaseConfigured, SUPABASE_BUCKETS } from '../../src/lib/supabaseClient';
import { getAvatarInitials } from '../../src/components/common/StatusBadge';
import { buildComplaintsXlsxBytes } from '../../src/lib/exportReports';

async function runTests() {
  // 1. Supabase client config without secrets must fail cleanly (not hardcode credentials)
  assert.equal(
    typeof isSupabaseConfigured,
    'boolean',
    'isSupabaseConfigured should be a boolean'
  );

  // 2. Bucket naming constants preserve complaint-attachments ONLY
  assert.equal(SUPABASE_BUCKETS.complaintAttachments, 'complaint-attachments');
  assert.equal('profilePictures' in SUPABASE_BUCKETS, false);

  // 3. Unique safe filename generation
  const uniqueA = buildUniqueFileName('My Campus Receipt (2026)!.PNG');
  const uniqueB = buildUniqueFileName('My Campus Receipt (2026)!.PNG');
  assert.notEqual(uniqueA, uniqueB, 'Unique filenames must differ across calls');
  assert.ok(uniqueA.endsWith('.png'), 'Extension should be lowercased');
  assert.ok(!uniqueA.includes(' '), 'Spaces must be sanitized');

  // 4. Path safety & traversal prevention
  assert.equal(isSafeStoragePath('uid123/cmp456/file.pdf'), true);
  assert.equal(isSafeStoragePath('../etc/passwd'), false);
  assert.equal(isSafeStoragePath('uid123/../other/file.png'), false);
  assert.equal(isSafeStoragePath('uid123\\file.png'), false);
  assert.equal(isSafeStoragePath('uid123/file\0.png'), false);
  assert.equal(isSafeStoragePath(''), false);

  // 5. Object key normalization across canonical bucket-prefixed and object-only paths
  assert.equal(
    normalizeObjectKey('complaint-attachments/user_1/cmp_1/proof.pdf', 'complaint-attachments'),
    'user_1/cmp_1/proof.pdf'
  );
  assert.equal(
    normalizeObjectKey('/user_1/cmp_1/proof.pdf', 'complaint-attachments'),
    'user_1/cmp_1/proof.pdf'
  );
  assert.equal(
    toCanonicalStoragePath('complaint-attachments', 'user_1/cmp_1/proof.pdf'),
    'complaint-attachments/user_1/cmp_1/proof.pdf'
  );
  assert.equal(
    inferBucketFromStoragePath('complaint-attachments/user_1/cmp_1/proof.pdf'),
    'complaint-attachments'
  );
  assert.equal(inferBucketFromStoragePath('profile-pictures/user_1/avatar.png'), null);
  assert.throws(
    () => normalizeObjectKey('complaint-attachments/../../secret', 'complaint-attachments'),
    StorageUploadError
  );

  // 6. Complaint attachment validation (JPG/JPEG/PNG/WEBP/PDF <= 10 MB)
  const pdfFile = { name: 'challan.pdf', type: 'application/pdf', size: 2 * 1024 * 1024 } as File;
  const imgFile = { name: 'evidence.webp', type: 'image/webp', size: 1024 * 1024 } as File;
  const largeFile = { name: 'big.png', type: 'image/png', size: 11 * 1024 * 1024 } as File;
  const exeFile = { name: 'bad.exe', type: 'application/x-msdownload', size: 2048 } as File;
  assert.equal(validateAttachmentFile(pdfFile, 10), null);
  assert.equal(validateAttachmentFile(imgFile, 10), null);
  assert.ok(validateAttachmentFile(largeFile, 10), 'Files > 10 MB must be rejected');
  assert.ok(validateAttachmentFile(exeFile, 10), 'Unsupported MIME types must be rejected');

  // 7. Supabase Storage error classification
  const rlsErr = parseSupabaseStorageError(
    { statusCode: 403, message: 'new row violates row-level security policy' },
    { bucket: 'complaint-attachments', storagePath: 'complaint-attachments/u/c/f.png', fileName: 'f.png' }
  );
  assert.equal(rlsErr.code, 'storage/unauthorized');

  const sizeErr = parseSupabaseStorageError(
    { statusCode: 413, message: 'The object exceeded the maximum allowed size' },
    { bucket: 'complaint-attachments', storagePath: 'complaint-attachments/u/c/f.png', fileName: 'f.png' }
  );
  assert.equal(sizeErr.code, 'storage/file-too-large');

  const bucketErr = parseSupabaseStorageError(
    { statusCode: 404, message: 'Bucket not found' },
    { bucket: 'complaint-attachments', storagePath: 'complaint-attachments/u/c/f.png', fileName: 'f.png' }
  );
  assert.equal(bucketErr.code, 'storage/bucket-not-found');

  const abortErr = parseSupabaseStorageError(
    new DOMException('Upload aborted', 'AbortError'),
    { bucket: 'complaint-attachments', storagePath: 'complaint-attachments/u/c/f.png', fileName: 'f.png' }
  );
  assert.equal(abortErr.code, 'storage/canceled');

  // 8. HTTPS-only URL sanitization & legacy attachment safety
  assert.equal(sanitizeSafeHttpsUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeSafeHttpsUrl('http://insecure.example.com/a.png'), '');
  assert.equal(sanitizeSafeHttpsUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeSafeHttpsUrl('https://example.com/legacy.png'), 'https://example.com/legacy.png');

  const unsafeLegacyAtt = {
    name: 'xss.png',
    url: 'javascript:alert(1)',
    type: 'image/png',
    size: 1024,
    storagePath: '',
  };
  await assert.rejects(() => getComplaintAttachmentSignedUrl(unsafeLegacyAtt), StorageUploadError);

  const legacyAtt = {
    name: 'legacy.png',
    url: 'https://example.com/legacy.png',
    type: 'image/png',
    size: 4096,
    storagePath: 'complaintAttachments/u1/c1/legacy.png',
  };
  assert.equal(isSupabaseAttachment(legacyAtt), false);
  const resolvedLegacyUrl = await getComplaintAttachmentSignedUrl(legacyAtt);
  assert.equal(resolvedLegacyUrl, 'https://example.com/legacy.png');

  const supaAtt = {
    name: 'proof.pdf',
    url: '',
    type: 'application/pdf',
    size: 4096,
    storagePath: 'complaint-attachments/u1/c1/proof.pdf',
    storageProvider: 'supabase' as const,
    bucket: 'complaint-attachments',
    path: 'complaint-attachments/u1/c1/proof.pdf',
  };
  assert.equal(isSupabaseAttachment(supaAtt), true);

  // 9. Initials avatar formatting (Raza -> R, Muhammad Yousaf -> MY, Admin -> A)
  assert.equal(getAvatarInitials('Raza'), 'R');
  assert.equal(getAvatarInitials('Muhammad Yousaf'), 'MY');
  assert.equal(getAvatarInitials('Admin'), 'A');
  assert.equal(getAvatarInitials('M.Yousaf'), 'MY');
  assert.equal(getAvatarInitials(''), 'KU');
  assert.equal(getAvatarInitials(null), 'KU');

  // 10. Zero-dependency OOXML XLSX output & formula injection neutralization
  const xlsxBytes = buildComplaintsXlsxBytes([
    {
      complaintId: 'cmp_1',
      trackingId: 'KUST-2026-0001',
      studentId: 'stu_1',
      studentName: '=HYPERLINK("http://evil.example","Click")',
      studentEmail: 'student@kust.edu.pk',
      title: '+1+2 Library Wi-Fi outage',
      description: 'Campus library wireless access point offline.',
      categoryId: 'cat_it',
      categoryName: 'IT and Technical Issues',
      departmentId: 'dept_cs',
      departmentName: 'Computer Science',
      priority: 'high',
      status: 'pending',
      attachments: [],
      assignedAdminId: '',
      assignedAdminName: '',
      latestPublicRemark: '',
      rejectionReason: '',
      resolutionNotes: '',
      isDeleted: false,
      deletedAt: null,
      deletedBy: '',
      createdAt: new Date('2026-03-01T10:00:00Z'),
      updatedAt: new Date('2026-03-01T10:00:00Z'),
    },
  ]);
  // ZIP PK header magic bytes
  assert.equal(xlsxBytes[0], 0x50);
  assert.equal(xlsxBytes[1], 0x4b);
  const xlsxText = new TextDecoder().decode(xlsxBytes);
  assert.ok(xlsxText.includes('&apos;=HYPERLINK'), 'Formula prefix must be escaped with leading apostrophe');
  assert.ok(xlsxText.includes('&apos;+1+2 Library'), 'Leading plus sign must be escaped');

  // 11. SQL migration sanity checks for complaint-attachments
  const sql = readFileSync(
    resolve(process.cwd(), 'supabase/migrations/001_storage_buckets_and_rls.sql'),
    'utf8'
  );
  assert.ok(sql.includes("'complaint-attachments'"), 'SQL must define complaint-attachments bucket');
  assert.ok(sql.includes("auth.jwt()->>'sub'"), 'RLS must check Firebase UID sub claim');
  assert.ok(sql.includes("auth.jwt()->>'app_role'"), 'RLS must check app_role claim for admins');

  console.log('All security, storage, XLSX, and initials-avatar checks passed (11/11).');
}

runTests()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error('Verification suite failed:', err);
    process.exit(1);
  });
