import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';
import {
  CheckCircle2,
  PenTool,
  Play,
  Plus,
  RotateCw,
  Volume2,
  X,
} from 'lucide-react-native';
import * as Speech from 'expo-speech';

import type { FlashcardStatus, UserKanjiItem } from '../../lib/api';
import { KanjiDrawingCanvas } from './KanjiDrawingCanvas';
import { KanjiStrokeAnimator } from './KanjiStrokeAnimator';

type KanjiDetailModalProps = {
  kanji: UserKanjiItem | null;
  visible: boolean;
  onClose: () => void;
  onToggleFlashcard: (kanji: UserKanjiItem, status: FlashcardStatus) => void;
};

export function KanjiDetailModal({
  kanji,
  visible,
  onClose,
  onToggleFlashcard,
}: KanjiDetailModalProps) {
  const isDark = useColorScheme() === 'dark';
  const [activeTab, setActiveTab] = useState<'ANIMATION' | 'DRAWING'>('ANIMATION');
  const [isDrawing, setIsDrawing] = useState(false);

  if (!kanji) return null;

  const speak = (text: string) => {
    void Speech.stop();
    Speech.speak(text, { language: 'ja-JP', rate: 0.85 });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/55">
        <View className="max-h-[90%] rounded-t-[32px] border-t border-[#e4e7ec] bg-[#f6f7fb] pb-6 dark:border-[#233048] dark:bg-[#0d1421]">
          {/* Header */}
          <View className="flex-row items-center justify-between border-b border-[#e4e7ec] px-5 py-4 dark:border-[#233048]">
            <View className="flex-1 flex-row items-center gap-3">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-[#FF5A1F]/12">
                <Text className="text-[26px] font-black text-[#FF5A1F]">{kanji.character}</Text>
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-2">
                  <Text
                    numberOfLines={1}
                    className="shrink text-[17px] font-black text-[#101828] dark:text-[#f5f7fc]">
                    {kanji.meaningUz}
                  </Text>
                  <View className="rounded-md bg-[#FF5A1F]/15 px-1.5 py-0.5">
                    <Text className="text-[10px] font-extrabold text-[#FF5A1F]">
                      {kanji.courseLevel}
                    </Text>
                  </View>
                </View>
                <Text className="mt-0.5 text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
                  {kanji.strokeCount} chiziq · Radikal: {kanji.radical}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={() =>
                  onToggleFlashcard(
                    kanji,
                    kanji.flashcardStatus === 'MASTERED'
                      ? 'LEARNING'
                      : kanji.flashcardStatus === 'LEARNING'
                        ? 'MASTERED'
                        : 'LEARNING'
                  )
                }
                className={`flex-row items-center gap-1 rounded-xl px-3 py-2 ${
                  kanji.flashcardStatus === 'MASTERED'
                    ? 'bg-emerald-500/15'
                    : kanji.flashcardStatus === 'LEARNING'
                      ? 'bg-amber-500/15'
                      : 'bg-[#FF5A1F]'
                }`}>
                {kanji.flashcardStatus === 'MASTERED' ? (
                  <CheckCircle2 color="#10b981" size={14} />
                ) : kanji.flashcardStatus === 'LEARNING' ? (
                  <RotateCw color="#f59e0b" size={14} />
                ) : (
                  <Plus color="#ffffff" size={14} />
                )}
                <Text
                  className={`text-[11.5px] font-bold ${
                    kanji.flashcardStatus === 'MASTERED'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : kanji.flashcardStatus === 'LEARNING'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-white'
                  }`}>
                  {kanji.flashcardStatus === 'MASTERED'
                    ? 'Yodlandi'
                    : kanji.flashcardStatus === 'LEARNING'
                      ? 'Yodlanmoqda'
                      : 'Saqlash'}
                </Text>
              </Pressable>

              <Pressable
                accessibilityLabel="Yopish"
                onPress={onClose}
                className="h-9 w-9 items-center justify-center rounded-full border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
                <X color={isDark ? '#f5f7fc' : '#101828'} size={17} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            scrollEnabled={!isDrawing}
            contentContainerStyle={{ padding: 20, gap: 16 }}
            showsVerticalScrollIndicator={false}>
            {/* Mode Tabs */}
            <View className="flex-row rounded-2xl border border-[#e4e7ec] bg-white p-1 dark:border-[#233048] dark:bg-[#151e2e]">
              <Pressable
                onPress={() => setActiveTab('ANIMATION')}
                className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-2.5 ${
                  activeTab === 'ANIMATION' ? 'bg-[#FF5A1F]' : ''
                }`}>
                <Play color={activeTab === 'ANIMATION' ? '#ffffff' : '#667085'} size={14} />
                <Text
                  className={`text-[12.5px] font-bold ${
                    activeTab === 'ANIMATION' ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
                  }`}>
                  Chizish tartibi
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setActiveTab('DRAWING')}
                className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-2.5 ${
                  activeTab === 'DRAWING' ? 'bg-[#FF5A1F]' : ''
                }`}>
                <PenTool color={activeTab === 'DRAWING' ? '#ffffff' : '#667085'} size={14} />
                <Text
                  className={`text-[12.5px] font-bold ${
                    activeTab === 'DRAWING' ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
                  }`}>
                  Yozib koʻrish
                </Text>
              </Pressable>
            </View>

            {activeTab === 'ANIMATION' ? (
              <KanjiStrokeAnimator key={kanji.character} character={kanji.character} />
            ) : (
              <KanjiDrawingCanvas
                key={`draw-${kanji.character}`}
                character={kanji.character}
                onDrawingChange={setIsDrawing}
              />
            )}

            {/* Onyomi & Kunyomi */}
            <View className="flex-row gap-2.5">
              <Pressable
                onPress={() => kanji.onyomi && speak(kanji.onyomi)}
                className="flex-1 rounded-2xl border border-[#e4e7ec] bg-white p-3.5 dark:border-[#233048] dark:bg-[#151e2e]">
                <View className="flex-row items-center justify-between">
                  <Text className="text-[11px] font-bold uppercase text-[#667085] dark:text-[#a2aec4]">
                    Onyomi
                  </Text>
                  <Volume2 color="#FF5A1F" size={14} />
                </View>
                <Text className="mt-1 text-[14px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  {kanji.onyomi || '—'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => kanji.kunyomi && speak(kanji.kunyomi)}
                className="flex-1 rounded-2xl border border-[#e4e7ec] bg-white p-3.5 dark:border-[#233048] dark:bg-[#151e2e]">
                <View className="flex-row items-center justify-between">
                  <Text className="text-[11px] font-bold uppercase text-[#667085] dark:text-[#a2aec4]">
                    Kunyomi
                  </Text>
                  <Volume2 color="#38BDF8" size={14} />
                </View>
                <Text className="mt-1 text-[14px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  {kanji.kunyomi || '—'}
                </Text>
              </Pressable>
            </View>

            {/* Examples */}
            {kanji.examples?.length > 0 ? (
              <View className="gap-2 rounded-2xl border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
                <Text className="text-[12px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#a2aec4]">
                  Misol soʻzlar
                </Text>
                {kanji.examples.map((ex, idx) => (
                  <Pressable
                    key={`${ex.word}-${idx}`}
                    onPress={() => speak(ex.word)}
                    className="flex-row items-center justify-between rounded-xl bg-[#f6f7fb] px-3 py-2.5 dark:bg-[#1b263a]">
                    <View className="flex-1">
                      <Text className="text-[14.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                        {ex.word}{' '}
                        <Text className="text-[12px] font-normal text-[#667085] dark:text-[#a2aec4]">
                          ({ex.reading})
                        </Text>
                      </Text>
                      <Text className="mt-0.5 text-[12px] text-[#475467] dark:text-[#c5cfdf]">
                        {ex.meaning}
                      </Text>
                    </View>
                    <Volume2 color="#FF5A1F" size={15} />
                  </Pressable>
                ))}
              </View>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
