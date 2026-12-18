import React, { useEffect, useRef, useState } from 'react';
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
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  AcademicReveal,
  AnimatedCounter,
  KUST_HERO_CAMPUS_URL,
  KustCampusImage,
  Tilt3DCard,
  useIsCoarsePointer,
  usePreferLiteVideo,
} from '../../components/common/AcademicMotion';
import { VisualFlowcharts } from '../../components/common/VisualFlowcharts';
import { ContactInquiryForm } from '../../components/public/ContactInquiryForm';
import { PUBLIC_FAQS } from '../../data/publicContent';
import { VALIDATION_LIMITS } from '../../lib/validation';
import type { Category, Department } from '../../types';
import type { PublicRoutePath } from '../../lib/routes';

const HERO_CAMPUS_VIDEO = '/assets/aistudio/University_campus_reveal_3D_anim__856bc5bf_d5e2db8a.mp4';
const HERO_CAMPUS_VIDEO_MOBILE = '/assets/aistudio/University_campus_reveal_3D_anim__856bc5bf_d5e2db8a-mobile.mp4';
const ABOUT_STORY_VIDEO = '/assets/aistudio/Student_submitting_online_univer__098435af_4ba954f4.mp4';
const ABOUT_STORY_VIDEO_MOBILE = '/assets/aistudio/Student_submitting_online_univer__098435af_4ba954f4-mobile.mp4';
const GOVERNANCE_HALL_IMG = KUST_HERO_CAMPUS_URL;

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
  const isCoarsePointer = useIsCoarsePointer();
  const preferLiteVideo = usePreferLiteVideo();
  const disableHeavyMotion = Boolean(prefersReducedMotion || isCoarsePointer);

  const [openFaqId, setOpenFaqId] = useState<string>(PUBLIC_FAQS[0].id);
  const [activeWorkflowIdx, setActiveWorkflowIdx] = useState<number>(0);
  const [aboutVideoError, setAboutVideoError] = useState(false);
  const [heroVideoError, setHeroVideoError] = useState(false);
  const [shouldLoadAboutVideo, setShouldLoadAboutVideo] = useState(false);

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const aboutVideoRef = useRef<HTMLVideoElement | null>(null);
  const aboutSectionRef = useRef<HTMLElement | null>(null);

  const heroVideoSrc = preferLiteVideo ? HERO_CAMPUS_VIDEO_MOBILE : HERO_CAMPUS_VIDEO;
  const aboutVideoSrc = preferLiteVideo ? ABOUT_STORY_VIDEO_MOBILE : ABOUT_STORY_VIDEO;

  // Play Hero video only while visible in viewport and tab is active
  useEffect(() => {
    const video = heroVideoRef.current;
    const target = heroSectionRef.current;
    if (!video || !target || heroVideoError || prefersReducedMotion) return;

    video.defaultMuted = true;
    video.muted = true;

    let isVisible = true;
    const syncPlayback = () => {
      if (document.hidden || !isVisible) {
        video.pause();
        return;
      }
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = Boolean(entries[0]?.isIntersecting);
              syncPlayback();
            },
            { threshold: 0.08 }
          )
        : null;

    if (observer) observer.observe(target);
    document.addEventListener('visibilitychange', syncPlayback);
    syncPlayback();

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, [heroVideoError, prefersReducedMotion, heroVideoSrc]);

  // Lazy-mount About video only when user scrolls close to the About section, and auto-pause offscreen
  useEffect(() => {
    const target = aboutSectionRef.current;
    if (!target || prefersReducedMotion || aboutVideoError) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoadAboutVideo(true);
      return;
    }

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadAboutVideo(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '280px 0px' }
    );
    preloadObserver.observe(target);
    return () => preloadObserver.disconnect();
  }, [prefersReducedMotion, aboutVideoError]);

  useEffect(() => {
    const video = aboutVideoRef.current;
    const target = aboutSectionRef.current;
    if (!video || !target || !shouldLoadAboutVideo || aboutVideoError || prefersReducedMotion) {
      return;
    }

    video.defaultMuted = true;
    video.muted = true;

    let isVisible = false;
    const syncPlayback = () => {
      if (document.hidden || !isVisible) {
        video.pause();
        return;
      }
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    const playObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = Boolean(entries[0]?.isIntersecting);
              syncPlayback();
            },
            { threshold: 0.12 }
          )
        : null;

    if (playObserver) playObserver.observe(target);
    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      playObserver?.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, [shouldLoadAboutVideo, aboutVideoError, prefersReducedMotion, aboutVideoSrc]);

  const { scrollY } = useScroll();
  const heroParallaxY = useTransform(scrollY, [0, 520], [0, disableHeavyMotion ? 0 : 28]);

  const { scrollYProgress: aboutScrollProgress } = useScroll({
    target: aboutSectionRef,
    offset: ['start end', 'end start'],
  });
  const aboutImageParallaxY = useTransform(
    aboutScrollProgress,
    [0, 1],
    disableHeavyMotion ? [0, 0] : [18, -18]
  );

  const activeDepartmentCount = departments.filter((d) => d.isActive !== false).length;
  const activeCategoryCount = categories.filter((c) => c.isActive !== false).length;

  const scrollToCapabilities = () => {
    const el = document.getElementById('capabilities');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const activeWorkflowStep = HOME_HOW_IT_WORKS_STEPS[activeWorkflowIdx] ?? HOME_HOW_IT_WORKS_STEPS[0];

  return (
    <div className="relative overflow-x-clip">
      {/* 1. HERO SECTION — Cinematic University Introduction */}
      <section ref={heroSectionRef} className="relative academic-grid-bg border-b border-[#E9DED6]">
        {/* Subtle ambient burgundy cinematic lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full bg-[#F3EBDD] blur-3xl opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-20 -right-24 w-[420px] h-[420px] rounded-full bg-[#702333]/10 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy Column — Separate staggered entrances */}
            <div className="lg:col-span-6 space-y-5">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-1.5"
              >
                <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#8C3549]">
                  KOHAT UNIVERSITY OF SCIENCE AND TECHNOLOGY
                </p>
                <p className="text-sm sm:text-base font-semibold text-[#702333]">
                  University Complaint Management System
                </p>
              </motion.div>

              <motion.h1
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="text-3xl sm:text-4xl lg:text-[48px] font-extrabold font-display tracking-tight text-[#481421] leading-[1.08] text-balance"
              >
                Your Voice Matters. We Make It Count.
              </motion.h1>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="text-base sm:text-lg text-[#716B68] leading-relaxed max-w-xl"
              >
                A transparent, accessible, and efficient platform for students to communicate their concerns and receive meaningful resolutions.
              </motion.p>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-wrap items-center gap-3.5 pt-2"
              >
                <button
                  type="button"
                  onClick={onSubmitComplaint}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#702333] text-[#FFFFFF] text-sm font-semibold hover:bg-[#481421] hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-md hover:shadow-lg"
                >
                  <span>Submit a Complaint</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={scrollToCapabilities}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#E9DED6] bg-[#FFFFFF] text-sm font-semibold text-[#702333] hover:border-[#702333]/40 hover:bg-[#FAF8F5] hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-xs"
                >
                  <span>Explore the Platform</span>
                </button>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.32 }}
                className="pt-3 border-t border-[#E9DED6] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#716B68]"
              >
                <span className="font-mono text-[#702333] font-semibold">
                  KUST-YYYY-NNNN
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeDepartmentCount} Connected Campus Offices</span>
                <span aria-hidden="true">·</span>
                <span>5-Stage Audited Resolution</span>
              </motion.div>
            </div>

            {/* Hero Visual Column — Cinematic Autoplay Video Frame + Parallax + Floating Elements */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              style={disableHeavyMotion ? undefined : { y: heroParallaxY }}
              className="lg:col-span-6 relative"
            >
              {/* Subtle floating burgundy architectural corner accents behind the 3D frame */}
              <motion.div
                aria-hidden="true"
                animate={disableHeavyMotion ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:block pointer-events-none absolute -top-3 -left-3 w-24 h-24 rounded-tl-3xl border-t-2 border-l-2 border-[#702333]/25"
              />
              <motion.div
                aria-hidden="true"
                animate={disableHeavyMotion ? undefined : { y: [0, 6, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
                className="hidden sm:block pointer-events-none absolute -bottom-3 -right-3 w-24 h-24 rounded-br-3xl border-b-2 border-r-2 border-[#702333]/25"
              />

              <Tilt3DCard intensity={4} className="rounded-3xl">
                <div className="relative rounded-3xl overflow-hidden border border-[#E9DED6] bg-[#481421] shadow-2xl aspect-[16/10]">
                  {!heroVideoError && !prefersReducedMotion ? (
                    <video
                      ref={heroVideoRef}
                      src={heroVideoSrc}
                      poster={KUST_HERO_CAMPUS_URL}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      disablePictureInPicture
                      onError={() => setHeroVideoError(true)}
                      aria-label="Kohat University of Science and Technology campus cinematic reveal"
                      className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                    />
                  ) : (
                    <KustCampusImage
                      alt="Kohat University of Science and Technology campus"
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                  )}

                  {/* Subtle dark burgundy transparent overlay & cinematic top sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#481421]/20 bg-gradient-to-t from-[#481421]/85 via-[#481421]/28 to-[#702333]/15"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(243,235,221,0.16),transparent_60%)]"
                  />

                  {/* Top floating architectural security plaque */}
                  <motion.div
                    animate={disableHeavyMotion ? undefined : { y: [0, -5, 0] }}
                    transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="hidden sm:flex absolute top-4 right-4 z-10 items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#481421]/90 backdrop-blur-md border border-[#F3EBDD]/30 text-[#FFFFFF] shadow-lg"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#F3EBDD] shrink-0" />
                    <div className="text-[11px] leading-tight">
                      <p className="font-semibold text-[#FFFFFF]">Verified Campus Portal</p>
                      <p className="text-[#F3EBDD]/85">Role-Isolated Security</p>
                    </div>
                  </motion.div>

                  {/* Bottom architectural campus caption */}
                  <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F3EBDD]">
                        Kohat · Khyber Pakhtunkhwa
                      </p>
                      <p className="text-sm sm:text-base font-bold font-display text-[#FFFFFF] mt-0.5">
                        Official Student Grievance & Resolution Desk
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FFFFFF]/95 backdrop-blur-md px-3.5 py-2 border border-[#E9DED6] shrink-0 shadow-sm">
                      <p className="text-[10px] uppercase tracking-wider text-[#716B68]">
                        Evidence Support
                      </p>
                      <p className="text-xs font-mono font-bold text-[#702333] tabular-nums">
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

      {/* 2. ABOUT PORTAL SECTION — 3D Visual Experience */}
      <section
        ref={aboutSectionRef}
        className="py-16 lg:py-20 bg-[#FFFFFF] border-b border-[#E9DED6]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <AcademicReveal className="lg:col-span-5 relative">
            {/* Subtle offset burgundy back frame for 3D architectural depth */}
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute -inset-2 rounded-3xl border border-[#702333]/15 bg-[#F3EBDD]/40 translate-x-2 translate-y-2"
            />
            <motion.div style={disableHeavyMotion ? undefined : { y: aboutImageParallaxY }} className="relative">
              <Tilt3DCard intensity={4}>
                <div className="group aspect-[4/3] rounded-2xl overflow-hidden border border-[#E9DED6] bg-[#FAF8F5] shadow-lg relative">
                  {shouldLoadAboutVideo && !aboutVideoError && !prefersReducedMotion ? (
                    <video
                      ref={aboutVideoRef}
                      src={aboutVideoSrc}
                      poster={GOVERNANCE_HALL_IMG}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      disablePictureInPicture
                      onError={() => setAboutVideoError(true)}
                      aria-label="KUST University student submitting an online complaint story"
                      className="w-full h-full object-cover object-center pointer-events-none transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <KustCampusImage
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#481421]/35 to-transparent"
                  />
                </div>
              </Tilt3DCard>
            </motion.div>
          </AcademicReveal>

          <div className="lg:col-span-7 space-y-5">
            <AcademicReveal delay={0.04}>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8C3549]">
                About KUST Governance Portal
              </p>
            </AcademicReveal>

            <AcademicReveal delay={0.09}>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#481421] text-balance">
                Replacing fragmented paper slips with accountable digital resolution.
              </h2>
            </AcademicReveal>

            <AcademicReveal delay={0.14}>
              <p className="text-sm sm:text-base text-[#716B68] leading-relaxed">
                The Kohat University of Science & Technology (KUST) Complaint Management System connects students directly with responsible campus offices—across academic departments, examinations, finance, hostels, library, and transport. Every case is tracked with timestamps, verifiable attachments, and official administrative remarks.
              </p>
            </AcademicReveal>

            <AcademicReveal delay={0.18}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="royal-glass-subtle rounded-xl p-4 space-y-1 hover:border-[#702333]/35 hover:-translate-y-0.5 transition-all">
                  <p className="text-xs font-bold text-[#702333]">
                    Student-First Visibility
                  </p>
                  <p className="text-xs text-[#716B68] leading-relaxed">
                    Track real-time case milestones and read public departmental action notes anytime.
                  </p>
                </div>
                <div className="royal-glass-subtle rounded-xl p-4 space-y-1 hover:border-[#702333]/35 hover:-translate-y-0.5 transition-all">
                  <p className="text-xs font-bold text-[#702333]">
                    Audited Institutional Trail
                  </p>
                  <p className="text-xs text-[#716B68] leading-relaxed">
                    Every triage action, assignment, and resolution is preserved for accountability.
                  </p>
                </div>
              </div>
            </AcademicReveal>

            <AcademicReveal delay={0.22}>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#702333] text-[#FFFFFF] text-sm font-semibold hover:bg-[#481421] hover:-translate-y-0.5 transition-all shadow-xs"
                >
                  <span>About KUST Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/guidelines')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E9DED6] bg-[#FAF8F5] text-sm font-semibold text-[#292929] hover:border-[#702333]/35 hover:bg-[#F3EBDD]/60 transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-[#702333]" />
                  <span>Complaint Guidelines</span>
                </button>
              </div>
            </AcademicReveal>
          </div>
        </div>
      </section>

      {/* 3. PLATFORM CAPABILITIES — Interactive 3D Cards */}
      <section
        id="capabilities"
        className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10"
      >
        <AcademicReveal className="max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8C3549]">
            Platform Capabilities
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#481421] text-balance">
            Engineered for clarity from submission to verified resolution.
          </h2>
        </AcademicReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.Icon;
            return (
              <AcademicReveal key={cap.title} delay={idx * 0.06} className={cap.span}>
                <Tilt3DCard intensity={4} className="h-full">
                  <div className="group relative overflow-hidden royal-glass rounded-2xl p-6 h-full flex flex-col justify-between gap-4 hover:border-[#702333]/35 hover:shadow-xl transition-all">
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <motion.div
                          initial={prefersReducedMotion ? false : { scale: 0.88, opacity: 0.7 }}
                          whileInView={{ scale: 1, opacity: 1 }}
                          viewport={{ once: true, amount: 0.3 }}
                          transition={{ duration: 0.35, delay: idx * 0.05 }}
                          className="w-11 h-11 rounded-xl bg-[#702333] text-[#FFFFFF] flex items-center justify-center shadow-xs group-hover:bg-[#481421] group-hover:scale-105 transition-all"
                        >
                          <Icon className="w-5 h-5" />
                        </motion.div>
                        <span className="font-mono text-xs font-semibold text-[#8C3549] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold font-display text-[#481421]">
                        {cap.title}
                      </h3>
                      <p className="text-sm text-[#716B68] leading-relaxed">
                        {cap.desc}
                      </p>
                    </div>
                    {/* Animated burgundy accent line on hover */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 inset-x-0 h-[3px] bg-[#702333] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 ease-out"
                    />
                  </div>
                </Tilt3DCard>
              </AcademicReveal>
            );
          })}
        </div>
      </section>

      {/* 4. HOW IT WORKS — Interactive Animated Workflow & Complaint Lifecycle */}
      <section className="py-16 lg:py-20 bg-[#FFFFFF] border-y border-[#E9DED6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <AcademicReveal className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8C3549]">
                How It Works
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#481421]">
                Five connected stages from student intake to feedback.
              </h2>
            </AcademicReveal>
            <button
              type="button"
              onClick={() => onNavigate('/how-it-works')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#702333] hover:text-[#481421] hover:underline underline-offset-4 shrink-0 transition-colors"
            >
              <span>Explore full 9-stage guide</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="relative space-y-4">
            {/* Animated Desktop Horizontal Connecting Timeline Rail */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-11 left-12 right-12 h-[2px] bg-[#E9DED6] overflow-hidden rounded-full"
            >
              <motion.div
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-gradient-to-r from-[#702333] via-[#8C3549] to-[#702333] origin-left"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {HOME_HOW_IT_WORKS_STEPS.map((step, i) => {
                const Icon = step.Icon;
                const isActive = activeWorkflowIdx === i;
                return (
                  <AcademicReveal key={step.num} delay={i * 0.07}>
                    <button
                      type="button"
                      onClick={() => setActiveWorkflowIdx(i)}
                      onMouseEnter={() => setActiveWorkflowIdx(i)}
                      aria-pressed={isActive}
                      className={`w-full text-left rounded-2xl p-5 h-full flex flex-col gap-3.5 relative border transition-all duration-200 ${
                        isActive
                          ? 'bg-[#FFFFFF] border-[#702333] shadow-lg -translate-y-1'
                          : 'bg-[#FAF8F5] border-[#E9DED6] hover:bg-[#FFFFFF] hover:border-[#702333]/40 hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <motion.div
                          initial={prefersReducedMotion ? false : { scale: 0.85 }}
                          whileInView={{ scale: 1 }}
                          viewport={{ once: true, amount: 0.3 }}
                          transition={{ duration: 0.3, delay: i * 0.06 }}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-xs relative z-10 transition-colors ${
                            isActive
                              ? 'bg-[#481421] text-[#FFFFFF]'
                              : 'bg-[#702333] text-[#FFFFFF]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </motion.div>
                        <span
                          className={`font-mono text-xs font-bold tabular-nums transition-colors ${
                            isActive ? 'text-[#702333]' : 'text-[#8C3549]'
                          }`}
                        >
                          {step.num}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-bold font-display text-[#481421]">
                          {step.title}
                        </h3>
                        <p className="text-xs text-[#716B68] leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </button>
                  </AcademicReveal>
                );
              })}
            </div>

            {/* Smooth transition summary strip for selected stage */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeWorkflowStep.num}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="rounded-xl border border-[#E9DED6] bg-[#FAF8F5] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-[#702333] tabular-nums">
                    Stage {activeWorkflowStep.num}
                  </span>
                  <span aria-hidden="true" className="text-[#E9DED6]">
                    /
                  </span>
                  <span className="font-semibold text-[#481421]">
                    {activeWorkflowStep.title}
                  </span>
                </div>
                <p className="text-[#716B68]">{activeWorkflowStep.desc}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <VisualFlowcharts />
        </div>
      </section>

      {/* 5. UNIVERSITY DEPARTMENTS — Interactive Grid */}
      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <AcademicReveal className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8C3549]">
              University Departments
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#481421]">
              Academic & administrative offices connected to KUST Portal.
            </h2>
          </AcademicReveal>
          <button
            type="button"
            onClick={() => onNavigate('/departments')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#702333] hover:text-[#481421] hover:underline underline-offset-4 shrink-0 transition-colors"
          >
            <span>Explore all {departments.length} departments</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {departments.slice(0, 8).map((dept, i) => (
            <AcademicReveal key={dept.id} delay={i * 0.04}>
              <button
                type="button"
                onClick={() => onNavigate('/departments')}
                className="group relative overflow-hidden w-full h-full text-left royal-glass rounded-2xl p-5 hover:border-[#702333]/45 hover:-translate-y-1 hover:shadow-lg transition-all space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#702333]">
                    {dept.code}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#E9DED6] text-[#702333] flex items-center justify-center group-hover:bg-[#702333] group-hover:text-[#FFFFFF] group-hover:border-[#702333] transition-colors">
                    <Building2 className="w-4 h-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold font-display text-[#481421]">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-[#716B68] line-clamp-2 leading-relaxed">
                    {dept.description}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px] bg-[#702333] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-250 ease-out"
                />
              </button>
            </AcademicReveal>
          ))}
        </div>
      </section>

      {/* 6. LIVE PORTAL ARCHITECTURE — Deep Burgundy Statistics Section */}
      <section className="relative overflow-hidden py-14 lg:py-16 emerald-panel text-[#FFFFFF]">
        {/* Subtle decorative architectural glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-0 w-96 h-96 rounded-full bg-[#8C3549]/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-[#8C3549]/25 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <AcademicReveal>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F3EBDD]">
                Live Portal Architecture
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#FFFFFF] mt-1">
                Verified institutional routing & capacity metrics.
              </h2>
            </AcademicReveal>
            <div className="inline-flex items-center gap-2 text-xs text-[#F3EBDD]/90">
              <Layers className="w-4 h-4 text-[#F3EBDD]" />
              <span>Synchronized with KUST Directory</span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <AcademicReveal delay={0}>
              <div className="h-full rounded-2xl border border-[#F3EBDD]/20 bg-[#FFFFFF]/[0.07] p-5 space-y-1.5 hover:bg-[#FFFFFF]/[0.11] hover:border-[#F3EBDD]/40 hover:-translate-y-0.5 transition-all">
                <p className="text-xs text-[#F3EBDD]/85">Connected Departments</p>
                <p className="text-3xl font-extrabold font-display text-[#FFFFFF]">
                  <AnimatedCounter value={activeDepartmentCount} />
                </p>
                <p className="text-xs text-[#F3EBDD]/80">Live academic & campus offices</p>
              </div>
            </AcademicReveal>

            <AcademicReveal delay={0.07}>
              <div className="h-full rounded-2xl border border-[#F3EBDD]/20 bg-[#FFFFFF]/[0.07] p-5 space-y-1.5 hover:bg-[#FFFFFF]/[0.11] hover:border-[#F3EBDD]/40 hover:-translate-y-0.5 transition-all">
                <p className="text-xs text-[#F3EBDD]/85">Complaint Categories</p>
                <p className="text-3xl font-extrabold font-display text-[#FFFFFF]">
                  <AnimatedCounter value={activeCategoryCount} />
                </p>
                <p className="text-xs text-[#F3EBDD]/80">Structured grievance pathways</p>
              </div>
            </AcademicReveal>

            <AcademicReveal delay={0.14}>
              <div className="h-full rounded-2xl border border-[#F3EBDD]/20 bg-[#FFFFFF]/[0.07] p-5 space-y-1.5 hover:bg-[#FFFFFF]/[0.11] hover:border-[#F3EBDD]/40 hover:-translate-y-0.5 transition-all">
                <p className="text-xs text-[#F3EBDD]/85">Status Pipeline Stages</p>
                <p className="text-3xl font-extrabold font-display text-[#FFFFFF]">
                  <AnimatedCounter value={5} />
                </p>
                <p className="text-xs text-[#F3EBDD]/80">Audited lifecycle checkpoints</p>
              </div>
            </AcademicReveal>

            <AcademicReveal delay={0.21}>
              <div className="h-full rounded-2xl border border-[#F3EBDD]/20 bg-[#FFFFFF]/[0.07] p-5 space-y-1.5 hover:bg-[#FFFFFF]/[0.11] hover:border-[#F3EBDD]/40 hover:-translate-y-0.5 transition-all">
                <p className="text-xs text-[#F3EBDD]/85">Evidence Files Per Case</p>
                <p className="text-3xl font-extrabold font-display text-[#FFFFFF]">
                  <AnimatedCounter value={VALIDATION_LIMITS.maxAttachments} />
                  <span className="text-sm font-mono font-semibold text-[#F3EBDD] ml-1.5">
                    × {VALIDATION_LIMITS.defaultMaxFileSizeMB}MB
                  </span>
                </p>
                <p className="text-xs text-[#F3EBDD]/80">JPG, PNG, WebP & PDF supported</p>
              </div>
            </AcademicReveal>
          </div>
        </div>
      </section>

      {/* 7. FAQ SECTION — Interactive Smooth Accordion */}
      <section className="py-16 lg:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <AcademicReveal>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8C3549]">
              Frequently Asked Questions
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#481421] mt-1.5">
              Quick answers before you begin.
            </h2>
          </AcademicReveal>
          <button
            type="button"
            onClick={() => onNavigate('/faq')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#702333] hover:text-[#481421] hover:underline underline-offset-4 shrink-0 transition-colors"
          >
            <span>View all {PUBLIC_FAQS.length} FAQs</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {PUBLIC_FAQS.slice(0, 5).map((item, idx) => {
            const isOpen = openFaqId === item.id;
            return (
              <AcademicReveal key={item.id} delay={idx * 0.04}>
                <div
                  className={`rounded-2xl overflow-hidden border transition-all duration-200 ${
                    isOpen
                      ? 'bg-[#FFFFFF] border-[#702333]/35 shadow-md'
                      : 'bg-[#FFFFFF] border-[#E9DED6] hover:border-[#702333]/25'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    aria-expanded={isOpen}
                    className={`w-full px-5 py-4 flex items-center justify-between gap-4 text-left transition-colors ${
                      isOpen ? 'bg-[#F3EBDD]/35' : 'hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#292929]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#702333] shrink-0 transition-transform duration-250 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div className="accordion-panel" data-open={isOpen ? 'true' : 'false'}>
                    <div className="accordion-inner">
                      <div className="px-5 pb-4 pt-3 text-sm text-[#716B68] leading-relaxed border-t border-[#E9DED6]">
                        {item.answer}
                      </div>
                    </div>
                  </div>
                </div>
              </AcademicReveal>
            );
          })}
        </div>
      </section>

      {/* 8. CONTACT & SUPPORT + FINAL CTA SECTION */}
      <section className="py-16 lg:py-20 bg-[#FFFFFF] border-t border-[#E9DED6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-5">
              <AcademicReveal>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8C3549]">
                  Contact University Support
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#481421] mt-1.5">
                  Need assistance or portal guidance?
                </h2>
                <p className="text-sm text-[#716B68] leading-relaxed mt-2">
                  Send a general inquiry directly to KUST administrative staff without logging in, or explore step-by-step student support guides.
                </p>
              </AcademicReveal>

              <div className="space-y-3 pt-1">
                <AcademicReveal delay={0.05}>
                  <div className="royal-glass-subtle rounded-xl p-4 flex items-start gap-3 hover:border-[#702333]/35 transition-colors">
                    <Mail className="w-4 h-4 text-[#702333] shrink-0 mt-0.5" />
                    <div className="text-xs space-y-0.5">
                      <p className="font-semibold text-[#292929]">
                        Official Portal Desk
                      </p>
                      <p className="font-mono text-[#716B68]">
                        complaints@kust.edu.pk
                      </p>
                    </div>
                  </div>
                </AcademicReveal>

                <AcademicReveal delay={0.1}>
                  <div className="royal-glass-subtle rounded-xl p-4 flex items-start gap-3 hover:border-[#702333]/35 transition-colors">
                    <HelpCircle className="w-4 h-4 text-[#702333] shrink-0 mt-0.5" />
                    <div className="text-xs space-y-1">
                      <p className="font-semibold text-[#292929]">
                        Help & Submission Standards
                      </p>
                      <div className="flex flex-wrap gap-3 font-semibold text-[#702333]">
                        <button
                          type="button"
                          onClick={() => onNavigate('/support')}
                          className="hover:text-[#481421] hover:underline underline-offset-4"
                        >
                          Help & Support
                        </button>
                        <span className="text-[#E9DED6]">·</span>
                        <button
                          type="button"
                          onClick={() => onNavigate('/guidelines')}
                          className="hover:text-[#481421] hover:underline underline-offset-4"
                        >
                          Guidelines
                        </button>
                      </div>
                    </div>
                  </div>
                </AcademicReveal>
              </div>
            </div>

            <AcademicReveal delay={0.06} className="lg:col-span-7 royal-glass rounded-2xl p-6 sm:p-8">
              <ContactInquiryForm />
            </AcademicReveal>
          </div>

          {/* Final Deep Burgundy CTA Banner */}
          <AcademicReveal>
            <div className="relative overflow-hidden emerald-panel rounded-3xl p-8 sm:p-10 text-[#FFFFFF] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 right-10 w-72 h-72 rounded-full bg-[#8C3549]/35 blur-3xl"
              />
              <div className="relative space-y-2 max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F3EBDD]">
                  KUST Student & Admin Portal
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#FFFFFF]">
                  Ready to raise a concern or track an existing case?
                </h2>
                <p className="text-sm sm:text-base text-[#F3EBDD]/90">
                  Sign in with your KUST account or create a Student profile to submit your complaint with verifiable evidence.
                </p>
              </div>
              <div className="relative flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onSubmitComplaint}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F3EBDD] text-[#481421] text-sm font-bold hover:bg-[#FFFFFF] hover:-translate-y-0.5 transition-all shadow-md"
                >
                  <span>Submit a Complaint</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/guidelines')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#F3EBDD]/40 text-[#FFFFFF] text-sm font-medium hover:bg-[#FFFFFF]/10 transition-colors"
                >
                  <span>Read Guidelines</span>
                </button>
              </div>
            </div>
          </AcademicReveal>
        </div>
      </section>
    </div>
  );
}
