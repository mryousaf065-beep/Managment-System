import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { VisualFlowcharts } from '../../components/common/VisualFlowcharts';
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
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
          Process & Workflow
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
          How the KUST Complaint Management System Works
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          From initial student authentication to audited administrative resolution, every complaint follows a clear nine-stage digital lifecycle.
        </p>
      </header>

      {/* 9-Step Responsive Flowchart */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4 relative"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#0F294A] dark:text-blue-400">
                    STEP {String(item.step).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {item.actor}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {item.statusTag}
                </span>
                {item.step < WORKFLOW_STEPS.length && (
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Flowchart Diagram */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Interactive Architecture & Lifecycle Diagrams
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Switch tabs below to inspect student submission, administrative resolution, and role-based security verification.
          </p>
        </div>
        <VisualFlowcharts />
      </section>

      {/* Bottom CTA */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Ready to submit a concern?
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Review the filing guidelines or open the Student Portal to get started.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/guidelines')}
            className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Complaint Guidelines
          </button>
          <button
            type="button"
            onClick={onSubmitComplaint}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-sm font-semibold hover:bg-[#173A66] dark:hover:bg-blue-700"
          >
            <span>Submit a Complaint</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
