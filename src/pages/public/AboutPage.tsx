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
import { Tilt3DCard, AcademicReveal } from '../../components/common/AcademicMotion';
import type { PublicRoutePath } from '../../lib/routes';

const GOVERNANCE_HALL_IMG = '/assets/aistudio/image_1765b5c0.png';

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
        <AcademicReveal className="lg:col-span-7 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A792F] dark:text-[#D6B66B]">
            About the Platform
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-[#123D32] dark:text-[#F5F1E7] tracking-tight text-balance">
            Built to give every KUST University student a clear, accountable voice.
          </h1>
          <p className="text-base text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed max-w-2xl">
            The KUST University Complaint Management System is an institutional portal designed to replace fragmented manual complaint handling with an organized, verifiable, and transparent workflow between students and university administration.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={onSubmitComplaint}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-sm font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682] transition-colors shadow-sm"
            >
              <span>Open Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/how-it-works')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 bg-white/70 dark:bg-[#18251F]/70 text-sm font-medium text-[#18251F] dark:text-[#F5F1E7] hover:bg-white dark:hover:bg-[#1E2E27] transition-colors"
            >
              See How It Works
            </button>
          </div>
        </AcademicReveal>

        <AcademicReveal delay={0.08} className="lg:col-span-5">
          <Tilt3DCard maxTilt={5}>
            <div className="royal-glass rounded-2xl p-2">
              <div className="h-[280px] sm:h-[330px] rounded-xl overflow-hidden bg-[#123D32] relative">
                {!imgErr ? (
                  <img
                    src={GOVERNANCE_HALL_IMG}
                    alt="KUST University Student Services Hall"
                    referrerPolicy="no-referrer"
                    onError={() => setImgErr(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full emerald-panel flex flex-col items-center justify-center p-8 text-center">
                    <ShieldCheck className="w-10 h-10 text-[#D6B66B] mb-3" />
                    <p className="text-sm font-semibold text-[#F5F1E7] font-display">
                      KUST University Student Governance
                    </p>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1612]/70 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs text-[#F5F1E7]">
                  <span className="font-display font-semibold">Kohat University Campus</span>
                  <span className="font-mono text-[#D6B66B]">Governance Standard</span>
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </AcademicReveal>
      </section>

      {/* Purpose, Vision & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Tilt3DCard>
          <div className="royal-glass rounded-2xl p-7 space-y-3.5 h-full">
            <div className="w-11 h-11 rounded-xl bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#123D32] dark:text-[#D6B66B] flex items-center justify-center border border-[#123D32]/12 dark:border-[#D6B66B]/20">
              <Eye className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
              Our Vision
            </h2>
            <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
              A responsive university environment where academic, administrative, facility, and student welfare concerns are surfaced early, routed accurately, and resolved fairly with complete visibility.
            </p>
          </div>
        </Tilt3DCard>

        <Tilt3DCard>
          <div className="royal-glass rounded-2xl p-7 space-y-3.5 h-full">
            <div className="w-11 h-11 rounded-xl bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#123D32] dark:text-[#D6B66B] flex items-center justify-center border border-[#123D32]/12 dark:border-[#D6B66B]/20">
              <Target className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
              Our Mission
            </h2>
            <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
              To equip KUST University students and departmental officers with a reliable, secure portal offering structured intake, documented evidence storage, real-time notifications, and verifiable audit trails.
            </p>
          </div>
        </Tilt3DCard>
      </section>

      {/* Student & Admin Benefits */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A792F] dark:text-[#D6B66B]">
            Institutional Alignment
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#123D32] dark:text-[#F5F1E7]">
            Designed for both students and university administrators
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="royal-glass rounded-2xl p-7 space-y-4">
            <div className="flex items-center gap-3 text-[#123D32] dark:text-[#D6B66B]">
              <div className="w-9 h-9 rounded-lg bg-[#123D32]/10 dark:bg-[#D6B66B]/15 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
                For Students
              </h3>
            </div>
            <ul className="space-y-3 text-sm text-[#4C5E55] dark:text-[#A9B7A8]">
              <li className="flex items-start gap-2.5">
                <FileCheck2 className="w-4 h-4 text-[#1E7A56] dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>Submit complaints anytime without visiting multiple physical offices.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <FileCheck2 className="w-4 h-4 text-[#1E7A56] dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>Receive sequential tracking IDs (KUST-YYYY-NNNN) and attach supporting images or PDFs.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <FileCheck2 className="w-4 h-4 text-[#1E7A56] dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>Monitor live status transitions, read official remarks, and rate resolved outcomes.</span>
              </li>
            </ul>
          </div>

          <div className="royal-glass rounded-2xl p-7 space-y-4">
            <div className="flex items-center gap-3 text-[#123D32] dark:text-[#D6B66B]">
              <div className="w-9 h-9 rounded-lg bg-[#123D32]/10 dark:bg-[#D6B66B]/15 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
                For University Administration
              </h3>
            </div>
            <ul className="space-y-3 text-sm text-[#4C5E55] dark:text-[#A9B7A8]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#9A792F] dark:text-[#D6B66B] shrink-0 mt-0.5" />
                <span>Centralized triage across departments, categories, and priority levels.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#9A792F] dark:text-[#D6B66B] shrink-0 mt-0.5" />
                <span>Separate public student remarks and internal coordination notes.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#9A792F] dark:text-[#D6B66B] shrink-0 mt-0.5" />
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
            <Tilt3DCard key={pillar.title}>
              <div className="royal-glass rounded-2xl p-6 space-y-3 h-full">
                <div className="w-10 h-10 rounded-xl bg-[#123D32]/10 dark:bg-[#D6B66B]/15 text-[#123D32] dark:text-[#D6B66B] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            </Tilt3DCard>
          );
        })}
      </section>
    </div>
  );
}
