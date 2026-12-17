import React, { useMemo } from 'react';
import { Star, MessageSquare, Award } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Tilt3DCard, AnimatedCounter } from '../../components/common/AcademicMotion';
import type { FeedbackItem } from '../../types';

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#121D18',
  borderColor: 'rgba(214, 182, 107, 0.28)',
  borderRadius: '0.75rem',
  color: '#F5F1E7',
  fontSize: '12px',
};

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

  const fiveStarCount = feedbackList.filter((f) => f.rating === 5).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18251F] dark:text-[#F5F1E7]">
          Feedback Management
        </h1>
        <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] mt-1">
          Student satisfaction ratings and post-resolution service reviews across KUST departments.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Tilt3DCard className="royal-glass rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#4C5E55] dark:text-[#A9B7A8]">
            <p className="text-xs font-medium">Average Satisfaction Rating</p>
            <Star className="w-4 h-4 text-[#9A792F] dark:text-[#D6B66B]" />
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-bold text-[#18251F] dark:text-[#F5F1E7] tabular-nums">
              {stats.avg > 0 ? stats.avg.toFixed(2) : '—'}
            </p>
            <span className="text-xs text-[#4C5E55] dark:text-[#A9B7A8]">/ 5.0</span>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="royal-glass rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#4C5E55] dark:text-[#A9B7A8]">
            <p className="text-xs font-medium">Total Student Reviews</p>
            <MessageSquare className="w-4 h-4 text-[#123D32] dark:text-[#D6B66B]" />
          </div>
          <p className="text-3xl font-bold text-[#18251F] dark:text-[#F5F1E7] tabular-nums">
            <AnimatedCounter value={stats.total} />
          </p>
        </Tilt3DCard>

        <Tilt3DCard className="royal-glass rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#4C5E55] dark:text-[#A9B7A8]">
            <p className="text-xs font-medium">5-Star Resolutions</p>
            <Award className="w-4 h-4 text-[#123D32] dark:text-[#D6B66B]" />
          </div>
          <p className="text-3xl font-bold text-[#123D32] dark:text-[#D6B66B] tabular-nums">
            <AnimatedCounter value={fiveStarCount} />
          </p>
        </Tilt3DCard>
      </div>

      {stats.byDepartment.length > 0 && (
        <div className="royal-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#18251F] dark:text-[#F5F1E7]">
            Department Satisfaction Score (Avg / 5)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.byDepartment} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.18} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Bar dataKey="avgRating" name="Avg Rating" fill="#D6B66B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="royal-glass rounded-2xl divide-y divide-[#123D32]/10 dark:divide-[#D6B66B]/15 overflow-hidden">
        {feedbackList.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <MessageSquare className="w-8 h-8 text-[#9A792F]/50 dark:text-[#D6B66B]/50 mx-auto" />
            <p className="text-sm font-medium text-[#18251F] dark:text-[#F5F1E7]">
              No feedback submitted yet
            </p>
            <p className="text-xs text-[#4C5E55] dark:text-[#A9B7A8]">
              Feedback appears once students rate resolved complaints.
            </p>
          </div>
        ) : (
          feedbackList.map((f) => (
            <div key={f.id} className="p-5 space-y-2 hover:bg-[#123D32]/[0.025] dark:hover:bg-[#D6B66B]/[0.03] transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#123D32] dark:text-[#D6B66B] tabular-nums">
                    {f.trackingId}
                  </span>
                  <span className="text-[#A9B7A8]">·</span>
                  <span className="font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                    {f.studentName}
                  </span>
                  <span className="text-[#A9B7A8]">·</span>
                  <span className="text-[#4C5E55] dark:text-[#A9B7A8]">{f.departmentName}</span>
                </div>

                <div className="flex items-center gap-1 text-[#9A792F] dark:text-[#D6B66B]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-3.5 h-3.5 ${n <= f.rating ? 'fill-current' : 'opacity-25'}`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-[#18251F]/90 dark:text-[#F5F1E7]/90 leading-relaxed">{f.comment}</p>
              <p className="text-[11px] text-[#4C5E55] dark:text-[#A9B7A8] tabular-nums">
                {f.createdAt ? f.createdAt.toLocaleString() : ''}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
