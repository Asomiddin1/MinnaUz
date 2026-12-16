import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Check, ChevronDown, MapPin, X } from 'lucide-react-native';

import {
  JLPT_LEVELS,
  LEVEL_HERO_META,
  getLevelDisplayShort,
  type JlptLevel,
} from '../../lib/curriculum';

const fallbackAvatar = require('../../assets/images/home/avatar.png');

type HomeHeaderProps = {
  avatarUrl?: string | null;
  userName?: string | null;
  activeLevel: JlptLevel;
  coins: number;
  onSelectLevel: (level: JlptLevel) => void;
};

export function HomeHeader({
  avatarUrl,
  userName,
  activeLevel,
  coins,
  onSelectLevel,
}: HomeHeaderProps) {
  const isDark = useColorScheme() === 'dark';
  const [levelModalOpen, setLevelModalOpen] = useState(false);
  const firstName = userName?.trim().split(/\s+/)[0] || 'User';

  return (
    <>
      <View className="flex-row items-center justify-between gap-2.5">
        <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Profil"
            hitSlop={4}
            onPress={() => router.push('/profile')}
            className="overflow-hidden rounded-full border border-[#e4e7ec] bg-white active:opacity-80 dark:border-[#233048] dark:bg-[#151e2e]">
            <Image
              source={avatarUrl ? { uri: avatarUrl } : fallbackAvatar}
              className="h-[42px] w-[42px] rounded-full"
              resizeMode="cover"
            />
          </Pressable>

          <View className="min-w-0 flex-1">
            <Text className="text-[11px] font-medium text-[#667085] dark:text-[#a2aec4]">
              こんにちは
            </Text>
            <Text
              numberOfLines={1}
              className="text-[16px] font-bold leading-5 text-[#101828] dark:text-[#f5f7fc]">
              {firstName}
            </Text>
          </View>
        </View>

        <View className="shrink-0 flex-row items-center gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Darajani tanlash"
            onPress={() => setLevelModalOpen(true)}
            className="flex-row items-center gap-1 rounded-full border border-[#e4e7ec] bg-white px-3 py-2 active:opacity-80 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="text-[12.5px] font-extrabold text-[#FF5A1F]">
              {getLevelDisplayShort(activeLevel)}
            </Text>
            <ChevronDown color="#FF5A1F" size={14} />
          </Pressable>

          <View className="flex-row items-center gap-1.5 rounded-full border border-[#e4e7ec] bg-white px-3 py-2 dark:border-[#233048] dark:bg-[#151e2e]">
            <LinearGradient
              colors={['#fff0a3', '#e6a53a']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ height: 17, width: 17, borderRadius: 8.5 }}
            />
            <Text className="text-[13.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
              {coins.toLocaleString()}
            </Text>
          </View>
        </View>
      </View>

      <Modal
        visible={levelModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLevelModalOpen(false)}>
        <View className="flex-1 justify-end bg-black/55">
          <Pressable className="flex-1" onPress={() => setLevelModalOpen(false)} />

          <View className="max-h-[75%] rounded-t-[30px] border-t border-[#e4e7ec] bg-white px-5 pb-8 pt-5 dark:border-[#233048] dark:bg-[#151e2e]">
            <View className="flex-row items-center justify-between pb-3">
              <View>
                <Text className="text-[17px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                  Oʻrganish darajasi
                </Text>
                <Text className="mt-0.5 text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
                  Alifbo va JLPT kurslari
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Yopish"
                onPress={() => setLevelModalOpen(false)}
                className="h-8 w-8 items-center justify-center rounded-full border border-[#e4e7ec] bg-[#f9fafb] active:opacity-70 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                <X color={isDark ? '#c5cfdf' : '#475467'} size={16} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {JLPT_LEVELS.map((lvl) => {
                const meta = LEVEL_HERO_META[lvl];
                const selected = lvl === activeLevel;

                return (
                  <Pressable
                    key={lvl}
                    accessibilityRole="button"
                    onPress={() => {
                      onSelectLevel(lvl);
                      setLevelModalOpen(false);
                    }}
                    className={`flex-row items-center justify-between rounded-2xl border px-3.5 py-3 active:opacity-85 ${
                      selected
                        ? 'border-[#FF5A1F]/40 bg-[#FF5A1F]/10'
                        : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                    }`}>
                    <View className="min-w-0 flex-1 flex-row items-center gap-3">
                      <View
                        className={`items-center justify-center rounded-xl px-2.5 py-1.5 ${
                          selected ? 'bg-[#FF5A1F]' : 'bg-[#FF5A1F]/12'
                        }`}>
                        <Text
                          className={`text-[11px] font-extrabold ${
                            selected ? 'text-white' : 'text-[#FF5A1F]'
                          }`}>
                          {getLevelDisplayShort(lvl)}
                        </Text>
                      </View>
                      <View className="min-w-0 flex-1">
                        <Text
                          numberOfLines={1}
                          className="text-[13.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                          {meta.bookName}
                        </Text>
                        <View className="mt-0.5 flex-row items-center gap-1">
                          <MapPin color="#FF5A1F" size={11} />
                          <Text
                            numberOfLines={1}
                            className="text-[11px] text-[#667085] dark:text-[#a2aec4]">
                            {meta.regionName}
                          </Text>
                        </View>
                      </View>
                    </View>
                    {selected ? <Check color="#FF5A1F" size={18} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}
