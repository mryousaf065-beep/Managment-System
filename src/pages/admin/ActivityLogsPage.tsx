import React, { useState, useMemo } from 'react';
import { Search, ShieldAlert } from 'lucide-react';
import type { ActivityLog } from '../../types';

export function ActivityLogsPage({ logs }: { logs: ActivityLog[] }) {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  const actionTypes = useMemo(() => {
    return Array.from(new Set(logs.map((l) => l.actionType))).sort();
  }, [logs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (actionFilter !== 'all' && l.actionType !== actionFilter) return false;
      if (
        q &&
        !(
          l.actorName.toLowerCase().includes(q) ||
          l.actionType.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          l.targetId.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [logs, search, actionFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18251F] dark:text-[#F5F1E7]">
          System Activity & Audit Logs
        </h1>
        <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] mt-1">
          Immutable security and administrative event trail across KUST University accounts and complaints.
        </p>
      </div>

      <div className="royal-glass rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-[#4C5E55] dark:text-[#A9B7A8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search actor, action type, target ID, or event description…"
            className="royal-input w-full pl-9 pr-3 py-2 text-xs"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="royal-input px-3 py-2 text-xs"
        >
          <option value="all">All Event Types</option>
          {actionTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="royal-glass rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <ShieldAlert className="w-8 h-8 text-[#9A792F]/50 dark:text-[#D6B66B]/50 mx-auto" />
            <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8]">No audit events match your filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#123D32]/10 dark:border-[#D6B66B]/15 bg-[#F5F1E7]/70 dark:bg-[#0D1612]/60 text-xs font-semibold text-[#4C5E55] dark:text-[#A9B7A8]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Event Type</th>
                  <th className="py-3 px-4">Actor</th>
                  <th className="py-3 px-4">Target</th>
                  <th className="py-3 px-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#123D32]/10 dark:divide-[#D6B66B]/10 text-xs">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-[#123D32]/[0.03] dark:hover:bg-[#D6B66B]/[0.04] transition-colors">
                    <td className="py-3 px-4 font-mono text-[#4C5E55] dark:text-[#A9B7A8] tabular-nums whitespace-nowrap">
                      {log.createdAt ? log.createdAt.toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#123D32] dark:text-[#D6B66B] whitespace-nowrap">
                      {log.actionType}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-medium text-[#18251F] dark:text-[#F5F1E7]">
                        {log.actorName}
                      </span>{' '}
                      <span className="text-[#4C5E55] dark:text-[#A9B7A8]">({log.actorRole})</span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[#4C5E55] dark:text-[#A9B7A8] whitespace-nowrap tabular-nums">
                      {log.targetType}:{log.targetId.slice(0, 14)}
                    </td>
                    <td className="py-3 px-4 text-[#18251F]/90 dark:text-[#F5F1E7]/90">
                      {log.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
