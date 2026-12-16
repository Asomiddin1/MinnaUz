'use client';

import * as React from 'react';
import type { SubtitleLanguage } from '@/lib/api';
import { parseFuriganaSegments, stripFurigana, type FuriganaSegment } from '@/lib/furigana';
import { tokenizeCueWords, type SubtitleWordToken } from '@/lib/subtitle-word-sync';

export interface InteractiveWordTriggerPayload {
  word: string;
  reading?: string;
  anchorRect: DOMRect;
}

function renderSegments(segments: FuriganaSegment[], showFurigana: boolean) {
  return segments.map((seg, idx) =>
    showFurigana && seg.reading ? (
      <ruby key={idx} className="ruby-align-center">
        {seg.base}
        <rp>(</rp>
        <rt className="text-[0.55em] font-medium tracking-normal opacity-90 select-none">
          {seg.reading}
        </rt>
        <rp>)</rp>
      </ruby>
    ) : (
      <React.Fragment key={idx}>{seg.base}</React.Fragment>
    ),
  );
}

function extractTokenReading(segments: FuriganaSegment[]): string | undefined {
  const hasReading = segments.some((seg) => Boolean(seg.reading));
  if (!hasReading) return undefined;
  return segments.map((seg) => seg.reading || seg.base).join('').trim() || undefined;
}

export function FuriganaText({
  text,
  furiganaText,
  showFurigana = true,
  className = '',
  wordTokens,
  activeWordIndex = -1,
  highlightWords = false,
  activeWordClassName = 'text-amber-200',
  underlineClassName = 'bg-[var(--torii)]',
  interactiveWords = false,
  wordLanguage = 'JA',
  savedWords,
  selectedWord,
  onWordHover,
  onWordHoverEnd,
  onWordClick,
}: {
  text: string;
  furiganaText?: string | null;
  showFurigana?: boolean;
  className?: string;
  wordTokens?: SubtitleWordToken[];
  activeWordIndex?: number;
  highlightWords?: boolean;
  activeWordClassName?: string;
  underlineClassName?: string;
  interactiveWords?: boolean;
  wordLanguage?: SubtitleLanguage;
  savedWords?: Set<string>;
  selectedWord?: string | null;
  onWordHover?: (payload: InteractiveWordTriggerPayload) => void;
  onWordHoverEnd?: () => void;
  onWordClick?: (payload: InteractiveWordTriggerPayload) => void;
}) {
  const computedTokens = React.useMemo(() => {
    if (wordTokens && wordTokens.length > 0) return wordTokens;
    if (!interactiveWords) return [];
    return tokenizeCueWords(text, furiganaText, wordLanguage);
  }, [wordTokens, interactiveWords, text, furiganaText, wordLanguage]);

  const useTokens = (highlightWords || interactiveWords) && computedTokens.length > 0;

  if (useTokens) {
    return (
      <span className={className}>
        {computedTokens.map((tok, idx) => {
          if (!tok.isSpeakable) {
            return <React.Fragment key={tok.id}>{tok.surfaceText}</React.Fragment>;
          }

          const isActive = highlightWords && idx === activeWordIndex;
          const isSaved = interactiveWords && Boolean(savedWords?.has(tok.surfaceText));
          const isSelected = interactiveWords && selectedWord === tok.surfaceText;
          const reading = interactiveWords ? extractTokenReading(tok.segments) : undefined;

          return (
            <span
              key={tok.id}
              data-word-token={tok.surfaceText}
              data-active-word={isActive ? 'true' : undefined}
              onMouseEnter={
                interactiveWords && onWordHover
                  ? (e) => {
                      onWordHover({
                        word: tok.surfaceText,
                        reading,
                        anchorRect: e.currentTarget.getBoundingClientRect(),
                      });
                    }
                  : undefined
              }
              onMouseLeave={interactiveWords ? onWordHoverEnd : undefined}
              onClick={
                interactiveWords && onWordClick
                  ? (e) => {
                      e.stopPropagation();
                      onWordClick({
                        word: tok.surfaceText,
                        reading,
                        anchorRect: e.currentTarget.getBoundingClientRect(),
                      });
                    }
                  : undefined
              }
              className={`relative inline-block pb-[3px] transition-colors duration-100 ${
                interactiveWords
                  ? 'rounded-sm px-[1px] cursor-pointer hover:bg-[var(--torii)]/20 hover:text-[var(--torii)]'
                  : ''
              } ${isSelected ? 'bg-[var(--torii)]/25 text-[var(--torii)]' : ''} ${
                isSaved && !isActive && !isSelected
                  ? 'decoration-emerald-400/75 underline decoration-dotted underline-offset-4'
                  : ''
              } ${isActive ? activeWordClassName : ''}`}
            >
              {renderSegments(tok.segments, showFurigana)}
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] rounded-full ${underlineClassName}`}
                />
              )}
            </span>
          );
        })}
      </span>
    );
  }

  const source = furiganaText?.trim() || text;

  if (!showFurigana) {
    return <span className={className}>{text || stripFurigana(source)}</span>;
  }

  const segments = parseFuriganaSegments(source);
  if (segments.length === 0) {
    return <span className={className}>{text}</span>;
  }

  return <span className={className}>{renderSegments(segments, true)}</span>;
}
