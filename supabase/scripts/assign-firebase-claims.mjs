/**
 * Firebase Custom Claims Provisioning Script for Supabase Third-Party Auth
 *
 * Purpose:
 *   Supabase Storage RLS policies validate:
 *     - `role`: 'authenticated' (required by Supabase for Postgres `TO authenticated` role mapping)
 *     - `app_role`: 'student' | 'admin' | 'super_admin' (used by Admin/Super Admin RLS checks)
 *
 * IMPORTANT — Starter Tier Limitation Notice:
 *   AI Studio Starter Tier Firebase projects (such as `zinc-iris-sg33w` inside the hosted
 *   AI Studio runtime) do NOT grant IAM permissions (`roles/firebaseauth.admin` / `roles/datastore.viewer`)
 *   to the runtime service account, so Firebase Admin SDK claim mutations (`setCustomUserClaims`)
 *   CANNOT execute inside `server.ts` on Starter Tier.
 *
 *   Run this script from a local workstation / CI environment authenticated with a
 *   Firebase Service Account JSON (`GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccount.json`)
 *   that has Firebase Authentication Admin permissions, or deploy the same logic inside
 *   Firebase Cloud Functions (`onUserCreate` / `onDocumentWritten('admins/{uid}')`).
 *
 * Usage:
 *   Sync single user by UID:
 *     node supabase/scripts/assign-firebase-claims.mjs --uid <FIREBASE_UID> --role admin
 *   Bulk-sync all users from Firestore `/users` + `/admins` collections:
 *     node supabase/scripts/assign-firebase-claims.mjs --sync-all
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import admin from 'firebase-admin';

const VALID_APP_ROLES = new Set(['student', 'admin', 'super_admin']);

function loadConfig() {
  const configPath = resolve(process.cwd(), 'firebase-applet-config.json');
  return JSON.parse(readFileSync(configPath, 'utf8'));
}

function initAdmin(projectId) {
  if (!admin.apps.length) {
    admin.initializeApp({ projectId });
  }
  return {
    auth: admin.auth(),
    db: admin.firestore(),
  };
}

/**
 * Safely assigns `role: 'authenticated'` and `app_role` while preserving all
 * existing custom claims on the Firebase user record.
 */
export async function assignSupabaseClaimsToUser(authClient, uid, appRole = 'student') {
  if (!VALID_APP_ROLES.has(appRole)) {
    throw new Error(`Invalid app_role "${appRole}". Must be student, admin, or super_admin.`);
  }

  const userRecord = await authClient.getUser(uid);
  const existingClaims = userRecord.customClaims || {};

  const mergedClaims = {
    ...existingClaims,
    role: 'authenticated',
    app_role: appRole,
  };

  await authClient.setCustomUserClaims(uid, mergedClaims);
  return mergedClaims;
}

async function main() {
  const args = process.argv.slice(2);
  const uidIdx = args.indexOf('--uid');
  const roleIdx = args.indexOf('--role');
  const syncAll = args.includes('--sync-all');

  const cfg = loadConfig();
  const { auth, db } = initAdmin(cfg.projectId);
  if (cfg.firestoreDatabaseId && cfg.firestoreDatabaseId !== '(default)') {
    db.settings({ databaseId: cfg.firestoreDatabaseId });
  }

  if (uidIdx !== -1 && args[uidIdx + 1]) {
    const uid = args[uidIdx + 1];
    const requestedRole = roleIdx !== -1 && args[roleIdx + 1] ? args[roleIdx + 1] : 'student';
    const claims = await assignSupabaseClaimsToUser(auth, uid, requestedRole);
    console.log(`Updated claims for ${uid}:`, claims);
    return;
  }

  if (syncAll) {
    const adminsSnap = await db.collection('admins').get();
    const adminRoles = new Map();
    for (const docSnap of adminsSnap.docs) {
      const data = docSnap.data();
      if (data?.role === 'admin' || data?.role === 'super_admin') {
        adminRoles.set(docSnap.id, data.role);
      }
    }

    const usersSnap = await db.collection('users').get();
    let updated = 0;
    for (const userDoc of usersSnap.docs) {
      const data = userDoc.data();
      const roleFromAdmins = adminRoles.get(userDoc.id);
      const effectiveRole =
        roleFromAdmins || (VALID_APP_ROLES.has(data?.role) ? data.role : 'student');
      await assignSupabaseClaimsToUser(auth, userDoc.id, effectiveRole);
      updated += 1;
    }
    console.log(`Synced Supabase Third-Party Auth claims for ${updated} user(s).`);
    return;
  }

  console.error(
    'Usage:\n' +
      '  node supabase/scripts/assign-firebase-claims.mjs --uid <UID> --role <student|admin|super_admin>\n' +
      '  node supabase/scripts/assign-firebase-claims.mjs --sync-all'
  );
  process.exitCode = 1;
}

const isEntrypoint =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isEntrypoint) {
  main().catch((err) => {
    console.error('Claim provisioning failed:', err);
    process.exitCode = 1;
  });
}
