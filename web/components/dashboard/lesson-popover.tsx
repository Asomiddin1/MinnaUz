'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Clock, Lock, Trophy, X } from 'lucide-react';
import { LESSON_STEPS, type PathLessonNode } from '@/lib/lesson-path-data';

interface LessonPopoverProps {
  node: PathLessonNode;
  onClose: () => void;
  onSkipViaStageTest: () => void;
}

export function LessonPopover({
  node,
  onClose,
  onSkipViaStageTest,
}: LessonPopoverProps) {
  const shouldReduceMotion = useReducedMotion();
  const isLocked = node.status === 'locked';
  const hasProgress = node.completedSteps.length > 0;

  return (
    <motion.div
      role="dialog"
      aria-label={`${node.lessonNumber}-dars tafsilotlari`}
      initial={shouldReduceMotion ? false : { opacity: 0, y: -8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6, scale: 0.96 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="z-30 mt-3 w-[min(340px,calc(100vw-2rem))] rounded-[16px] border border-border bg-card p-5 text-left shadow-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-jp rounded-full bg-secondary border border-border px-2.5 py-0.5 text-[11px] font-bold text-[#FF5A1F]">
              {node.japaneseCode}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock className="h-3 w-3" />
              ~{node.estimatedMinutes} daq
            </span>
          </div>
          <h3 className="mt-2 text-[15px] font-bold leading-snug text-foreground">
            {node.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Oynani yopish"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-border bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {isLocked ? (
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-secondary p-3 text-xs text-muted-foreground">
            <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span>
              {Math.max(1, node.lessonNumber - 1)}-darsni tugatsangiz ochiladi
            </span>
          </div>

          <button
            type="button"
            onClick={onSkipViaStageTest}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/20 py-2.5 px-4 text-xs font-bold text-amber-600 dark:text-[#F5B942] transition-colors cursor-pointer"
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>Bosqich testi orqali oʻtish</span>
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {/* 6 steps with checkmarks */}
          <div className="grid grid-cols-2 gap-1.5">
            {LESSON_STEPS.map((step, idx) => {
              const done = node.completedSteps.includes(step.key);
              return (
                <div
                  key={step.key}
                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold ${
                    done
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-[#22C55E]'
                      : 'border-border bg-secondary/60 text-muted-foreground'
                  }`}
                >
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      done ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-muted-foreground/40'
                    }`}
                  />
                  <span className="truncate">
                    {idx + 1}. {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          {node.href ? (
            <Link
              href={node.href}
              onClick={onClose}
              className="block w-full rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] py-2.5 text-center text-xs font-bold text-white shadow-[0_0_24px_-6px_rgba(255,90,31,0.7)] transition-colors"
            >
              {node.status === 'completed'
                ? 'Takrorlash'
                : hasProgress
                ? 'Davom ettirish'
                : 'Boshlash'}
            </Link>
          ) : (
            <div className="rounded-full border border-border bg-secondary py-2.5 text-center text-xs font-semibold text-muted-foreground">
              Tez kunda qoʻshiladi
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
