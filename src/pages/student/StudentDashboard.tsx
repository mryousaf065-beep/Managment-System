import React from 'react';
import {
  FilePlus2,
  FolderKanban,
  Search,
  UserCog,
  Clock,
  Eye,
  CheckCircle2,
  XCircle,
  Loader2,
  FileText,
  ArrowRight,
  Building2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { AvatarInitials, StatusIndicator, PriorityIndicator } from '../../components/common/StatusBadge';
import { Tilt3DCard, AnimatedCounter } from '../../components/common/AcademicMotion';
import type { Complaint, ComplaintUpdate, NotificationItem } from '../../types';

export function StudentDashboard({
  complaints,
  recentUpdates,
  notifications,
  onNavigate,
  onOpenComplaint,
}: {
  complaints: Complaint[];
  recentUpdates: ComplaintUpdate[];
  notifications: NotificationItem[];
  onNavigate: (route: string) => void;
  onOpenComplaint: (complaintId: string) => void;
}) {
  const { profile } = useAuth();
  if (!profile) return null;

  const total = complaints.length;
  const pending = complaints.filter((c) => c.status === 'pending').length;
  const underReview = complaints.filter((c) => c.status === 'under_review').length;
  const inProgress = complaints.filter((c) => c.status === 'in_progress').length;
  const resolved = complaints.filter((c) => c.status === 'resolved').length;
  const rejected = complaints.filter((c) => c.status === 'rejected').length;

  const chartData = [
    { name: 'Pending', count: pending, color: '#D97706' },
    { name: 'Under Review', count: underReview, color: '#D6B66B' },
    { name: 'In Progress', count: inProgress, color: '#1F6A56' },
    { name: 'Resolved', count: resolved, color: '#1E7A56' },
    { name: 'Rejected', count: rejected, color: '#DC2626' },
  ];

  const stats = [
    { label: 'Total Complaints', value: total, Icon: FileText, cls: 'text-[#123D32] dark:text-[#F5F1E7]' },
    { label: 'Pending', value: pending, Icon: Clock, cls: 'text-amber-600 dark:text-amber-400' },
    { label: 'Under Review', value: underReview, Icon: Eye, cls: 'text-[#9A792F] dark:text-[#D6B66B]' },
    { label: 'In Progress', value: inProgress, Icon: Loader2, cls: 'text-[#1F6A56] dark:text-teal-300' },
    { label: 'Resolved', value: resolved, Icon: CheckCircle2, cls: 'text-[#1E7A56] dark:text-emerald-400' },
    { label: 'Rejected', value: rejected, Icon: XCircle, cls: 'text-red-600 dark:text-red-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Emerald Welcome Banner */}
      <div className="emerald-panel rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 text-[#F5F1E7] relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#D6B66B]/14 blur-2xl"
        />
        <div className="relative flex items-center gap-4 min-w-0">
          <AvatarInitials name={profile.fullName} size="lg" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D6B66B]">
              Student Governance Workspace
            </p>
            <h1 className="text-xl sm:text-2xl font-bold font-display text-[#F5F1E7] truncate mt-0.5">
              Welcome back, {profile.fullName}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#C7D3C6] mt-1">
              <span>{profile.department || 'Department not set'}</span>
              <span>·</span>
              <span className="font-mono text-[#D6B66B]">{profile.studentId || 'Student ID not set'}</span>
              <span>·</span>
              <span>{profile.email}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('submit')}
          className="relative inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#D6B66B] text-[#18251F] text-sm font-semibold hover:bg-[#E2C682] transition-colors whitespace-nowrap shrink-0 shadow-sm"
        >
          <FilePlus2 className="w-4 h-4" />
          Submit New Complaint
        </button>
      </div>

      {/* 6 Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((s) => {
          const Icon = s.Icon;
          return (
            <Tilt3DCard key={s.label} maxTilt={4}>
              <div className="royal-glass rounded-2xl p-4 space-y-2.5 h-full">
                <div className="flex items-center justify-between gap-2 text-[#55665D] dark:text-[#A9B7A8]">
                  <span className="text-xs font-medium truncate">{s.label}</span>
                  <Icon className="w-4 h-4 shrink-0 text-[#9A792F] dark:text-[#D6B66B]" />
                </div>
                <p className={`text-2xl sm:text-3xl font-bold font-display tabular-nums ${s.cls}`}>
                  <AnimatedCounter value={s.value} />
                </p>
              </div>
            </Tilt3DCard>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          {
            label: 'Submit New Complaint',
            sub: 'File a grievance with evidence',
            Icon: FilePlus2,
            onClick: () => onNavigate('submit'),
          },
          {
            label: 'View My Complaints',
            sub: 'Search, filter & inspect cases',
            Icon: FolderKanban,
            onClick: () => onNavigate('complaints'),
          },
          {
            label: 'Track Complaint',
            sub: 'Look up by KUST tracking ID',
            Icon: Search,
            onClick: () => onNavigate('complaints'),
          },
          {
            label: 'Edit Profile',
            sub: 'Update department & student ID',
            Icon: UserCog,
            onClick: () => onNavigate('profile'),
          },
        ].map((action) => {
          const Icon = action.Icon;
          return (
            <button
              key={action.label}
              type="button"
              onClick={action.onClick}
              className="royal-glass rounded-2xl p-4 text-left hover:-translate-y-0.5 hover:border-[#D6B66B]/55 transition-all flex items-center justify-between gap-3 group"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold font-display text-[#18251F] dark:text-[#F5F1E7] truncate">
                  {action.label}
                </p>
                <p className="text-xs text-[#55665D] dark:text-[#A9B7A8] mt-0.5 truncate">
                  {action.sub}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#123D32] dark:text-[#D6B66B] flex items-center justify-center shrink-0 group-hover:bg-[#123D32] group-hover:text-[#F5F1E7] dark:group-hover:bg-[#D6B66B] dark:group-hover:text-[#18251F] transition-colors">
                <Icon className="w-4 h-4" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Chart + Department Info / Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 royal-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
                Complaint Status Overview
              </h2>
              <p className="text-xs text-[#55665D] dark:text-[#A9B7A8]">
                Live breakdown across all submitted grievances
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#9A792F" strokeOpacity={0.18} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(214, 182, 107, 0.35)',
                    backgroundColor: '#121D18',
                    color: '#F5F1E7',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Department & Portal Info Card */}
          <div className="royal-glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#9A792F] dark:text-[#D6B66B]" />
                <h2 className="text-sm font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
                  Department & Portal Profile
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="text-xs font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline"
              >
                Update
              </button>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div className="royal-glass-subtle rounded-xl p-3">
                <dt className="text-[#55665D] dark:text-[#A9B7A8]">Department</dt>
                <dd className="font-semibold text-[#18251F] dark:text-[#F5F1E7] mt-0.5 truncate">
                  {profile.department || 'Not specified'}
                </dd>
              </div>
              <div className="royal-glass-subtle rounded-xl p-3">
                <dt className="text-[#55665D] dark:text-[#A9B7A8]">Registration ID</dt>
                <dd className="font-mono font-semibold text-[#123D32] dark:text-[#D6B66B] mt-0.5 truncate">
                  {profile.studentId || 'Not specified'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Recent Notifications */}
          <div className="royal-glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
                Recent Notifications
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
                className="text-xs font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline"
              >
                View all
              </button>
            </div>

            {notifications.length === 0 ? (
              <p className="text-sm text-[#55665D] dark:text-[#A9B7A8] py-5 text-center">
                No recent notifications.
              </p>
            ) : (
              <div className="divide-y divide-[#123D32]/10 dark:divide-[#D6B66B]/12">
                {notifications.slice(0, 4).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => n.relatedComplaintId && onOpenComplaint(n.relatedComplaintId)}
                    className="w-full text-left py-2.5 hover:bg-[#123D32]/5 dark:hover:bg-[#1E2E27]/60 rounded-lg px-2 -mx-2 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#18251F] dark:text-[#F5F1E7] truncate">
                        {n.title}
                      </p>
                      <span className="text-[11px] text-[#55665D] dark:text-[#A9B7A8] tabular-nums shrink-0">
                        {n.createdAt ? n.createdAt.toLocaleDateString() : ''}
                      </span>
                    </div>
                    <p className="text-xs text-[#4C5E55] dark:text-[#A9B7A8] mt-0.5 line-clamp-1">
                      {n.message}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Complaints + Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 royal-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
              Recent Complaints
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('complaints')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline"
            >
              <span>All Complaints</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {complaints.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-[#55665D] dark:text-[#A9B7A8]">
                You have not submitted any complaints yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('submit')}
                className="px-4 py-2 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-xs font-semibold"
              >
                Submit Your First Complaint
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#123D32]/10 dark:divide-[#D6B66B]/12">
              {complaints.slice(0, 5).map((c) => (
                <button
                  key={c.complaintId}
                  type="button"
                  onClick={() => onOpenComplaint(c.complaintId)}
                  className="w-full text-left py-3 px-2 -mx-2 rounded-xl hover:bg-[#123D32]/5 dark:hover:bg-[#1E2E27]/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#18251F] dark:text-[#F5F1E7] truncate">
                      {c.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#55665D] dark:text-[#A9B7A8] mt-0.5">
                      <span className="font-mono text-[#123D32] dark:text-[#D6B66B] font-semibold">
                        {c.trackingId}
                      </span>
                      <span>·</span>
                      <span>{c.departmentName}</span>
                      <span>·</span>
                      <PriorityIndicator priority={c.priority} />
                    </div>
                  </div>
                  <StatusIndicator status={c.status} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 royal-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
              Complaint Activity Timeline
            </h2>
            <p className="text-xs text-[#55665D] dark:text-[#A9B7A8]">
              Latest public status updates across your tickets
            </p>
          </div>

          {recentUpdates.length === 0 ? (
            <p className="text-sm text-[#55665D] dark:text-[#A9B7A8] py-8 text-center">
              Status changes and remarks will appear here chronologically.
            </p>
          ) : (
            <div className="space-y-3">
              {recentUpdates.slice(0, 6).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onOpenComplaint(u.complaintId)}
                  className="w-full text-left royal-glass-subtle rounded-xl p-3 hover:border-[#D6B66B]/45 transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#123D32] dark:text-[#D6B66B]">
                      {u.trackingId}
                    </span>
                    <StatusIndicator status={u.newStatus} />
                  </div>
                  <p className="text-xs text-[#4C5E55] dark:text-[#C5D1C5] line-clamp-2">
                    {u.remarks}
                  </p>
                  <p className="text-[11px] text-[#55665D] dark:text-[#A9B7A8] tabular-nums">
                    {u.updatedByName} · {u.createdAt ? u.createdAt.toLocaleString() : ''}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
