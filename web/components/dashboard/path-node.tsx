'use client';

import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Lock, Play, Sparkles } from 'lucide-react';
import type { PathLessonNode } from '@/lib/lesson-path-data';

interface PathNodeProps {
  node: PathLessonNode;
  offsetX: number;
  isSelected: boolean;
  onSelect: () => void;
  nodeRef?: React.Ref<HTMLButtonElement>;
}

export function PathNode({
  node,
  offsetX,
  isSelected,
  onSelect,
  nodeRef,
}: PathNodeProps) {
  const shouldReduceMotion = useReducedMotion();
  const isCurrent = node.status === 'current';
  const isCompleted = node.status === 'completed';
  const isLocked = node.status === 'locked';

  // Progress ring for current node (6 steps total, 1/6 per finished step)
  const completedCount = node.completedSteps.length;
  const fraction = Math.min(1, Math.max(0, completedCount / 6));
  const ringRadius = 39;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - fraction);

  return (
    <div
      className="relative flex flex-col items-center select-none"
      style={{ transform: `translateX(${offsetX}px)` }}
    >
      <div className="relative flex items-center justify-center">
        {/* Soft active aura + animated 6-step progress ring for Current node */}
        {isCurrent && (
          <>
            {!shouldReduceMotion && (
              <motion.span
                aria-hidden
                animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.12, 0.35] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute h-[96px] w-[96px] rounded-full bg-[#FF5A1F]/25"
              />
            )}
            <svg
              className="pointer-events-none absolute h-[88px] w-[88px] -rotate-90"
              viewBox="0 0 88 88"
              aria-hidden
            >
              <circle
                cx="44"
                cy="44"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="4"
              />
              <motion.circle
                cx="44"
                cy="44"
                r={ringRadius}
                fill="none"
                stroke="#F5B942"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                initial={{ strokeDashoffset: ringCircumference }}
                animate={{ strokeDashoffset: ringOffset }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: 'easeOut' }}
              />
            </svg>
          </>
        )}

        {/* Small star burst accent for first completion */}
        {isCompleted && node.isFirstCompletion && (
          <Sparkles
            aria-hidden
            className="pointer-events-none absolute -top-2 -right-2 h-4 w-4 text-[#F5B942]"
          />
        )}

        <motion.button
          ref={nodeRef}
          type="button"
          onClick={onSelect}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          aria-label={`${node.lessonNumber}-dars: ${node.title}${
            isCompleted ? ' (tugallangan)' : isLocked ? ' (yopiq)' : ' (joriy dars)'
          }`}
          aria-expanded={isSelected}
          className={`relative z-10 grid place-items-center rounded-full cursor-pointer transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0F1C] ${
            isCurrent
              ? 'h-[84px] w-[84px] bg-[#FF5A1F] text-white shadow-[0_0_28px_-4px_rgba(255,90,31,0.75),inset_0_2px_0_rgba(255,255,255,0.28)]'
              : isCompleted
              ? 'h-[72px] w-[72px] bg-[#22C55E] text-white shadow-[0_8px_20px_-8px_rgba(34,197,94,0.55),inset_0_2px_0_rgba(255,255,255,0.25)]'
              : 'h-[72px] w-[72px] border border-[#334155] bg-[#151D2E] text-[#94A3B8] hover:border-white/20'
          } ${isSelected ? 'ring-2 ring-white/70 ring-offset-2 ring-offset-[#0A0F1C]' : ''}`}
        >
          {isCompleted ? (
            <Check className="h-7 w-7 stroke-[2.75]" />
          ) : isCurrent ? (
            <Play className="h-7 w-7 fill-current ml-0.5" />
          ) : (
            <Lock className="h-5 w-5" />
          )}
        </motion.button>
      </div>

      {/* Label under node: ONLY "{n}-dars" */}
      <span
        className={`mt-2 text-xs font-bold tracking-tight ${
          isCurrent
            ? 'text-[#FF5A1F]'
            : isCompleted
            ? 'text-[#F1F5F9]'
            : 'text-[#94A3B8]'
        }`}
      >
        {node.lessonNumber}-dars
      </span>
    </div>
  );
}
