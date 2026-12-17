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
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { AvatarInitials, StatusIndicator, PriorityIndicator } from '../../components/common/StatusBadge';
import { VisualFlowcharts } from '../../components/common/VisualFlowcharts';
import { Tilt3DCard, AnimatedCounter } from '../../components/common/AcademicMotion';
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
    { label: 'Total Students', value: students.length, Icon: Users, cls: 'text-[#123D32] dark:text-[#F5F1E7]' },
    { label: 'Total Complaints', value: complaints.length, Icon: FileText, cls: 'text-[#123D32] dark:text-[#F5F1E7]' },
    { label: 'Pending', value: pending, Icon: Clock, cls: 'text-amber-600 dark:text-amber-400' },
    { label: 'Under Review', value: underReview, Icon: Eye, cls: 'text-[#9A792F] dark:text-[#D6B66B]' },
    { label: 'In Progress', value: inProgress, Icon: Loader2, cls: 'text-[#1F6A56] dark:text-teal-300' },
    { label: 'Resolved', value: resolved, Icon: CheckCircle2, cls: 'text-[#1E7A56] dark:text-emerald-400' },
    { label: 'Rejected', value: rejected, Icon: XCircle, cls: 'text-red-600 dark:text-red-400' },
    { label: 'Administrators', value: admins.length, Icon: ShieldCheck, cls: 'text-[#9A792F] dark:text-[#D6B66B]' },
  ];

  // Department Performance (total vs resolved per department)
  const deptData = useMemo(() => {
    const map = new Map<string, { total: number; resolved: number }>();
    for (const c of complaints) {
      const prev = map.get(c.departmentName) || { total: 0, resolved: 0 };
      prev.total += 1;
      if (c.status === 'resolved') prev.resolved += 1;
      map.set(c.departmentName, prev);
    }
    return Array.from(map.entries())
      .map(([name, val]) => ({
        name: name.length > 15 ? `${name.slice(0, 13)}…` : name,
        total: val.total,
        resolved: val.resolved,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 7);
  }, [complaints]);

  // Status Distribution Donut
  const statusPieData = useMemo(
    () => [
      { name: 'Pending', value: pending, color: '#D97706' },
      { name: 'Under Review', value: underReview, color: '#D6B66B' },
      { name: 'In Progress', value: inProgress, color: '#1F6A56' },
      { name: 'Resolved', value: resolved, color: '#1E7A56' },
      { name: 'Rejected', value: rejected, color: '#DC2626' },
    ].filter((d) => d.value > 0),
    [pending, underReview, inProgress, resolved, rejected]
  );

  // Last 14 days trend (submitted vs resolved)
  const trendData = useMemo(() => {
    const days: Array<{ label: string; key: string; submitted: number; resolved: number }> = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      days.push({ label, key, submitted: 0, resolved: 0 });
    }
    for (const c of complaints) {
      if (c.createdAt) {
        const key = c.createdAt.toISOString().slice(0, 10);
        const slot = days.find((d) => d.key === key);
        if (slot) slot.submitted += 1;
      }
      if (c.status === 'resolved' && c.updatedAt) {
        const rKey = c.updatedAt.toISOString().slice(0, 10);
        const rSlot = days.find((d) => d.key === rKey);
        if (rSlot) rSlot.resolved += 1;
      }
    }
    return days;
  }, [complaints]);

  const resolutionRate =
    complaints.length > 0 ? Math.round((resolved / complaints.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Executive Governance Banner */}
      <div className="emerald-panel rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 text-[#F5F1E7] relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-14 w-64 h-64 rounded-full bg-[#D6B66B]/14 blur-3xl"
        />
        <div className="relative flex items-center gap-4 min-w-0">
          <AvatarInitials name={profile.fullName} size="lg" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D6B66B]">
              {profile.role === 'super_admin' ? 'Executive University Governance' : 'Institutional Administration'}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold font-display text-[#F5F1E7] truncate mt-0.5">
              {profile.role === 'super_admin' ? 'Super Admin Governance Overview' : 'Administrator Dashboard'}
            </h1>
            <p className="text-xs sm:text-sm text-[#C7D3C6] mt-1 truncate">
              Welcome, {profile.fullName} · Real-time overview of KUST University grievances and governance.
            </p>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('admin_complaints')}
            className="px-4 py-2.5 rounded-xl bg-[#D6B66B] text-[#18251F] text-xs font-semibold hover:bg-[#E2C682] transition-colors"
          >
            Manage Complaints
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#D6B66B]/30 text-xs font-medium text-[#F5F1E7] hover:bg-white/10 transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#D6B66B]" />
            Export Reports
          </button>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.Icon;
          return (
            <Tilt3DCard key={k.label} maxTilt={4}>
              <div className="royal-glass rounded-2xl p-4 sm:p-5 space-y-2 h-full">
                <div className="flex items-center justify-between text-[#55665D] dark:text-[#A9B7A8]">
                  <span className="text-xs font-medium">{k.label}</span>
                  <Icon className="w-4 h-4 shrink-0 text-[#9A792F] dark:text-[#D6B66B]" />
                </div>
                <p className={`text-2xl sm:text-3xl font-bold font-display tabular-nums ${k.cls}`}>
                  <AnimatedCounter value={k.value} />
                </p>
              </div>
            </Tilt3DCard>
          );
        })}
      </div>

      {/* Primary Charts Row: 14-Day Volume + Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 royal-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
                14-Day Complaint Volume
              </h2>
              <p className="text-xs text-[#55665D] dark:text-[#A9B7A8]">
                Daily incoming vs resolved student complaints
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#9A792F] dark:text-[#D6B66B] tabular-nums">
              {resolutionRate}% Resolution Rate
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#9A792F" strokeOpacity={0.18} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(214, 182, 107, 0.35)',
                    backgroundColor: '#121D18',
                    color: '#F5F1E7',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  name="Submitted"
                  dataKey="submitted"
                  stroke="#1F6A56"
                  fill="#1F6A56"
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  name="Resolved"
                  dataKey="resolved"
                  stroke="#D6B66B"
                  fill="#D6B66B"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 royal-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
              Status Distribution
            </h2>
            <p className="text-xs text-[#55665D] dark:text-[#A9B7A8]">
              Live breakdown across active complaint stages
            </p>
          </div>
          <div className="h-64 w-full">
            {statusPieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#55665D] dark:text-[#A9B7A8]">
                No complaints submitted yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {statusPieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid rgba(214, 182, 107, 0.35)',
                      backgroundColor: '#121D18',
                      color: '#F5F1E7',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Department Performance Chart */}
      <div className="royal-glass rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
              Department Performance & Volume
            </h2>
            <p className="text-xs text-[#55665D] dark:text-[#A9B7A8]">
              Total grievances vs resolved outcomes across top university offices
            </p>
          </div>
        </div>
        <div className="h-64 w-full">
          {deptData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-[#55665D] dark:text-[#A9B7A8]">
              No departmental complaint records yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} margin={{ top: 6, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#9A792F" strokeOpacity={0.18} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(214, 182, 107, 0.35)',
                    backgroundColor: '#121D18',
                    color: '#F5F1E7',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar name="Total Complaints" dataKey="total" fill="#123D32" radius={[6, 6, 0, 0]} />
                <Bar name="Resolved" dataKey="resolved" fill="#D6B66B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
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
              className="royal-glass rounded-2xl p-4 text-left hover:-translate-y-0.5 hover:border-[#D6B66B]/55 transition-all flex items-center justify-between gap-3 group"
            >
              <div>
                <p className="text-sm font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
                  {q.label}
                </p>
                <p className="text-xs text-[#55665D] dark:text-[#A9B7A8] tabular-nums mt-0.5">
                  {q.count}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#123D32] dark:text-[#D6B66B] flex items-center justify-center shrink-0 group-hover:bg-[#123D32] group-hover:text-[#F5F1E7] dark:group-hover:bg-[#D6B66B] dark:group-hover:text-[#18251F] transition-colors">
                <Icon className="w-4 h-4" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Recent Complaints + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 royal-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
              Recent Complaints
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('admin_complaints')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {complaints.length === 0 ? (
            <p className="text-sm text-[#55665D] dark:text-[#A9B7A8] py-8 text-center">
              No complaints recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[#123D32]/10 dark:divide-[#D6B66B]/12">
              {complaints.slice(0, 6).map((c) => (
                <button
                  key={c.complaintId}
                  type="button"
                  onClick={() => onInspectComplaint(c.complaintId)}
                  className="w-full text-left py-3 px-2 -mx-2 rounded-xl hover:bg-[#123D32]/5 dark:hover:bg-[#1E2E27]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors"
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

        <div className="lg:col-span-5 royal-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
              Recent Audit Activity
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('logs')}
              className="text-xs font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline"
            >
              Full Logs
            </button>
          </div>
          <div className="space-y-3">
            {activityLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="royal-glass-subtle rounded-xl p-3 space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono font-semibold text-[#123D32] dark:text-[#D6B66B]">
                    {log.actionType}
                  </span>
                  <span className="text-[#55665D] dark:text-[#A9B7A8] tabular-nums">
                    {log.createdAt ? log.createdAt.toLocaleTimeString() : ''}
                  </span>
                </div>
                <p className="text-xs text-[#4C5E55] dark:text-[#C5D1C5]">{log.description}</p>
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
