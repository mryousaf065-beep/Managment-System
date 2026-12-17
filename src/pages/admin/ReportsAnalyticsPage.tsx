import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Download,
  Clock,
  CheckCircle2,
  TrendingUp,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  exportComplaintsCSV,
  exportComplaintsExcel,
  exportComplaintsPDF,
} from '../../lib/exportReports';
import { useToast } from '../../context/ToastContext';
import { Tilt3DCard } from '../../components/common/AcademicMotion';
import type { Complaint } from '../../types';

const PRIORITY_COLORS: Record<string, string> = {
  low: '#64748B',
  medium: '#1F6A56',
  high: '#D6B66B',
  urgent: '#DC2626',
};

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#121D18',
  borderColor: 'rgba(214, 182, 107, 0.28)',
  borderRadius: '0.75rem',
  color: '#F5F1E7',
  fontSize: '12px',
};

export function ReportsAnalyticsPage({ complaints }: { complaints: Complaint[] }) {
  const { showToast } = useToast();

  const [preset, setPreset] = useState<'all' | '30d' | '7d' | 'today' | 'custom'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filtered = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    let fromMs: number | null = null;
    let toMs: number | null = null;

    if (preset === 'today') {
      fromMs = startOfToday;
    } else if (preset === '7d') {
      fromMs = now.getTime() - 7 * 86_400_000;
    } else if (preset === '30d') {
      fromMs = now.getTime() - 30 * 86_400_000;
    } else if (preset === 'custom') {
      fromMs = dateFrom ? new Date(dateFrom).getTime() : null;
      toMs = dateTo ? new Date(`${dateTo}T23:59:59`).getTime() : null;
    }

    return complaints.filter((c) => {
      const created = c.createdAt?.getTime() || 0;
      if (fromMs && created < fromMs) return false;
      if (toMs && created > toMs) return false;
      return true;
    });
  }, [complaints, preset, dateFrom, dateTo]);

  const metrics = useMemo(() => {
    const now = Date.now();
    const daily = complaints.filter((c) => c.createdAt && now - c.createdAt.getTime() <= 86_400_000).length;
    const weekly = complaints.filter((c) => c.createdAt && now - c.createdAt.getTime() <= 7 * 86_400_000).length;
    const monthly = complaints.filter((c) => c.createdAt && now - c.createdAt.getTime() <= 30 * 86_400_000).length;

    const total = filtered.length;
    const resolvedList = filtered.filter((c) => c.status === 'resolved');
    const pending = filtered.filter((c) => c.status === 'pending' || c.status === 'under_review').length;
    const inProgress = filtered.filter((c) => c.status === 'in_progress').length;
    const rejected = filtered.filter((c) => c.status === 'rejected').length;

    const resolutionRateNum = total > 0 ? (resolvedList.length / total) * 100 : 0;
    const resolutionRate = `${resolutionRateNum.toFixed(1)}%`;

    let totalHours = 0;
    let validResolved = 0;
    for (const c of resolvedList) {
      if (c.createdAt && c.updatedAt) {
        totalHours += Math.max(0.1, (c.updatedAt.getTime() - c.createdAt.getTime()) / 3_600_000);
        validResolved += 1;
      }
    }
    const avgHours = validResolved > 0 ? totalHours / validResolved : 0;
    const avgResolutionText =
      validResolved === 0
        ? '—'
        : avgHours < 24
        ? `${avgHours.toFixed(1)} hrs`
        : `${(avgHours / 24).toFixed(1)} days`;

    return {
      daily,
      weekly,
      monthly,
      total,
      resolved: resolvedList.length,
      pending,
      inProgress,
      rejected,
      resolutionRate,
      avgResolutionText,
    };
  }, [complaints, filtered]);

  const departmentChartData = useMemo(() => {
    const map = new Map<string, { name: string; total: number; resolved: number }>();
    for (const c of filtered) {
      const entry = map.get(c.departmentName) || { name: c.departmentName, total: 0, resolved: 0 };
      entry.total += 1;
      if (c.status === 'resolved') entry.resolved += 1;
      map.set(c.departmentName, entry);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [filtered]);

  const priorityChartData = useMemo(() => {
    return (['low', 'medium', 'high', 'urgent'] as const)
      .map((p) => ({
        name: p.toUpperCase(),
        key: p,
        value: filtered.filter((c) => c.priority === p).length,
      }))
      .filter((d) => d.value > 0);
  }, [filtered]);

  const handleExport = (type: 'csv' | 'excel' | 'pdf') => {
    if (filtered.length === 0) {
      showToast('No Records', 'There are no complaints in the selected range to export.', 'error');
      return;
    }
    if (type === 'csv') exportComplaintsCSV(filtered);
    if (type === 'excel') exportComplaintsExcel(filtered);
    if (type === 'pdf') {
      exportComplaintsPDF(filtered, {
        total: metrics.total,
        resolved: metrics.resolved,
        pending: metrics.pending,
        inProgress: metrics.inProgress,
        rejected: metrics.rejected,
        resolutionRate: metrics.resolutionRate,
      });
    }
    showToast('Report Exported', `Downloaded ${type.toUpperCase()} report for ${filtered.length} records.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18251F] dark:text-[#F5F1E7]">
            Reports & Analytics
          </h1>
          <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] mt-1">
            Live resolution performance, departmental workload, and exportable institutional reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExport('pdf')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123D32] hover:bg-[#0D2E26] text-[#F5F1E7] text-xs font-semibold shadow-sm transition-colors border border-[#D6B66B]/30"
          >
            <FileText className="w-3.5 h-3.5 text-[#D6B66B]" />
            Export PDF
          </button>
          <button
            type="button"
            onClick={() => handleExport('excel')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 bg-white/80 dark:bg-[#121D18]/80 text-[#18251F] dark:text-[#F5F1E7] text-xs font-medium hover:bg-[#F5F1E7] dark:hover:bg-[#18251F] transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#123D32] dark:text-[#D6B66B]" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 bg-white/80 dark:bg-[#121D18]/80 text-[#18251F] dark:text-[#F5F1E7] text-xs font-medium hover:bg-[#F5F1E7] dark:hover:bg-[#18251F] transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#9A792F] dark:text-[#D6B66B]" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="royal-glass rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F5F1E7] dark:bg-[#0D1612]/90 border border-[#123D32]/10 dark:border-[#D6B66B]/15">
          {(
            [
              { id: 'all', label: 'All Time' },
              { id: '30d', label: 'Monthly (30d)' },
              { id: '7d', label: 'Weekly (7d)' },
              { id: 'today', label: 'Daily (Today)' },
              { id: 'custom', label: 'Custom Range' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPreset(p.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                preset === p.id
                  ? 'bg-[#123D32] text-[#F5F1E7] shadow-xs dark:bg-[#D6B66B] dark:text-[#0D1612]'
                  : 'text-[#4C5E55] dark:text-[#A9B7A8] hover:text-[#18251F] dark:hover:text-[#F5F1E7]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {preset === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4C5E55] dark:text-[#A9B7A8]">
            <Calendar className="w-4 h-4 text-[#9A792F] dark:text-[#D6B66B]" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="royal-input px-2.5 py-1.5 text-xs"
            />
            <span>to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="royal-input px-2.5 py-1.5 text-xs"
            />
          </div>
        )}
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Filtered Total', val: metrics.total, Icon: FileText },
          { label: 'Daily / Weekly / 30d', val: `${metrics.daily} / ${metrics.weekly} / ${metrics.monthly}`, Icon: Calendar },
          { label: 'Resolved', val: metrics.resolved, Icon: CheckCircle2 },
          { label: 'Pending / Review', val: metrics.pending, Icon: Clock },
          { label: 'Resolution Rate', val: metrics.resolutionRate, Icon: TrendingUp },
          { label: 'Avg Resolution Time', val: metrics.avgResolutionText, Icon: Clock },
        ].map((m) => {
          const Icon = m.Icon;
          return (
            <Tilt3DCard
              key={m.label}
              className="royal-glass rounded-2xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between text-[#4C5E55] dark:text-[#A9B7A8]">
                <span className="text-[11px] font-medium truncate">{m.label}</span>
                <span className="w-7 h-7 rounded-lg bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#123D32] dark:text-[#D6B66B] flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5" />
                </span>
              </div>
              <p className="text-lg font-bold text-[#18251F] dark:text-[#F5F1E7] tabular-nums">
                {m.val}
              </p>
            </Tilt3DCard>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 royal-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#18251F] dark:text-[#F5F1E7]">
              Department-wise Complaints vs Resolved
            </h2>
            <div className="flex items-center gap-4 text-xs text-[#4C5E55] dark:text-[#A9B7A8]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#123D32]" /> Total
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#D6B66B]" /> Resolved
              </span>
            </div>
          </div>
          <div className="h-72 w-full">
            {departmentChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#4C5E55] dark:text-[#A9B7A8]">
                No records in selected range.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentChartData} margin={{ top: 8, right: 12, left: -16, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.18} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar dataKey="total" name="Total" fill="#123D32" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="resolved" name="Resolved" fill="#D6B66B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 royal-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#18251F] dark:text-[#F5F1E7]">
            Priority Breakdown
          </h2>
          <div className="h-72 w-full">
            {priorityChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#4C5E55] dark:text-[#A9B7A8]">
                No priority data in selected range.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {priorityChartData.map((entry) => (
                      <Cell key={entry.key} fill={PRIORITY_COLORS[entry.key] || '#123D32'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs">
            {priorityChartData.map((d) => (
              <div key={d.key} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm inline-block"
                  style={{ backgroundColor: PRIORITY_COLORS[d.key] }}
                />
                <span className="font-medium text-[#18251F] dark:text-[#F5F1E7]">
                  {d.name}: <span className="tabular-nums">{d.value}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
