'use client';

import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Lock, Play } from 'lucide-react';
import type { PathLessonNode } from '@/lib/lesson-path-data';

interface PathNodeProps {
  node: PathLessonNode;
  offsetX: number;
  labelSide: 'left' | 'right';
  isSelected: boolean;
  justLit?: boolean;
  onSelect: () => void;
  onNavigateArrow?: (direction: 'prev' | 'next') => void;
  nodeRef?: (el: HTMLButtonElement | null) => void;
}

export function LanternNode({
  node,
  offsetX,
  labelSide,
  isSelected,
  justLit = false,
  onSelect,
  onNavigateArrow,
  nodeRef,
}: PathNodeProps) {
  const shouldReduceMotion = useReducedMotion();
  const isCurrent = node.status === 'current';
  const isCompleted = node.status === 'completed';
  const isLocked = node.status === 'locked';

  const completedCount = node.completedSteps.length;
  const fraction = Math.min(1, Math.max(0, completedCount / 6));
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - fraction);

  const statusText = isLocked ? 'yopiq' : isCompleted ? 'tugallangan' : 'joriy';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!onNavigateArrow) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      onNavigateArrow('next');
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      onNavigateArrow('prev');
    }
  };

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{ transform: `translateX(${offsetX}px)` }}
    >
      <div className="relative flex items-center justify-center">
        {/* Glow bloom on lantern light-up (transform & opacity only) */}
        {justLit && !shouldReduceMotion && (
          <motion.span
            aria-hidden
            initial={{ scale: 0.75, opacity: 0.85 }}
            animate={{ scale: 1.55, opacity: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className="pointer-events-none absolute h-[96px] w-[96px] rounded-full bg-[#FF5A1F]/45"
          />
        )}

        {/* Soft pulse + 6-step progress ring on Current 84px lantern (transform & opacity only) */}
        {isCurrent && (
          <>
            {!shouldReduceMotion && (
              <motion.span
                aria-hidden
                animate={{ scale: [1, 1.14, 1], opacity: [0.34, 0.1, 0.34] }}
                transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute h-[104px] w-[104px] rounded-full bg-[#FF5A1F]/30"
              />
            )}
            <svg
              className="pointer-events-none absolute h-[100px] w-[100px] -rotate-90"
              viewBox="0 0 100 100"
              aria-hidden
            >
              <circle
                cx="50"
                cy="50"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="4"
              />
              <motion.circle
                cx="50"
                cy="50"
                r={ringRadius}
                fill="none"
                stroke="#F5B942"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                initial={{ strokeDashoffset: ringCircumference }}
                animate={{ strokeDashoffset: ringOffset }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.4, ease: 'easeOut' }}
              />
            </svg>
          </>
        )}

        {/* Paper Lantern (提灯) Button with 6px 3D underside; press = scale 0.95 + 4px depth */}
        <motion.button
          ref={nodeRef}
          type="button"
          onClick={onSelect}
          onKeyDown={handleKeyDown}
          initial={justLit && !shouldReduceMotion ? { scale: 0.86, opacity: 0.7 } : false}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={shouldReduceMotion ? undefined : { y: -2 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.95, y: 4 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          aria-label={`${node.lessonNumber}-dars, ${statusText}`}
          aria-expanded={isSelected}
          className={`group relative z-10 flex flex-col items-center justify-center rounded-[26px] cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
            isCurrent
              ? 'h-[84px] w-[84px] bg-gradient-to-b from-[#FF7A45] via-[#FF5A1F] to-[#E04410] text-white shadow-[0_6px_0_#9E2C07,0_14px_30px_-6px_rgba(255,90,31,0.75)]'
              : isCompleted
              ? 'h-[72px] w-[72px] bg-gradient-to-b from-[#FDE68A] via-[#F5B942] to-[#D99B26] text-slate-900 border border-[#FEF3C7]/60 shadow-[0_6px_0_#9A6910,0_10px_24px_-6px_rgba(245,185,66,0.55)]'
              : 'h-[72px] w-[72px] border border-border bg-secondary text-muted-foreground shadow-[0_6px_0_rgba(15,23,42,0.18)] dark:border-[#334155] dark:bg-[#151D2E] dark:text-[#94A3B8] dark:shadow-[0_6px_0_#0A0F1C] hover:border-primary/40'
          } ${isSelected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`}
        >
          {/* Top Lantern Cap */}
          <span
            aria-hidden
            className={`pointer-events-none absolute -top-1.5 h-2 w-8 rounded-full border ${
              isCurrent
                ? 'border-[#9E2C07] bg-[#1E293B]'
                : isCompleted
                ? 'border-[#9A6910] bg-[#1E293B]'
                : 'border-[#334155] bg-[#0F172A]'
            }`}
          />

          {/* Horizontal Lantern Bamboo Ribs */}
          <span
            aria-hidden
            className={`pointer-events-none absolute inset-x-2 top-[28%] h-px ${
              isCurrent ? 'bg-white/20' : isCompleted ? 'bg-[#9A6910]/25' : 'bg-white/[0.05]'
            }`}
          />
          <span
            aria-hidden
            className={`pointer-events-none absolute inset-x-2 bottom-[28%] h-px ${
              isCurrent ? 'bg-white/20' : isCompleted ? 'bg-[#9A6910]/25' : 'bg-white/[0.05]'
            }`}
          />

          {/* Bottom Lantern Cap */}
          <span
            aria-hidden
            className={`pointer-events-none absolute -bottom-1 h-2 w-7 rounded-full border ${
              isCurrent
                ? 'border-[#9E2C07] bg-[#1E293B]'
                : isCompleted
                ? 'border-[#9A6910] bg-[#1E293B]'
                : 'border-[#334155] bg-[#0F172A]'
            }`}
          />

          {/* Center Icon */}
          {isCompleted ? (
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#22C55E] text-white shadow-sm">
              <Check className="h-4.5 w-4.5 stroke-[3]" />
            </span>
          ) : isCurrent ? (
            <Play className="h-7 w-7 fill-current ml-0.5 drop-shadow-xs" />
          ) : (
            <Lock className="h-5 w-5 text-[#94A3B8]" />
          )}

          {/* Progress count chip (x/6) on current lantern */}
          {isCurrent && (
            <span className="absolute -bottom-3 rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-extrabold text-amber-600 dark:text-[#F5B942] shadow-md">
              {completedCount}/6
            </span>
          )}
        </motion.button>

        {/* Lesson Label strictly on the OUTER side of the curve so road NEVER crosses it */}
        <div
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 whitespace-nowrap ${
            labelSide === 'right' ? 'left-full ml-3.5 text-left' : 'right-full mr-3.5 text-right'
          }`}
        >
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-sm backdrop-blur-sm ${
              isCurrent
                ? 'border-[#FF5A1F]/40 bg-card/95 text-[#FF5A1F]'
                : isCompleted
                ? 'border-border bg-card/90 text-foreground'
                : 'border-border bg-card/85 text-muted-foreground'
            }`}
          >
            {node.lessonNumber}-dars
          </span>
        </div>
      </div>
    </div>
  );
}

export const PathNode = LanternNode;
