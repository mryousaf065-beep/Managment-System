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
import type { Complaint } from '../../types';

const PRIORITY_COLORS: Record<string, string> = {
  low: '#64748B',
  medium: '#2563EB',
  high: '#D97706',
  urgent: '#DC2626',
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Reports & Analytics
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Live resolution performance, departmental workload, and exportable institutional reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExport('pdf')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173A66]"
          >
            <FileText className="w-3.5 h-3.5" />
            Export PDF
          </button>
          <button
            type="button"
            onClick={() => handleExport('excel')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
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
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                preset === p.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {preset === 'custom' && (
          <div className="flex items-center gap-2 text-xs">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
            />
            <span>to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5"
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
            <div
              key={m.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="text-[11px] font-medium truncate">{m.label}</span>
                <Icon className="w-3.5 h-3.5 shrink-0" />
              </div>
              <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">{m.val}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Department-wise Complaints vs Resolved
          </h2>
          <div className="h-72 w-full">
            {departmentChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No records in selected range.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentChartData} margin={{ top: 8, right: 12, left: -16, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Bar dataKey="total" name="Total" fill="#0F294A" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="resolved" name="Resolved" fill="#16A34A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Priority Breakdown
          </h2>
          <div className="h-72 w-full">
            {priorityChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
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
                      <Cell key={entry.key} fill={PRIORITY_COLORS[entry.key] || '#3B82F6'} />
                    ))}
                  </Pie>
                  <Tooltip />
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
                <span className="font-medium text-slate-700 dark:text-slate-300">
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
