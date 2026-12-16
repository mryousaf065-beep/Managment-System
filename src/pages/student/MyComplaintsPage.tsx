import React, { useState, useMemo } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  FilePlus2,
  ExternalLink,
} from 'lucide-react';
import { StatusIndicator, PriorityIndicator } from '../../components/common/StatusBadge';
import type { Category, Complaint, ComplaintPriority, ComplaintStatus, Department } from '../../types';

const PAGE_SIZE = 8;

export function MyComplaintsPage({
  complaints,
  categories,
  departments,
  onOpenComplaint,
  onSubmitNew,
}: {
  complaints: Complaint[];
  categories: Category[];
  departments: Department[];
  onOpenComplaint: (complaintId: string) => void;
  onSubmitNew: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [trackingLookup, setTrackingLookup] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState<ComplaintPriority | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'priority'>('newest');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const tq = trackingLookup.trim().toLowerCase();
    const priorityRank: Record<ComplaintPriority, number> = {
      urgent: 4,
      high: 3,
      medium: 2,
      low: 1,
    };

    const list = complaints.filter((c) => {
      if (tq && !c.trackingId.toLowerCase().includes(tq)) return false;
      if (
        q &&
        !(
          c.trackingId.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.departmentName.toLowerCase().includes(q) ||
          c.categoryName.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && c.categoryId !== categoryFilter) return false;
      if (departmentFilter !== 'all' && c.departmentId !== departmentFilter) return false;
      if (priorityFilter !== 'all' && c.priority !== priorityFilter) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') {
        return (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0);
      }
      if (sortBy === 'priority') {
        return priorityRank[b.priority] - priorityRank[a.priority];
      }
      return (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0);
    });
  }, [complaints, searchQuery, trackingLookup, statusFilter, categoryFilter, departmentFilter, priorityFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleTrackDirect = (e: React.FormEvent) => {
    e.preventDefault();
    const match = complaints.find(
      (c) => c.trackingId.toLowerCase() === trackingLookup.trim().toLowerCase()
    );
    if (match) {
      onOpenComplaint(match.complaintId);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Complaints</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Track status progress, inspect official remarks, and manage your submitted grievances.
          </p>
        </div>

        <button
          type="button"
          onClick={onSubmitNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-sm font-semibold hover:bg-[#173A66] dark:hover:bg-blue-700 transition-colors shrink-0"
        >
          <FilePlus2 className="w-4 h-4" />
          New Complaint
        </button>
      </div>

      {/* Quick Tracking Lookup */}
      <form
        onSubmit={handleTrackDirect}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={trackingLookup}
            onChange={(e) => {
              setTrackingLookup(e.target.value);
              setPage(1);
            }}
            placeholder="Quick Track by ID (e.g. KUST-2026-0001)"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0F294A]"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors shrink-0"
        >
          Open Ticket
        </button>
      </form>

      {/* Search & Filter Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, ID, or department…"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-xs"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as ComplaintStatus | 'all');
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="under_review">Under Review</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value as ComplaintPriority | 'all');
                setPage(1);
              }}
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs"
            >
              <option value="all">Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

            <button
              type="button"
              onClick={() =>
                setSortBy((prev) =>
                  prev === 'newest' ? 'oldest' : prev === 'oldest' ? 'priority' : 'newest'
                )
              }
              title={`Sorting by: ${sortBy}`}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span className="capitalize">{sortBy}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Table & Mobile Cards */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {paginated.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              No complaints match your filters
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try clearing search filters or submit a new complaint.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    <th className="py-3 px-4">Tracking ID</th>
                    <th className="py-3 px-4">Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Updated</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {paginated.map((c) => (
                    <tr
                      key={c.complaintId}
                      onClick={() => onOpenComplaint(c.complaintId)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0F294A] dark:text-blue-400 whitespace-nowrap">
                        {c.trackingId}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100 max-w-xs truncate">
                        {c.title}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {c.categoryName}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {c.departmentName}
                      </td>
                      <td className="py-3 px-4">
                        <PriorityIndicator priority={c.priority} />
                      </td>
                      <td className="py-3 px-4">
                        <StatusIndicator status={c.status} />
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {c.updatedAt ? c.updatedAt.toLocaleDateString() : '—'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0F294A] dark:text-blue-400">
                          Details <ExternalLink className="w-3 h-3" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
              {paginated.map((c) => (
                <button
                  key={c.complaintId}
                  type="button"
                  onClick={() => onOpenComplaint(c.complaintId)}
                  className="w-full text-left p-4 space-y-2 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#0F294A] dark:text-blue-400">
                      {c.trackingId}
                    </span>
                    <StatusIndicator status={c.status} />
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    {c.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{c.categoryName}</span>
                    <span>·</span>
                    <span>{c.departmentName}</span>
                    <span>·</span>
                    <PriorityIndicator priority={c.priority} />
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span className="tabular-nums">
            Showing {paginated.length} of {filtered.length} complaints (Page {safePage} of {totalPages})
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
