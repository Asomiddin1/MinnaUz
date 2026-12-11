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
        className={`relative flex items-center justify-between gap-3.5 rounded-[16px] border px-4 sm:px-5 py-3.5 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.8)] transition-colors ${
          isActive
            ? 'border-[#8C6239]/55 bg-gradient-to-b from-[#231B16] via-[#171B26] to-[#111827]'
            : 'border-[#6E4E32]/35 bg-gradient-to-b from-[#1D1714] via-[#131824] to-[#111827]'
        }`}
      >
        {/* Decorative wooden corner rivets */}
        <span aria-hidden className="absolute top-2 left-2 h-1.5 w-1.5 rounded-full bg-[#8C6239]/60" />
        <span aria-hidden className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#8C6239]/60" />

        <div className="flex items-center gap-3 min-w-0">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/[0.08] bg-[#0A0F1C]">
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
              <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#0A0F1C] px-2.5 py-0.5 text-[11px] font-bold text-[#FF5A1F]">
                <Compass className="h-3 w-3 text-[#FF5A1F]" />
                <span>
                  {stage.stageNumber}-bosqich · {stage.placeName} · {doneCount}/{totalCount}
                </span>
              </span>
              <span className="font-jp text-[11px] font-semibold text-[#94A3B8]">
                {stage.placeJapanese}
              </span>
            </div>

            <p className="text-xs sm:text-[13px] font-semibold text-[#F1F5F9] truncate">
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
