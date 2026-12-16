import { useState, type ReactNode } from 'react';
import { Image, Pressable, ScrollView, Switch, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import {
  Bell,
  ChevronRight,
  CircleQuestionMark,
  Download,
  Gift,
  GraduationCap,
  Languages,
  Target,
  Volume2,
} from 'lucide-react-native';

import { AppHeader } from '../components/AppHeader';

const foxMascot = require('../assets/images/home/fox-mascot.png');

type SettingRowProps = {
  icon: LucideIcon;
  label: string;
  value?: string;
  right?: ReactNode;
  onPress?: () => void;
  last?: boolean;
};

function SettingRow({ icon: Icon, label, value, right, onPress, last }: SettingRowProps) {
  const isDark = useColorScheme() === 'dark';

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={!onPress}
        onPress={onPress}
        className="h-[55px] flex-row items-center px-4 active:opacity-70">
        <Icon color={isDark ? '#a2aec4' : '#667085'} size={17} />
        <Text className="ml-3 flex-1 text-[13.5px] font-medium text-[#101828] dark:text-[#f5f7fc]">
          {label}
        </Text>

        {value ? (
          <Text className="mr-1 text-[11.5px] font-medium text-[#667085] dark:text-[#a2aec4]">
            {value}
          </Text>
        ) : null}

        {right ?? (onPress ? <ChevronRight color="#98a2b3" size={15} /> : null)}
      </Pressable>

      {last ? null : <View className="ml-[46px] mr-4 h-px bg-[#e4e7ec] dark:bg-[#233048]" />}
    </>
  );
}

export default function SettingsScreen() {
  const isDark = useColorScheme() === 'dark';

  const [notifications, setNotifications] = useState(true);
  const [sound, setSound] = useState(true);

  const switchColors = {
    track: { false: isDark ? '#2c3b55' : '#d0d5dd', true: '#ff5b28' },
    thumb: '#ffffff',
  };

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 8,
          paddingBottom: 32,
        }}
        showsVerticalScrollIndicator={false}>
        <AppHeader title="Sozlamalar" onBack={goBack} />

        {/* Premium */}
        <LinearGradient
          colors={['#c99a2e', '#8a6411']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            marginTop: 16,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: '#e0b648',
            paddingHorizontal: 16,
            paddingVertical: 15,
            overflow: 'hidden',
          }}>
          <View className="max-w-[68%]">
            <Text className="text-[15px] font-extrabold text-[#fff6dd]">Premium faol</Text>
            <Text className="mt-0.5 text-[11px] font-medium text-[#f6e7b8]">28 kun qoldi</Text>

            <View className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/25">
              <View className="h-full w-[62%] rounded-full bg-[#fff3c4]" />
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => {}}
              className="mt-3 self-start overflow-hidden rounded-full active:opacity-80">
              <LinearGradient
                colors={['#fff6d0', '#f2ce72']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ paddingHorizontal: 20, paddingVertical: 8, borderRadius: 999 }}>
                <Text className="text-[11px] font-bold text-[#4a3200]">Uzaytirish</Text>
              </LinearGradient>
            </Pressable>
          </View>

          <Image
            source={foxMascot}
            className="absolute -bottom-2 right-1 h-[122px] w-[82px]"
            resizeMode="contain"
          />
        </LinearGradient>

        {/* Hisob */}
        <Text className="mb-2 mt-5 text-[10px] font-bold uppercase tracking-widest text-[#667085] dark:text-[#a2aec4]">
          Hisob
        </Text>
        <View className="overflow-hidden rounded-[20px] border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
          <SettingRow icon={Languages} label="Til" value="Oʻzbekcha" onPress={() => {}} />
          <SettingRow icon={GraduationCap} label="Daraja" value="N5" onPress={() => {}} />
          <SettingRow icon={Target} label="Kunlik maqsad" value="15 daq" onPress={() => {}} last />
        </View>

        {/* Ilova */}
        <Text className="mb-2 mt-5 text-[10px] font-bold uppercase tracking-widest text-[#667085] dark:text-[#a2aec4]">
          Ilova
        </Text>
        <View className="overflow-hidden rounded-[20px] border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
          <SettingRow
            icon={Bell}
            label="Bildirishnomalar"
            onPress={() => setNotifications((current) => !current)}
            right={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={switchColors.track}
                thumbColor={switchColors.thumb}
                ios_backgroundColor={switchColors.track.false}
                style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
              />
            }
          />
          <SettingRow
            icon={Volume2}
            label="Ovoz va tebranish"
            onPress={() => setSound((current) => !current)}
            right={
              <Switch
                value={sound}
                onValueChange={setSound}
                trackColor={switchColors.track}
                thumbColor={switchColors.thumb}
                ios_backgroundColor={switchColors.track.false}
                style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
              />
            }
          />
          <SettingRow
            icon={Download}
            label="Offline darslar"
            value="120 MB"
            onPress={() => {}}
            last
          />
        </View>

        {/* Boshqa */}
        <Text className="mb-2 mt-5 text-[10px] font-bold uppercase tracking-widest text-[#667085] dark:text-[#a2aec4]">
          Boshqa
        </Text>
        <View className="overflow-hidden rounded-[20px] border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
          <SettingRow
            icon={Gift}
            label="Doʻstni taklif qilish"
            onPress={() => {}}
            right={
              <View className="flex-row items-center gap-1">
                <View style={{ height: 15, width: 15, borderRadius: 7.5, overflow: 'hidden' }}>
                  <LinearGradient
                    colors={['#ffe08a', '#e6a53a']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ flex: 1 }}
                  />
                  <View className="absolute left-1 top-1 h-[3px] w-[3px] rounded-full bg-white/70" />
                </View>
                <Text className="text-[11.5px] font-bold text-[#e6a53a]">+100</Text>
              </View>
            }
          />
          <SettingRow icon={CircleQuestionMark} label="Yordam" onPress={() => {}} last />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
