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
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          System Activity & Audit Logs
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Immutable security and administrative event trail across KUST University accounts and complaints.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search actor, action type, target ID, or event description…"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-xs"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
        >
          <option value="all">All Event Types</option>
          {actionTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <ShieldAlert className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto" />
            <p className="text-sm text-slate-500">No audit events match your filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Event Type</th>
                  <th className="py-3 px-4">Actor</th>
                  <th className="py-3 px-4">Target</th>
                  <th className="py-3 px-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                      {log.createdAt ? log.createdAt.toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#0F294A] dark:text-blue-400 whitespace-nowrap">
                      {log.actionType}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-medium text-slate-900 dark:text-white">
                        {log.actorName}
                      </span>{' '}
                      <span className="text-slate-400">({log.actorRole})</span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                      {log.targetType}:{log.targetId.slice(0, 14)}
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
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
