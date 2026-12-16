import * as React from 'react';
import { Pressable, Text, View, useColorScheme } from 'react-native';

import type { SubtitleLanguage } from '../../lib/api';
import { parseFuriganaSegments, stripFurigana } from '../../lib/furigana';
import { tokenizeCueWords, type SubtitleWordToken } from '../../lib/subtitle-word-sync';

type FuriganaTextProps = {
  text: string;
  furiganaText?: string | null;
  showFurigana?: boolean;
  lang?: SubtitleLanguage;
  wordTokens?: SubtitleWordToken[];
  activeWordIndex?: number;
  highlightWords?: boolean;
  interactiveWords?: boolean;
  onWordPress?: (word: string, reading?: string) => void;
  fontSize?: number;
  readingSize?: number;
  textColor?: string;
  readingColor?: string;
  activeWordTextColor?: string;
  underlineColor?: string;
  savedWordsSet?: Set<string>;
  selectedWord?: string | null;
  align?: 'left' | 'center';
};

function FuriganaTextInner({
  text,
  furiganaText,
  showFurigana = true,
  lang = 'JA',
  wordTokens,
  activeWordIndex = -1,
  highlightWords = false,
  interactiveWords = false,
  onWordPress,
  fontSize = 15,
  readingSize = 9,
  textColor,
  readingColor,
  activeWordTextColor = '#FF5A1F',
  underlineColor = '#FF5A1F',
  savedWordsSet,
  selectedWord,
  align = 'left',
}: FuriganaTextProps) {
  const isDark = useColorScheme() === 'dark';
  const defaultTextColor = textColor ?? (isDark ? '#f5f7fc' : '#101828');
  const defaultReadingColor = readingColor ?? (isDark ? '#98a2b3' : '#667085');

  const tokens = React.useMemo<SubtitleWordToken[]>(() => {
    if (wordTokens && wordTokens.length > 0) return wordTokens;
    if (!interactiveWords && !highlightWords) {
      return [];
    }
    return tokenizeCueWords(text, lang === 'JA' ? furiganaText : undefined, lang);
  }, [wordTokens, text, furiganaText, lang, interactiveWords, highlightWords]);

  const segments = React.useMemo(() => {
    if (tokens.length > 0) return [];
    if (!showFurigana) return [];
    const source = furiganaText?.trim() || text;
    return parseFuriganaSegments(source || '');
  }, [tokens.length, showFurigana, furiganaText, text]);

  const justifyClass = align === 'center' ? 'justify-center' : 'justify-start';
  const textAlignStyle = align === 'center' ? 'center' : 'left';

  if (tokens.length === 0) {
    if (!showFurigana) {
      const plain = text || stripFurigana(furiganaText || '');
      return (
        <Text
          style={{
            color: defaultTextColor,
            fontSize,
            lineHeight: Math.round(fontSize * 1.45),
            fontWeight: '700',
            textAlign: textAlignStyle,
          }}>
          {plain}
        </Text>
      );
    }

    return (
      <View className={`flex-row flex-wrap items-end ${justifyClass}`}>
        {segments.map((seg, idx) => (
          <View key={`${idx}-${seg.base}`} className="items-center justify-end">
            {showFurigana && seg.reading ? (
              <Text
                style={{
                  color: defaultReadingColor,
                  fontSize: readingSize,
                  lineHeight: readingSize + 2,
                }}>
                {seg.reading}
              </Text>
            ) : null}
            <Text
              style={{
                color: defaultTextColor,
                fontSize,
                lineHeight: Math.round(fontSize * 1.38),
                fontWeight: '700',
              }}>
              {seg.base}
            </Text>
          </View>
        ))}
      </View>
    );
  }

  return (
    <View className={`flex-row flex-wrap items-end gap-y-0.5 ${justifyClass}`}>
      {tokens.map((tok, idx) => {
        if (!tok.isSpeakable) {
          return (
            <View key={tok.id} style={{ paddingBottom: 3 }}>
              <Text
                style={{
                  color: defaultTextColor,
                  fontSize,
                  lineHeight: Math.round(fontSize * 1.32),
                  fontWeight: '700',
                }}>
                {tok.surfaceText}
              </Text>
            </View>
          );
        }

        const isActive = highlightWords && idx === activeWordIndex;
        const cleanSurface = tok.surfaceText.trim();
        const isSaved = Boolean(
          interactiveWords && savedWordsSet && cleanSurface && savedWordsSet.has(cleanSurface)
        );
        const isSelected = Boolean(
          interactiveWords && selectedWord && cleanSurface === selectedWord.trim()
        );
        const hasAnyReading = tok.segments.some((s) => Boolean(s.reading));
        const wordReading = hasAnyReading
          ? tok.segments
              .map((s) => s.reading || s.base)
              .join('')
              .trim()
          : undefined;

        const wordColor = isSelected
          ? '#FF5A1F'
          : isActive
            ? activeWordTextColor
            : defaultTextColor;

        const content = (
          <View className="items-stretch justify-end" style={{ paddingBottom: 3 }}>
            <View className="flex-row items-end justify-center">
              {tok.segments.map((seg, sIdx) => (
                <View key={`${tok.id}-${sIdx}`} className="items-center justify-end">
                  {showFurigana && seg.reading ? (
                    <Text
                      style={{
                        color: isActive ? wordColor : defaultReadingColor,
                        fontSize: readingSize,
                        lineHeight: readingSize + 2,
                        opacity: isActive ? 0.95 : 0.9,
                      }}>
                      {seg.reading}
                    </Text>
                  ) : null}
                  <Text
                    style={{
                      color: wordColor,
                      fontSize,
                      lineHeight: Math.round(fontSize * 1.32),
                      fontWeight: '700',
                    }}>
                    {seg.base}
                  </Text>
                </View>
              ))}
            </View>

            {/* Word-by-word active underline bar (matching Web FuriganaText) */}
            {isActive ? (
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: 2.5,
                  borderRadius: 999,
                  backgroundColor: underlineColor,
                }}
              />
            ) : isSaved && !isSelected ? (
              <View
                style={{
                  position: 'absolute',
                  left: 1,
                  right: 1,
                  bottom: 0,
                  borderBottomWidth: 1.5,
                  borderStyle: 'dotted',
                  borderBottomColor: '#34d399',
                }}
              />
            ) : null}
          </View>
        );

        if (!interactiveWords || !onWordPress) {
          return (
            <View key={tok.id} style={{ paddingHorizontal: 1 }}>
              {content}
            </View>
          );
        }

        return (
          <Pressable
            key={tok.id}
            accessibilityRole="button"
            onPress={() => onWordPress(cleanSurface, wordReading)}
            style={({ pressed }) => ({
              borderRadius: 4,
              paddingHorizontal: 1,
              backgroundColor: isSelected
                ? 'rgba(255, 90, 31, 0.24)'
                : pressed
                  ? 'rgba(255, 90, 31, 0.18)'
                  : 'transparent',
            })}>
            {content}
          </Pressable>
        );
      })}
    </View>
  );
}

export const FuriganaText = React.memo(FuriganaTextInner);
