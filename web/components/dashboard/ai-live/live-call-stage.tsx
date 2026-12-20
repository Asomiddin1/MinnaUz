'use client';

import * as React from 'react';
import Image from 'next/image';
import {
  BookmarkPlus,
  Check,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  Radio,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  api,
  type CreateLiveSessionResponse,
  type LiveTranscriptTurn,
} from '@/lib/api';
import type {
  LiveConnectionState,
  TutorExpression,
  VoiceInputMode,
} from '@/lib/live/use-gemini-live';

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

interface LiveCallStageProps {
  state: LiveConnectionState;
  sessionMeta: CreateLiveSessionResponse | null;
  transcript: LiveTranscriptTurn[];
  draftUserText: string;
  draftModelText: string;
  expression: TutorExpression;
  muted: boolean;
  voiceMode: VoiceInputMode;
  pttPressed: boolean;
  elapsedSeconds: number;
  inputLevel: number;
  outputLevel: number;
  activeToolLabel: string | null;
  error: string | null;
  onToggleMute: () => void;
  onChangeVoiceMode: (mode: VoiceInputMode) => void;
  onPttStart: () => void;
  onPttEnd: () => void;
  onSendText: (text: string) => void;
  onEndCall: () => void;
}

export function LiveCallStage({
  state,
  sessionMeta,
  transcript,
  draftUserText,
  draftModelText,
  expression,
  muted,
  voiceMode,
  pttPressed,
  elapsedSeconds,
  inputLevel,
  outputLevel,
  activeToolLabel,
  error,
  onToggleMute,
  onChangeVoiceMode,
  onPttStart,
  onPttEnd,
  onSendText,
  onEndCall,
}: LiveCallStageProps) {
  const [textInput, setTextInput] = React.useState('');
  const [savedTurns, setSavedTurns] = React.useState<Set<number>>(new Set());
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [transcript, draftUserText, draftModelText]);

  const persona = sessionMeta?.persona;
  const avatarSrc =
    persona?.id === 'kitsune'
      ? EXPRESSION_ASSETS[expression] || EXPRESSION_ASSETS.happy
      : persona?.avatarSrc || EXPRESSION_ASSETS.happy;

  const isAiSpeaking = state === 'speaking' || outputLevel > 0.04;
  const activeScale = isAiSpeaking
    ? 1 + Math.min(0.24, outputLevel * 0.35)
    : 1 + Math.min(0.16, inputLevel * 0.25);

  const statusText =
    state === 'connecting'
      ? 'Ulanmoqda...'
      : state === 'reconnecting'
        ? 'Aloqa tiklanmoqda...'
        : state === 'completing'
          ? 'Suhbat tahlil qilinmoqda...'
          : isAiSpeaking
            ? `${persona?.name || 'Ustoz'} gapiryapti...`
            : state === 'thinking'
              ? 'Oʻylayapman...'
              : muted
                ? 'Mikrofon oʻchirilgan'
                : voiceMode === 'ptt' && !pttPressed
                  ? 'Gapirish uchun tugmani bosib turing'
                  : 'Sizni tinglayapman...';

  const handleSavePhrase = async (idx: number, text: string) => {
    if (!sessionMeta?.sessionId) return;
    setSavedTurns((prev) => new Set(prev).add(idx));
    await api
      .executeLiveTool(sessionMeta.sessionId, 'save_vocabulary_word', {
        word: text.slice(0, 40),
        meaningUz: 'Jonli suhbatdan saqlangan ibora',
        exampleSentence: text,
      })
      .catch(() => {});
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-in fade-in duration-300 pb-10">
      {/* Left: Human-like Voice Avatar Stage */}
      <div className="lg:col-span-7 flex flex-col justify-between rounded-[22px] border border-border bg-card p-6 sm:p-8 shadow-xs min-h-[520px]">
        {/* Header Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                state === 'connecting' || state === 'completing'
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>{statusText}</span>
            </span>
            {activeToolLabel && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-[11px] font-semibold text-muted-foreground">
                <Sparkles className="h-3 w-3 text-[#FF5A1F]" />
                <span>{activeToolLabel}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full border border-border bg-secondary p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => onChangeVoiceMode('handsfree')}
                className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                  voiceMode === 'handsfree'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground'
                }`}
              >
                Hands-Free
              </button>
              <button
                type="button"
                onClick={() => onChangeVoiceMode('ptt')}
                className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
                  voiceMode === 'ptt'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground'
                }`}
              >
                Bosib gapirish
              </button>
            </div>
            <span className="rounded-full border border-border bg-secondary px-3 py-1 font-mono text-xs font-bold text-foreground">
              {formatTimer(elapsedSeconds)}
            </span>
          </div>
        </div>

        {/* Center Voice-Reactive Avatar */}
        <div className="flex flex-col items-center justify-center py-8 space-y-5">
          <div className="relative flex items-center justify-center h-56 w-56">
            {/* Outer reactive glow ring */}
            <div
              className="absolute inset-0 rounded-full transition-transform duration-100"
              style={{
                transform: `scale(${activeScale})`,
                background: isAiSpeaking
                  ? 'radial-gradient(circle, rgba(255,90,31,0.28) 0%, rgba(255,90,31,0.03) 70%)'
                  : 'radial-gradient(circle, rgba(16,185,129,0.22) 0%, rgba(16,185,129,0.02) 70%)',
              }}
            />
            <div
              className={`relative h-40 w-40 overflow-hidden rounded-full border-4 bg-secondary shadow-md transition-all duration-200 ${
                isAiSpeaking
                  ? 'border-[#FF5A1F]'
                  : muted
                    ? 'border-border'
                    : 'border-emerald-500/80'
              }`}
            >
              <Image
                src={avatarSrc}
                alt={persona?.name || 'AI Ustoz'}
                fill
                sizes="160px"
                className="object-contain p-2"
              />
            </div>
          </div>

          <div className="text-center space-y-1 max-w-md">
            <h2 className="text-xl font-extrabold text-foreground">
              {persona?.name || 'Kitsune-sensei'}
            </h2>
            <p className="text-xs font-medium text-muted-foreground">
              {sessionMeta?.level} · {sessionMeta?.topic}
            </p>
          </div>

          {/* Live Caption Strip */}
          {(draftModelText || draftUserText) && (
            <div className="w-full max-w-lg rounded-2xl border border-border bg-secondary/70 px-4 py-3 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                {draftModelText ? persona?.name : 'Siz'}
              </p>
              <p className="font-jp text-sm font-semibold text-foreground leading-relaxed">
                {draftModelText || draftUserText}
              </p>
            </div>
          )}

          {error && (
            <div className="w-full max-w-lg rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-center text-xs font-semibold text-red-600 dark:text-red-400">
              {error}
            </div>
          )}
        </div>

        {/* Bottom Controls */}
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-4 pt-1">
            {voiceMode === 'ptt' ? (
              <button
                type="button"
                onMouseDown={onPttStart}
                onMouseUp={onPttEnd}
                onMouseLeave={() => pttPressed && onPttEnd()}
                onTouchStart={(e) => {
                  e.preventDefault();
                  onPttStart();
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  onPttEnd();
                }}
                disabled={state === 'connecting' || state === 'completing'}
                className={`inline-flex items-center gap-2.5 h-14 px-8 rounded-full text-sm font-bold text-white shadow-sm transition-all cursor-pointer select-none ${
                  pttPressed
                    ? 'bg-emerald-600 scale-95'
                    : 'bg-[#FF5A1F] hover:bg-[#FF7A45]'
                }`}
              >
                <Mic className="h-5 w-5" />
                <span>{pttPressed ? 'Gapiring...' : 'Bosib turib gapiring'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleMute}
                disabled={state === 'connecting' || state === 'completing'}
                className={`grid h-14 w-14 place-items-center rounded-full border transition-all cursor-pointer ${
                  muted
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    : 'border-border bg-secondary hover:bg-secondary/80 text-foreground'
                }`}
                aria-label={muted ? 'Mikrofonni yoqish' : 'Mikrofonni oʻchirish'}
              >
                {muted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
              </button>
            )}

            <button
              type="button"
              onClick={onEndCall}
              disabled={state === 'completing'}
              className="inline-flex items-center gap-2 h-14 px-7 rounded-full bg-red-600 hover:bg-red-700 text-sm font-bold text-white shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {state === 'completing' ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <PhoneOff className="h-5 w-5" />
              )}
              <span>{state === 'completing' ? 'Tahlil qilinmoqda...' : 'Tugatish va Baho'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right: Synchronized Bilingual Transcript + Text Fallback */}
      <div className="lg:col-span-5 flex flex-col rounded-[22px] border border-border bg-card p-5 shadow-xs h-[520px]">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Volume2 className="h-4 w-4 text-[#FF5A1F]" />
            <h3 className="text-sm font-bold text-foreground">Jonli Transkript</h3>
          </div>
          <span className="text-[11px] font-medium text-muted-foreground">
            {transcript.length} ta navbat
          </span>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
          {transcript.length === 0 && !draftModelText && !draftUserText && (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 text-xs text-muted-foreground space-y-2">
              <Sparkles className="h-6 w-6 text-[#FF5A1F]/70" />
              <p>
                {persona?.name || 'Ustoz'} suhbatni boshlamoqda. Istalgan payt gapirib uni toʻxtatishingiz (barge-in) mumkin.
              </p>
            </div>
          )}

          {transcript.map((turn, idx) => (
            <div
              key={`${turn.role}-${idx}`}
              className={`flex ${turn.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm space-y-1 ${
                  turn.role === 'user'
                    ? 'bg-[#FF5A1F]/12 border border-[#FF5A1F]/30 text-foreground'
                    : 'bg-secondary/75 border border-border text-foreground'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {turn.role === 'user' ? 'Siz' : persona?.name || 'Ustoz'}
                  </span>
                  {turn.role === 'model' && (
                    <button
                      type="button"
                      onClick={() => handleSavePhrase(idx, turn.text)}
                      title="Shaxsiy lugʻatga saqlash"
                      className="text-muted-foreground hover:text-[#FF5A1F] cursor-pointer"
                    >
                      {savedTurns.has(idx) ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <BookmarkPlus className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
                <p className="font-jp leading-relaxed">{turn.text}</p>
              </div>
            </div>
          ))}

          {draftUserText && (
            <div className="flex justify-end">
              <div className="max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm bg-[#FF5A1F]/10 border border-dashed border-[#FF5A1F]/40 text-foreground/85">
                <p className="font-jp">{draftUserText}</p>
              </div>
            </div>
          )}

          {draftModelText && (
            <div className="flex justify-start">
              <div className="max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm bg-secondary/50 border border-dashed border-border text-foreground/85">
                <p className="font-jp">{draftModelText}</p>
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!textInput.trim()) return;
            onSendText(textInput);
            setTextInput('');
          }}
          className="pt-3 border-t border-border flex items-center gap-2"
        >
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Yoki matn bilan yozing..."
            disabled={state === 'connecting' || state === 'completing'}
            className="flex-1 h-10 rounded-full border border-border bg-secondary/50 px-4 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#FF5A1F]"
          />
          <button
            type="submit"
            disabled={!textInput.trim() || state === 'connecting' || state === 'completing'}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] text-white disabled:opacity-45 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
