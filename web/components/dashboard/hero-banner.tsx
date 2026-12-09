'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { JlptLevel } from '@/components/dashboard/tab-context';
import { LEVEL_HERO_META } from '@/lib/lesson-path-data';

interface HeroBannerProps {
  level: JlptLevel;
  userName?: string | null;
  currentLessonNumber: number;
  currentLessonHref?: string;
  streakDays: number;
  todayMinutes: number;
  dailyGoalMinutes: number;
  completedLessons: number;
  totalLessons: number;
  isNewLearner: boolean;
}

function getJapaneseGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return 'おはよう';
  if (hour >= 11 && hour < 18) return 'こんにちは';
  return 'こんばんは';
}

export function HeroBanner({
  level,
  userName,
  currentLessonNumber,
  currentLessonHref,
  streakDays,
  todayMinutes,
  dailyGoalMinutes,
  completedLessons,
  totalLessons,
  isNewLearner,
}: HeroBannerProps) {
  const shouldReduceMotion = useReducedMotion();
  const meta = LEVEL_HERO_META[level];

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const parallaxX = useSpring(rawX, { stiffness: 120, damping: 20 });
  const parallaxY = useSpring(rawY, { stiffness: 120, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(Math.max(-12, Math.min(12, normX * -18)));
    rawY.set(Math.max(-12, Math.min(12, normY * -14)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const greeting = getJapaneseGreeting();
  const firstName = userName?.trim().split(' ')[0] || 'doʻstim';
  const minuteProgress = Math.min(
    1,
    Math.max(0, dailyGoalMinutes > 0 ? todayMinutes / dailyGoalMinutes : 0),
  );
  const ringRadius = 7;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashoffset = ringCircumference * (1 - minuteProgress);

  return (
    <motion.section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-[24px] border border-white/[0.06] bg-[#111827] min-h-[260px] flex items-center shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)]"
    >
      {/* Full-bleed Level Illustration with max 12px Parallax */}
      <motion.div
        aria-hidden
        style={shouldReduceMotion ? undefined : { x: parallaxX, y: parallaxY }}
        className="pointer-events-none absolute -inset-4 z-0"
      >
        <Image
          src={meta.image}
          alt=""
          fill
          priority
          sizes="(max-width: 1200px) 100vw, 1180px"
          className="object-cover object-center opacity-90"
        />
      </motion.div>

      {/* Left 55%+ Dark Gradient Overlay for WCAG AA readability */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'linear-gradient(90deg, #0A0F1C 0%, rgba(10,15,28,0.94) 38%, rgba(10,15,28,0.58) 62%, rgba(10,15,28,0.16) 100%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 md:hidden bg-gradient-to-t from-[#0A0F1C] via-[#0A0F1C]/75 to-transparent"
      />

      {/* Content on the Left */}
      <div className="relative z-20 w-full max-w-2xl px-6 py-7 sm:px-9 sm:py-8 space-y-5">
        <div className="space-y-2">
          <p className="font-jp text-xs sm:text-sm font-semibold tracking-wide text-[#94A3B8]">
            {greeting}, <span className="text-[#F1F5F9]">{firstName}</span>
          </p>
          <h1 className="text-2xl sm:text-[32px] font-bold tracking-tight leading-[1.15] text-[#F1F5F9]">
            {isNewLearner
              ? 'Birinchi darsdan boshlaymiz!'
              : `Bugun ${currentLessonNumber}-darsni yakunlaymizmi?`}
          </h1>
        </div>

        {/* Three Glass Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#151D2E]/80 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-[#F1F5F9]">
            <span aria-hidden>🔥</span>
            <span>{streakDays} kun ketma-ket</span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#151D2E]/80 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-[#F1F5F9]">
            <svg className="h-4 w-4 -rotate-90 shrink-0" viewBox="0 0 18 18" aria-hidden>
              <circle
                cx="9"
                cy="9"
                r={ringRadius}
                fill="none"
                stroke="#334155"
                strokeWidth="2.4"
              />
              <circle
                cx="9"
                cy="9"
                r={ringRadius}
                fill="none"
                stroke="#FF5A1F"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashoffset}
              />
            </svg>
            <span>
              Bugun {todayMinutes}/{dailyGoalMinutes} daq
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#151D2E]/80 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-[#F1F5F9]">
            <BookOpen className="h-3.5 w-3.5 text-[#22C55E]" />
            <span>
              {completedLessons}/{totalLessons} dars
            </span>
          </div>
        </div>

        {/* Primary CTA */}
        <div>
          {currentLessonHref ? (
            <Link
              href={currentLessonHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-6 py-3 text-sm font-bold text-white shadow-[0_0_28px_-6px_rgba(255,90,31,0.75)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>{isNewLearner ? 'Boshlash' : 'Davom ettirish'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <a
              href="#lesson-path"
              className="inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-6 py-3 text-sm font-bold text-white shadow-[0_0_28px_-6px_rgba(255,90,31,0.75)] transition-all duration-200 hover:-translate-y-0.5"
            >
              <span>{isNewLearner ? 'Boshlash' : 'Davom ettirish'}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </motion.section>
  );
}
