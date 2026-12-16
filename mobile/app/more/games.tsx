import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Gamepad2, Volume2, VolumeX } from 'lucide-react-native';

import { AppHeader } from '../../components/AppHeader';
import { KanaSprintGame } from '../../components/more/games/KanaSprintGame';
import { KanjiMatchGame } from '../../components/more/games/KanjiMatchGame';
import { KotobaRushGame } from '../../components/more/games/KotobaRushGame';
import {
  MoreLevelSelector,
  type MoreJlptLevel,
} from '../../components/more/MoreLevelSelector';
import { profileApi } from '../../lib/api';
import { useAuth } from '../../lib/auth';

type SelectedGame = 'speed' | 'kanji-match' | 'word-rush';

export default function GamesScreen() {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { authorizedRequest } = useAuth();

  const [selectedGame, setSelectedGame] = useState<SelectedGame>('speed');
  const [activeLevel, setActiveLevel] = useState<MoreJlptLevel>('N5');
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void authorizedRequest((t) => profileApi.getUserStats(t))
      .then((stats) => {
        if (cancelled) return;
        const lvl = stats?.activeCourse?.level || stats?.studyPlan?.targetLevel;
        if (
          lvl === 'BEGINNER' ||
          lvl === 'N5' ||
          lvl === 'N4' ||
          lvl === 'N3' ||
          lvl === 'N2' ||
          lvl === 'N1'
        ) {
          setActiveLevel(lvl);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authorizedRequest]);

  return (
    <View
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]"
      style={{ paddingTop: insets.top + 8 }}>
      <View className="px-4 pb-3">
        <AppHeader
          title="Mini Oʻyinlar"
          onBack={() => router.back()}
          right={
            <Pressable
              accessibilityLabel={soundEnabled ? 'Ovozni oʻchirish' : 'Ovozni yoqish'}
              onPress={() => setSoundEnabled((prev) => !prev)}
              className="h-10 w-10 items-center justify-center rounded-full border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
              {soundEnabled ? (
                <Volume2 color="#22c55e" size={17} />
              ) : (
                <VolumeX color={isDark ? '#a2aec4' : '#667085'} size={17} />
              )}
            </Pressable>
          }
        />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 32, gap: 14 }}
        showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center gap-3 rounded-[22px] border border-emerald-500/25 bg-white p-4 dark:border-emerald-500/30 dark:bg-[#151e2e]">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15">
            <Gamepad2 color="#22c55e" size={20} />
          </View>
          <View className="flex-1">
            <Text className="text-[15px] font-black text-[#101828] dark:text-[#f5f7fc]">
              Oʻyin orqali tez yodlang
            </Text>
            <Text className="text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
              Kana, Kanji va Kotoba reaksiyangizni charxlang
            </Text>
          </View>
        </View>

        <MoreLevelSelector
          value={activeLevel}
          onChange={(lvl) => {
            if (lvl !== 'ALL') setActiveLevel(lvl);
          }}
        />

        {/* Game Switcher */}
        <View className="flex-row rounded-2xl border border-[#e4e7ec] bg-white p-1 dark:border-[#233048] dark:bg-[#151e2e]">
          {(
            [
              { key: 'speed', label: 'Kana Sprint' },
              { key: 'kanji-match', label: 'Kanji Match' },
              { key: 'word-rush', label: 'Kotoba Rush' },
            ] as const
          ).map((g) => {
            const active = selectedGame === g.key;
            return (
              <Pressable
                key={g.key}
                onPress={() => setSelectedGame(g.key)}
                className={`flex-1 items-center rounded-xl py-2.5 ${
                  active ? 'bg-[#FF5A1F]' : ''
                }`}>
                <Text
                  numberOfLines={1}
                  className={`text-[12px] font-bold ${
                    active ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
                  }`}>
                  {g.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {selectedGame === 'speed' ? (
          <KanaSprintGame soundEnabled={soundEnabled} />
        ) : selectedGame === 'kanji-match' ? (
          <KanjiMatchGame
            key={`match-${activeLevel}`}
            level={activeLevel}
            soundEnabled={soundEnabled}
          />
        ) : (
          <KotobaRushGame
            key={`rush-${activeLevel}`}
            level={activeLevel}
            soundEnabled={soundEnabled}
          />
        )}
      </ScrollView>
    </View>
  );
}
