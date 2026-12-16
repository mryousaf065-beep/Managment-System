import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { auth } from './firebase';

function readEnvVar(key: string): string {
  // Browser Vite env
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    const val = (import.meta.env as Record<string, unknown>)[key];
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
  }
  // Node / tsx fallback for unit verification scripts
  if (typeof process !== 'undefined' && process.env) {
    const val = process.env[key];
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
  }
  return '';
}

function isPlaceholderValue(value: string): boolean {
  if (!value) return true;
  const upper = value.toUpperCase();
  return (
    upper.includes('YOUR_') ||
    upper.includes('MY_') ||
    upper.includes('PLACEHOLDER') ||
    upper === 'UNDEFINED' ||
    upper === 'NULL'
  );
}

function isValidHttpUrl(value: string): boolean {
  if (!value || isPlaceholderValue(value)) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidSupabaseKey(value: string): boolean {
  if (!value || isPlaceholderValue(value)) return false;
  return value.length >= 20 && (value.startsWith('sb_publishable_') || value.startsWith('eyJ'));
}

export const SUPABASE_URL = readEnvVar('VITE_SUPABASE_URL').replace(/\/+$/, '');
export const SUPABASE_PUBLISHABLE_KEY = readEnvVar('VITE_SUPABASE_PUBLISHABLE_KEY');

export const SUPABASE_BUCKETS = {
  profilePictures: 'profile-pictures',
  complaintAttachments: 'complaint-attachments',
} as const;

export type SupabaseBucketName = (typeof SUPABASE_BUCKETS)[keyof typeof SUPABASE_BUCKETS];

export const isSupabaseConfigured =
  isValidHttpUrl(SUPABASE_URL) && isValidSupabaseKey(SUPABASE_PUBLISHABLE_KEY);

/**
 * Returns the active signed-in Firebase user's ID token for Supabase Third-Party Auth.
 * Supabase verifies this JWT against Firebase project `zinc-iris-sg33w` when
 * Firebase Third-Party Auth is enabled in the Supabase Dashboard.
 */
export async function getFirebaseAccessToken(): Promise<string | null> {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.isAnonymous) {
    return null;
  }
  try {
    return await currentUser.getIdToken();
  } catch (err) {
    console.warn('[Supabase Auth Bridge] Could not obtain Firebase ID token:', err);
    return null;
  }
}

/**
 * Centralized Supabase client configured for Firebase Third-Party Auth.
 * Firebase Auth manages user sessions; Supabase Storage enforces RLS policies
 * directly against the verified Firebase JWT (`auth.jwt()->>'sub'`).
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      accessToken: getFirebaseAccessToken,
    })
  : null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error(
      'Supabase Storage is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your environment variables, then restart the application.'
    );
  }
  return supabase;
}
