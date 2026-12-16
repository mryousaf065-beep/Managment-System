import React from 'react';
import {
  FilePlus2,
  FolderKanban,
  Search,
  UserCog,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  FileText,
  ArrowRight,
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
  const pending = complaints.filter((c) => c.status === 'pending' || c.status === 'under_review').length;
  const inProgress = complaints.filter((c) => c.status === 'in_progress').length;
  const resolved = complaints.filter((c) => c.status === 'resolved').length;
  const rejected = complaints.filter((c) => c.status === 'rejected').length;

  const chartData = [
    { name: 'Pending', count: complaints.filter((c) => c.status === 'pending').length, color: '#D97706' },
    { name: 'Review', count: complaints.filter((c) => c.status === 'under_review').length, color: '#2563EB' },
    { name: 'In Progress', count: inProgress, color: '#4F46E5' },
    { name: 'Resolved', count: resolved, color: '#16A34A' },
    { name: 'Rejected', count: rejected, color: '#DC2626' },
  ];

  const stats = [
    { label: 'Total Complaints', value: total, Icon: FileText, cls: 'text-slate-900 dark:text-white' },
    { label: 'Pending / Review', value: pending, Icon: Clock, cls: 'text-amber-700 dark:text-amber-400' },
    { label: 'In Progress', value: inProgress, Icon: Loader2, cls: 'text-indigo-700 dark:text-indigo-400' },
    { label: 'Resolved', value: resolved, Icon: CheckCircle2, cls: 'text-emerald-700 dark:text-emerald-400' },
    { label: 'Rejected', value: rejected, Icon: XCircle, cls: 'text-red-700 dark:text-red-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <AvatarInitials
            name={profile.fullName}
            photoURL={profile.photoURL}
            photoStorageProvider={profile.photoStorageProvider}
            photoStoragePath={profile.photoStoragePath}
            size="lg"
          />
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white truncate">
              Welcome back, {profile.fullName}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
              <span>{profile.department || 'Department not set'}</span>
              <span>·</span>
              <span className="font-mono">{profile.studentId || 'Student ID not set'}</span>
              <span>·</span>
              <span>{profile.email}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('submit')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-sm font-semibold hover:bg-[#173A66] dark:hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="w-4 h-4" />
          Submit New Complaint
        </button>
      </div>

      {/* 5 Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((s) => {
          const Icon = s.Icon;
          return (
            <div
              key={s.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-slate-500 dark:text-slate-400">
                <span className="text-xs font-medium truncate">{s.label}</span>
                <Icon className="w-4 h-4 shrink-0" />
              </div>
              <p className={`text-2xl font-bold tabular-nums ${s.cls}`}>{s.value}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left hover:border-[#0F294A] dark:hover:border-blue-500 transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {action.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {action.sub}
                </p>
              </div>
              <Icon className="w-5 h-5 text-[#0F294A] dark:text-blue-400 shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Chart + Notifications Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Complaint Status Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Live breakdown across all submitted grievances
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Recent Notifications
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
                className="text-xs font-medium text-[#0F294A] dark:text-blue-400 hover:underline"
              >
                View all
              </button>
            </div>

            {notifications.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
                No recent notifications.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.slice(0, 4).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => n.relatedComplaintId && onOpenComplaint(n.relatedComplaintId)}
                    className="w-full text-left py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-md px-2 -mx-2 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {n.title}
                      </p>
                      <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                        {n.createdAt ? n.createdAt.toLocaleDateString() : ''}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">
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
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Complaints
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('complaints')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F294A] dark:text-blue-400 hover:underline"
            >
              <span>All Complaints</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {complaints.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                You have not submitted any complaints yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('submit')}
                className="px-4 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-medium"
              >
                Submit Your First Complaint
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {complaints.slice(0, 5).map((c) => (
                <button
                  key={c.complaintId}
                  type="button"
                  onClick={() => onOpenComplaint(c.complaintId)}
                  className="w-full text-left py-3 px-2 -mx-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {c.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className="font-mono">{c.trackingId}</span>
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

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Complaint Activity Timeline
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest public status updates across your tickets
            </p>
          </div>

          {recentUpdates.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              Status changes and remarks will appear here chronologically.
            </p>
          ) : (
            <div className="space-y-3">
              {recentUpdates.slice(0, 6).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onOpenComplaint(u.complaintId)}
                  className="w-full text-left rounded-lg border border-slate-200 dark:border-slate-800 p-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#0F294A] dark:text-blue-400">
                      {u.trackingId}
                    </span>
                    <StatusIndicator status={u.newStatus} />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {u.remarks}
                  </p>
                  <p className="text-[11px] text-slate-400 tabular-nums">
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
