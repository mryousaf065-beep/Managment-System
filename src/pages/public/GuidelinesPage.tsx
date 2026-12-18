import React from 'react';
import {
  CheckCircle2,
  Paperclip,
  ArrowRight,
  Clock,
  SearchCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import { COMPLAINT_GUIDELINES_LIST } from '../../data/publicContent';
import { AcademicReveal, Tilt3DCard } from '../../components/common/AcademicMotion';
import type { PublicRoutePath } from '../../lib/routes';

const STATUS_DETAILS = [
  {
    status: 'Pending',
    desc: 'Initial status assigned immediately after submission. The ticket is logged in the queue awaiting administrative triage.',
    Icon: Clock,
    color: 'text-amber-600',
  },
  {
    status: 'Under Review',
    desc: 'An administrator has opened the complaint, checked attached evidence, and routed or assessed the reported issue.',
    Icon: SearchCheck,
    color: 'text-[#641E32]',
  },
  {
    status: 'In Progress',
    desc: 'Active corrective action, departmental coordination, or campus repair work is underway.',
    Icon: Wrench,
    color: 'text-[#7C2840]',
  },
  {
    status: 'Resolved',
    desc: 'Corrective action is completed and documented with resolution notes. Students may now submit resolution feedback.',
    Icon: CheckCircle2,
    color: 'text-emerald-700',
  },
  {
    status: 'Rejected',
    desc: 'Complaint could not be actioned (for example, duplicate ticket or insufficient factual detail) with a mandatory written reason.',
    Icon: XCircle,
    color: 'text-red-600',
  },
];

export function GuidelinesPage({
  onNavigate,
  onSubmitComplaint,
}: {
  onNavigate: (path: PublicRoutePath) => void;
  onSubmitComplaint: () => void;
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <AcademicReveal className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C6535]">
          Student Policy & Standards
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold font-display text-[#451322] tracking-tight">
          Complaint Submission Guidelines
        </h1>
        <p className="text-base text-[#5E4D54] leading-relaxed max-w-3xl">
          Following these standards ensures your concern reaches the appropriate KUST University office quickly and contains the evidence needed for thorough resolution.
        </p>
      </AcademicReveal>

      {/* 8 Guidelines */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {COMPLAINT_GUIDELINES_LIST.map((item, idx) => (
          <Tilt3DCard key={item.title} maxTilt={3.5}>
            <div className="royal-glass rounded-2xl p-5 space-y-2 h-full">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#8C6535] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <h2 className="text-sm font-bold font-display text-[#451322]">
                  {item.title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#5E4D54] leading-relaxed">
                {item.detail}
              </p>
            </div>
          </Tilt3DCard>
        ))}
      </section>

      {/* Attachment Rules */}
      <section className="royal-glass rounded-2xl p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2.5 text-[#641E32]">
          <Paperclip className="w-5 h-5" />
          <h2 className="text-lg font-bold font-display text-[#451322]">
            Supported Attachment Specifications
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
          <div className="royal-glass-subtle rounded-xl p-4">
            <p className="text-[#6E5B63] text-xs">Accepted File Types</p>
            <p className="font-semibold text-[#30252A] mt-1">
              JPG, JPEG, PNG, WebP, PDF
            </p>
          </div>
          <div className="royal-glass-subtle rounded-xl p-4">
            <p className="text-[#6E5B63] text-xs">Maximum File Size</p>
            <p className="font-semibold text-[#30252A] mt-1">
              Up to 10 MB per attachment
            </p>
          </div>
          <div className="royal-glass-subtle rounded-xl p-4">
            <p className="text-[#6E5B63] text-xs">Attachments Per Ticket</p>
            <p className="font-semibold text-[#30252A] mt-1">
              Up to 5 files per complaint
            </p>
          </div>
        </div>
      </section>

      {/* Status Definitions */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold font-display text-[#451322]">
          Understanding Complaint Statuses
        </h2>
        <div className="space-y-3">
          {STATUS_DETAILS.map((s) => {
            const Icon = s.Icon;
            return (
              <div
                key={s.status}
                className="royal-glass rounded-2xl p-4 sm:p-5 flex items-start gap-4"
              >
                <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${s.color}`} />
                <div className="space-y-1">
                  <h3 className="text-sm font-bold font-display text-[#451322]">
                    {s.status}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5E4D54] leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onNavigate('/support')}
          className="text-sm font-medium text-[#5E4D54] hover:text-[#641E32] hover:underline"
        >
          Need troubleshooting help? Visit Help & Support
        </button>
        <button
          type="button"
          onClick={onSubmitComplaint}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#641E32] text-[#FFFFFF] text-sm font-semibold hover:bg-[#4E1626] transition-colors"
        >
          <span>Submit a Complaint</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
