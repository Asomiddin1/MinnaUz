'use client';

import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { CoinIcon } from '@/components/shared/coin-icon';

interface ToriiGateNodeProps {
  label: string;
  rewardCoins: number;
  isPassed: boolean;
  isWalkingThrough: boolean;
  onOpenTest: () => void;
}

export function ToriiGate({
  label,
  rewardCoins,
  isPassed,
  isWalkingThrough,
  onOpenTest,
}: ToriiGateNodeProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Walk-through Gate celebration glow */}
      {isWalkingThrough && !shouldReduceMotion && (
        <motion.div
          aria-hidden
          initial={{ scale: 0.7, opacity: 0.9 }}
          animate={{ scale: 1.55, opacity: 0 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className="pointer-events-none absolute -top-2 h-24 w-28 rounded-full bg-[#22C55E]/35 blur-md"
        />
      )}

      <motion.button
        type="button"
        onClick={onOpenTest}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.04, y: -2 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.95, y: 4 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        aria-label={`${label}, +${rewardCoins} tanga`}
        className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-2xl p-1"
      >
        {/* Stylized 3D Torii Gate */}
        <div className="relative h-[82px] w-[104px]">
          <svg
            viewBox="0 0 120 96"
            className="h-full w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]"
            aria-hidden
          >
            {/* Stone base pedestals */}
            <rect x="24" y="78" width="18" height="10" rx="3" fill="#0F172A" stroke="#334155" strokeWidth="2" />
            <rect x="78" y="78" width="18" height="10" rx="3" fill="#0F172A" stroke="#334155" strokeWidth="2" />

            {/* Pillars */}
            <rect
              x="28"
              y="26"
              width="10"
              height="54"
              rx="2"
              fill={isPassed ? '#22C55E' : '#C8372D'}
            />
            <rect
              x="82"
              y="26"
              width="10"
              height="54"
              rx="2"
              fill={isPassed ? '#22C55E' : '#C8372D'}
            />

            {/* Lower crossbeam (Nuki) */}
            <rect
              x="16"
              y="34"
              width="88"
              height="8"
              rx="2"
              fill={isPassed ? '#16A34A' : '#9E2219'}
            />

            {/* Top curved lintel (Kasagi) */}
            <path
              d="M6 16 Q60 6 114 16 L110 25 Q60 17 10 25 Z"
              fill={isPassed ? '#22C55E' : '#C8372D'}
            />
            {/* Black roof cap */}
            <path
              d="M4 13 Q60 3 116 13 L114 17 Q60 8 6 17 Z"
              fill="#0A0F1C"
            />

            {/* Center tablet (Gakuzuka) */}
            <rect
              x="53"
              y="20"
              width="14"
              height="16"
              rx="2"
              fill="#0A0F1C"
              stroke={isPassed ? '#22C55E' : '#F5B942'}
              strokeWidth="2"
            />
            <text
              x="60"
              y="31"
              textAnchor="middle"
              fill={isPassed ? '#22C55E' : '#F5B942'}
              fontSize="9"
              fontWeight="bold"
            >
              試
            </text>
          </svg>

          {/* Animated traveler stepping through the gate upon passing */}
          {isWalkingThrough && !shouldReduceMotion && (
            <motion.div
              initial={{ y: 24, scale: 1.15, opacity: 1 }}
              animate={{ y: -14, scale: 0.55, opacity: 0 }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
              className="pointer-events-none absolute left-1/2 bottom-2 -translate-x-1/2 h-5 w-5 rounded-full bg-[#FF5A1F] shadow-[0_0_14px_#FF5A1F]"
            />
          )}

          {isPassed && (
            <span className="absolute -top-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-[#22C55E] text-white shadow-md">
              <CheckCircle2 className="h-4 w-4 stroke-[2.5]" />
            </span>
          )}
        </div>

        {/* Label: "Bosqich testi · +50 tanga" */}
        <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/95 px-3 py-1 text-xs font-bold text-foreground shadow-sm group-hover:border-amber-500/45 transition-colors">
          <span>{label}</span>
          <span className="text-muted-foreground">·</span>
          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-[#F5B942]">
            <CoinIcon size={14} />
            <span>+{rewardCoins} tanga</span>
          </span>
        </span>
      </motion.button>
    </div>
  );
}

export const ToriiGateNode = ToriiGate;
