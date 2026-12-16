import React from 'react';
import {
  ShieldCheck,
  Target,
  Eye,
  Users,
  FileCheck2,
  CheckCircle2,
  ArrowRight,
  Lock,
} from 'lucide-react';
import type { PublicRoutePath } from '../../lib/routes';

const GOVERNANCE_HALL_IMG = '/src/assets/images/kust_governance_hall_1797439793662.jpg';

export function AboutPage({
  onNavigate,
  onSubmitComplaint,
}: {
  onNavigate: (path: PublicRoutePath) => void;
  onSubmitComplaint: () => void;
}) {
  const [imgErr, setImgErr] = React.useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      {/* Intro Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
            About the Platform
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
            Built to give every KUST University student a clear, accountable voice.
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            The KUST University Complaint Management System is an institutional web portal designed to replace fragmented manual complaint handling with an organized, verifiable, and transparent workflow between students and university administration.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={onSubmitComplaint}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-sm font-semibold hover:bg-[#173A66] dark:hover:bg-blue-700 transition-colors"
            >
              <span>Open Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/how-it-works')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
            >
              See How It Works
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="h-[280px] sm:h-[320px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
            {!imgErr ? (
              <img
                src={GOVERNANCE_HALL_IMG}
                alt="KUST University Student Services Hall"
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                <ShieldCheck className="w-10 h-10 text-[#0F294A] dark:text-blue-400 mb-3" />
                <p className="text-sm font-semibold">KUST University Student Governance</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Purpose, Vision & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0F294A] dark:text-blue-400 flex items-center justify-center">
            <Eye className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Our Vision</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            A responsive university environment where academic, administrative, facility, and student welfare concerns are surfaced early, routed accurately, and resolved fairly with complete visibility.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0F294A] dark:text-blue-400 flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Our Mission</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            To equip KUST University students and departmental officers with a reliable, secure portal offering structured intake, documented evidence storage, real-time notifications, and verifiable audit trails.
          </p>
        </div>
      </section>

      {/* Student & Admin Benefits */}
      <section className="space-y-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Designed for both students and university administrators
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 space-y-4">
            <div className="flex items-center gap-2.5 text-[#0F294A] dark:text-blue-400">
              <Users className="w-5 h-5" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">For Students</h3>
            </div>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2.5">
                <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Submit complaints anytime without visiting multiple physical offices.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Receive sequential tracking IDs (KUST-YYYY-NNNN) and attach supporting images or PDFs.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Monitor live status transitions, read official remarks, and rate resolved outcomes.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 space-y-4">
            <div className="flex items-center gap-2.5 text-[#0F294A] dark:text-blue-400">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                For University Administration
              </h3>
            </div>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <span>Centralized triage across departments, categories, and priority levels.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <span>Separate public student remarks and internal coordination notes.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <span>Departmental analytics, CSV/Excel/PDF exports, Recycle Bin safeguards, and immutable Activity Logs.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            title: 'Transparency & Accountability',
            desc: 'Every status update records who updated the case, when it occurred, and documented reasons for resolution or rejection.',
            Icon: Eye,
          },
          {
            title: 'Digital Tracking',
            desc: 'Real-time Cloud Firestore listeners keep student dashboards, notification centers, and admin tables synchronized.',
            Icon: FileCheck2,
          },
          {
            title: 'Secure Role-Based Communication',
            desc: 'Strict security rules prevent privilege escalation and isolate private complaint records from unauthorized viewers.',
            Icon: Lock,
          },
        ].map((pillar) => {
          const Icon = pillar.Icon;
          return (
            <div
              key={pillar.title}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-2.5"
            >
              <Icon className="w-5 h-5 text-[#0F294A] dark:text-blue-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {pillar.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {pillar.desc}
              </p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
