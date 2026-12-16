'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  BookPlus,
  Check,
  Edit3,
  ExternalLink,
  Loader2,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { PersonalVocabularyItem, PersonalWordLookupResponse } from '@/lib/api';

export interface WordPopoverTarget {
  word: string;
  reading?: string;
  sentence?: string;
  translationHint?: string;
  cueTimestamp?: number;
  anchorRect: {
    top: number;
    bottom: number;
    left: number;
    right: number;
    width: number;
    height: number;
  };
  pinned: boolean;
}

export function WordQuickAddPopover({
  target,
  lookupResult,
  lookupLoading,
  lookupError,
  savedItem,
  saving,
  isAuthenticated,
  lang,
  onPopoverMouseEnter,
  onPopoverMouseLeave,
  onClose,
  onSaveWord,
  onDeleteWord,
  onOpenMyVocab,
}: {
  target: WordPopoverTarget | null;
  lookupResult: PersonalWordLookupResponse | null;
  lookupLoading: boolean;
  lookupError: string | null;
  savedItem: PersonalVocabularyItem | null;
  saving: boolean;
  isAuthenticated: boolean;
  lang: string;
  onPopoverMouseEnter: () => void;
  onPopoverMouseLeave: () => void;
  onClose: () => void;
  onSaveWord: (customMeaningUz?: string) => void;
  onDeleteWord: (id: string) => void;
  onOpenMyVocab: () => void;
}) {
  const [editingWordKey, setEditingWordKey] = React.useState<string | null>(null);
  const [customMeaning, setCustomMeaning] = React.useState('');

  if (!target) return null;

  const editingMeaning = editingWordKey === target.word;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const placeBelow = target.anchorRect.top < 200;
  const centerX = target.anchorRect.left + target.anchorRect.width / 2;
  const clampedLeft = Math.max(152, Math.min(vw - 152, centerX));
  const topPx = placeBelow ? target.anchorRect.bottom + 8 : target.anchorRect.top - 8;

  const displayReading =
    lookupResult?.reading || savedItem?.reading || target.reading || '';
  const displayBaseForm =
    lookupResult?.baseForm && lookupResult.baseForm !== target.word
      ? lookupResult.baseForm
      : savedItem?.baseForm && savedItem.baseForm !== target.word
        ? savedItem.baseForm
        : null;
  const displayMeaning =
    savedItem?.meaningUz || lookupResult?.meaningUz || '';
  const displayPos = lookupResult?.partOfSpeech || savedItem?.partOfSpeech || '';
  const displayRomaji = lookupResult?.romaji || savedItem?.romaji || '';

  const speakWord = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(target.word);
    u.lang = 'ja-JP';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  return (
    <div
      onMouseEnter={onPopoverMouseEnter}
      onMouseLeave={onPopoverMouseLeave}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'fixed',
        left: `${clampedLeft}px`,
        top: `${topPx}px`,
        transform: placeBelow ? 'translate(-50%, 0)' : 'translate(-50%, -100%)',
      }}
      className="z-[80] w-[284px] rounded-2xl border border-border bg-card/98 text-card-foreground p-3.5 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150 space-y-2.5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-jp text-base font-black text-foreground">
              {target.word}
            </span>
            {displayReading && displayReading !== target.word && (
              <span className="font-jp text-xs font-semibold text-muted-foreground">
                [{displayReading}]
              </span>
            )}
          </div>
          {displayBaseForm && (
            <p className="text-[11px] font-medium text-muted-foreground">
              Asosiy shakl: <span className="font-jp font-bold text-foreground">{displayBaseForm}</span>
            </p>
          )}
          {(displayRomaji || displayPos) && (
            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
              {displayRomaji && (
                <span className="text-[10px] font-mono text-muted-foreground">
                  {displayRomaji}
                </span>
              )}
              {displayPos && (
                <span className="rounded-md bg-secondary px-1.5 py-0.2 text-[10px] font-bold text-muted-foreground">
                  {displayPos}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={speakWord}
            title="Talaffuzni tinglash"
            className="grid h-7 w-7 place-items-center rounded-lg bg-secondary/70 hover:bg-[var(--torii)] hover:text-white text-muted-foreground transition-colors cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Meaning / AI Lookup State */}
      <div className="rounded-xl border border-border/70 bg-secondary/35 px-2.5 py-2 text-xs">
        {lookupLoading && !displayMeaning ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--torii)]" />
            <span>Maʼnosi aniqlanmoqda...</span>
          </div>
        ) : editingMeaning ? (
          <div className="space-y-1.5">
            <input
              type="text"
              value={customMeaning}
              onChange={(e) => setCustomMeaning(e.target.value)}
              placeholder="Oʻzbekcha maʼnosini kiriting..."
              autoFocus
              className="h-8 w-full rounded-lg border border-border bg-background px-2 text-xs text-foreground"
            />
            <div className="flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setEditingWordKey(null)}
                className="rounded-md px-2 py-1 text-[10px] font-bold text-muted-foreground hover:bg-secondary cursor-pointer"
              >
                Bekor
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveWord(customMeaning.trim() || displayMeaning || target.word);
                  setEditingWordKey(null);
                }}
                disabled={saving}
                className="rounded-md bg-[var(--torii)] px-2.5 py-1 text-[10px] font-bold text-white cursor-pointer disabled:opacity-50"
              >
                Saqlash
              </button>
            </div>
          </div>
        ) : displayMeaning ? (
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 space-y-0.5">
              <p className="font-bold text-foreground leading-snug">{displayMeaning}</p>
              {lookupResult?.source === 'groq_ai' && !savedItem && (
                <span className="inline-flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                  <Sparkles className="h-2.5 w-2.5" />
                  <span>AI kontekst tarjimasi</span>
                </span>
              )}
            </div>
            {!savedItem && (
              <button
                type="button"
                onClick={() => {
                  setCustomMeaning(displayMeaning);
                  setEditingWordKey(target.word);
                }}
                title="Maʼnoni tahrirlash"
                className="grid h-6 w-6 place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer shrink-0"
              >
                <Edit3 className="h-3 w-3" />
              </button>
            )}
          </div>
        ) : lookupError ? (
          <p className="text-[11px] text-muted-foreground">{lookupError}</p>
        ) : (
          <p className="text-[11px] text-muted-foreground">
            Lugʻatga qoʻshishda maʼnosi avtomatik toʻldiriladi.
          </p>
        )}
      </div>

      {/* Footer CTA */}
      {!isAuthenticated ? (
        <Link
          href={`/${lang}/login`}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-foreground text-background px-3 py-2 text-xs font-extrabold hover:opacity-90 transition-opacity"
        >
          <span>Lugʻatga qoʻshish uchun kiring</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      ) : savedItem ? (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenMyVocab}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 transition-colors cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Mening lugʻatimda</span>
          </button>
          <button
            type="button"
            onClick={() => onDeleteWord(savedItem.id)}
            disabled={saving}
            title="Mening lugʻatimdan oʻchirish"
            className="grid h-8 w-8 place-items-center rounded-xl border border-border bg-secondary/60 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onSaveWord()}
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--torii)] hover:bg-[var(--torii-hover)] px-3 py-2 text-xs font-extrabold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <BookPlus className="h-3.5 w-3.5" />
          )}
          <span>{saving ? 'Saqlanmoqda...' : '+ Lugʻatga qoʻshish'}</span>
        </button>
      )}
    </div>
  );
}
