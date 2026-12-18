import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Building2, ShieldCheck } from 'lucide-react';
import localHeroCampus from '../../assets/images/hero_kust_campus_1797439795174.webp';

export const KUST_HERO_CAMPUS_URL = '/assets/aistudio/image_1765b5c0.webp';
export const KUST_HERO_CAMPUS_FALLBACK_PNG = '/assets/aistudio/image_1765b5c0.png';

export function useIsCoarsePointer(): boolean {
  const [isCoarse, setIsCoarse] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => setIsCoarse(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isCoarse;
}

export function usePreferLiteVideo(): boolean {
  const [preferLite, setPreferLite] = useState(() => {
    if (typeof window === 'undefined') return false;
    const narrow =
      typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 767px)').matches;
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    const saveData = Boolean(nav.connection?.saveData);
    const slowNet =
      nav.connection?.effectiveType === '2g' || nav.connection?.effectiveType === 'slow-2g';
    return narrow || saveData || slowNet;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    const update = () => {
      const saveData = Boolean(nav.connection?.saveData);
      const slowNet =
        nav.connection?.effectiveType === '2g' || nav.connection?.effectiveType === 'slow-2g';
      setPreferLite(mq.matches || saveData || slowNet);
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return preferLite;
}

function Tilt3DInteractive({
  children,
  className = '',
  effectiveTilt,
}: {
  children: React.ReactNode;
  className?: string;
  effectiveTilt: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 200, damping: 26 });
  const smoothY = useSpring(mouseY, { stiffness: 200, damping: 26 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-effectiveTilt, effectiveTilt]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [effectiveTilt, -effectiveTilt]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className="perspective-1200">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{ y: -4 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className={`relative will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Interactive pointer-aware 3D tilt container with restrained academic elevation.
 * Skips spring/motion-value listeners completely on touch/coarse-pointer devices or reduced motion.
 */
export function Tilt3DCard({
  children,
  className = '',
  intensity = 4,
  maxTilt,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  maxTilt?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isCoarsePointer = useIsCoarsePointer();

  if (prefersReducedMotion || isCoarsePointer) {
    return <div className={`relative ${className}`}>{children}</div>;
  }

  return (
    <Tilt3DInteractive effectiveTilt={maxTilt ?? intensity} className={className}>
      {children}
    </Tilt3DInteractive>
  );
}

/**
 * Viewport-aware animated integer counter for verified institutional statistics.
 * Starts counting smoothly when scrolled into view and respects prefers-reduced-motion.
 */
export function AnimatedCounter({
  value,
  duration = 850,
  suffix = '',
}: {
  value: number;
  duration?: number;
  suffix?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const [displayValue, setDisplayValue] = useState(prefersReducedMotion ? value : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(value);
      return;
    }
    if (!isInView) return;

    let frameId = 0;
    const startTime = performance.now();
    const startVal = 0;
    const delta = value - startVal;

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplayValue(Math.round(startVal + delta * eased));
      if (elapsed < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(value);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration, isInView, prefersReducedMotion]);

  return (
    <span ref={ref} className="tabular-nums">
      {displayValue}
      {suffix}
    </span>
  );
}

/**
 * Resilient KUST campus image frame preserving natural aspect proportions,
 * automatic fallback to PNG and compressed local campus photography, and architectural SVG fallback.
 */
export function KustCampusImage({
  alt = 'Kohat University of Science and Technology campus',
  className = '',
  primarySrc = KUST_HERO_CAMPUS_URL,
  loading = 'eager',
  width = 619,
  height = 323,
}: {
  alt?: string;
  className?: string;
  primarySrc?: string;
  loading?: 'eager' | 'lazy';
  width?: number;
  height?: number;
}) {
  const [stage, setStage] = useState<'remote' | 'png' | 'local' | 'fallback'>('remote');

  const handleError = () => {
    setStage((prev) => {
      if (prev === 'remote') return 'png';
      if (prev === 'png') return 'local';
      return 'fallback';
    });
  };

  if (stage === 'fallback') {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#702333] via-[#481421] to-[#3A0F1A] text-[#FFFFFF] ${className}`}
      >
        <div className="w-16 h-16 rounded-2xl border border-[#F3EBDD]/30 bg-[#F3EBDD]/10 flex items-center justify-center mb-4">
          <Building2 className="w-8 h-8 text-[#F3EBDD]" />
        </div>
        <p className="font-display font-bold text-lg tracking-tight">
          Kohat University of Science & Technology
        </p>
        <p className="text-xs text-[#F3EBDD]/85 mt-1.5 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#F3EBDD]" />
          <span>Official Digital Grievance & Resolution Campus</span>
        </p>
      </div>
    );
  }

  const activeSrc =
    stage === 'remote'
      ? primarySrc
      : stage === 'png'
      ? KUST_HERO_CAMPUS_FALLBACK_PNG
      : localHeroCampus;

  return (
    <img
      src={activeSrc}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
}

/**
 * Reusable scroll-triggered fade-up reveal wrapper honoring prefers-reduced-motion.
 */
export function AcademicReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
