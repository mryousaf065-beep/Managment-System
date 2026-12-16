import React, { useMemo } from 'react';
import {
  Users,
  FileText,
  Clock,
  Eye,
  Loader2,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  ArrowRight,
  BarChart3,
  Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { AvatarInitials, StatusIndicator, PriorityIndicator } from '../../components/common/StatusBadge';
import { VisualFlowcharts } from '../../components/common/VisualFlowcharts';
import type { ActivityLog, Complaint, UserProfile } from '../../types';

export function AdminDashboard({
  complaints,
  deletedComplaints,
  users,
  activityLogs,
  onNavigate,
  onInspectComplaint,
}: {
  complaints: Complaint[];
  deletedComplaints: Complaint[];
  users: UserProfile[];
  activityLogs: ActivityLog[];
  onNavigate: (route: string) => void;
  onInspectComplaint: (complaintId: string) => void;
}) {
  const { profile } = useAuth();
  if (!profile) return null;

  const students = users.filter((u) => u.role === 'student' && u.accountStatus !== 'deleted');
  const admins = users.filter((u) => (u.role === 'admin' || u.role === 'super_admin') && u.accountStatus !== 'deleted');

  const pending = complaints.filter((c) => c.status === 'pending').length;
  const underReview = complaints.filter((c) => c.status === 'under_review').length;
  const inProgress = complaints.filter((c) => c.status === 'in_progress').length;
  const resolved = complaints.filter((c) => c.status === 'resolved').length;
  const rejected = complaints.filter((c) => c.status === 'rejected').length;

  const kpis = [
    { label: 'Total Students', value: students.length, Icon: Users },
    { label: 'Total Complaints', value: complaints.length, Icon: FileText },
    { label: 'Pending', value: pending, Icon: Clock },
    { label: 'Under Review', value: underReview, Icon: Eye },
    { label: 'In Progress', value: inProgress, Icon: Loader2 },
    { label: 'Resolved', value: resolved, Icon: CheckCircle2 },
    { label: 'Rejected', value: rejected, Icon: XCircle },
    { label: 'Administrators', value: admins.length, Icon: ShieldCheck },
  ];

  // Department stats
  const deptData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of complaints) {
      counts.set(c.departmentName, (counts.get(c.departmentName) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name: name.length > 14 ? `${name.slice(0, 12)}…` : name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [complaints]);

  // Last 14 days trend
  const trendData = useMemo(() => {
    const days: Array<{ label: string; key: string; count: number }> = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      days.push({ label, key, count: 0 });
    }
    for (const c of complaints) {
      if (!c.createdAt) continue;
      const key = c.createdAt.toISOString().slice(0, 10);
      const slot = days.find((d) => d.key === key);
      if (slot) slot.count += 1;
    }
    return days;
  }, [complaints]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <AvatarInitials
            name={profile.fullName}
            photoURL={profile.photoURL}
            photoStorageProvider={profile.photoStorageProvider}
            photoStoragePath={profile.photoStoragePath}
            size="lg"
          />
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white truncate">
              {profile.role === 'super_admin' ? 'Super Admin Governance Overview' : 'Administrator Dashboard'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 truncate">
              Welcome, {profile.fullName} · Real-time overview of KUST University grievances and governance.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('admin_complaints')}
            className="px-4 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173A66] transition-colors"
          >
            Manage Complaints
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Export Reports
          </button>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.Icon;
          return (
            <div
              key={k.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="text-xs font-medium">{k.label}</span>
                <Icon className="w-4 h-4 shrink-0" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {k.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              14-Day Complaint Volume
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Daily incoming student complaints
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#0F294A"
                  fill="#3B82F6"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Department Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Top offices by complaint volume
            </p>
          </div>
          <div className="h-64 w-full">
            {deptData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No complaints submitted yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptData} layout="vertical" margin={{ top: 4, right: 12, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis type="category" dataKey="name" width={95} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0F294A" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Review Pending Queue', count: `${pending} waiting`, route: 'admin_complaints', Icon: Clock },
          { label: 'Manage Students & Roles', count: `${students.length} students`, route: 'students', Icon: Users },
          { label: 'Recycle Bin', count: `${deletedComplaints.length} archived`, route: 'recycle_bin', Icon: Trash2 },
          { label: 'Audit Activity Logs', count: `${activityLogs.length} events`, route: 'logs', Icon: ShieldCheck },
        ].map((q) => {
          const Icon = q.Icon;
          return (
            <button
              key={q.label}
              type="button"
              onClick={() => onNavigate(q.route)}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left hover:border-[#0F294A] dark:hover:border-blue-500 transition-colors flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">{q.count}</p>
              </div>
              <Icon className="w-5 h-5 text-[#0F294A] dark:text-blue-400 shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Recent Complaints + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Complaints
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('admin_complaints')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F294A] dark:text-blue-400 hover:underline"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {complaints.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No complaints recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {complaints.slice(0, 6).map((c) => (
                <button
                  key={c.complaintId}
                  type="button"
                  onClick={() => onInspectComplaint(c.complaintId)}
                  className="w-full text-left py-3 px-2 -mx-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {c.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className="font-mono">{c.trackingId}</span>
                      <span>·</span>
                      <span>{c.studentName}</span>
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
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Audit Activity
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('logs')}
              className="text-xs font-medium text-[#0F294A] dark:text-blue-400 hover:underline"
            >
              Full Logs
            </button>
          </div>
          <div className="space-y-3">
            {activityLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono font-semibold text-[#0F294A] dark:text-blue-400">
                    {log.actionType}
                  </span>
                  <span className="text-slate-400 tabular-nums">
                    {log.createdAt ? log.createdAt.toLocaleTimeString() : ''}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">{log.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Administrative Reference Flowcharts */}
      <VisualFlowcharts defaultTab="admin_process" />
    </div>
  );
}
