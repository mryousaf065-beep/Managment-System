import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check, Building2 } from 'lucide-react';
import type { Department } from '../../types';

interface SearchableDepartmentSelectProps {
  departments: Department[];
  value: string;
  onChange: (departmentName: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
}

export function SearchableDepartmentSelect({
  departments,
  value,
  onChange,
  placeholder = 'Select department…',
  disabled = false,
  id,
}: SearchableDepartmentSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedDept = useMemo(
    () => departments.find((d) => d.name.toLowerCase() === value.trim().toLowerCase()) || null,
    [departments, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
    );
  }, [departments, query]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 20);
    } else {
      setQuery('');
    }
  }, [open]);

  const handleSelect = (deptName: string) => {
    onChange(deptName);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (!disabled) setOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(Math.max(filtered.length - 1, 0), prev + 1));
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(0, prev - 1));
      return;
    }

    if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      handleSelect(filtered[activeIndex].name);
    }
  };

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm royal-input flex items-center justify-between gap-2 text-left transition-colors ${
          disabled ? 'opacity-65 cursor-not-allowed' : 'cursor-pointer'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <Building2 className="w-4 h-4 shrink-0 text-[#9A792F] dark:text-[#D6B66B]" />
          {selectedDept ? (
            <span className="flex items-center gap-2 min-w-0">
              <span className="truncate font-medium text-[#18251F] dark:text-[#F5F1E7]">
                {selectedDept.name}
              </span>
              <span className="text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#123D32] dark:text-[#D6B66B] shrink-0">
                {selectedDept.code}
              </span>
            </span>
          ) : value ? (
            <span className="truncate font-medium text-[#18251F] dark:text-[#F5F1E7]">
              {value}
            </span>
          ) : (
            <span className="truncate text-[#55665D] dark:text-[#8E9E91]">{placeholder}</span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[#55665D] dark:text-[#A9B7A8] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute z-40 mt-1.5 w-full rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 bg-[#FBF9F4] dark:bg-[#121D18] shadow-xl overflow-hidden"
        >
          <div className="p-2 border-b border-[#123D32]/10 dark:border-[#D6B66B]/15">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#55665D] dark:text-[#A9B7A8] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search department or code (e.g. DS, AI, CS)…"
                className="w-full rounded-lg border pl-8 pr-3 py-1.5 text-xs royal-input"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <div className="px-3.5 py-3 text-xs text-[#55665D] dark:text-[#A9B7A8] text-center">
                No matching department found.
              </div>
            ) : (
              filtered.map((dept, index) => {
                const isSelected =
                  selectedDept?.id === dept.id ||
                  dept.name.toLowerCase() === value.trim().toLowerCase();
                const isHighlighted = index === activeIndex;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => handleSelect(dept.name)}
                    className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] font-semibold'
                        : isHighlighted
                        ? 'bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#18251F] dark:text-[#F5F1E7]'
                        : 'text-[#18251F] dark:text-[#E7ECE4] hover:bg-[#123D32]/8 dark:hover:bg-[#D6B66B]/10'
                    }`}
                  >
                    <span className="truncate">{dept.name}</span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                          isSelected
                            ? 'bg-white/15 text-current'
                            : 'bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#123D32] dark:text-[#D6B66B]'
                        }`}
                      >
                        {dept.code}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
