import React, { useState, useMemo } from 'react';
import {
  Building2,
  Search,
  ArrowRight,
  Cpu,
  Database,
  Calculator,
  BookText,
  ClipboardCheck,
  Wallet,
  Users,
  Library,
  BedDouble,
  Bus,
  Mail,
  Layers,
} from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import type { Category, Department } from '../../types';

function getDepartmentIcon(code: string) {
  switch (code.toUpperCase()) {
    case 'CS':
      return Cpu;
    case 'DS':
      return Database;
    case 'MATH':
      return Calculator;
    case 'ENG':
      return BookText;
    case 'EXAM':
      return ClipboardCheck;
    case 'FIN':
      return Wallet;
    case 'DSA':
      return Users;
    case 'LIB':
      return Library;
    case 'HST':
      return BedDouble;
    case 'TRN':
      return Bus;
    default:
      return Building2;
  }
}

export function DepartmentsPage({
  departments,
  categories,
  onSubmitComplaint,
}: {
  departments: Department[];
  categories: Category[];
  onSubmitComplaint: () => void;
}) {
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
    );
  }, [departments, search]);

  const relatedCategories = useMemo(() => {
    if (!selectedDept) return [];
    return categories.filter((c) => c.defaultDepartmentId === selectedDept.id);
  }, [selectedDept, categories]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
            Campus Directory
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
            University Departments & Offices
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Explore the active KUST University academic departments and campus service desks connected to the complaint portal. This directory stays synchronized with administrative records.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter departments by name or code…"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F294A] dark:focus:ring-blue-500"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
          <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            No matching departments found
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try clearing your search filter to see all active university offices.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((dept) => {
            const Icon = getDepartmentIcon(dept.code);
            const catCount = categories.filter((c) => c.defaultDepartmentId === dept.id).length;
            return (
              <div
                key={dept.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0F294A] dark:text-blue-400 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {dept.code}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {dept.name}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {dept.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {catCount > 0
                      ? `${catCount} linked ${catCount === 1 ? 'category' : 'categories'}`
                      : 'Active office'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedDept(dept)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F294A] dark:text-blue-400 hover:underline"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Department Detail Modal */}
      <Modal
        open={Boolean(selectedDept)}
        onClose={() => setSelectedDept(null)}
        title={selectedDept ? `${selectedDept.name} (${selectedDept.code})` : 'Department Details'}
        maxWidth="max-w-lg"
      >
        {selectedDept && (
          <div className="space-y-5">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedDept.description}
            </p>

            {selectedDept.headEmail && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 flex items-center gap-2.5 text-xs">
                <Mail className="w-4 h-4 text-[#0F294A] dark:text-blue-400 shrink-0" />
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Department Desk: </span>
                  <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                    {selectedDept.headEmail}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Typical Complaint Categories Handled
              </h3>
              {relatedCategories.length > 0 ? (
                <ul className="space-y-2">
                  {relatedCategories.map((c) => (
                    <li
                      key={c.id}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                        <Layers className="w-3.5 h-3.5 text-[#0F294A] dark:text-blue-400" />
                        <span>{c.name}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400">{c.description}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Accepts academic, administrative, and departmental service inquiries routed by students.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedDept(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedDept(null);
                  onSubmitComplaint();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#173A66] dark:hover:bg-blue-700"
              >
                <span>Submit Complaint to This Office</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
