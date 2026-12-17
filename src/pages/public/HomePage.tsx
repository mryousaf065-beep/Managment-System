import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  ShieldCheck,
  FileSearch,
  BellRing,
  FilePlus2,
  CheckCircle2,
  ChevronDown,
  BookOpen,
  Lock,
  Mail,
  HelpCircle,
  ClipboardCheck,
  Layers,
  LogIn,
  Wrench,
  Star,
} from 'lucide-react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import {
  AcademicReveal,
  AnimatedCounter,
  KustCampusImage,
  Tilt3DCard,
} from '../../components/common/AcademicMotion';
import { VisualFlowcharts } from '../../components/common/VisualFlowcharts';
import { ContactInquiryForm } from '../../components/public/ContactInquiryForm';
import { PUBLIC_FAQS } from '../../data/publicContent';
import { VALIDATION_LIMITS } from '../../lib/validation';
import type { Category, Department } from '../../types';
import type { PublicRoutePath } from '../../lib/routes';

const GOVERNANCE_HALL_IMG = '/assets/aistudio/image_1765b5c0.png';

const HOME_HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Student Login',
    desc: 'Authenticate securely with Google Sign-In or verified KUST email credentials.',
    Icon: LogIn,
  },
  {
    num: '02',
    title: 'Submit Complaint',
    desc: 'Choose department & category, describe the issue, and attach supporting evidence.',
    Icon: FilePlus2,
  },
  {
    num: '03',
    title: 'Admin Reviews',
    desc: 'Authorized departmental officers inspect your KUST tracking ID and verify attachments.',
    Icon: ShieldCheck,
  },
  {
    num: '04',
    title: 'Complaint Processing',
    desc: 'Status advances transparently across Under Review and In Progress with live alerts.',
    Icon: Wrench,
  },
  {
    num: '05',
    title: 'Resolution and Feedback',
    desc: 'Administrators document outcome notes and students submit a verified resolution rating.',
    Icon: Star,
  },
];

const CAPABILITIES = [
  {
    title: 'Complaint Submission',
    desc: 'Structured intake with automatic sequential tracking IDs (KUST-YYYY-NNNN), priority levels, and up to 5 verified image or PDF attachments.',
    Icon: FilePlus2,
    span: 'lg:col-span-2',
  },
  {
    title: 'Real-Time Tracking',
    desc: 'Live Firestore updates track every case across Pending, Under Review, In Progress, Resolved, and Rejected milestones.',
    Icon: FileSearch,
    span: 'lg:col-span-1',
  },
  {
    title: 'Secure Student Access',
    desc: 'Protected by Firebase Authentication and strict role-based security rules isolating private student records.',
    Icon: Lock,
    span: 'lg:col-span-1',
  },
  {
    title: 'Administrative Management',
    desc: 'Dedicated campus triage console for routing departments, assigning officers, and maintaining full audit logs.',
    Icon: ClipboardCheck,
    span: 'lg:col-span-1',
  },
  {
    title: 'Transparent Resolution',
    desc: 'Official public remarks, documented resolution notes, mandatory rejection reasoning, and post-resolution student feedback.',
    Icon: CheckCircle2,
    span: 'lg:col-span-1',
  },
  {
    title: 'Student Notifications',
    desc: 'Instant portal notifications inside the notification bell and center whenever status or remarks change.',
    Icon: BellRing,
    span: 'lg:col-span-3',
  },
];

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
  const prefersReducedMotion = useReducedMotion();
  const [openFaqId, setOpenFaqId] = useState<string>(PUBLIC_FAQS[0].id);
  const [hallImgError, setHallImgError] = useState(false);

  const { scrollY } = useScroll();
  const heroParallaxY = useTransform(scrollY, [0, 500], [0, prefersReducedMotion ? 0 : 28]);

  const activeDepartmentCount = departments.filter((d) => d.isActive !== false).length;
  const activeCategoryCount = categories.filter((c) => c.isActive !== false).length;

  const scrollToCapabilities = () => {
    const el = document.getElementById('capabilities');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative overflow-x-clip">
      {/* B. Hero Section — Royal Academic + 3D Glass + KUST Campus Parallax */}
      <section className="relative academic-grid-bg border-b border-[#123D32]/10 dark:border-[#D6B66B]/14">
        {/* Ambient lighting accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full bg-[#D6B66B]/15 dark:bg-[#D6B66B]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-28 -right-24 w-[420px] h-[420px] rounded-full bg-[#123D32]/10 dark:bg-[#123D32]/30 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy Column */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-5"
            >
              <div className="space-y-2">
                <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#9A792F] dark:text-[#D6B66B]">
                  KOHAT UNIVERSITY OF SCIENCE AND TECHNOLOGY
                </p>
                <p className="text-sm sm:text-base font-semibold text-[#123D32] dark:text-[#A9B7A8]">
                  University Complaint Management System
                </p>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-extrabold font-display tracking-tight text-[#18251F] dark:text-[#F5F1E7] leading-[1.08] text-balance">
                Your Voice Matters. We Make It Count.
              </h1>

              <p className="text-base sm:text-lg text-[#4C5E55] dark:text-[#C5D1C5] leading-relaxed max-w-xl">
                A transparent, accessible, and efficient platform for students to communicate their concerns and receive meaningful resolutions.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={onSubmitComplaint}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-sm font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682] transition-all shadow-md hover:shadow-lg"
                >
                  <span>Submit a Complaint</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={scrollToCapabilities}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#123D32]/25 dark:border-[#D6B66B]/30 bg-white/75 dark:bg-[#18251F]/80 backdrop-blur-md text-sm font-semibold text-[#123D32] dark:text-[#F5F1E7] hover:bg-white dark:hover:bg-[#1E2E27] transition-colors"
                >
                  <span>Explore the Platform</span>
                </button>
              </div>

              {/* Clean unboxed inline trust facts */}
              <div className="pt-3 border-t border-[#123D32]/12 dark:border-[#D6B66B]/16 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#55665D] dark:text-[#A9B7A8]">
                <span className="font-mono text-[#123D32] dark:text-[#D6B66B] font-semibold">
                  KUST-YYYY-NNNN
                </span>
                <span>·</span>
                <span>{activeDepartmentCount} Connected Campus Offices</span>
                <span>·</span>
                <span>5-Stage Audited Resolution</span>
              </div>
            </motion.div>

            {/* Hero Visual Column: 3D Perspective Campus Frame + Floating Glass Elements */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              style={{ y: heroParallaxY }}
              className="lg:col-span-6 relative"
            >
              <Tilt3DCard intensity={4} className="rounded-3xl">
                <div className="relative rounded-3xl overflow-hidden border border-[#123D32]/20 dark:border-[#D6B66B]/30 bg-[#123D32] shadow-2xl aspect-[16/10]">
                  <KustCampusImage
                    alt="Kohat University of Science and Technology campus"
                    className="w-full h-full object-cover object-center"
                  />
                  {/* Subtle contrast scrim for crisp readability */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0D1A15]/85 via-[#0D1A15]/25 to-transparent"
                  />

                  {/* Top floating 3D glass architectural plaque */}
                  <motion.div
                    animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
                    transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="hidden sm:flex absolute top-4 right-4 items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#18251F]/80 backdrop-blur-md border border-[#D6B66B]/35 text-[#F5F1E7] shadow-lg"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#D6B66B] shrink-0" />
                    <div className="text-[11px] leading-tight">
                      <p className="font-semibold text-[#F5F1E7]">Verified Campus Portal</p>
                      <p className="text-[#A9B7A8]">Role-Isolated Security</p>
                    </div>
                  </motion.div>

                  {/* Bottom architectural campus caption */}
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D6B66B]">
                        Kohat · Khyber Pakhtunkhwa
                      </p>
                      <p className="text-sm sm:text-base font-bold font-display text-[#F5F1E7] mt-0.5">
                        Official Student Grievance & Resolution Desk
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F5F1E7]/92 dark:bg-[#18251F]/90 backdrop-blur-md px-3.5 py-2 border border-[#D6B66B]/30 shrink-0">
                      <p className="text-[10px] uppercase tracking-wider text-[#55665D] dark:text-[#A9B7A8]">
                        Evidence Support
                      </p>
                      <p className="text-xs font-mono font-bold text-[#123D32] dark:text-[#D6B66B] tabular-nums">
                        Up to {VALIDATION_LIMITS.maxAttachments} Files · PDF & Images
                      </p>
                    </div>
                  </div>
                </div>
              </Tilt3DCard>
            </motion.div>
          </div>
        </div>
      </section>

      {/* C. About KUST Section */}
      <section className="py-16 lg:py-20 bg-white/70 dark:bg-[#121D18]/75 border-b border-[#123D32]/10 dark:border-[#D6B66B]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <AcademicReveal className="lg:col-span-5">
            <Tilt3DCard intensity={4}>
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#123D32]/15 dark:border-[#D6B66B]/22 bg-[#123D32]/10 shadow-lg">
                {!hallImgError ? (
                  <img
                    src={GOVERNANCE_HALL_IMG}
                    alt="KUST University student services and academic governance hall"
                    referrerPolicy="no-referrer"
                    onError={() => setHallImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <KustCampusImage className="w-full h-full object-cover" />
                )}
              </div>
            </Tilt3DCard>
          </AcademicReveal>

          <AcademicReveal delay={0.08} className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9A792F] dark:text-[#D6B66B]">
              About KUST Governance Portal
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#18251F] dark:text-[#F5F1E7] text-balance">
              Replacing fragmented paper slips with accountable digital resolution.
            </h2>
            <p className="text-sm sm:text-base text-[#4C5E55] dark:text-[#C5D1C5] leading-relaxed">
              The Kohat University of Science & Technology (KUST) Complaint Management System connects students directly with responsible campus offices—across academic departments, examinations, finance, hostels, library, and transport. Every case is tracked with timestamps, verifiable attachments, and official administrative remarks.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="royal-glass-subtle rounded-xl p-4 space-y-1">
                <p className="text-xs font-bold text-[#123D32] dark:text-[#D6B66B]">
                  Student-First Visibility
                </p>
                <p className="text-xs text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
                  Track real-time case milestones and read public departmental action notes anytime.
                </p>
              </div>
              <div className="royal-glass-subtle rounded-xl p-4 space-y-1">
                <p className="text-xs font-bold text-[#123D32] dark:text-[#D6B66B]">
                  Audited Institutional Trail
                </p>
                <p className="text-xs text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
                  Every triage action, assignment, and resolution is preserved for accountability.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] text-sm font-semibold hover:bg-[#0D2E26] dark:hover:bg-[#E2C682] transition-colors"
              >
                <span>About KUST Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/guidelines')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#123D32]/20 dark:border-[#D6B66B]/25 text-sm font-semibold text-[#18251F] dark:text-[#F5F1E7] hover:bg-[#F5F1E7] dark:hover:bg-[#1E2E27] transition-colors"
              >
                <BookOpen className="w-4 h-4 text-[#123D32] dark:text-[#D6B66B]" />
                <span>Complaint Guidelines</span>
              </button>
            </div>
          </AcademicReveal>
        </div>
      </section>

      {/* D. Platform Capabilities (Asymmetric 3D Glass Bento Grid) */}
      <section id="capabilities" className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <AcademicReveal className="max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9A792F] dark:text-[#D6B66B]">
            Platform Capabilities
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#18251F] dark:text-[#F5F1E7] text-balance">
            Engineered for clarity from submission to verified resolution.
          </h2>
        </AcademicReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.Icon;
            return (
              <AcademicReveal key={cap.title} delay={idx * 0.04} className={cap.span}>
                <Tilt3DCard intensity={4} className="h-full">
                  <div className="royal-glass rounded-2xl p-6 h-full flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#123D32] dark:bg-[#D6B66B]/18 text-[#F5F1E7] dark:text-[#D6B66B] border border-[#D6B66B]/30 flex items-center justify-center shadow-xs">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#9A792F] dark:text-[#D6B66B]/80 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
                        {cap.title}
                      </h3>
                      <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
                        {cap.desc}
                      </p>
                    </div>
                  </div>
                </Tilt3DCard>
              </AcademicReveal>
            );
          })}
        </div>
      </section>

      {/* E. How It Works — 5 Connected Animated Steps + Interactive Architecture Diagrams */}
      <section className="py-16 lg:py-20 bg-white/70 dark:bg-[#121D18]/75 border-y border-[#123D32]/10 dark:border-[#D6B66B]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9A792F] dark:text-[#D6B66B]">
                How It Works
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
                Five connected stages from student intake to feedback.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/how-it-works')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline shrink-0"
            >
              <span>Explore full 9-stage guide</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            {/* Desktop connecting rail */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-11 left-12 right-12 h-px bg-gradient-to-r from-[#D6B66B]/40 via-[#123D32]/30 to-[#D6B66B]/40 dark:via-[#D6B66B]/45"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {HOME_HOW_IT_WORKS_STEPS.map((step, i) => {
                const Icon = step.Icon;
                return (
                  <AcademicReveal key={step.num} delay={i * 0.06}>
                    <div className="royal-glass rounded-2xl p-5 h-full flex flex-col gap-3.5 relative">
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-10 h-10 rounded-xl bg-[#123D32] dark:bg-[#D6B66B] text-[#F5F1E7] dark:text-[#18251F] flex items-center justify-center shadow-xs relative z-10">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-mono text-xs font-bold text-[#9A792F] dark:text-[#D6B66B] tabular-nums">
                          {step.num}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
                          {step.title}
                        </h3>
                        <p className="text-xs text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  </AcademicReveal>
                );
              })}
            </div>
          </div>

          <VisualFlowcharts />
        </div>
      </section>

      {/* F. Departments Section (Real Firestore / Public Directory Data) */}
      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9A792F] dark:text-[#D6B66B]">
              University Departments
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
              Academic & administrative offices connected to KUST Portal.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/departments')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline shrink-0"
          >
            <span>Explore all {departments.length} departments</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {departments.slice(0, 8).map((dept, i) => (
            <AcademicReveal key={dept.id} delay={i * 0.03}>
              <button
                type="button"
                onClick={() => onNavigate('/departments')}
                className="w-full h-full text-left royal-glass rounded-2xl p-5 hover:border-[#123D32]/35 dark:hover:border-[#D6B66B]/45 transition-all space-y-2.5 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#123D32] dark:text-[#D6B66B]">
                    {dept.code}
                  </span>
                  <Building2 className="w-4 h-4 text-[#55665D] dark:text-[#A9B7A8] group-hover:text-[#123D32] dark:group-hover:text-[#D6B66B] transition-colors" />
                </div>
                <h3 className="text-sm font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
                  {dept.name}
                </h3>
                <p className="text-xs text-[#4C5E55] dark:text-[#A9B7A8] line-clamp-2 leading-relaxed">
                  {dept.description}
                </p>
              </button>
            </AcademicReveal>
          ))}
        </div>
      </section>

      {/* G. Real Institutional Portal Specifications & Statistics */}
      <section className="py-14 lg:py-16 emerald-panel text-[#F5F1E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D6B66B]">
                Live Portal Architecture
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#F5F1E7] mt-1">
                Verified institutional routing & capacity metrics.
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-[#A9B7A8]">
              <Layers className="w-4 h-4 text-[#D6B66B]" />
              <span>Synchronized with KUST Directory</span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-[#D6B66B]/25 bg-white/[0.06] backdrop-blur-md p-5 space-y-1.5">
              <p className="text-xs text-[#A9B7A8]">Connected Departments</p>
              <p className="text-3xl font-extrabold font-display text-[#D6B66B]">
                <AnimatedCounter value={activeDepartmentCount} />
              </p>
              <p className="text-xs text-[#D7DED6]/85">Live academic & campus offices</p>
            </div>

            <div className="rounded-2xl border border-[#D6B66B]/25 bg-white/[0.06] backdrop-blur-md p-5 space-y-1.5">
              <p className="text-xs text-[#A9B7A8]">Complaint Categories</p>
              <p className="text-3xl font-extrabold font-display text-[#D6B66B]">
                <AnimatedCounter value={activeCategoryCount} />
              </p>
              <p className="text-xs text-[#D7DED6]/85">Structured grievance pathways</p>
            </div>

            <div className="rounded-2xl border border-[#D6B66B]/25 bg-white/[0.06] backdrop-blur-md p-5 space-y-1.5">
              <p className="text-xs text-[#A9B7A8]">Status Pipeline Stages</p>
              <p className="text-3xl font-extrabold font-display text-[#D6B66B]">
                <AnimatedCounter value={5} />
              </p>
              <p className="text-xs text-[#D7DED6]/85">Audited lifecycle checkpoints</p>
            </div>

            <div className="rounded-2xl border border-[#D6B66B]/25 bg-white/[0.06] backdrop-blur-md p-5 space-y-1.5">
              <p className="text-xs text-[#A9B7A8]">Evidence Files Per Case</p>
              <p className="text-3xl font-extrabold font-display text-[#D6B66B]">
                <AnimatedCounter value={VALIDATION_LIMITS.maxAttachments} />
                <span className="text-sm font-mono font-semibold text-[#F5F1E7] ml-1.5">
                  × {VALIDATION_LIMITS.defaultMaxFileSizeMB}MB
                </span>
              </p>
              <p className="text-xs text-[#D7DED6]/85">JPG, PNG, WebP & PDF supported</p>
            </div>
          </div>
        </div>
      </section>

      {/* H. Expandable FAQ Section */}
      <section className="py-16 lg:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9A792F] dark:text-[#D6B66B]">
              Frequently Asked Questions
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#18251F] dark:text-[#F5F1E7] mt-1.5">
              Quick answers before you begin.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/faq')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D32] dark:text-[#D6B66B] hover:underline shrink-0"
          >
            <span>View all {PUBLIC_FAQS.length} FAQs</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {PUBLIC_FAQS.slice(0, 5).map((item) => {
            const isOpen = openFaqId === item.id;
            return (
              <div key={item.id} className="royal-glass rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#123D32] dark:text-[#D6B66B] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed border-t border-[#123D32]/10 dark:border-[#D6B66B]/12 pt-3">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* I. Contact & Support Section + Final CTA */}
      <section className="py-16 lg:py-20 bg-white/70 dark:bg-[#121D18]/75 border-t border-[#123D32]/10 dark:border-[#D6B66B]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9A792F] dark:text-[#D6B66B]">
                Contact University Support
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#18251F] dark:text-[#F5F1E7]">
                Need assistance or portal guidance?
              </h2>
              <p className="text-sm text-[#4C5E55] dark:text-[#A9B7A8] leading-relaxed">
                Send a general inquiry directly to KUST administrative staff without logging in, or explore step-by-step student support guides.
              </p>

              <div className="space-y-3 pt-1">
                <div className="royal-glass-subtle rounded-xl p-4 flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#123D32] dark:text-[#D6B66B] shrink-0 mt-0.5" />
                  <div className="text-xs space-y-0.5">
                    <p className="font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                      Official Portal Desk
                    </p>
                    <p className="font-mono text-[#4C5E55] dark:text-[#A9B7A8]">
                      complaints@kust.edu.pk
                    </p>
                  </div>
                </div>

                <div className="royal-glass-subtle rounded-xl p-4 flex items-start gap-3">
                  <HelpCircle className="w-4 h-4 text-[#123D32] dark:text-[#D6B66B] shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <p className="font-semibold text-[#18251F] dark:text-[#F5F1E7]">
                      Help & Submission Standards
                    </p>
                    <div className="flex flex-wrap gap-3 font-semibold text-[#123D32] dark:text-[#D6B66B]">
                      <button
                        type="button"
                        onClick={() => onNavigate('/support')}
                        className="hover:underline"
                      >
                        Help & Support
                      </button>
                      <span className="text-[#A9B7A8]">·</span>
                      <button
                        type="button"
                        onClick={() => onNavigate('/guidelines')}
                        className="hover:underline"
                      >
                        Guidelines
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 royal-glass rounded-2xl p-6 sm:p-8">
              <ContactInquiryForm />
            </div>
          </div>

          {/* Final Emerald & Gold CTA Banner */}
          <div className="emerald-panel rounded-3xl p-8 sm:p-10 text-[#F5F1E7] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D6B66B]">
                KUST Student & Admin Portal
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#F5F1E7]">
                Ready to raise a concern or track an existing case?
              </h2>
              <p className="text-sm sm:text-base text-[#D7DED6]/90">
                Sign in with your KUST account or create a Student profile to submit your complaint with verifiable evidence.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onSubmitComplaint}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D6B66B] text-[#18251F] text-sm font-bold hover:bg-[#E2C682] transition-colors shadow-md"
              >
                <span>Submit a Complaint</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/guidelines')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#D6B66B]/40 text-[#F5F1E7] text-sm font-medium hover:bg-white/10 transition-colors"
              >
                <span>Read Guidelines</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
