import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { VisualFlowcharts } from '../../components/common/VisualFlowcharts';
import { Tilt3DCard, AcademicReveal } from '../../components/common/AcademicMotion';
import { WORKFLOW_STEPS } from '../../data/publicContent';
import type { PublicRoutePath } from '../../lib/routes';

export function HowItWorksPage({
  onNavigate,
  onSubmitComplaint,
}: {
  onNavigate: (path: PublicRoutePath) => void;
  onSubmitComplaint: () => void;
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-14">
      <AcademicReveal className="max-w-3xl space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8C6535]">
          Process & Workflow
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-[#451322] tracking-tight">
          How the KUST Complaint Management System Works
        </h1>
        <p className="text-base text-[#5E4D54] leading-relaxed">
          From initial student authentication to audited administrative resolution, every complaint follows a clear nine-stage digital lifecycle.
        </p>
      </AcademicReveal>

      {/* 9-Step Responsive Flowchart */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {WORKFLOW_STEPS.map((item) => (
            <Tilt3DCard key={item.step} maxTilt={4}>
              <div className="royal-glass rounded-2xl p-6 flex flex-col justify-between gap-4 h-full">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#8C6535] tabular-nums">
                      STEP {String(item.step).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] font-medium text-[#6E5B63]">
                      {item.actor}
                    </span>
                  </div>
                  <h2 className="text-base font-bold font-display text-[#451322]">
                    {item.title}
                  </h2>
                  <p className="text-sm text-[#5E4D54] leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#641E32]/10 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#641E32]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {item.statusTag}
                  </span>
                  {item.step < WORKFLOW_STEPS.length && (
                    <ArrowRight className="w-3.5 h-3.5 text-[#8C6535]" />
                  )}
                </div>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </section>

      {/* Interactive Flowchart Diagram */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#451322]">
            Interactive Architecture & Lifecycle Diagrams
          </h2>
          <p className="text-sm text-[#5E4D54] mt-1">
            Switch tabs below to inspect student submission, administrative resolution, and role-based security verification.
          </p>
        </div>
        <VisualFlowcharts />
      </section>

      {/* Bottom CTA */}
      <section className="emerald-panel rounded-2xl p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold font-display text-[#F4EBDD]">
            Ready to submit a concern?
          </h2>
          <p className="text-sm text-[#E6D8CE]">
            Review the filing guidelines or open the Student Portal to get started.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/guidelines')}
            className="px-4 py-2.5 rounded-xl border border-[#D4AF7F]/30 text-sm font-medium text-[#F4EBDD] hover:bg-white/10 transition-colors"
          >
            Complaint Guidelines
          </button>
          <button
            type="button"
            onClick={onSubmitComplaint}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF7F] text-[#451322] text-sm font-semibold hover:bg-[#E0C298] transition-colors"
          >
            <span>Submit a Complaint</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
