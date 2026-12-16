import * as React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import {
  Captions,
  CheckCircle2,
  Clock,
  Film,
  Headphones,
  Music,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Tv,
  X,
} from 'lucide-react-native';

import { getErrorMessage, videosApi, type MediaCategory, type MediaVideoItem } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { formatDurationBadge } from '../../lib/subtitle-sync';
import { extractYouTubeId } from '../../lib/video';

const CATEGORY_TABS: {
  key: 'ALL' | MediaCategory;
  label: string;
  Icon: typeof Tv;
}[] = [
  { key: 'ALL', label: 'Barchasi', Icon: Tv },
  { key: 'PODCAST', label: 'Podkastlar', Icon: Headphones },
  { key: 'ANIME', label: 'Animelar', Icon: Film },
  { key: 'SONG', label: 'Qoʻshiqlar', Icon: Music },
];

const LEVEL_FILTERS = ['ALL', 'BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1'] as const;

function getCategoryLabel(category: MediaCategory): string {
  switch (category) {
    case 'PODCAST':
      return 'Podkast';
    case 'ANIME':
      return 'Anime';
    case 'SONG':
      return 'Qoʻshiq';
  }
}

function getCategoryStyle(category: MediaCategory) {
  switch (category) {
    case 'PODCAST':
      return {
        bg: 'bg-[#3b82f6]/15',
        text: 'text-[#2563eb] dark:text-[#60a5fa]',
        iconColor: '#3b82f6',
      };
    case 'ANIME':
      return { bg: 'bg-[#FF5A1F]/15', text: 'text-[#FF5A1F]', iconColor: '#FF5A1F' };
    case 'SONG':
      return {
        bg: 'bg-[#ec4899]/15',
        text: 'text-[#db2777] dark:text-[#f472b6]',
        iconColor: '#ec4899',
      };
  }
}

function resolveVideoThumbnail(video: MediaVideoItem): string | null {
  if (video.thumbnailUrl?.trim()) return video.thumbnailUrl.trim();
  const ytId = extractYouTubeId(video.youtubeId) || extractYouTubeId(video.videoUrl);
  if (ytId) return `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
  return null;
}

export default function VideoScreen() {
  const isDark = useColorScheme() === 'dark';
  const { accessToken } = useAuth();

  const [videos, setVideos] = React.useState<MediaVideoItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [category, setCategory] = React.useState<'ALL' | MediaCategory>('ALL');
  const [levelFilter, setLevelFilter] = React.useState<string>('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');

  const loadVideos = React.useCallback(async () => {
    try {
      const list = await videosApi.getVideos(accessToken);
      setVideos(Array.isArray(list) ? list : []);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [accessToken]);

  React.useEffect(() => {
    let cancelled = false;
    videosApi
      .getVideos(accessToken)
      .then((list) => {
        if (cancelled) return;
        setVideos(Array.isArray(list) ? list : []);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const hasFocusedOnceRef = React.useRef(false);

  // Refresh progress badges cleanly when returning from Video Studio
  useFocusEffect(
    React.useCallback(() => {
      if (!hasFocusedOnceRef.current) {
        hasFocusedOnceRef.current = true;
        return;
      }
      void loadVideos();
    }, [loadVideos])
  );

  const categoryCounts = React.useMemo(() => {
    const counts: Record<'ALL' | MediaCategory, number> = {
      ALL: videos.length,
      PODCAST: 0,
      ANIME: 0,
      SONG: 0,
    };
    for (const v of videos) {
      counts[v.category] = (counts[v.category] || 0) + 1;
    }
    return counts;
  }, [videos]);

  const completedCount = React.useMemo(
    () => videos.filter((v) => Boolean(v.userProgress?.isCompleted)).length,
    [videos]
  );

  const filteredVideos = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return videos.filter((v) => {
      if (category !== 'ALL' && v.category !== category) return false;
      if (levelFilter !== 'ALL' && v.level !== levelFilter) return false;
      if (q) {
        const hay = `${v.title} ${v.japaneseTitle || ''} ${v.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [videos, category, levelFilter, searchQuery]);

  const renderVideoCard = ({ item }: { item: MediaVideoItem }) => {
    const thumb = resolveVideoThumbnail(item);
    const catStyle = getCategoryStyle(item.category);
    const progressPct = Math.min(
      100,
      Math.max(0, Math.round(item.userProgress?.progressPercent || 0))
    );
    const isCompleted = Boolean(item.userProgress?.isCompleted);

    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(`/video/${item.slug || item.id}`)}
        className="mb-4 overflow-hidden rounded-[24px] border border-[#e4e7ec] bg-white active:opacity-95 dark:border-[#233048] dark:bg-[#151e2e]">
        {/* Thumbnail */}
        <View className="relative aspect-video w-full bg-[#0d1421]">
          {thumb ? (
            <Image source={{ uri: thumb }} className="h-full w-full" resizeMode="cover" />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Tv color="#64748b" size={34} />
            </View>
          )}

          {/* Top badges */}
          <View className="absolute left-3 right-3 top-3 flex-row items-center justify-between">
            <View className="flex-row items-center gap-1.5">
              <View className="rounded-full bg-black/70 px-2.5 py-1">
                <Text className="text-[11px] font-bold text-white">
                  {getCategoryLabel(item.category)}
                </Text>
              </View>
              <View className="rounded-full bg-[#FF5A1F] px-2.5 py-1">
                <Text className="text-[11px] font-extrabold text-white">{item.level}</Text>
              </View>
            </View>

            {item.durationSeconds > 0 ? (
              <View className="flex-row items-center gap-1 rounded-full bg-black/75 px-2.5 py-1">
                <Clock color="#ffffff" size={11} />
                <Text className="text-[11px] font-bold text-white">
                  {formatDurationBadge(item.durationSeconds)}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Bottom-left subtitle languages pill */}
          {(item.availableLanguages || []).length > 0 ? (
            <View className="absolute bottom-3 left-3 flex-row items-center gap-1 rounded-full bg-black/75 px-2.5 py-1">
              <Captions color="#ffffff" size={11} />
              <Text className="text-[10px] font-bold text-white">
                {item.availableLanguages.join(' · ')}
              </Text>
            </View>
          ) : null}

          {/* Center play button */}
          <View className="absolute inset-0 items-center justify-center">
            <View className="h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/55">
              <Play color="#ffffff" size={20} fill="#ffffff" />
            </View>
          </View>

          {/* Bottom progress bar */}
          {progressPct > 0 ? (
            <View className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/40">
              <View
                style={{ width: `${progressPct}%` }}
                className={`h-full ${isCompleted ? 'bg-[#22C55E]' : 'bg-[#FF5A1F]'}`}
              />
            </View>
          ) : null}
        </View>

        {/* Body */}
        <View className="p-4">
          <View className="flex-row items-start justify-between gap-2">
            <View className="flex-1">
              <Text
                numberOfLines={2}
                className="text-[16px] font-extrabold leading-6 text-[#101828] dark:text-[#f5f7fc]">
                {item.title}
              </Text>
              {item.japaneseTitle ? (
                <Text numberOfLines={1} className="mt-0.5 text-[12px] font-semibold text-[#FF5A1F]">
                  {item.japaneseTitle}
                </Text>
              ) : null}
            </View>

            {isCompleted ? (
              <View className="flex-row items-center gap-1 rounded-full border border-[#22C55E]/35 bg-[#22C55E]/15 px-2.5 py-1">
                <CheckCircle2 color="#22C55E" size={12} />
                <Text className="text-[10px] font-bold text-[#15803d] dark:text-[#22C55E]">
                  Mashq qilindi
                </Text>
              </View>
            ) : progressPct > 0 ? (
              <View className={`rounded-full px-2.5 py-1 ${catStyle.bg}`}>
                <Text className={`text-[10px] font-bold ${catStyle.text}`}>{progressPct}%</Text>
              </View>
            ) : null}
          </View>

          {item.description ? (
            <Text
              numberOfLines={2}
              className="mt-2 text-[12px] leading-5 text-[#667085] dark:text-[#98a2b3]">
              {item.description}
            </Text>
          ) : null}

          {/* Meta row (matching Web footer) */}
          <View className="mt-3 flex-row items-center justify-between gap-2 border-t border-[#f2f4f7] pt-3 dark:border-[#233048]">
            <Text className="text-[11px] font-semibold text-[#667085] dark:text-[#98a2b3]">
              {item.cueCount} ta gap · Subtitr
            </Text>

            {item.userProgress?.shadowedCuesCount ? (
              <Text className="text-[11px] font-bold text-[#FF5A1F]">
                {item.userProgress.shadowedCuesCount} takror
              </Text>
            ) : item.vocabularyCount > 0 ? (
              <Text className="text-[11px] font-semibold text-[#344054] dark:text-[#cbd5e1]">
                {item.vocabularyCount} ta soʻz
              </Text>
            ) : null}
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]" edges={['top']}>
      <FlatList
        data={filteredVideos}
        keyExtractor={(item) => item.id}
        renderItem={renderVideoCard}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28, paddingTop: 12 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadVideos();
            }}
            tintColor="#FF5A1F"
          />
        }
        ListHeaderComponent={
          <View className="mb-4 gap-3.5">
            {/* Hero Header */}
            <View className="overflow-hidden rounded-[26px] border border-[#e4e7ec] bg-white p-5 dark:border-[#233048] dark:bg-[#151e2e]">
              <View className="flex-row items-center justify-between gap-3">
                <View className="flex-1">
                  <View className="flex-row items-center gap-1.5">
                    <Sparkles color="#FF5A1F" size={14} />
                    <Text className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF5A1F]">
                      Shadowing Studiyasi
                    </Text>
                  </View>
                  <Text className="mt-1 text-[22px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                    Video & Subtitrlar
                  </Text>
                  <Text className="mt-1 text-[12px] leading-5 text-[#667085] dark:text-[#98a2b3]">
                    Podkast, anime va qoʻshiqlar orqali sinxron subtitr, furigana va AI lugʻat bilan
                    yapon tilini mashq qiling.
                  </Text>
                </View>
              </View>

              <View className="mt-4 flex-row items-center gap-2.5">
                <View className="flex-1 rounded-2xl bg-[#f9fafb] px-3.5 py-2.5 dark:bg-[#1b263a]">
                  <Text className="text-[11px] font-semibold text-[#667085] dark:text-[#98a2b3]">
                    Jami videolar
                  </Text>
                  <Text className="mt-0.5 text-[18px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                    {videos.length}
                  </Text>
                </View>
                <View className="flex-1 rounded-2xl bg-[#22C55E]/10 px-3.5 py-2.5">
                  <Text className="text-[11px] font-semibold text-[#15803d] dark:text-[#22C55E]">
                    Mashq qilindi
                  </Text>
                  <Text className="mt-0.5 text-[18px] font-extrabold text-[#15803d] dark:text-[#22C55E]">
                    {completedCount}
                  </Text>
                </View>
              </View>
            </View>

            {/* Search bar */}
            <View className="flex-row items-center gap-2 rounded-2xl border border-[#e4e7ec] bg-white px-3.5 py-2.5 dark:border-[#233048] dark:bg-[#151e2e]">
              <Search color="#667085" size={18} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Video, mavzu yoki yaponcha soʻz qidiring..."
                placeholderTextColor={isDark ? '#64748b' : '#98a2b3'}
                className="flex-1 text-[14px] text-[#101828] dark:text-[#f5f7fc]"
              />
              {searchQuery ? (
                <Pressable onPress={() => setSearchQuery('')}>
                  <X color="#667085" size={17} />
                </Pressable>
              ) : null}
            </View>

            {/* Category Tabs */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row items-center gap-2">
                {CATEGORY_TABS.map(({ key, label, Icon }) => {
                  const selected = category === key;
                  const count = categoryCounts[key] ?? 0;
                  return (
                    <Pressable
                      key={key}
                      onPress={() => setCategory(key)}
                      className={`flex-row items-center gap-1.5 rounded-2xl border px-3.5 py-2 ${
                        selected
                          ? 'border-[#FF5A1F] bg-[#FF5A1F]'
                          : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
                      }`}>
                      <Icon
                        color={selected ? '#ffffff' : isDark ? '#cbd5e1' : '#475467'}
                        size={15}
                      />
                      <Text
                        className={`text-[12px] font-bold ${
                          selected ? 'text-white' : 'text-[#344054] dark:text-[#e2e8f0]'
                        }`}>
                        {label}
                      </Text>
                      <View
                        className={`rounded-full px-1.5 py-0.5 ${
                          selected ? 'bg-white/20' : 'bg-[#f2f4f7] dark:bg-[#1e293b]'
                        }`}>
                        <Text
                          className={`text-[10px] font-bold ${
                            selected ? 'text-white' : 'text-[#667085] dark:text-[#98a2b3]'
                          }`}>
                          {count}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            {/* JLPT Level Chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row items-center gap-1.5">
                {LEVEL_FILTERS.map((lvl) => {
                  const selected = levelFilter === lvl;
                  return (
                    <Pressable
                      key={lvl}
                      onPress={() => setLevelFilter(lvl)}
                      className={`rounded-xl px-3 py-1.5 ${
                        selected
                          ? 'bg-[#101828] dark:bg-[#f5f7fc]'
                          : 'border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
                      }`}>
                      <Text
                        className={`text-[11px] font-bold ${
                          selected
                            ? 'text-white dark:text-[#0d1421]'
                            : 'text-[#667085] dark:text-[#98a2b3]'
                        }`}>
                        {lvl === 'ALL' ? 'Barcha darajalar' : lvl}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View className="items-center justify-center py-16">
              <ActivityIndicator color="#FF5A1F" size="large" />
              <Text className="mt-3 text-[13px] font-medium text-[#667085] dark:text-[#98a2b3]">
                Videolar yuklanmoqda...
              </Text>
            </View>
          ) : error ? (
            <View className="items-center rounded-[24px] border border-[#ef4444]/30 bg-white p-6 dark:bg-[#151e2e]">
              <Text className="text-center text-[14px] font-bold text-[#ef4444]">{error}</Text>
              <Pressable
                onPress={() => {
                  setLoading(true);
                  setError(null);
                  void loadVideos();
                }}
                className="mt-4 flex-row items-center gap-2 rounded-2xl bg-[#FF5A1F] px-5 py-2.5">
                <RefreshCw color="#ffffff" size={15} />
                <Text className="text-[13px] font-bold text-white">Qayta urinish</Text>
              </Pressable>
            </View>
          ) : (
            <View className="items-center rounded-[24px] border border-[#e4e7ec] bg-white p-8 dark:border-[#233048] dark:bg-[#151e2e]">
              <Tv color="#98a2b3" size={34} />
              <Text className="mt-3 text-[15px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                Mos video topilmadi
              </Text>
              <Text className="mt-1 text-center text-[12px] text-[#667085] dark:text-[#98a2b3]">
                Filtrlarni tozalab barcha videolarni koʻring.
              </Text>
              {(category !== 'ALL' || levelFilter !== 'ALL' || searchQuery) && (
                <Pressable
                  onPress={() => {
                    setCategory('ALL');
                    setLevelFilter('ALL');
                    setSearchQuery('');
                  }}
                  className="mt-4 rounded-xl bg-[#FF5A1F]/15 px-4 py-2">
                  <Text className="text-[12px] font-bold text-[#FF5A1F]">Filtrlarni tozalash</Text>
                </Pressable>
              )}
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}
