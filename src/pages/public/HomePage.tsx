import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  ShieldCheck,
  FileSearch,
  BellRing,
  Paperclip,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  BookOpen,
  HelpCircle,
  Mail,
  Layers,
  Lock,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { VisualFlowcharts } from '../../components/common/VisualFlowcharts';
import { PUBLIC_FAQS, WORKFLOW_STEPS } from '../../data/publicContent';
import type { Category, Department } from '../../types';
import type { PublicRoutePath } from '../../lib/routes';

const HERO_CAMPUS_IMG = '/src/assets/images/hero_kust_campus_1797439795174.jpg';
const GOVERNANCE_HALL_IMG = '/src/assets/images/kust_governance_hall_1797439793662.jpg';

export function HomePage({
  departments,
  categories,
  onNavigate,
  onSubmitComplaint,
}: {
  departments: Department[];
  categories: Category[];
  onNavigate: (path: PublicRoutePath) => void;
  onSubmitComplaint: () => void;
}) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [hallImgError, setHallImgError] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string>(PUBLIC_FAQS[0].id);

  const previewSteps = [
    WORKFLOW_STEPS[0],
    WORKFLOW_STEPS[3],
    WORKFLOW_STEPS[5],
    WORKFLOW_STEPS[7],
  ];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
              KUST University · Official Grievance Portal
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1] text-balance">
              University Complaint Management System
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              A smarter, transparent, and accessible way to raise university concerns and track their resolution.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onSubmitComplaint}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-sm font-semibold hover:bg-[#173A66] dark:hover:bg-blue-700 transition-colors"
              >
                <span>Submit a Complaint</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="/how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/how-it-works');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
              >
                Learn How It Works
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-900 relative shadow-sm">
              {!heroImgError ? (
                <img
                  src={HERO_CAMPUS_IMG}
                  alt="KUST University campus administration courtyard"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0F294A] to-slate-900 text-white">
                  <Building2 className="w-12 h-12 mb-3 opacity-80" />
                  <p className="font-display font-semibold text-lg">KUST University Campus</p>
                  <p className="text-xs text-slate-300 mt-1">
                    Centralized Student Grievance Desk
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-5">
                <p className="text-xs text-slate-200 font-medium">
                  Kohat University of Science & Technology · Digital Complaint Resolution
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Institutional Structural Capabilities Row */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Unique Case Tracking',
              value: 'KUST-YYYY-NNNN',
              note: 'Sequential tracking IDs issued per submission',
            },
            {
              label: 'Resolution Pipeline',
              value: '5 Clear Stages',
              note: 'Pending, Under Review, In Progress, Resolved, Rejected',
            },
            {
              label: 'Role-Based Access',
              value: 'Protected Portal',
              note: 'Strict separation between Student and Admin roles',
            },
            {
              label: 'Evidence Uploads',
              value: 'JPG · PNG · PDF',
              note: 'Up to 5 verified attachments via Cloud Storage',
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {item.value}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. About the Platform */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="h-[280px] sm:h-[320px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
              {!hallImgError ? (
                <img
                  src={GOVERNANCE_HALL_IMG}
                  alt="KUST University student services and academic governance hall"
                  referrerPolicy="no-referrer"
                  onError={() => setHallImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <ShieldCheck className="w-10 h-10 text-[#0F294A] dark:text-blue-400 mb-3" />
                  <p className="text-sm font-semibold">Academic Governance Desk</p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
              About the Platform
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
              Replacing paper slips and unanswered emails with accountable digital tracking.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              The KUST University Complaint Management System connects students directly with responsible campus offices—from academic departments and examinations to finance, hostels, library, and transport. Every complaint is logged in Cloud Firestore with timestamps, supporting evidence, and visible administrative remarks.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F294A] dark:bg-blue-600 text-white text-sm font-medium hover:bg-[#173A66] dark:hover:bg-blue-700 transition-colors"
              >
                <span>Read About Us</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/guidelines')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>Complaint Guidelines</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Platform Features */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
            Platform Features
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2 text-balance">
            Built for clarity from submission to resolution.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              title: 'Real-Time Status Tracking',
              desc: 'Follow your complaint live across Pending, Under Review, In Progress, Resolved, and Rejected milestones.',
              Icon: FileSearch,
            },
            {
              title: 'Direct Department Routing',
              desc: 'Tickets route cleanly to the relevant academic or administrative department so nothing gets lost between desks.',
              Icon: Building2,
            },
            {
              title: 'Evidence File Attachments',
              desc: 'Attach images or PDF documentation up to 10 MB per file with real-time upload progress and secure Cloud Storage links.',
              Icon: Paperclip,
            },
            {
              title: 'AI Complaint Assistant',
              desc: 'Get smart category and department suggestions, duplicate checks, and clarity improvements before submitting.',
              Icon: Sparkles,
            },
            {
              title: 'Instant Notification Center',
              desc: 'Receive immediate portal notifications whenever an administrator reviews your ticket or posts a public remark.',
              Icon: BellRing,
            },
            {
              title: 'Audited Security & RBAC',
              desc: 'Protected by Firebase Authentication and Firestore rules ensuring private student records and full audit logs.',
              Icon: Lock,
            },
          ].map((feat) => {
            const Icon = feat.Icon;
            return (
              <div
                key={feat.title}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0F294A] dark:text-blue-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {feat.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. How the System Works */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
                How the System Works
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
                A transparent, traceable workflow from intake to resolution.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/how-it-works')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F294A] dark:text-blue-400 hover:underline shrink-0"
            >
              <span>View all 9 steps</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {previewSteps.map((step) => (
              <div
                key={step.step}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-[#0F294A] dark:text-blue-400">
                    STEP 0{step.step}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">{step.statusTag}</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.summary}
                </p>
              </div>
            ))}
          </div>

          <VisualFlowcharts />
        </div>
      </section>

      {/* 5. University Departments (Dynamic from Firestore) */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
              University Departments
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
              Academic & administrative offices connected to the portal.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/departments')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F294A] dark:text-blue-400 hover:underline shrink-0"
          >
            <span>Explore all {departments.length} departments</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {departments.slice(0, 8).map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => onNavigate('/departments')}
              className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-[#0F294A] dark:hover:border-blue-500 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#0F294A] dark:text-blue-400">
                  {dept.code}
                </span>
                <Building2 className="w-4 h-4 text-slate-400" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{dept.name}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {dept.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 6. Complaint Categories (Dynamic from Firestore) */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
              Complaint Categories
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
              Structured categories for faster review and routing.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-[#0F294A] dark:text-blue-400">
                  <Layers className="w-4 h-4 shrink-0" />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {cat.name}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {cat.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Why Use This Platform */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
            Why Use This Platform
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
            Designed for transparency, fairness, and timely campus action.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'Zero Lost Paperwork',
              desc: 'Every complaint receives a persistent tracking number instead of relying on informal verbal follow-ups.',
            },
            {
              title: 'Visible Public Remarks',
              desc: 'Students see documented investigation updates directly on their complaint timeline.',
            },
            {
              title: 'Strict Confidentiality',
              desc: 'Personal profiles and complaint attachments remain accessible only to the submitting student and authorized staff.',
            },
            {
              title: '24/7 Digital Access',
              desc: 'Submit concerns or check status updates from mobile, tablet, or campus desktop at any hour.',
            },
          ].map((reason) => (
            <div
              key={reason.title}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {reason.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {reason.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. FAQ Preview */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F294A] dark:text-blue-400">
                Frequently Asked Questions
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
                Quick answers before you begin.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/faq')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F294A] dark:text-blue-400 hover:underline shrink-0"
            >
              <span>View all {PUBLIC_FAQS.length} FAQs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {PUBLIC_FAQS.slice(0, 5).map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/80 pt-3">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Contact & Support Strip + Final CTA */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <HelpCircle className="w-6 h-6 text-[#0F294A] dark:text-blue-400" />
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Need Help Using the Portal?
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Browse step-by-step guides for signing in, registering a student account, submitting evidence, and tracking complaint statuses.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onNavigate('/support')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F294A] dark:text-blue-400 hover:underline"
              >
                <span>Open Help & Support</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <Mail className="w-6 h-6 text-[#0F294A] dark:text-blue-400" />
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Contact University Support
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Have a general question or technical inquiry about the portal? Send a message directly to the KUST administrative desk.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F294A] dark:text-blue-400 hover:underline"
              >
                <span>Go to Contact Us</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Final Call to Action Banner */}
        <div className="rounded-2xl bg-[#0F294A] dark:bg-slate-900 border border-[#173A66] dark:border-slate-800 p-8 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold font-display">
              Ready to raise a concern or track an existing case?
            </h2>
            <p className="text-sm sm:text-base text-slate-200">
              Sign in with your KUST student account or create a new student profile to submit your complaint in minutes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onSubmitComplaint}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white text-[#0F294A] text-sm font-semibold hover:bg-slate-100 transition-colors"
            >
              <span>Submit a Complaint</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/guidelines')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/25 text-white text-sm font-medium hover:bg-white/10 transition-colors"
            >
              <span>Read Guidelines</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
