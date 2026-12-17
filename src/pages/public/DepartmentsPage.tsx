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
import { Tilt3DCard, AcademicReveal } from '../../components/common/AcademicMotion';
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
        <AcademicReveal className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A792F] dark:text-[#D6B66B]">
            Campus Directory
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-[#123D32] dark:text-[#F5F1E7] tracking-tight">
            University Departments & Offices
          </h1>
          <p className="text-base text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
            Explore the active KUST University academic departments and campus service desks connected to the complaint portal. This directory stays synchronized with administrative records.
          </p>
        </AcademicReveal>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-[#55665D] dark:text-[#A9B7A8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter departments by name or code…"
            className="w-full rounded-xl border pl-10 pr-4 py-2.5 text-sm royal-input"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="royal-glass rounded-2xl p-10 text-center space-y-2">
          <Building2 className="w-8 h-8 text-[#9A792F] dark:text-[#D6B66B] mx-auto" />
          <p className="text-sm font-semibold text-[#18251F] dark:text-[#F5F1E7]">
            No matching departments found
          </p>
          <p className="text-xs text-[#55665D] dark:text-[#A9B7A8]">
            Try clearing your search filter to see all active university offices.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((dept) => {
            const Icon = getDepartmentIcon(dept.code);
            const catCount = categories.filter((c) => c.defaultDepartmentId === dept.id).length;
            return (
              <Tilt3DCard key={dept.id} maxTilt={4}>
                <div className="royal-glass rounded-2xl p-6 flex flex-col justify-between gap-5 h-full">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#123D32] dark:text-[#D6B66B] flex items-center justify-center border border-[#123D32]/12 dark:border-[#D6B66B]/20">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#9A792F] dark:text-[#D6B66B]">
                        {dept.code}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
                      {dept.name}
                    </h2>
                    <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
                      {dept.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#123D32]/10 dark:border-[#D6B66B]/12 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#55665D] dark:text-[#A9B7A8] tabular-nums">
                      {catCount > 0
                        ? `${catCount} linked ${catCount === 1 ? 'category' : 'categories'}`
                        : 'Active office'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedDept(dept)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </Tilt3DCard>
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
            <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
              {selectedDept.description}
            </p>

            {selectedDept.headEmail && (
              <div className="royal-glass-subtle rounded-xl p-3.5 flex items-center gap-2.5 text-xs">
                <Mail className="w-4 h-4 text-[#123D32] dark:text-[#D6B66B] shrink-0" />
                <div>
                  <span className="text-[#55665D] dark:text-[#A9B7A8]">Department Desk: </span>
                  <span className="font-mono font-medium text-[#18251F] dark:text-[#F5F1E7]">
                    {selectedDept.headEmail}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#55665D] dark:text-[#A9B7A8]">
                Typical Complaint Categories Handled
              </h3>
              {relatedCategories.length > 0 ? (
                <ul className="space-y-2">
                  {relatedCategories.map((c) => (
                    <li
                      key={c.id}
                      className="royal-glass-subtle rounded-xl p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                        <Layers className="w-3.5 h-3.5 text-[#123D32] dark:text-[#D6B66B]" />
                        <span>{c.name}</span>
                      </div>
                      <p className="text-[#4C5E55] dark:text-[#A9B7A8]">{c.description}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#55665D] dark:text-[#A9B7A8]">
                  Accepts academic, administrative, and departmental service inquiries routed by students.
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedDept(null)}
                className="px-4 py-2 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-xs font-medium text-[#18251F] dark:text-[#F5F1E7] hover:bg-[#123D32]/5 dark:hover:bg-[#1E2E27]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedDept(null);
                  onSubmitComplaint();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-xs font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682]"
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
