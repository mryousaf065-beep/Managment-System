import React, { useState, useMemo } from 'react';
import { ChevronDown, Search, ArrowRight } from 'lucide-react';
import { PUBLIC_FAQS, type FaqEntry } from '../../data/publicContent';
import { AcademicReveal } from '../../components/common/AcademicMotion';
import type { PublicRoutePath } from '../../lib/routes';

const CATEGORIES: Array<'All' | FaqEntry['category']> = [
  'All',
  'Account & Access',
  'Submitting Complaints',
  'Tracking & Resolution',
  'Privacy & Security',
];

export function FaqPage({ onNavigate }: { onNavigate: (path: PublicRoutePath) => void }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | FaqEntry['category']>('All');
  const [openId, setOpenId] = useState<string>(PUBLIC_FAQS[0].id);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PUBLIC_FAQS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      <AcademicReveal className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C6535]">
          Knowledge Base
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold font-display text-[#451322] tracking-tight">
          Frequently Asked Questions
        </h1>
        <p className="text-base text-[#5E4D54] leading-relaxed">
          Clear answers about registering as a KUST student, filing grievances, uploading supporting documents, and tracking case resolution.
        </p>
      </AcademicReveal>

      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6E5B63] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions…"
            className="w-full rounded-xl border pl-10 pr-4 py-2.5 text-sm royal-input"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                category === cat
                  ? 'bg-[#641E32] text-[#FFFFFF] border-[#641E32]'
                  : 'bg-white/75 text-[#5E4D54] border-[#641E32]/15 hover:bg-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="royal-glass rounded-2xl p-8 text-center text-sm text-[#6E5B63]">
            No FAQs matched your search. Try another keyword or contact support directly.
          </div>
        ) : (
          filtered.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="royal-glass rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : item.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6535] block">
                      {item.category}
                    </span>
                    <span className="text-sm sm:text-base font-bold font-display text-[#30252A] block">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#8C6535] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-3 border-t border-[#641E32]/10 text-sm text-[#5E4D54] leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="emerald-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold font-display text-[#F4EBDD]">
            Still have a question?
          </h2>
          <p className="text-xs text-[#E6D8CE] mt-1">
            Send a direct inquiry to the KUST administrative desk.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/contact')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D4AF7F] text-[#451322] text-xs font-semibold hover:bg-[#E0C298] shrink-0 transition-colors"
        >
          <span>Contact Support</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
