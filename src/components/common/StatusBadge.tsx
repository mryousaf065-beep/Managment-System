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
    textClass: 'text-[#8F6510] dark:text-[#E5C170]',
    bgClass: 'bg-[#D6B66B]/18 dark:bg-[#D6B66B]/14 border-[#D6B66B]/45 dark:border-[#D6B66B]/30',
    Icon: Clock,
  },
  under_review: {
    label: 'Under Review',
    textClass: 'text-[#1E4B63] dark:text-[#89C2DC]',
    bgClass: 'bg-[#1E4B63]/10 dark:bg-[#89C2DC]/12 border-[#1E4B63]/25 dark:border-[#89C2DC]/28',
    Icon: Eye,
  },
  in_progress: {
    label: 'In Progress',
    textClass: 'text-[#123D32] dark:text-[#7AD3B8]',
    bgClass: 'bg-[#123D32]/10 dark:bg-[#123D32]/45 border-[#123D32]/25 dark:border-[#7AD3B8]/30',
    Icon: Loader2,
  },
  resolved: {
    label: 'Resolved',
    textClass: 'text-emerald-800 dark:text-emerald-300',
    bgClass: 'bg-emerald-600/10 dark:bg-emerald-950/55 border-emerald-700/25 dark:border-emerald-700/50',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    textClass: 'text-red-800 dark:text-red-300',
    bgClass: 'bg-red-600/10 dark:bg-red-950/55 border-red-700/25 dark:border-red-800/55',
    Icon: XCircle,
  },
};

export const PRIORITY_CONFIG: Record<
  ComplaintPriority,
  { label: string; textClass: string; Icon: typeof Minus }
> = {
  low: { label: 'Low', textClass: 'text-[#55665D] dark:text-[#A9B7A8]', Icon: ArrowDown },
  medium: { label: 'Medium', textClass: 'text-[#123D32] dark:text-[#8FB8A9]', Icon: Minus },
  high: { label: 'High', textClass: 'text-[#9A6F18] dark:text-[#D6B66B]', Icon: ArrowUp },
  urgent: { label: 'Urgent', textClass: 'text-red-700 dark:text-red-400', Icon: AlertOctagon },
};

export function StatusIndicator({ status }: { status: ComplaintStatus }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-xs font-semibold whitespace-nowrap shrink-0 ${cfg.bgClass} ${cfg.textClass}`}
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
    <span className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${cfg.textClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
}

export function RoleText({ role }: { role: UserRole }) {
  const map: Record<UserRole, { label: string; cls: string }> = {
    student: { label: 'Student', cls: 'text-[#4C5E55] dark:text-[#A9B7A8]' },
    admin: { label: 'Administrator', cls: 'text-[#123D32] dark:text-[#7AD3B8] font-semibold' },
    super_admin: { label: 'Super Admin', cls: 'text-[#9A7420] dark:text-[#D6B66B] font-semibold' },
  };
  const cfg = map[role] || map.student;
  return <span className={`text-xs whitespace-nowrap ${cfg.cls}`}>{cfg.label}</span>;
}

export function AccountStatusText({ status }: { status: AccountStatus }) {
  const map: Record<AccountStatus, { label: string; cls: string }> = {
    active: { label: 'Active', cls: 'text-emerald-700 dark:text-emerald-400' },
    suspended: { label: 'Suspended', cls: 'text-[#9A7420] dark:text-[#D6B66B]' },
    deleted: { label: 'Deleted', cls: 'text-red-700 dark:text-red-400' },
  };
  const cfg = map[status] || map.active;
  return <span className={`text-xs font-semibold whitespace-nowrap ${cfg.cls}`}>{cfg.label}</span>;
}

export function getAvatarInitials(name?: string | null): string {
  const cleaned = (name || '').trim();
  if (!cleaned) return 'KU';
  const parts = cleaned
    .split(/[\s._-]+/)
    .map((part) => part.replace(/[^a-zA-Z0-9]/g, ''))
    .filter(Boolean);
  if (parts.length === 0) return 'KU';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AvatarInitials({
  name,
  size = 'md',
}: {
  name?: string | null;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeCls =
    size === 'sm'
      ? 'w-8 h-8 text-xs'
      : size === 'lg'
      ? 'w-12 h-12 sm:w-14 sm:h-14 text-base sm:text-lg'
      : 'w-9 h-9 sm:w-10 sm:h-10 text-xs sm:text-sm';
  const displayName = (name || '').trim() || 'KUST User';
  const initials = getAvatarInitials(name);

  return (
    <div
      className={`${sizeCls} rounded-full bg-gradient-to-br from-[#164B3E] to-[#123D32] text-[#F5F1E7] font-display font-bold tracking-wide flex items-center justify-center shrink-0 select-none ring-2 ring-[#D6B66B]/60 shadow-xs`}
      aria-label={displayName}
      title={displayName}
    >
      {initials}
    </div>
  );
}
