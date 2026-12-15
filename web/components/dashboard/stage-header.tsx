'use client';

import * as React from 'react';
import Image from 'next/image';
import { CheckCircle2, Compass } from 'lucide-react';
import type { PathStage } from '@/lib/lesson-path-data';

interface StageHeaderProps {
  stage: PathStage;
  isActive: boolean;
}

export function StageSign({ stage, isActive }: StageHeaderProps) {
  const doneCount = stage.lessons.filter((l) => l.status === 'completed').length;
  const totalCount = stage.lessons.length;

  return (
    <div className="relative mx-auto w-full max-w-[540px] pt-3">
      {/* Wooden Beam & Hanging Straps over the road */}
      <div aria-hidden className="relative mx-auto flex w-[88%] items-center justify-between px-6">
        <span className="h-3 w-2 rounded-t-sm bg-[#4A3222] border-x border-t border-[#7C5438]/40" />
        <span className="h-3 w-2 rounded-t-sm bg-[#4A3222] border-x border-t border-[#7C5438]/40" />
      </div>
      <div
        aria-hidden
        className="mx-auto h-1.5 w-[96%] rounded-full bg-gradient-to-r from-[#3D291C] via-[#6B472F] to-[#3D291C] shadow-md"
      />

      {/* Wooden Japanese Signpost Plaque */}
      <div
        className={`relative flex items-center justify-between gap-3.5 rounded-[16px] border px-4 sm:px-5 py-3.5 shadow-sm transition-colors ${
          isActive
            ? 'border-[#8C6239]/55 bg-card dark:bg-gradient-to-b dark:from-[#231B16] dark:via-[#171B26] dark:to-[#111827]'
            : 'border-border bg-card dark:border-[#6E4E32]/35 dark:bg-gradient-to-b dark:from-[#1D1714] dark:via-[#131824] dark:to-[#111827]'
        }`}
      >
        {/* Decorative wooden corner rivets */}
        <span aria-hidden className="absolute top-2 left-2 h-1.5 w-1.5 rounded-full bg-[#8C6239]/60" />
        <span aria-hidden className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#8C6239]/60" />

        <div className="flex items-center gap-3 min-w-0">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary">
            <Image
              src={stage.illustration}
              alt={stage.placeName}
              fill
              sizes="44px"
              className="object-contain p-1"
            />
          </div>

          <div className="min-w-0 space-y-0.5">
            {/* Stage label: neutral background with orange text/icon only */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-[#FF5A1F]">
                <Compass className="h-3 w-3 text-[#FF5A1F]" />
                <span>
                  {stage.stageNumber}-bosqich · {stage.placeName} · {doneCount}/{totalCount}
                </span>
              </span>
              <span className="font-jp text-[11px] font-semibold text-muted-foreground">
                {stage.placeJapanese}
              </span>
            </div>

            <p className="text-xs sm:text-[13px] font-semibold text-foreground truncate">
              {stage.subtitle}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          {stage.stageTestPassed && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#22C55E]/15 px-2.5 py-1 text-[11px] font-semibold text-[#22C55E]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Topshirildi</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export const StageHeader = StageSign;
