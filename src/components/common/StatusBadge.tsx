import { useEffect, useState } from 'react';
import {
  Clock,
  Eye,
  Loader2,
  CheckCircle2,
  XCircle,
  ArrowDown,
  Minus,
  ArrowUp,
  AlertOctagon,
} from 'lucide-react';
import type { ComplaintStatus, ComplaintPriority, UserRole, AccountStatus } from '../../types';

export const STATUS_CONFIG: Record<
  ComplaintStatus,
  { label: string; textClass: string; bgClass: string; Icon: typeof Clock }
> = {
  pending: {
    label: 'Pending',
    textClass: 'text-amber-700 dark:text-amber-300',
    bgClass: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60',
    Icon: Clock,
  },
  under_review: {
    label: 'Under Review',
    textClass: 'text-blue-700 dark:text-blue-300',
    bgClass: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/60',
    Icon: Eye,
  },
  in_progress: {
    label: 'In Progress',
    textClass: 'text-indigo-700 dark:text-indigo-300',
    bgClass: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/60',
    Icon: Loader2,
  },
  resolved: {
    label: 'Resolved',
    textClass: 'text-emerald-700 dark:text-emerald-300',
    bgClass: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    textClass: 'text-red-700 dark:text-red-300',
    bgClass: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/60',
    Icon: XCircle,
  },
};

export const PRIORITY_CONFIG: Record<
  ComplaintPriority,
  { label: string; textClass: string; Icon: typeof Minus }
> = {
  low: { label: 'Low', textClass: 'text-slate-600 dark:text-slate-400', Icon: ArrowDown },
  medium: { label: 'Medium', textClass: 'text-blue-700 dark:text-blue-400', Icon: Minus },
  high: { label: 'High', textClass: 'text-amber-700 dark:text-amber-400', Icon: ArrowUp },
  urgent: { label: 'Urgent', textClass: 'text-red-700 dark:text-red-400', Icon: AlertOctagon },
};

export function StatusIndicator({ status }: { status: ComplaintStatus }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 ${cfg.bgClass} ${cfg.textClass}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
}

export function PriorityIndicator({ priority }: { priority: ComplaintPriority }) {
  const cfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.medium;
  const Icon = cfg.Icon;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap ${cfg.textClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
}

export function RoleText({ role }: { role: UserRole }) {
  const map: Record<UserRole, { label: string; cls: string }> = {
    student: { label: 'Student', cls: 'text-slate-700 dark:text-slate-300' },
    admin: { label: 'Administrator', cls: 'text-blue-700 dark:text-blue-400 font-semibold' },
    super_admin: { label: 'Super Admin', cls: 'text-amber-700 dark:text-amber-400 font-semibold' },
  };
  const cfg = map[role] || map.student;
  return <span className={`text-xs whitespace-nowrap ${cfg.cls}`}>{cfg.label}</span>;
}

export function AccountStatusText({ status }: { status: AccountStatus }) {
  const map: Record<AccountStatus, { label: string; cls: string }> = {
    active: { label: 'Active', cls: 'text-emerald-700 dark:text-emerald-400' },
    suspended: { label: 'Suspended', cls: 'text-amber-700 dark:text-amber-400' },
    deleted: { label: 'Deleted', cls: 'text-red-700 dark:text-red-400' },
  };
  const cfg = map[status] || map.active;
  return <span className={`text-xs font-medium whitespace-nowrap ${cfg.cls}`}>{cfg.label}</span>;
}

import { getProfilePictureSignedUrl } from '../../services/profilePictureService';

export function AvatarInitials({
  name,
  photoURL,
  photoStorageProvider,
  photoStoragePath,
  size = 'md',
}: {
  name: string;
  photoURL?: string;
  photoStorageProvider?: string;
  photoStoragePath?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [imgError, setImgError] = useState(false);
  const isSupabasePhoto = Boolean(
    photoStoragePath &&
      (photoStorageProvider === 'supabase' ||
        photoStoragePath.startsWith('profile-pictures/'))
  );
  const [resolvedUrl, setResolvedUrl] = useState<string>(() =>
    isSupabasePhoto ? '' : photoURL || ''
  );

  useEffect(() => {
    setImgError(false);

    if (!isSupabasePhoto) {
      setResolvedUrl(photoURL || '');
      return;
    }

    let cancelled = false;
    setResolvedUrl('');
    void getProfilePictureSignedUrl(photoStoragePath!)
      .then((signedUrl) => {
        if (!cancelled) {
          setResolvedUrl(signedUrl);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedUrl('');
          setImgError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isSupabasePhoto, photoStoragePath, photoURL]);

  const sizeCls =
    size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-14 h-14 text-lg' : 'w-10 h-10 text-sm';
  const initials = (name || 'KU')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  if (resolvedUrl && !imgError) {
    return (
      <img
        src={resolvedUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeCls} rounded-lg object-cover border border-slate-200 dark:border-slate-800 shrink-0 bg-slate-100 dark:bg-slate-800`}
      />
    );
  }

  return (
    <div
      className={`${sizeCls} rounded-lg bg-[#0F294A] text-white font-semibold flex items-center justify-center shrink-0 select-none`}
      aria-label={name}
    >
      {initials || 'KU'}
    </div>
  );
}
