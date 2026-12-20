'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Crown, History, Lock, Mic, PhoneCall } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import type { AiLiveContextPreviewResponse, AiLivePersonaId } from '@/lib/api';
import { getLevelDisplayShort, type JlptLevel } from '@/components/dashboard/tab-context';

interface LiveStudioLobbyProps {
  preview: AiLiveContextPreviewResponse | null;
  loading: boolean;
  activeLevel: JlptLevel;
  selectedPersona: AiLivePersonaId;
  onSelectPersona: (id: AiLivePersonaId) => void;
  onStartCall: () => void;
  onOpenHistory: () => void;
  error?: string | null;
}

export function LiveStudioLobby({
  preview,
  loading,
  activeLevel,
  selectedPersona,
  onSelectPersona,
  onStartCall,
  onOpenHistory,
  error,
}: LiveStudioLobbyProps) {
  const { lang } = useLang();
  const isPro = Boolean(preview?.isPro);
  const summary = preview?.dossierSummary;
  const personas = preview?.personas || [];

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Minimalist Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5A1F]/30 bg-[#FF5A1F]/10 px-3 py-1 text-xs font-bold text-[#FF5A1F]">
            <Mic className="h-3.5 w-3.5" />
            <span>AI Ustoz · {getLevelDisplayShort(activeLevel)}</span>
          </span>
          {!loading && summary?.isChallengeMode && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">
              Challenge · Real: {summary.realLevel}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenHistory}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card hover:bg-secondary px-3.5 py-2 text-xs font-semibold text-foreground cursor-pointer transition-colors"
        >
          <History className="h-3.5 w-3.5 text-muted-foreground" />
          <span>Tarix ({preview?.recentSessionsCount ?? 0})</span>
        </button>
      </div>

      {/* Main Minimalist Studio Card */}
      <div className="rounded-[24px] border border-border bg-card p-6 sm:p-10 shadow-xs space-y-8 text-center">
        <div className="space-y-2 max-w-lg mx-auto">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Shaxsiy Yapon Tili Ustozi
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {loading
              ? `${getLevelDisplayShort(activeLevel)} maʼlumotlari yuklanmoqda...`
              : summary
                ? summary.hasPublishedCoursesAtLevel
                  ? `${summary.studentName} · ${summary.completedLessons}/${summary.totalLessons} dars · ${summary.streakDays} kun streak · Bugun ${summary.todayMinutes} daq`
                  : `${summary.studentName} · ${summary.selectedLevel} kurslari hali qoʻshilmagan · ${summary.streakDays} kun streak · Bugun ${summary.todayMinutes} daq`
                : 'Har qanday darajada va har qanday mavzuda jonli suhbat.'}
          </p>
        </div>

        {/* Compact Persona Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
          {personas.map((p) => {
            const selected = selectedPersona === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPersona(p.id)}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 transition-all cursor-pointer ${
                  selected
                    ? 'border-[#FF5A1F] bg-[#FF5A1F]/5 ring-2 ring-[#FF5A1F]/20'
                    : 'border-border bg-secondary/40 hover:border-[#FF5A1F]/40'
                }`}
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border bg-background">
                  <Image
                    src={p.avatarSrc}
                    alt={p.name}
                    fill
                    sizes="48px"
                    className="object-contain p-1"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-foreground truncate">{p.name}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{p.titleUz}</p>
                </div>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Single Clear CTA (or Pro Gate) */}
        {!loading && preview && !isPro ? (
          <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-5 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400">
              <Lock className="h-3.5 w-3.5" />
              <span>Jonli AI Ustoz hozircha faqat Pro obunachilar uchun</span>
            </div>
            <div>
              <Link
                href={`/${lang}/dashboard/premium`}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-7 py-3 text-sm font-bold text-white shadow-sm transition-colors"
              >
                <Crown className="h-4 w-4" />
                <span>Pro obunaga oʻtish</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="pt-1">
            <button
              type="button"
              disabled={!isPro || loading}
              onClick={onStartCall}
              className="inline-flex items-center justify-center gap-3 h-14 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] disabled:opacity-45 px-10 text-base font-bold text-white shadow-sm transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              <PhoneCall className="h-5 w-5" />
              <span>Qoʻngʻiroqni boshlash</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
