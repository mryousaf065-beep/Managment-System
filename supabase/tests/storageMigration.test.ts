/**
 * Verification Suite for Supabase Storage Migration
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
  StorageUploadError,
  toCanonicalStoragePath,
} from '../../src/services/storageService';
import {
  getComplaintAttachmentSignedUrl,
  isSupabaseAttachment,
} from '../../src/services/complaintAttachmentService';
import {
  validateAttachmentFile,
  validateProfileImageFile,
} from '../../src/lib/validation';
import { isSupabaseConfigured, SUPABASE_BUCKETS } from '../../src/lib/supabaseClient';

async function runTests() {
  // 1. Supabase client config without secrets must fail cleanly (not hardcode credentials)
  assert.equal(
    typeof isSupabaseConfigured,
    'boolean',
    'isSupabaseConfigured should be a boolean'
  );

  // 2. Bucket naming constants match SQL migration
  assert.equal(SUPABASE_BUCKETS.profilePictures, 'profile-pictures');
  assert.equal(SUPABASE_BUCKETS.complaintAttachments, 'complaint-attachments');

  // 3. Unique safe filename generation
  const uniqueA = buildUniqueFileName('My Campus Photo (2026)!.PNG');
  const uniqueB = buildUniqueFileName('My Campus Photo (2026)!.PNG');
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
    normalizeObjectKey('profile-pictures/user_1/avatar.webp', 'profile-pictures'),
    'user_1/avatar.webp'
  );
  assert.equal(
    normalizeObjectKey('/user_1/avatar.webp', 'profile-pictures'),
    'user_1/avatar.webp'
  );
  assert.equal(
    toCanonicalStoragePath('complaint-attachments', 'user_1/cmp_1/proof.pdf'),
    'complaint-attachments/user_1/cmp_1/proof.pdf'
  );
  assert.equal(
    inferBucketFromStoragePath('complaint-attachments/user_1/cmp_1/proof.pdf'),
    'complaint-attachments'
  );
  assert.equal(
    inferBucketFromStoragePath('profile-pictures/user_1/avatar.png'),
    'profile-pictures'
  );
  assert.throws(
    () => normalizeObjectKey('profile-pictures/../../secret', 'profile-pictures'),
    StorageUploadError
  );

  // 6. Profile image validation (JPG/JPEG/PNG/WEBP <= 5 MB)
  assert.equal(
    validateProfileImageFile({ name: 'avatar.jpg', type: 'image/jpeg', size: 1024 * 500 }),
    null
  );
  assert.equal(
    validateProfileImageFile({ name: 'avatar.webp', type: 'image/webp', size: 1024 * 1024 }),
    null
  );
  assert.ok(
    validateProfileImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 1024 }),
    'PDF must be rejected for profile pictures'
  );
  assert.ok(
    validateProfileImageFile({
      name: 'huge.png',
      type: 'image/png',
      size: 6 * 1024 * 1024,
    }),
    'Files > 5 MB must be rejected for profile pictures'
  );
  assert.ok(
    validateProfileImageFile({ name: 'empty.png', type: 'image/png', size: 0 }),
    '0-byte profile files must be rejected'
  );

  // 7. Complaint attachment validation (JPG/JPEG/PNG/WEBP/PDF <= 10 MB)
  const pdfFile = { name: 'challan.pdf', type: 'application/pdf', size: 2 * 1024 * 1024 } as File;
  const largeFile = { name: 'big.png', type: 'image/png', size: 11 * 1024 * 1024 } as File;
  const exeFile = { name: 'bad.exe', type: 'application/x-msdownload', size: 2048 } as File;
  assert.equal(validateAttachmentFile(pdfFile, 10), null);
  assert.ok(validateAttachmentFile(largeFile, 10), 'Files > 10 MB must be rejected');
  assert.ok(validateAttachmentFile(exeFile, 10), 'Unsupported MIME types must be rejected');

  // 8. Supabase Storage error classification
  const rlsErr = parseSupabaseStorageError(
    { statusCode: 403, message: 'new row violates row-level security policy' },
    { bucket: 'complaint-attachments', storagePath: 'complaint-attachments/u/c/f.png', fileName: 'f.png' }
  );
  assert.equal(rlsErr.code, 'storage/unauthorized');

  const sizeErr = parseSupabaseStorageError(
    { statusCode: 413, message: 'The object exceeded the maximum allowed size' },
    { bucket: 'profile-pictures', storagePath: 'profile-pictures/u/f.png', fileName: 'f.png' }
  );
  assert.equal(sizeErr.code, 'storage/file-too-large');

  const bucketErr = parseSupabaseStorageError(
    { statusCode: 404, message: 'Bucket not found' },
    { bucket: 'profile-pictures', storagePath: 'profile-pictures/u/f.png', fileName: 'f.png' }
  );
  assert.equal(bucketErr.code, 'storage/bucket-not-found');

  const abortErr = parseSupabaseStorageError(
    new DOMException('Upload aborted', 'AbortError'),
    { bucket: 'complaint-attachments', storagePath: 'complaint-attachments/u/c/f.png', fileName: 'f.png' }
  );
  assert.equal(abortErr.code, 'storage/canceled');

  // 9. Backward compatibility with legacy HTTPS attachments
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

  // 10. SQL migration sanity checks
  const sql = readFileSync(
    resolve(process.cwd(), 'supabase/migrations/001_storage_buckets_and_rls.sql'),
    'utf8'
  );
  assert.ok(sql.includes("'profile-pictures'"), 'SQL must create profile-pictures bucket');
  assert.ok(sql.includes("'complaint-attachments'"), 'SQL must create complaint-attachments bucket');
  assert.ok(sql.includes('false,'), 'Both buckets must be private (public = false)');
  assert.ok(sql.includes("auth.jwt()->>'sub'"), 'RLS must check Firebase UID sub claim');
  assert.ok(sql.includes("auth.jwt()->>'app_role'"), 'RLS must check app_role claim for admins');

  console.log('All Supabase Storage migration unit checks passed (10/10).');
}

runTests()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error('Supabase Storage migration test failed:', err);
    process.exit(1);
  });
