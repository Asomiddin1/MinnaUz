'use client';

import * as React from 'react';
import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';
import type { PathStage } from '@/lib/lesson-path-data';

interface StageHeaderProps {
  stage: PathStage;
  isActive: boolean;
}

export function StageHeader({ stage, isActive }: StageHeaderProps) {
  const startNum = stage.lessons[0]?.lessonNumber ?? 1;
  const endNum = stage.lessons[stage.lessons.length - 1]?.lessonNumber ?? startNum + 4;
  const doneCount = stage.lessons.filter((l) => l.status === 'completed').length;

  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-[16px] border px-5 py-4 transition-colors ${
        isActive
          ? 'border-[#FF5A1F]/35 bg-[#151D2E] shadow-[0_0_32px_-16px_rgba(255,90,31,0.35)]'
          : 'border-white/[0.06] bg-[#111827]'
      }`}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0A0F1C]">
          <Image
            src={stage.illustration}
            alt={stage.title}
            fill
            sizes="48px"
            className="object-contain p-1"
          />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF5A1F]">
              {stage.stageNumber}-bosqich
            </span>
            <span className="text-[11px] text-[#94A3B8]">
              · {startNum}–{endNum}-darslar
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[#F1F5F9] truncate">
            {stage.title}
          </h2>
          <p className="text-xs text-[#94A3B8] truncate">{stage.subtitle}</p>
        </div>
      </div>

      <div className="shrink-0 flex items-center gap-2">
        {stage.stageTestPassed && (
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#22C55E]/15 px-2.5 py-1 text-[11px] font-semibold text-[#22C55E]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Topshirildi</span>
          </span>
        )}
        <span className="rounded-full border border-white/[0.06] bg-[#0A0F1C] px-3 py-1 text-xs font-bold text-[#F1F5F9]">
          {doneCount}/{stage.lessons.length}
        </span>
      </div>
    </div>
  );
}
