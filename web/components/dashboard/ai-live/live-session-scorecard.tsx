'use client';

import * as React from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  PhoneCall,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  api,
  type AiLiveSessionDetail,
  type LiveSpeakingAssessment,
} from '@/lib/api';

interface LiveSessionScorecardProps {
  sessionId: string;
  topic: string;
  level: string;
  durationSeconds: number;
  coinsAwarded: number;
  minutesLogged?: number;
  assessment: LiveSpeakingAssessment;
  transcript: AiLiveSessionDetail['transcript'];
  onBackToLobby: () => void;
  onStartNewCall: () => void;
}

export function LiveSessionScorecard({
  sessionId,
  topic,
  level,
  durationSeconds,
  coinsAwarded,
  minutesLogged,
  assessment,
  transcript,
  onBackToLobby,
  onStartNewCall,
}: LiveSessionScorecardProps) {
  const [savedWords, setSavedWords] = React.useState<Set<string>>(new Set());
  const [showTranscript, setShowTranscript] = React.useState(false);

  const handleSaveWord = async (item: {
    word: string;
    reading: string;
    romaji: string;
    meaningUz: string;
  }) => {
    setSavedWords((prev) => new Set(prev).add(item.word));
    await api
      .executeLiveTool(sessionId, 'save_vocabulary_word', item)
      .catch(() => {});
  };

  const metrics = [
    { label: 'Ravonlik (Fluency)', score: assessment.fluencyScore, color: 'bg-emerald-500' },
    { label: 'Grammatika', score: assessment.grammarScore, color: 'bg-[#FF5A1F]' },
    { label: 'Lugʻat boyligi', score: assessment.vocabularyScore, color: 'bg-sky-500' },
    { label: 'Talaffuz va ohang', score: assessment.pronunciationScore, color: 'bg-violet-500' },
  ];

  const mins = Math.floor(durationSeconds / 60);
  const secs = durationSeconds % 60;

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToLobby}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card hover:bg-secondary px-4 py-2 text-xs font-semibold text-foreground cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>AI Studiyaga qaytish</span>
        </button>

        <button
          type="button"
          onClick={onStartNewCall}
          className="inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
        >
          <PhoneCall className="h-3.5 w-3.5" />
          <span>Yangi suhbat boshlash</span>
        </button>
      </div>

      {/* Overall Score Card */}
      <div className="rounded-[20px] border border-border bg-card p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5A1F]/10 px-3 py-1 text-xs font-bold text-[#FF5A1F]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Speaking Assessment · {level}</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-semibold text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                <span>
                  {mins}d {secs}s {minutesLogged ? `(+${minutesLogged} daq yozildi)` : ''}
                </span>
              </span>
              {coinsAwarded > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                  <Coins className="h-3.5 w-3.5" />
                  <span>+{coinsAwarded} tanga</span>
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-foreground">{topic}</h1>
            <p className="text-sm text-muted-foreground leading-relaxed">{assessment.summaryUz}</p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-secondary/50 px-7 py-5 shrink-0">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Umumiy ball
            </span>
            <span className="mt-1 text-4xl font-black text-[#FF5A1F]">
              {assessment.overallScore}
              <span className="text-lg font-bold text-muted-foreground">/100</span>
            </span>
          </div>
        </div>

        {/* 4 Dimension Bars */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-border">
          {metrics.map((m) => (
            <div key={m.label} className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-muted-foreground">{m.label}</span>
                <span className="text-foreground">{m.score}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className={`h-full rounded-full ${m.color}`}
                  style={{ width: `${Math.min(100, Math.max(0, m.score))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Strengths, Weak Points & Next Goal */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-[16px] border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            <span>Kuchli tomonlar</span>
          </div>
          <ul className="space-y-2 text-xs text-foreground/90">
            {(assessment.strengths || []).map((s, i) => (
              <li key={i} className="leading-relaxed">
                • {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[16px] border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
            <TrendingUp className="h-4 w-4" />
            <span>Yaxshilash kerak</span>
          </div>
          <ul className="space-y-2 text-xs text-foreground/90">
            {(assessment.weakPoints || []).map((w, i) => (
              <li key={i} className="leading-relaxed">
                • {w}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[16px] border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#FF5A1F]">
            <Target className="h-4 w-4" />
            <span>Keyingi maqsad</span>
          </div>
          <p className="text-xs text-foreground/90 leading-relaxed">{assessment.nextGoal}</p>
        </div>
      </div>

      {/* Corrections Table */}
      {assessment.corrections && assessment.corrections.length > 0 && (
        <div className="rounded-[16px] border border-border bg-card p-5 sm:p-6 space-y-4">
          <h2 className="text-sm font-bold text-foreground">
            Xatolar va tabiiy yaponcha variantlar
          </h2>
          <div className="space-y-3">
            {assessment.corrections.map((c, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-secondary/40 p-4 space-y-2"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-red-500">
                      Siz aytganingiz:
                    </span>
                    <p className="font-jp text-foreground/80 line-through">{c.spoken}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                      Tabiiy variant:
                    </span>
                    <p className="font-jp font-bold text-foreground">{c.better}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground pt-1 border-t border-border/60">
                  {c.explanationUz}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Extracted Vocabulary */}
      {assessment.extractedVocabulary && assessment.extractedVocabulary.length > 0 && (
        <div className="rounded-[16px] border border-border bg-card p-5 sm:p-6 space-y-4">
          <h2 className="text-sm font-bold text-foreground">
            Suhbatdan ajratilgan foydali soʻzlar
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {assessment.extractedVocabulary.map((v) => {
              const saved = savedWords.has(v.word);
              return (
                <div
                  key={v.word}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/40 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="font-jp font-bold text-sm text-foreground truncate">
                      {v.word} <span className="text-xs font-normal text-muted-foreground">({v.reading})</span>
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{v.meaningUz}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveWord(v)}
                    disabled={saved}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-background hover:border-[#FF5A1F]/40 px-3 py-1.5 text-[11px] font-bold text-foreground cursor-pointer disabled:opacity-70"
                  >
                    {saved ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-500" />
                        <span>Saqlandi</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-3 w-3 text-[#FF5A1F]" />
                        <span>Saqlash</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Collapsible Transcript */}
      <div className="rounded-[16px] border border-border bg-card p-5 space-y-3">
        <button
          type="button"
          onClick={() => setShowTranscript((prev) => !prev)}
          className="w-full flex items-center justify-between text-sm font-bold text-foreground cursor-pointer"
        >
          <span>Toʻliq suhbat transkripti ({transcript.length} ta xabar)</span>
          <span className="text-xs text-[#FF5A1F]">
            {showTranscript ? 'Yopish' : 'Koʻrish'}
          </span>
        </button>

        {showTranscript && (
          <div className="space-y-2.5 pt-3 border-t border-border max-h-80 overflow-y-auto">
            {transcript.map((t, i) => (
              <div key={i} className="text-xs space-y-0.5">
                <span className="font-bold text-muted-foreground">
                  {t.role === 'user' ? 'Siz:' : 'Ustoz:'}
                </span>{' '}
                <span className="font-jp text-foreground">{t.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
