import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Building2, ShieldCheck } from 'lucide-react';
import localHeroCampus from '../../assets/images/hero_kust_campus_1797439795174.jpg';

export const KUST_HERO_CAMPUS_URL = '/assets/aistudio/image_1765b5c0.png';

/**
 * Interactive pointer-aware 3D tilt container with top specular glass sheen.
 * Automatically flattens on touch devices or when user prefers reduced motion.
 */
export function Tilt3DCard({
  children,
  className = '',
  intensity = 5,
  maxTilt,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  maxTilt?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 24 });

  const effectiveTilt = maxTilt ?? intensity;
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-effectiveTilt, effectiveTilt]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [effectiveTilt, -effectiveTilt]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;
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
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        whileHover={prefersReducedMotion ? undefined : { y: -3 }}
        transition={{ duration: 0.25 }}
        className={`relative will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Smooth animated integer/decimal counter for verified real statistics.
 */
export function AnimatedCounter({
  value,
  duration = 700,
  suffix = '',
}: {
  value: number;
  duration?: number;
  suffix?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(prefersReducedMotion ? value : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(value);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();
    const startVal = displayValue;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, prefersReducedMotion]);

  return (
    <span className="tabular-nums">
      {displayValue}
      {suffix}
    </span>
  );
}

/**
 * Resilient KUST campus image frame preserving natural aspect proportions,
 * automatic fallback to local campus photography, and architectural SVG fallback.
 */
export function KustCampusImage({
  alt = 'Kohat University of Science and Technology campus',
  className = '',
  primarySrc = KUST_HERO_CAMPUS_URL,
}: {
  alt?: string;
  className?: string;
  primarySrc?: string;
}) {
  const [stage, setStage] = useState<'remote' | 'local' | 'fallback'>('remote');

  const handleError = () => {
    setStage((prev) => {
      if (prev === 'remote') return 'local';
      return 'fallback';
    });
  };

  if (stage === 'fallback') {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#123D32] via-[#102E26] to-[#18251F] text-[#F5F1E7] ${className}`}
      >
        <div className="w-16 h-16 rounded-2xl border border-[#D6B66B]/40 bg-[#D6B66B]/10 flex items-center justify-center mb-4">
          <Building2 className="w-8 h-8 text-[#D6B66B]" />
        </div>
        <p className="font-display font-bold text-lg tracking-tight">
          Kohat University of Science & Technology
        </p>
        <p className="text-xs text-[#A9B7A8] mt-1.5 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#D6B66B]" />
          <span>Official Digital Grievance & Resolution Campus</span>
        </p>
      </div>
    );
  }

  return (
    <img
      src={stage === 'remote' ? primarySrc : localHeroCampus}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
}

/**
 * Reusable Royal Academic page reveal wrapper honoring prefers-reduced-motion.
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
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
