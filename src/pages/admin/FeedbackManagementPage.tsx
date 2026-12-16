import React, { useMemo } from 'react';
import { Star, MessageSquare } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type { FeedbackItem } from '../../types';

export function FeedbackManagementPage({ feedbackList }: { feedbackList: FeedbackItem[] }) {
  const stats = useMemo(() => {
    const total = feedbackList.length;
    const avg =
      total > 0
        ? feedbackList.reduce((sum, f) => sum + f.rating, 0) / total
        : 0;

    const deptMap = new Map<string, { sum: number; count: number }>();
    for (const f of feedbackList) {
      const cur = deptMap.get(f.departmentName) || { sum: 0, count: 0 };
      cur.sum += f.rating;
      cur.count += 1;
      deptMap.set(f.departmentName, cur);
    }

    const byDepartment = Array.from(deptMap.entries()).map(([name, val]) => ({
      name,
      avgRating: Number((val.sum / val.count).toFixed(2)),
      reviews: val.count,
    }));

    return { total, avg, byDepartment };
  }, [feedbackList]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Feedback Management
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Student satisfaction ratings and post-resolution service reviews across KUST departments.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <p className="text-xs text-slate-500">Average Satisfaction Rating</p>
          <div className="flex items-center gap-2">
            <p className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
              {stats.avg > 0 ? stats.avg.toFixed(2) : '—'}
            </p>
            <span className="text-xs text-slate-400">/ 5.0</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <p className="text-xs text-slate-500">Total Student Reviews</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats.total}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1">
          <p className="text-xs text-slate-500">5-Star Resolutions</p>
          <p className="text-3xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {feedbackList.filter((f) => f.rating === 5).length}
          </p>
        </div>
      </div>

      {stats.byDepartment.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Department Satisfaction Score (Avg / 5)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.byDepartment} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="avgRating" name="Avg Rating" fill="#D97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
        {feedbackList.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <MessageSquare className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No feedback submitted yet
            </p>
            <p className="text-xs text-slate-500">
              Feedback appears once students rate resolved complaints.
            </p>
          </div>
        ) : (
          feedbackList.map((f) => (
            <div key={f.id} className="p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#0F294A] dark:text-blue-400">
                    {f.trackingId}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {f.studentName}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500">{f.departmentName}</span>
                </div>

                <div className="flex items-center gap-1 text-amber-500">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-3.5 h-3.5 ${n <= f.rating ? 'fill-current' : 'opacity-25'}`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300">{f.comment}</p>
              <p className="text-[11px] text-slate-400 tabular-nums">
                {f.createdAt ? f.createdAt.toLocaleString() : ''}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
