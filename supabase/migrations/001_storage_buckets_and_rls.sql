-- =============================================================================
-- KUST University Complaint Management System
-- Supabase Storage Migration: Private Buckets + Firebase Third-Party Auth RLS
-- =============================================================================
--
-- Prerequisites in Supabase Dashboard:
-- 1. Enable Firebase Third-Party Auth:
--    Authentication -> Third-Party Auth -> Add provider -> Firebase
--    Firebase Project ID: zinc-iris-sg33w
-- 2. Assign Firebase custom claims (`role: 'authenticated'`, `app_role: 'student'|'admin'|'super_admin'`)
--    via Admin SDK / Cloud Functions (see supabase/scripts/assign-firebase-claims.mjs).
-- 3. Execute this SQL script in Supabase Dashboard -> SQL Editor (or via Supabase CLI).
--
-- Storage Path Conventions:
--   profile-pictures:      {firebaseUserId}/{uniqueFileName}
--   complaint-attachments: {firebaseUserId}/{complaintId}/{uniqueFileName}
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. Create Private Storage Buckets (idempotent upsert)
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'profile-pictures',
  'profile-pictures',
  false,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'complaint-attachments',
  'complaint-attachments',
  false,
  10485760, -- 10 MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- -----------------------------------------------------------------------------
-- 2. Security Helper Expressions (inline)
-- -----------------------------------------------------------------------------
-- Firebase Third-Party Auth JWT claims inspected:
--   auth.jwt()->>'sub'      -> Firebase User UID (string)
--   auth.jwt()->>'iss'      -> 'https://securetoken.google.com/zinc-iris-sg33w'
--   auth.jwt()->>'aud'      -> 'zinc-iris-sg33w'
--   auth.jwt()->>'app_role' -> 'student' | 'admin' | 'super_admin' (optional custom claim)
--
-- Note: Native Firebase ID tokens do not include `"role": "authenticated"` by default,
-- so Supabase evaluates them under the `anon` Postgres role while still populating
-- `auth.jwt()` ONLY after verifying the Firebase RS256 signature.
-- Checking `auth.role() = 'authenticated' OR (iss + aud = zinc-iris-sg33w)` strictly
-- rejects unauthenticated Supabase anon requests (`iss = 'supabase'`, `sub IS NULL`)
-- and anonymous Firebase sessions while allowing real signed-in Firebase users.

-- -----------------------------------------------------------------------------
-- 3. Drop Prior Policies (Idempotent Re-runs)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "profile_pictures_select_owner_or_admin" ON storage.objects;
DROP POLICY IF EXISTS "profile_pictures_insert_owner" ON storage.objects;
DROP POLICY IF EXISTS "profile_pictures_update_owner" ON storage.objects;
DROP POLICY IF EXISTS "profile_pictures_delete_owner" ON storage.objects;

DROP POLICY IF EXISTS "complaint_attachments_select_owner_or_admin" ON storage.objects;
DROP POLICY IF EXISTS "complaint_attachments_insert_owner" ON storage.objects;
DROP POLICY IF EXISTS "complaint_attachments_update_owner_or_admin" ON storage.objects;
DROP POLICY IF EXISTS "complaint_attachments_delete_owner_or_admin" ON storage.objects;

-- -----------------------------------------------------------------------------
-- 4. RLS Policies for PRIVATE bucket: profile-pictures
--    Path contract: {firebaseUserId}/{uniqueFileName}
-- -----------------------------------------------------------------------------

CREATE POLICY "profile_pictures_select_owner_or_admin"
ON storage.objects
FOR SELECT
TO authenticated, anon
USING (
  bucket_id = 'profile-pictures'
  AND auth.jwt() IS NOT NULL
  AND (
    auth.role() = 'authenticated'
    OR (
      (auth.jwt()->>'iss') = 'https://securetoken.google.com/zinc-iris-sg33w'
      AND (auth.jwt()->>'aud') = 'zinc-iris-sg33w'
    )
  )
  AND coalesce(auth.jwt()->'firebase'->>'sign_in_provider', '') <> 'anonymous'
  AND name !~ '(\.\.|^/|\\|\x00)'
  AND array_length(storage.foldername(name), 1) = 1
  AND (
    (auth.jwt()->>'sub') = (storage.foldername(name))[1]
    OR (auth.jwt()->>'app_role') IN ('admin', 'super_admin')
  )
);

CREATE POLICY "profile_pictures_insert_owner"
ON storage.objects
FOR INSERT
TO authenticated, anon
WITH CHECK (
  bucket_id = 'profile-pictures'
  AND auth.jwt() IS NOT NULL
  AND (
    auth.role() = 'authenticated'
    OR (
      (auth.jwt()->>'iss') = 'https://securetoken.google.com/zinc-iris-sg33w'
      AND (auth.jwt()->>'aud') = 'zinc-iris-sg33w'
    )
  )
  AND coalesce(auth.jwt()->'firebase'->>'sign_in_provider', '') <> 'anonymous'
  AND (auth.jwt()->>'sub') IS NOT NULL
  AND length(auth.jwt()->>'sub') > 0
  AND name !~ '(\.\.|^/|\\|\x00)'
  AND array_length(storage.foldername(name), 1) = 1
  AND (auth.jwt()->>'sub') = (storage.foldername(name))[1]
);

CREATE POLICY "profile_pictures_update_owner"
ON storage.objects
FOR UPDATE
TO authenticated, anon
USING (
  bucket_id = 'profile-pictures'
  AND auth.jwt() IS NOT NULL
  AND (
    auth.role() = 'authenticated'
    OR (
      (auth.jwt()->>'iss') = 'https://securetoken.google.com/zinc-iris-sg33w'
      AND (auth.jwt()->>'aud') = 'zinc-iris-sg33w'
    )
  )
  AND coalesce(auth.jwt()->'firebase'->>'sign_in_provider', '') <> 'anonymous'
  AND name !~ '(\.\.|^/|\\|\x00)'
  AND array_length(storage.foldername(name), 1) = 1
  AND (auth.jwt()->>'sub') = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'profile-pictures'
  AND auth.jwt() IS NOT NULL
  AND (
    auth.role() = 'authenticated'
    OR (
      (auth.jwt()->>'iss') = 'https://securetoken.google.com/zinc-iris-sg33w'
      AND (auth.jwt()->>'aud') = 'zinc-iris-sg33w'
    )
  )
  AND coalesce(auth.jwt()->'firebase'->>'sign_in_provider', '') <> 'anonymous'
  AND name !~ '(\.\.|^/|\\|\x00)'
  AND array_length(storage.foldername(name), 1) = 1
  AND (auth.jwt()->>'sub') = (storage.foldername(name))[1]
);

CREATE POLICY "profile_pictures_delete_owner"
ON storage.objects
FOR DELETE
TO authenticated, anon
USING (
  bucket_id = 'profile-pictures'
  AND auth.jwt() IS NOT NULL
  AND (
    auth.role() = 'authenticated'
    OR (
      (auth.jwt()->>'iss') = 'https://securetoken.google.com/zinc-iris-sg33w'
      AND (auth.jwt()->>'aud') = 'zinc-iris-sg33w'
    )
  )
  AND coalesce(auth.jwt()->'firebase'->>'sign_in_provider', '') <> 'anonymous'
  AND name !~ '(\.\.|^/|\\|\x00)'
  AND array_length(storage.foldername(name), 1) = 1
  AND (auth.jwt()->>'sub') = (storage.foldername(name))[1]
);

-- -----------------------------------------------------------------------------
-- 5. RLS Policies for PRIVATE bucket: complaint-attachments
--    Path contract: {firebaseUserId}/{complaintId}/{uniqueFileName}
-- -----------------------------------------------------------------------------

CREATE POLICY "complaint_attachments_select_owner_or_admin"
ON storage.objects
FOR SELECT
TO authenticated, anon
USING (
  bucket_id = 'complaint-attachments'
  AND auth.jwt() IS NOT NULL
  AND (
    auth.role() = 'authenticated'
    OR (
      (auth.jwt()->>'iss') = 'https://securetoken.google.com/zinc-iris-sg33w'
      AND (auth.jwt()->>'aud') = 'zinc-iris-sg33w'
    )
  )
  AND coalesce(auth.jwt()->'firebase'->>'sign_in_provider', '') <> 'anonymous'
  AND name !~ '(\.\.|^/|\\|\x00)'
  AND array_length(storage.foldername(name), 1) = 2
  AND (
    (auth.jwt()->>'sub') = (storage.foldername(name))[1]
    OR (auth.jwt()->>'app_role') IN ('admin', 'super_admin')
  )
);

CREATE POLICY "complaint_attachments_insert_owner"
ON storage.objects
FOR INSERT
TO authenticated, anon
WITH CHECK (
  bucket_id = 'complaint-attachments'
  AND auth.jwt() IS NOT NULL
  AND (
    auth.role() = 'authenticated'
    OR (
      (auth.jwt()->>'iss') = 'https://securetoken.google.com/zinc-iris-sg33w'
      AND (auth.jwt()->>'aud') = 'zinc-iris-sg33w'
    )
  )
  AND coalesce(auth.jwt()->'firebase'->>'sign_in_provider', '') <> 'anonymous'
  AND (auth.jwt()->>'sub') IS NOT NULL
  AND length(auth.jwt()->>'sub') > 0
  AND name !~ '(\.\.|^/|\\|\x00)'
  AND array_length(storage.foldername(name), 1) = 2
  AND length((storage.foldername(name))[2]) > 0
  AND (auth.jwt()->>'sub') = (storage.foldername(name))[1]
);

CREATE POLICY "complaint_attachments_update_owner_or_admin"
ON storage.objects
FOR UPDATE
TO authenticated, anon
USING (
  bucket_id = 'complaint-attachments'
  AND auth.jwt() IS NOT NULL
  AND (
    auth.role() = 'authenticated'
    OR (
      (auth.jwt()->>'iss') = 'https://securetoken.google.com/zinc-iris-sg33w'
      AND (auth.jwt()->>'aud') = 'zinc-iris-sg33w'
    )
  )
  AND coalesce(auth.jwt()->'firebase'->>'sign_in_provider', '') <> 'anonymous'
  AND name !~ '(\.\.|^/|\\|\x00)'
  AND array_length(storage.foldername(name), 1) = 2
  AND (
    (auth.jwt()->>'sub') = (storage.foldername(name))[1]
    OR (auth.jwt()->>'app_role') IN ('admin', 'super_admin')
  )
)
WITH CHECK (
  bucket_id = 'complaint-attachments'
  AND auth.jwt() IS NOT NULL
  AND (
    auth.role() = 'authenticated'
    OR (
      (auth.jwt()->>'iss') = 'https://securetoken.google.com/zinc-iris-sg33w'
      AND (auth.jwt()->>'aud') = 'zinc-iris-sg33w'
    )
  )
  AND coalesce(auth.jwt()->'firebase'->>'sign_in_provider', '') <> 'anonymous'
  AND name !~ '(\.\.|^/|\\|\x00)'
  AND array_length(storage.foldername(name), 1) = 2
  AND (
    (auth.jwt()->>'sub') = (storage.foldername(name))[1]
    OR (auth.jwt()->>'app_role') IN ('admin', 'super_admin')
  )
);

CREATE POLICY "complaint_attachments_delete_owner_or_admin"
ON storage.objects
FOR DELETE
TO authenticated, anon
USING (
  bucket_id = 'complaint-attachments'
  AND auth.jwt() IS NOT NULL
  AND (
    auth.role() = 'authenticated'
    OR (
      (auth.jwt()->>'iss') = 'https://securetoken.google.com/zinc-iris-sg33w'
      AND (auth.jwt()->>'aud') = 'zinc-iris-sg33w'
    )
  )
  AND coalesce(auth.jwt()->'firebase'->>'sign_in_provider', '') <> 'anonymous'
  AND name !~ '(\.\.|^/|\\|\x00)'
  AND array_length(storage.foldername(name), 1) = 2
  AND (
    (auth.jwt()->>'sub') = (storage.foldername(name))[1]
    OR (auth.jwt()->>'app_role') IN ('admin', 'super_admin')
  )
);

COMMIT;
