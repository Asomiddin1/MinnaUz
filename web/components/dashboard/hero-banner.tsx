'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, BookOpen, Check, Flame, Volume2 } from 'lucide-react';
import type { JlptLevel } from '@/components/dashboard/tab-context';
import { LEVEL_HERO_META } from '@/lib/lesson-path-data';
import { Kitsune } from '@/components/dashboard/kitsune';
import { useAdaptiveQuality } from '@/lib/use-adaptive-quality';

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
  onOpenAlphabet?: () => void;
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
  onOpenAlphabet,
}: HeroBannerProps) {
  const { reducedMotion, enableParallax } = useAdaptiveQuality();
  const meta = LEVEL_HERO_META[level];
  const containerRef = React.useRef<HTMLElement | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const parallaxX = useSpring(rawX, { stiffness: 300, damping: 25 });
  const parallaxY = useSpring(rawY, { stiffness: 300, damping: 25 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!enableParallax) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawX.set(Math.max(-12, Math.min(12, normX * -10)));
    rawY.set(Math.max(-12, Math.min(12, normY * -8)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const speakDailyWord = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(meta.dailyWord.reading);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  const [greeting, setGreeting] = React.useState('こんにちは');
  React.useEffect(() => {
    setGreeting(getJapaneseGreeting());
  }, []);
  const firstName = userName?.trim().split(' ')[0] || 'doʻstim';
  const safeGoal = Math.max(1, dailyGoalMinutes || 35);
  const goalReached = todayMinutes >= safeGoal;
  const minuteProgress = Math.min(1, Math.max(0, todayMinutes / safeGoal));
  const ringRadius = 7;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashoffset = ringCircumference * (1 - minuteProgress);

  return (
    <motion.section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className="relative overflow-hidden rounded-[24px] border border-white/[0.06] bg-[#111827] min-h-[220px] sm:h-[224px] flex items-stretch shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)]"
    >
      {/* Full-bleed Region Illustration with max 12px Parallax */}
      <motion.div
        aria-hidden
        style={enableParallax ? { x: parallaxX, y: parallaxY } : undefined}
        className="pointer-events-none absolute -inset-3 z-0"
      >
        <Image
          src={meta.image}
          alt={`${meta.regionName} manzarasi`}
          fill
          priority
          sizes="(max-width: 1200px) 100vw, 1240px"
          className="object-cover object-center opacity-90"
        />
      </motion.div>

      {/* Left Dark Gradient Overlay for WCAG AA text legibility */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'linear-gradient(90deg, #0A0F1C 0%, rgba(10,15,28,0.94) 40%, rgba(10,15,28,0.62) 64%, rgba(10,15,28,0.12) 100%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 md:hidden bg-gradient-to-t from-[#0A0F1C] via-[#0A0F1C]/70 to-transparent"
      />

      {/* Two-side Hero Layout: Left Copy & CTA, Right Speech Bubble + Bottom-Aligned Kitsune */}
      <div className="relative z-20 flex w-full items-stretch justify-between gap-4 px-5 sm:px-8">
        <div className="max-w-xl py-5 sm:py-6 space-y-3.5 flex flex-col justify-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-jp text-xs sm:text-sm font-semibold tracking-wide text-[#94A3B8]">
                {greeting}, <span className="text-[#F1F5F9]">{firstName}</span>
              </p>
              <span className="rounded-full border border-white/[0.06] bg-[#151D2E]/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF5A1F]">
                {meta.regionName}
              </span>
            </div>
            <h1 className="text-xl sm:text-[28px] font-bold tracking-tight leading-[1.16] text-[#F1F5F9]">
              {totalLessons === 0
                ? level === 'BEGINNER'
                  ? 'Hiragana va Katakana — Boshlangʻich kurs'
                  : `${meta.bookTitle} — Tez kunda`
                : isNewLearner
                  ? 'Birinchi darsdan boshlaymiz!'
                  : `Bugun ${currentLessonNumber}-darsni yakunlaymizmi?`}
            </h1>
          </div>

          {/* Three Status Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#151D2E]/85 backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-[#F1F5F9]">
              <Flame className="h-3.5 w-3.5 text-[#FF5A1F]" />
              <span>{streakDays} kun ketma-ket</span>
            </div>

            <div
              className={`inline-flex items-center gap-2 rounded-full border backdrop-blur-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                goalReached
                  ? 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]'
                  : 'border-white/[0.08] bg-[#151D2E]/85 text-[#F1F5F9]'
              }`}
            >
              {goalReached ? (
                <Check className="h-3.5 w-3.5 stroke-[2.75] text-[#22C55E]" />
              ) : (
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
              )}
              <span>
                {goalReached ? 'Maqsad bajarildi' : `Bugun ${todayMinutes}/${safeGoal} daq`}
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#151D2E]/85 backdrop-blur-md px-3 py-1.5 text-xs font-semibold text-[#F1F5F9]">
              <BookOpen className="h-3.5 w-3.5 text-[#22C55E]" />
              <span>
                {totalLessons === 0
                  ? 'Darslar tayyorlanmoqda'
                  : `${completedLessons}/${totalLessons} dars`}
              </span>
            </div>
          </div>

          <div className="lg:hidden inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#0A0F1C]/75 backdrop-blur-[8px] px-3 py-1.5 text-[11px] font-semibold text-[#F1F5F9] w-fit">
            <span className="text-[#94A3B8]">Bugungi soʻz:</span>
            <span className="font-jp font-bold text-[#FF5A1F] whitespace-nowrap">
              {meta.dailyWord.kanji} ({meta.dailyWord.reading})
            </span>
            <span>— {meta.dailyWord.meaning}</span>
          </div>

          {/* Primary CTA (Full orange ONLY for primary actions) */}
          <div className="pt-0.5 flex flex-wrap items-center gap-2.5">
            {totalLessons === 0 && level === 'BEGINNER' && onOpenAlphabet ? (
              <button
                type="button"
                onClick={onOpenAlphabet}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-5 py-2.5 text-sm font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
              >
                <span>Yapon alifbosini boshlash</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : currentLessonHref ? (
              <Link
                href={currentLessonHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-5 py-2.5 text-sm font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 active:scale-95"
              >
                <span>{isNewLearner ? 'Boshlash' : 'Davom ettirish'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <a
                href="#lesson-path"
                className="inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-5 py-2.5 text-sm font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 active:scale-95"
              >
                <span>{totalLessons === 0 ? 'Yoʻl xaritasini koʻrish' : isNewLearner ? 'Boshlash' : 'Davom ettirish'}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        {/* Right Side: Speech bubble to the left of the fox's head + Bottom-aligned Kitsune (~85% of 224px = 190px) */}
        <div className="hidden sm:flex items-end justify-end shrink-0 gap-2 pr-1">
          <button
            type="button"
            onClick={speakDailyWord}
            title="Talaffuzni tinglash"
            className="hidden lg:block self-start mt-4 max-w-[280px] rounded-2xl border border-white/[0.08] bg-[#0A0F1C]/75 backdrop-blur-[8px] px-3.5 py-2 text-left text-xs font-semibold text-[#F1F5F9] shadow-[0_12px_28px_rgba(0,0,0,0.45)] hover:border-[#FF5A1F]/40 transition-colors cursor-pointer"
          >
            <div className="flex items-start gap-2">
              <p className="leading-snug">
                <span className="text-[#94A3B8]">Bugungi soʻz: </span>
                <span className="font-jp font-bold text-[#FF5A1F] whitespace-nowrap">
                  {meta.dailyWord.kanji} ({meta.dailyWord.reading})
                </span>{' '}
                <span className="text-[#CBD5E1]">— {meta.dailyWord.meaning}</span>
              </p>
              <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] mt-0.5" />
            </div>
          </button>

          <motion.div
            animate={reducedMotion ? undefined : { y: [0, -4, 0] }}
            transition={
              reducedMotion
                ? undefined
                : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
            }
            className="self-end flex items-end shrink-0 h-[190px] w-[190px]"
          >
            <Kitsune size={190} pose="idle" />
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}

export function HeroBannerSkeleton() {
  return (
    <section
      aria-label="Yuklanmoqda"
      className="relative overflow-hidden rounded-[24px] border border-border bg-card min-h-[220px] sm:h-[224px] flex items-stretch p-5 sm:p-8 shadow-sm animate-pulse"
    >
      <div className="flex w-full items-center justify-between gap-6">
        <div className="max-w-xl flex-1 space-y-4">
          <div className="flex items-center gap-2">
            <div className="h-4 w-28 rounded-full bg-secondary" />
            <div className="h-5 w-36 rounded-full bg-secondary" />
          </div>
          <div className="h-8 w-3/4 rounded-xl bg-secondary" />
          <div className="flex flex-wrap gap-2">
            <div className="h-7 w-28 rounded-full bg-secondary" />
            <div className="h-7 w-28 rounded-full bg-secondary" />
            <div className="h-7 w-24 rounded-full bg-secondary" />
          </div>
          <div className="h-10 w-36 rounded-full bg-secondary" />
        </div>
        <div className="hidden sm:flex items-end gap-4 shrink-0">
          <div className="hidden lg:block h-12 w-56 rounded-2xl bg-secondary mb-16" />
          <div className="h-40 w-40 rounded-3xl bg-secondary" />
        </div>
      </div>
    </section>
  );
}
