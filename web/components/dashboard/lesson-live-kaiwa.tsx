'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Crown,
  Loader2,
  Lock,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Radio,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useGeminiLive, type TutorExpression } from '@/lib/live/use-gemini-live';
import type { AiLivePersonaId } from '@/lib/api';

const EXPRESSION_ASSETS: Record<TutorExpression, string> = {
  happy: '/kitsune/mimikalar/M01_xursand.png',
  excited: '/kitsune/mimikalar/M02_hayajon.png',
  attentive: '/kitsune/mimikalar/M03_diqqat.png',
  thinking: '/kitsune/mimikalar/M04_fikr.png',
  proud: '/kitsune/mimikalar/M05_gurur.png',
  encouraging: '/kitsune/mimikalar/M06_ragbat.png',
  surprised: '/kitsune/mimikalar/M07_hayrat.png',
};

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface LessonLiveKaiwaProps {
  lessonId: string;
  lessonTitle: string;
  kaiwaScenario?: {
    topic?: string;
    goal?: string;
    partnerName?: string;
    sampleDialog?: { speaker: string; text: string; uz: string }[];
  } | null;
  isPro: boolean;
  onPlayAudio: (text: string) => void;
  onCompleted: () => void;
  onGoToQuiz: () => void;
}

export function LessonLiveKaiwa({
  lessonId,
  lessonTitle,
  kaiwaScenario,
  isPro,
  onPlayAudio,
  onCompleted,
  onGoToQuiz,
}: LessonLiveKaiwaProps) {
  const { lang } = useLang();
  const [persona, setPersona] = React.useState<AiLivePersonaId>('kitsune');
  const live = useGeminiLive();

  const isInCall =
    live.state === 'connecting' ||
    live.state === 'listening' ||
    live.state === 'thinking' ||
    live.state === 'speaking' ||
    live.state === 'reconnecting' ||
    live.state === 'completing';

  const handleStart = () => {
    void live.startSession({
      tutorScope: 'LESSON_STRICT',
      mode: 'LESSON_PRACTICE',
      persona,
      lessonId,
    });
  };

  const handleEnd = async () => {
    const completed = await live.endSession();
    if (completed && (completed.lessonCompleted || completed.session.status === 'COMPLETED')) {
      onCompleted();
    }
  };

  const isAiSpeaking = live.state === 'speaking' || live.outputLevel > 0.04;
  const activeScale = isAiSpeaking
    ? 1 + Math.min(0.22, live.outputLevel * 0.35)
    : 1 + Math.min(0.15, live.inputLevel * 0.25);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#FF5A1F]/15 text-[#FF5A1F]">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#FF5A1F]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#FF5A1F] uppercase tracking-wider">
                  Dars Live AI Ustozi · PRO
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Faqat joriy va oldingi darslar doirasida
                </span>
              </div>
              <h3 className="headline text-[20px] font-bold text-foreground mt-0.5">
                {kaiwaScenario?.topic || `${lessonTitle} — Jonli dialog`}
              </h3>
            </div>
          </div>
        </div>

        {/* Goal */}
        <div className="space-y-2 bg-secondary/40 p-4 rounded-2xl border border-border/50">
          <div className="text-[11px] font-bold uppercase text-muted-foreground tracking-wider">
            Dars suhbat maqsadi:
          </div>
          <p className="text-sm text-foreground leading-relaxed">
            {kaiwaScenario?.goal ||
              'Ushbu darsda oʻrgangan soʻz va grammatikani jonli ovozda qoʻllab mashq qiling.'}
          </p>
        </div>

        {/* Sample Dialog */}
        {kaiwaScenario?.sampleDialog && kaiwaScenario.sampleDialog.length > 0 && !isInCall && (
          <div className="space-y-2.5">
            <div className="text-[11px] font-bold uppercase text-muted-foreground tracking-wider">
              Namunaviy dialog:
            </div>
            <div className="space-y-2.5">
              {kaiwaScenario.sampleDialog.map((line, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-secondary/30 border border-border/60 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-primary">{line.speaker}:</span>
                    <button
                      type="button"
                      onClick={() => onPlayAudio(line.text)}
                      className="grid h-7 w-7 place-items-center rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-white cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-[15px] font-bold text-foreground font-japanese">
                    {line.text}
                  </p>
                  <p className="text-xs text-muted-foreground">{line.uz}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Free User Gate */}
        {!isPro ? (
          <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-6 text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-400">
              <Lock className="h-3.5 w-3.5" />
              <span>Faqat Pro Obunachilar Uchun</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Dars ichidagi jonli ovozli AI ustoz faqat Pro tarifida ishlaydi. Namunaviy dialogni tinglab koʻring va keyingi dars testiga oʻting.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href={`/${lang}/dashboard/premium`}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-6 py-2.5 text-xs font-bold text-white transition-colors"
              >
                <Crown className="h-4 w-4" />
                <span>Pro obunaga oʻtish</span>
              </Link>
              <button
                type="button"
                onClick={onGoToQuiz}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card hover:bg-secondary px-5 py-2.5 text-xs font-bold text-foreground cursor-pointer transition-colors"
              >
                <span>Dars testiga oʻtish</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : live.state === 'ended' && live.completionResult ? (
          /* Post-Lesson Call Summary */
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>Dars mashgʻuloti yakunlandi</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="rounded-full bg-card border border-border px-3 py-1">
                  Baho: {live.completionResult.assessment.overallScore}/100
                </span>
                {live.completionResult.coinsAwarded > 0 && (
                  <span className="rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 px-3 py-1">
                    +{live.completionResult.coinsAwarded} tanga
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm text-foreground/90 leading-relaxed">
              {live.completionResult.assessment.summaryUz}
            </p>

            {live.completionResult.assessment.corrections.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-border/60">
                <p className="text-xs font-bold text-muted-foreground">Tuzatishlar:</p>
                {live.completionResult.assessment.corrections.slice(0, 3).map((c, idx) => (
                  <div key={idx} className="text-xs rounded-xl bg-card border border-border p-3 space-y-1">
                    <p className="font-japanese">
                      <span className="line-through text-red-500">{c.spoken}</span> →{' '}
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{c.better}</span>
                    </p>
                    <p className="text-muted-foreground">{c.explanationUz}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  live.resetToLobby();
                  setTimeout(handleStart, 50);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card hover:bg-secondary px-5 py-2.5 text-xs font-bold text-foreground cursor-pointer"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>Qayta mashq qilish</span>
              </button>
              <button
                type="button"
                onClick={onGoToQuiz}
                className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] hover:bg-[#0077ed] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                <span>6. Dars testiga oʻtish</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : isInCall ? (
          /* Active In-Lesson Voice Call Stage */
          <div className="rounded-2xl border border-border bg-secondary/20 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                <span>
                  {live.state === 'connecting'
                    ? 'Ulanmoqda...'
                    : live.state === 'completing'
                      ? 'Baholanmoqda...'
                      : isAiSpeaking
                        ? 'Ustoz gapiryapti...'
                        : 'Tinglayapman...'}
                </span>
              </span>
              <span className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs font-bold">
                {formatTimer(live.elapsedSeconds)}
              </span>
            </div>

            <div className="flex flex-col items-center py-3 space-y-3">
              <div className="relative flex items-center justify-center h-36 w-36">
                <div
                  className="absolute inset-0 rounded-full transition-transform duration-100"
                  style={{
                    transform: `scale(${activeScale})`,
                    background: isAiSpeaking
                      ? 'radial-gradient(circle, rgba(255,90,31,0.28) 0%, transparent 70%)'
                      : 'radial-gradient(circle, rgba(16,185,129,0.22) 0%, transparent 70%)',
                  }}
                />
                <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-[#FF5A1F]/80 bg-card">
                  <Image
                    src={EXPRESSION_ASSETS[live.expression] || EXPRESSION_ASSETS.happy}
                    alt="Dars ustozi"
                    fill
                    sizes="112px"
                    className="object-contain p-1.5"
                  />
                </div>
              </div>

              {(live.draftModelText || live.draftUserText) && (
                <p className="font-jp text-sm font-semibold text-center text-foreground max-w-md">
                  {live.draftModelText || live.draftUserText}
                </p>
              )}

              {live.activeToolLabel && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                  <Sparkles className="h-3 w-3 text-[#FF5A1F]" />
                  <span>{live.activeToolLabel}</span>
                </span>
              )}
            </div>

            {live.transcript.length > 0 && (
              <div className="max-h-48 overflow-y-auto space-y-2 rounded-xl border border-border bg-card p-3.5 text-xs">
                {live.transcript.slice(-6).map((t, idx) => (
                  <div key={idx} className={t.role === 'user' ? 'text-right' : 'text-left'}>
                    <span className="font-bold text-muted-foreground">
                      {t.role === 'user' ? 'Siz: ' : 'Ustoz: '}
                    </span>
                    <span className="font-japanese text-foreground">{t.text}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={live.toggleMute}
                disabled={live.state === 'connecting' || live.state === 'completing'}
                className={`grid h-12 w-12 place-items-center rounded-full border cursor-pointer ${
                  live.muted
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-600'
                    : 'border-border bg-card text-foreground'
                }`}
              >
                {live.muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={() => void handleEnd()}
                disabled={live.state === 'completing'}
                className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-red-600 hover:bg-red-700 text-xs font-bold text-white cursor-pointer disabled:opacity-60"
              >
                {live.state === 'completing' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <PhoneOff className="h-4 w-4" />
                )}
                <span>Tugatish</span>
              </button>
            </div>
          </div>
        ) : (
          /* Minimalist In-Lesson Start Box */
          <div className="rounded-2xl border border-border bg-secondary/20 p-6 text-center space-y-4">
            <div className="flex items-center justify-center gap-2">
              {(['kitsune', 'haruka', 'kenji'] as AiLivePersonaId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPersona(id)}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold capitalize border cursor-pointer transition-colors ${
                    persona === id
                      ? 'border-[#FF5A1F] bg-[#FF5A1F]/10 text-[#FF5A1F]'
                      : 'border-border bg-card text-muted-foreground'
                  }`}
                >
                  {id}-sensei
                </button>
              ))}
            </div>

            {live.error && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                {live.error}
              </p>
            )}

            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-2.5 h-12 px-8 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] text-sm font-bold text-white shadow-sm cursor-pointer transition-colors"
            >
              <PhoneCall className="h-4 w-4" />
              <span>Dars ustozi bilan jonli mashq</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
