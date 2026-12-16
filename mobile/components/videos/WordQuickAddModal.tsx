import * as React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { BookPlus, Check, Edit3, Sparkles, Trash2, Volume2, X } from 'lucide-react-native';

import type { PersonalVocabularyItem, PersonalWordLookupResponse } from '../../lib/api';
import { playJapaneseAudio } from '../../lib/speech';

export interface WordModalTarget {
  word: string;
  reading?: string;
  sentence?: string;
  translationHint?: string;
  cueTimestamp?: number;
}

type WordQuickAddModalProps = {
  target: WordModalTarget | null;
  lookupResult: PersonalWordLookupResponse | null;
  lookupLoading: boolean;
  lookupError: string | null;
  savedItem: PersonalVocabularyItem | null;
  saving: boolean;
  isAuthenticated: boolean;
  onClose: () => void;
  onSaveWord: (customMeaningUz?: string) => void;
  onDeleteWord: (id: string) => void;
};

export function WordQuickAddModal({
  target,
  lookupResult,
  lookupLoading,
  lookupError,
  savedItem,
  saving,
  isAuthenticated,
  onClose,
  onSaveWord,
  onDeleteWord,
}: WordQuickAddModalProps) {
  const isDark = useColorScheme() === 'dark';
  const [editingWordKey, setEditingWordKey] = React.useState<string | null>(null);
  const [customMeaning, setCustomMeaning] = React.useState('');

  if (!target) return null;

  const targetKey = `${target.word}::${target.sentence || ''}`;
  const editingMeaning = editingWordKey === targetKey;
  const displayReading = lookupResult?.reading || savedItem?.reading || target.reading || '';
  const displayBaseForm =
    lookupResult?.baseForm && lookupResult.baseForm !== target.word
      ? lookupResult.baseForm
      : savedItem?.baseForm && savedItem.baseForm !== target.word
        ? savedItem.baseForm
        : null;
  const displayMeaning = savedItem?.meaningUz || lookupResult?.meaningUz || '';
  const displayPos = lookupResult?.partOfSpeech || savedItem?.partOfSpeech || '';
  const displayRomaji = lookupResult?.romaji || savedItem?.romaji || '';

  return (
    <Modal visible={Boolean(target)} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-end bg-black/50">
        <Pressable className="flex-1" onPress={onClose} />

        <View className="rounded-t-[28px] border-t border-[#e4e7ec] bg-white px-5 pb-8 pt-4 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="mb-3 h-1 w-10 self-center rounded-full bg-[#d0d5dd] dark:bg-[#344054]" />

          {/* Header */}
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1">
              <View className="flex-row flex-wrap items-center gap-2">
                <Text className="text-[24px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                  {target.word}
                </Text>
                {displayReading && displayReading !== target.word ? (
                  <Text className="text-[14px] font-semibold text-[#667085] dark:text-[#98a2b3]">
                    [{displayReading}]
                  </Text>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Talaffuzni tinglash"
                  onPress={() => playJapaneseAudio(target.word)}
                  className="bg-[#FF5A1F]/12 h-8 w-8 items-center justify-center rounded-full">
                  <Volume2 color="#FF5A1F" size={16} />
                </Pressable>
                {displayPos ? (
                  <View className="bg-[#FF5A1F]/12 rounded-full px-2.5 py-0.5">
                    <Text className="text-[11px] font-bold text-[#FF5A1F]">{displayPos}</Text>
                  </View>
                ) : null}
              </View>

              {displayRomaji ? (
                <Text className="mt-1 font-mono text-[12px] text-[#667085] dark:text-[#98a2b3]">
                  {displayRomaji}
                </Text>
              ) : null}

              {displayBaseForm ? (
                <Text className="mt-0.5 text-[11px] font-semibold text-[#667085] dark:text-[#98a2b3]">
                  Asosiy shakl: <Text className="font-bold text-[#FF5A1F]">{displayBaseForm}</Text>
                </Text>
              ) : null}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yopish"
              onPress={onClose}
              className="h-8 w-8 items-center justify-center rounded-full bg-[#f2f4f7] dark:bg-[#1e293b]">
              <X color={isDark ? '#cbd5e1' : '#475467'} size={16} />
            </Pressable>
          </View>

          {/* Meaning / AI Lookup State */}
          <View className="mt-4 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-4 dark:border-[#233048] dark:bg-[#1b263a]">
            {lookupLoading && !displayMeaning ? (
              <View className="flex-row items-center gap-2.5 py-2">
                <ActivityIndicator color="#FF5A1F" size="small" />
                <Text className="text-[13px] font-medium text-[#667085] dark:text-[#98a2b3]">
                  Maʼnosi aniqlanmoqda...
                </Text>
              </View>
            ) : editingMeaning ? (
              <View className="gap-2">
                <Text className="text-[11px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#98a2b3]">
                  Oʻzbekcha maʼnosini kiriting
                </Text>
                <TextInput
                  value={customMeaning}
                  onChangeText={setCustomMeaning}
                  placeholder="Oʻzbekcha maʼnosini kiriting..."
                  placeholderTextColor={isDark ? '#64748b' : '#98a2b3'}
                  autoFocus
                  className="rounded-xl border border-[#d0d5dd] bg-white px-3 py-2.5 text-[14px] text-[#101828] dark:border-[#344054] dark:bg-[#0d1421] dark:text-[#f5f7fc]"
                />
                <View className="flex-row justify-end gap-2">
                  <Pressable
                    onPress={() => setEditingWordKey(null)}
                    className="rounded-xl bg-[#e4e7ec] px-3 py-1.5 dark:bg-[#27344a]">
                    <Text className="text-[12px] font-semibold text-[#344054] dark:text-[#e2e8f0]">
                      Bekor
                    </Text>
                  </Pressable>
                  <Pressable
                    disabled={saving}
                    onPress={() => {
                      const val = customMeaning.trim() || displayMeaning || target.word;
                      setEditingWordKey(null);
                      onSaveWord(val);
                    }}
                    className="rounded-xl bg-[#FF5A1F] px-3.5 py-1.5 disabled:opacity-50">
                    <Text className="text-[12px] font-bold text-white">Saqlash</Text>
                  </Pressable>
                </View>
              </View>
            ) : displayMeaning ? (
              <View className="gap-2">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1 gap-1">
                    <Text className="text-[16px] font-bold leading-6 text-[#101828] dark:text-[#f5f7fc]">
                      {displayMeaning}
                    </Text>
                    {lookupResult?.source === 'groq_ai' && !savedItem ? (
                      <View className="flex-row items-center gap-1">
                        <Sparkles color="#d97706" size={12} />
                        <Text className="text-[11px] font-semibold text-[#d97706] dark:text-[#fbbf24]">
                          AI kontekst tarjimasi
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {!savedItem ? (
                    <Pressable
                      onPress={() => {
                        setCustomMeaning(displayMeaning);
                        setEditingWordKey(targetKey);
                      }}
                      className="flex-row items-center gap-1 rounded-lg bg-[#e4e7ec]/70 px-2.5 py-1 dark:bg-[#27344a]">
                      <Edit3 color={isDark ? '#cbd5e1' : '#475467'} size={12} />
                      <Text className="text-[11px] font-semibold text-[#475467] dark:text-[#cbd5e1]">
                        Tahrirlash
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                {target.sentence ? (
                  <Text className="mt-1 border-t border-[#e4e7ec] pt-2 text-[12px] leading-5 text-[#667085] dark:border-[#2b3952] dark:text-[#98a2b3]">
                    Kontekst: {target.sentence}
                  </Text>
                ) : null}
              </View>
            ) : (
              <View className="gap-2">
                <Text className="text-[12px] font-medium text-[#667085] dark:text-[#98a2b3]">
                  {lookupError || 'Lugʻatga qoʻshishda maʼnosi avtomatik toʻldiriladi.'}
                </Text>
                {!savedItem ? (
                  <Pressable
                    onPress={() => {
                      setCustomMeaning('');
                      setEditingWordKey(targetKey);
                    }}
                    className="flex-row items-center gap-1.5 self-start rounded-lg bg-[#e4e7ec]/80 px-2.5 py-1.5 dark:bg-[#27344a]">
                    <Edit3 color={isDark ? '#cbd5e1' : '#344054'} size={12} />
                    <Text className="text-[11px] font-bold text-[#344054] dark:text-[#e2e8f0]">
                      Qoʻlda maʼno kiritish
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            )}
          </View>

          {/* Footer actions */}
          <View className="mt-4 flex-row items-center gap-2.5">
            {!isAuthenticated ? (
              <View className="flex-1 items-center rounded-2xl bg-[#101828] py-3.5 dark:bg-[#f5f7fc]">
                <Text className="text-[13px] font-extrabold text-white dark:text-[#0d1421]">
                  Lugʻatga qoʻshish uchun hisobingizga kiring
                </Text>
              </View>
            ) : savedItem ? (
              <>
                <View className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl border border-[#22C55E]/35 bg-[#22C55E]/15 py-3">
                  <Check color="#22C55E" size={16} />
                  <Text className="text-[13px] font-bold text-[#15803d] dark:text-[#22C55E]">
                    Mening lugʻatimda
                  </Text>
                </View>
                <Pressable
                  disabled={saving}
                  onPress={() => onDeleteWord(savedItem.id)}
                  className="flex-row items-center justify-center gap-1.5 rounded-2xl border border-[#ef4444]/35 bg-[#ef4444]/10 px-4 py-3 active:opacity-80 disabled:opacity-50">
                  {saving ? (
                    <ActivityIndicator color="#ef4444" size="small" />
                  ) : (
                    <>
                      <Trash2 color="#ef4444" size={16} />
                      <Text className="text-[13px] font-bold text-[#ef4444]">Oʻchirish</Text>
                    </>
                  )}
                </Pressable>
              </>
            ) : (
              <Pressable
                disabled={saving || lookupLoading}
                onPress={() => onSaveWord(customMeaning.trim() || undefined)}
                className={`flex-1 flex-row items-center justify-center gap-2 rounded-2xl py-3.5 ${
                  saving || lookupLoading ? 'bg-[#FF5A1F]/60' : 'bg-[#FF5A1F]'
                } active:opacity-90`}>
                {saving ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <BookPlus color="#ffffff" size={17} />
                )}
                <Text className="text-[14px] font-extrabold text-white">
                  {saving ? 'Saqlanmoqda...' : '+ Lugʻatga qoʻshish'}
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
