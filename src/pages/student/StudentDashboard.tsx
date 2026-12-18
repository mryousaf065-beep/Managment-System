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
    { name: 'Under Review', count: underReview, color: '#D4AF7F' },
    { name: 'In Progress', count: inProgress, color: '#8C2D47' },
    { name: 'Resolved', count: resolved, color: '#1E7A56' },
    { name: 'Rejected', count: rejected, color: '#DC2626' },
  ];

  const stats = [
    { label: 'Total Complaints', value: total, Icon: FileText, cls: 'text-[#641E32]' },
    { label: 'Pending', value: pending, Icon: Clock, cls: 'text-amber-600' },
    { label: 'Under Review', value: underReview, Icon: Eye, cls: 'text-[#8C6535]' },
    { label: 'In Progress', value: inProgress, Icon: Loader2, cls: 'text-[#8C2D47]' },
    { label: 'Resolved', value: resolved, Icon: CheckCircle2, cls: 'text-[#1E7A56]' },
    { label: 'Rejected', value: rejected, Icon: XCircle, cls: 'text-red-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Emerald Welcome Banner */}
      <div className="emerald-panel rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 text-[#F4EBDD] relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#D4AF7F]/14 blur-2xl"
        />
        <div className="relative flex items-center gap-4 min-w-0">
          <AvatarInitials name={profile.fullName} size="lg" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D4AF7F]">
              Student Governance Workspace
            </p>
            <h1 className="text-xl sm:text-2xl font-bold font-display text-[#F4EBDD] truncate mt-0.5">
              Welcome back, {profile.fullName}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#E6D8CE] mt-1">
              <span>{profile.department || 'Department not set'}</span>
              <span>·</span>
              <span className="font-mono text-[#D4AF7F]">{profile.studentId || 'Student ID not set'}</span>
              <span>·</span>
              <span>{profile.email}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('submit')}
          className="relative inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF7F] text-[#451322] text-sm font-semibold hover:bg-[#E0C298] transition-colors whitespace-nowrap shrink-0 shadow-sm"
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
                <div className="flex items-center justify-between gap-2 text-[#6E5B63]">
                  <span className="text-xs font-medium truncate">{s.label}</span>
                  <Icon className="w-4 h-4 shrink-0 text-[#8C6535]" />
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
              className="royal-glass rounded-2xl p-4 text-left hover:-translate-y-0.5 hover:border-[#D4AF7F]/55 transition-all flex items-center justify-between gap-3 group"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold font-display text-[#30252A] truncate">
                  {action.label}
                </p>
                <p className="text-xs text-[#6E5B63] mt-0.5 truncate">
                  {action.sub}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#641E32]/10 text-[#641E32] flex items-center justify-center shrink-0 group-hover:bg-[#641E32] group-hover:text-[#FFFFFF] transition-colors">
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
              <h2 className="text-base font-bold font-display text-[#451322]">
                Complaint Status Overview
              </h2>
              <p className="text-xs text-[#6E5B63]">
                Live breakdown across all submitted grievances
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#8C6535" strokeOpacity={0.18} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6E5B63' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6E5B63' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #D4AF7F',
                    backgroundColor: '#FFFFFF',
                    color: '#451322',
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
                <Building2 className="w-4 h-4 text-[#8C6535]" />
                <h2 className="text-sm font-bold font-display text-[#451322]">
                  Department & Portal Profile
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="text-xs font-semibold text-[#641E32] hover:underline"
              >
                Update
              </button>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div className="royal-glass-subtle rounded-xl p-3">
                <dt className="text-[#6E5B63]">Department</dt>
                <dd className="font-semibold text-[#30252A] mt-0.5 truncate">
                  {profile.department || 'Not specified'}
                </dd>
              </div>
              <div className="royal-glass-subtle rounded-xl p-3">
                <dt className="text-[#6E5B63]">Registration ID</dt>
                <dd className="font-mono font-semibold text-[#641E32] mt-0.5 truncate">
                  {profile.studentId || 'Not specified'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Recent Notifications */}
          <div className="royal-glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold font-display text-[#451322]">
                Recent Notifications
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
                className="text-xs font-semibold text-[#641E32] hover:underline"
              >
                View all
              </button>
            </div>

            {notifications.length === 0 ? (
              <p className="text-sm text-[#6E5B63] py-5 text-center">
                No recent notifications.
              </p>
            ) : (
              <div className="divide-y divide-[#641E32]/10">
                {notifications.slice(0, 4).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => n.relatedComplaintId && onOpenComplaint(n.relatedComplaintId)}
                    className="w-full text-left py-2.5 hover:bg-[#641E32]/5 rounded-lg px-2 -mx-2 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#30252A] truncate">
                        {n.title}
                      </p>
                      <span className="text-[11px] text-[#6E5B63] tabular-nums shrink-0">
                        {n.createdAt ? n.createdAt.toLocaleDateString() : ''}
                      </span>
                    </div>
                    <p className="text-xs text-[#5E4D54] mt-0.5 line-clamp-1">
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
            <h2 className="text-base font-bold font-display text-[#451322]">
              Recent Complaints
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('complaints')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#641E32] hover:underline"
            >
              <span>All Complaints</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {complaints.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-[#6E5B63]">
                You have not submitted any complaints yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('submit')}
                className="px-4 py-2 rounded-xl bg-[#641E32] text-[#FFFFFF] text-xs font-semibold"
              >
                Submit Your First Complaint
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#641E32]/10">
              {complaints.slice(0, 5).map((c) => (
                <button
                  key={c.complaintId}
                  type="button"
                  onClick={() => onOpenComplaint(c.complaintId)}
                  className="w-full text-left py-3 px-2 -mx-2 rounded-xl hover:bg-[#641E32]/5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#30252A] truncate">
                      {c.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E5B63] mt-0.5">
                      <span className="font-mono text-[#641E32] font-semibold">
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
            <h2 className="text-base font-bold font-display text-[#451322]">
              Complaint Activity Timeline
            </h2>
            <p className="text-xs text-[#6E5B63]">
              Latest public status updates across your tickets
            </p>
          </div>

          {recentUpdates.length === 0 ? (
            <p className="text-sm text-[#6E5B63] py-8 text-center">
              Status changes and remarks will appear here chronologically.
            </p>
          ) : (
            <div className="space-y-3">
              {recentUpdates.slice(0, 6).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onOpenComplaint(u.complaintId)}
                  className="w-full text-left royal-glass-subtle rounded-xl p-3 hover:border-[#D4AF7F]/45 transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#641E32]">
                      {u.trackingId}
                    </span>
                    <StatusIndicator status={u.newStatus} />
                  </div>
                  <p className="text-xs text-[#5E4D54] line-clamp-2">
                    {u.remarks}
                  </p>
                  <p className="text-[11px] text-[#6E5B63] tabular-nums">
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
