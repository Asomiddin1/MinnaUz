import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  ChevronLeft,
  Crown,
  FileText,
  HelpCircle,
  Lock,
  PenTool,
  RefreshCw,
  Target,
} from 'lucide-react-native';

import { BunpouSection } from '../../../components/lesson/BunpouSection';
import { KaiwaSection } from '../../../components/lesson/KaiwaSection';
import { KanjiSection } from '../../../components/lesson/KanjiSection';
import { KotobaSection } from '../../../components/lesson/KotobaSection';
import { LessonVideoPlayer } from '../../../components/lesson/LessonVideoPlayer';
import { RenshuuSection } from '../../../components/lesson/RenshuuSection';
import { coursesApi, getErrorMessage, type LessonDetailsResponse } from '../../../lib/api';
import { useAuth } from '../../../lib/auth';
import { hasPlayableVideo } from '../../../lib/video';

type TabKey = 'video' | 'kotoba' | 'bunpou' | 'kanji' | 'kaiwa' | 'renshuu';

export default function LessonScreen() {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { courseId, lessonId } = useLocalSearchParams<{
    courseId: string;
    lessonId: string;
  }>();
  const { authorizedRequest } = useAuth();

  const [lesson, setLesson] = useState<LessonDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('kotoba');
  const [completedSections, setCompletedSections] = useState<string[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);

  const scrollRef = useRef<ScrollViewInstance | null>(null);

  const resolveInitialTab = useCallback((data: LessonDetailsResponse): TabKey => {
    const sections = data.userProgress?.completedSections || [];
    const last = data.userProgress?.lastSection as TabKey | undefined | null;
    const validTabs: TabKey[] = ['kotoba', 'bunpou', 'kanji', 'kaiwa', 'renshuu'];

    if (last && validTabs.includes(last)) {
      const hasVid = hasPlayableVideo(data.videoUrl);
      const unlocked =
        data.userProgress?.isCompleted ||
        sections.includes(last) ||
        (last === 'kotoba' && (!hasVid || sections.includes('video'))) ||
        (last === 'bunpou' && sections.includes('kotoba')) ||
        (last === 'kanji' && sections.includes('bunpou')) ||
        (last === 'kaiwa' && sections.includes('kanji')) ||
        (last === 'renshuu' && sections.includes('kaiwa'));
      if (unlocked) {
        return last;
      }
    }
    return 'kotoba';
  }, []);

  const fetchLesson = useCallback(async () => {
    if (!courseId || !lessonId) {
      throw new Error('Dars manzili notoʻgʻri.');
    }
    return authorizedRequest((token) => coursesApi.getLesson(token, courseId, lessonId));
  }, [authorizedRequest, courseId, lessonId]);

  useEffect(() => {
    let active = true;

    fetchLesson()
      .then((data) => {
        if (!active) return;
        setLesson(data);
        setCompletedSections(data.userProgress?.completedSections || []);
        setIsCompleted(Boolean(data.userProgress?.isCompleted));
        setActiveTab(resolveInitialTab(data));
        setError(null);
      })
      .catch((caught) => {
        if (active) {
          setError(getErrorMessage(caught));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [fetchLesson, resolveInitialTab]);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLesson();
      setLesson(data);
      setCompletedSections(data.userProgress?.completedSections || []);
      setIsCompleted(Boolean(data.userProgress?.isCompleted));
      setActiveTab(resolveInitialTab(data));
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [fetchLesson, resolveInitialTab]);

  const hasVideo = hasPlayableVideo(lesson?.videoUrl);

  const sectionTabs = useMemo(
    () => [
      { key: 'kotoba' as const, label: '2. Yangi soʻzlar', icon: BookOpen },
      { key: 'bunpou' as const, label: '3. Grammatika', icon: FileText },
      { key: 'kanji' as const, label: '4. Kanji', icon: PenTool },
      { key: 'kaiwa' as const, label: '5. Mashqlar', icon: Bot },
      { key: 'renshuu' as const, label: '6. Dars testi', icon: HelpCircle },
    ],
    []
  );

  const isStepUnlocked = useCallback(
    (key: TabKey): boolean => {
      if (isCompleted || completedSections.includes(key)) return true;
      if (key === 'kotoba') return !hasVideo || completedSections.includes('video');
      if (key === 'bunpou') return completedSections.includes('kotoba');
      if (key === 'kanji') return completedSections.includes('bunpou');
      if (key === 'kaiwa') return completedSections.includes('kanji');
      if (key === 'renshuu') return completedSections.includes('kaiwa');
      return true;
    },
    [completedSections, hasVideo, isCompleted]
  );

  const nextTabKey = useMemo(() => {
    const idx = sectionTabs.findIndex((t) => t.key === activeTab);
    if (idx >= 0 && idx < sectionTabs.length - 1) {
      return sectionTabs[idx + 1].key;
    }
    return null;
  }, [activeTab, sectionTabs]);

  const switchSectionTab = (tab: TabKey) => {
    setActiveTab(tab);
    if (courseId && lessonId) {
      void authorizedRequest((token) =>
        coursesApi.updateLessonProgress(token, courseId, lessonId, { lastSection: tab })
      ).catch(() => {});
    }
  };

  const markSectionCompleted = async (section: TabKey, nextTab?: TabKey) => {
    const updated = Array.from(new Set([...completedSections, section]));
    setCompletedSections(updated);

    if (courseId && lessonId) {
      void authorizedRequest((token) =>
        coursesApi.updateLessonProgress(token, courseId, lessonId, {
          completedSections: updated,
          lastSection: nextTab || section,
        })
      ).catch(() => {});
    }

    if (nextTab) {
      setActiveTab(nextTab);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  };

  const goBackToMap = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  if (loading) {
    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        className="flex-1 items-center justify-center gap-3 bg-[#f6f7fb] dark:bg-[#0d1421]">
        <ActivityIndicator color="#FF5A1F" size="large" />
        <Text className="text-[13.5px] font-medium text-[#667085] dark:text-[#a2aec4]">
          Dars yuklanmoqda…
        </Text>
      </SafeAreaView>
    );
  }

  if (error || !lesson) {
    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        className="flex-1 items-center justify-center gap-4 bg-[#f6f7fb] px-6 dark:bg-[#0d1421]">
        <Text className="text-center text-[15px] font-bold text-[#b42318] dark:text-[#fda29b]">
          {error || 'Dars topilmadi'}
        </Text>
        <View className="flex-row gap-3">
          <Pressable
            accessibilityRole="button"
            onPress={() => void handleRetry()}
            className="flex-row items-center gap-2 rounded-2xl bg-[#FF5A1F] px-5 py-3 active:opacity-90">
            <RefreshCw color="#ffffff" size={15} />
            <Text className="text-[13px] font-bold text-white">Qayta urinish</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={goBackToMap}
            className="flex-row items-center gap-2 rounded-2xl border border-[#e4e7ec] bg-white px-5 py-3 active:opacity-80 dark:border-[#233048] dark:bg-[#151e2e]">
            <ArrowLeft color={isDark ? '#f5f7fc' : '#101828'} size={15} />
            <Text className="text-[13px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
              Orqaga
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (lesson.isLocked) {
    const isProLocked = lesson.lockReason === 'PRO_REQUIRED';
    const lessonCode = lesson.japaneseTitle || `${lesson.order}-dars`;

    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        className="flex-1 justify-center bg-[#f6f7fb] px-5 dark:bg-[#0d1421]">
        <View className="items-center gap-5 rounded-[28px] border border-[#e4e7ec] bg-white p-6 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="rounded-full border border-[#e4e7ec] bg-[#f9fafb] px-3.5 py-1.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
            <Text className="text-[11px] font-semibold text-[#667085] dark:text-[#a2aec4]">
              {lesson.module.courseTitle} › {lessonCode}
            </Text>
          </View>

          <View
            className={`h-16 w-16 items-center justify-center rounded-3xl ${
              isProLocked ? 'bg-amber-500/15' : 'bg-[#FF5A1F]/12'
            }`}>
            {isProLocked ? <Crown color="#f59e0b" size={30} /> : <Lock color="#FF5A1F" size={30} />}
          </View>

          <View className="items-center gap-1.5">
            <Text className="text-center text-[19px] font-black text-[#101828] dark:text-[#f5f7fc]">
              {isProLocked
                ? 'Ushbu dars Pro aʼzolar uchun ochiq'
                : 'Ushbu dars hozircha qulflangan'}
            </Text>
            <Text className="text-center text-[13.5px] font-bold text-[#FF5A1F]">
              {lessonCode}: {lesson.title}
            </Text>
            <Text className="mt-1 text-center text-[12.5px] leading-5 text-[#667085] dark:text-[#a2aec4]">
              {isProLocked
                ? `«${lesson.module.courseTitle}» kursidagi ushbu dars Pro tarifiga kiritilgan. Video, lugʻat, grammatika va AI Sensei uchun Pro obunani faollashtiring.`
                : `Keyingi darsga oʻtishdan oldin ${
                    lesson.navigation?.prevLesson
                      ? `«${lesson.navigation.prevLesson.title}»`
                      : 'oldingi'
                  } darsni yakunlashingiz kerak.`}
            </Text>
          </View>

          <View className="w-full gap-2.5">
            {isProLocked ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/more/premium')}
                className="flex-row items-center justify-center gap-2 rounded-2xl bg-amber-500 py-3.5 active:opacity-90">
                <Crown color="#000000" size={16} />
                <Text className="text-[13.5px] font-black text-black">
                  Pro obuna haqida (Telegram)
                </Text>
              </Pressable>
            ) : null}

            {!isProLocked && lesson.navigation?.prevLesson ? (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  router.replace(`/lesson/${courseId}/${lesson.navigation.prevLesson!.id}`)
                }
                className="flex-row items-center justify-center gap-2 rounded-2xl bg-[#FF5A1F] py-3.5 active:opacity-90">
                <ChevronLeft color="#ffffff" size={16} />
                <Text className="text-[13.5px] font-bold text-white">Oldingi darsga oʻtish</Text>
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={goBackToMap}
              className="flex-row items-center justify-center gap-2 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] py-3.5 active:opacity-80 dark:border-[#2c3b55] dark:bg-[#1b263a]">
              <ArrowLeft color={isDark ? '#f5f7fc' : '#101828'} size={15} />
              <Text className="text-[13.5px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                Kurs xaritasiga qaytish
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: insets.bottom + 28,
            gap: 16,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="gap-3 border-b border-[#e4e7ec] pb-4 dark:border-[#233048]">
            <View className="flex-row items-center justify-between gap-2">
              <Pressable
                accessibilityRole="button"
                onPress={goBackToMap}
                className="flex-1 flex-row items-center gap-2 active:opacity-75">
                <View className="h-9 w-9 items-center justify-center rounded-full border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
                  <ArrowLeft color={isDark ? '#f5f7fc' : '#101828'} size={17} />
                </View>
                <Text
                  numberOfLines={1}
                  className="flex-1 text-[12px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                  {lesson.module.courseTitle} · {lesson.module.title}
                </Text>
              </Pressable>

              {lesson.navigation.prevLesson ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    router.replace(`/lesson/${courseId}/${lesson.navigation.prevLesson!.id}`)
                  }
                  className="flex-row items-center gap-1 rounded-xl border border-[#e4e7ec] bg-white px-2.5 py-1.5 active:opacity-75 dark:border-[#233048] dark:bg-[#151e2e]">
                  <ChevronLeft color={isDark ? '#f5f7fc' : '#101828'} size={14} />
                  <Text className="text-[11px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                    Oldingi
                  </Text>
                </Pressable>
              ) : null}
            </View>

            <View className="flex-row flex-wrap items-center gap-2">
              <View className="bg-[#FF5A1F]/12 rounded-lg px-2.5 py-1">
                <Text className="text-[11px] font-bold text-[#FF5A1F]">
                  {lesson.japaneseTitle || `${lesson.order}-dars`}
                </Text>
              </View>

              {isCompleted ? (
                <View className="flex-row items-center gap-1 rounded-lg border border-[#22C55E]/30 bg-[#22C55E]/15 px-2.5 py-1">
                  <CheckCircle2 color="#22C55E" size={12} />
                  <Text className="text-[11px] font-bold text-[#15803d] dark:text-[#22C55E]">
                    Dars yakunlangan
                  </Text>
                </View>
              ) : (
                <View className="flex-row items-center gap-1 rounded-lg border border-[#e4e7ec] bg-white px-2.5 py-1 dark:border-[#233048] dark:bg-[#151e2e]">
                  <Target color="#FF5A1F" size={12} />
                  <Text className="text-[11px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                    Testdan 70%+ kerak
                  </Text>
                </View>
              )}
            </View>

            <Text className="text-[20px] font-extrabold leading-[26px] text-[#101828] dark:text-[#f5f7fc]">
              {lesson.title}
            </Text>
          </View>

          {/* 1. Video dars */}
          {hasVideo ? (
            <LessonVideoPlayer
              videoUrl={lesson.videoUrl}
              isCompleted={completedSections.includes('video')}
              onCompleteVideo={() => void markSectionCompleted('video', 'kotoba')}
            />
          ) : null}

          {/* Horizontal Sequential Tabs */}
          <View className="gap-2.5 rounded-[22px] border border-[#e4e7ec] bg-white p-3 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="px-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#FF5A1F]">
              Dars boʻlimlari
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}>
              {sectionTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.key;
                const done = completedSections.includes(tab.key);
                const unlocked = isStepUnlocked(tab.key);

                return (
                  <Pressable
                    key={tab.key}
                    accessibilityRole="button"
                    disabled={!unlocked}
                    onPress={() => unlocked && switchSectionTab(tab.key)}
                    className={`flex-row items-center gap-1.5 rounded-xl px-3.5 py-2 ${
                      !unlocked
                        ? 'bg-[#f6f7fb]/60 opacity-50 dark:bg-[#1b263a]/50'
                        : active
                          ? 'bg-[#FF5A1F]'
                          : done
                            ? 'bg-[#22C55E]/15'
                            : 'bg-[#f6f7fb] dark:bg-[#1b263a]'
                    }`}>
                    {unlocked ? (
                      <Icon
                        color={
                          active ? '#ffffff' : done ? '#22C55E' : isDark ? '#a2aec4' : '#667085'
                        }
                        size={14}
                      />
                    ) : (
                      <Lock color={isDark ? '#64748b' : '#98a2b3'} size={14} />
                    )}
                    <Text
                      className={`text-[12px] font-bold ${
                        active
                          ? 'text-white'
                          : done
                            ? 'text-[#15803d] dark:text-[#22C55E]'
                            : 'text-[#475467] dark:text-[#c5cfdf]'
                      }`}>
                      {tab.label}
                    </Text>
                    {done && !active ? <Check color="#22C55E" size={13} strokeWidth={3} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Active Section */}
          {activeTab === 'kotoba' ? (
            <KotobaSection key={`${lesson.id}-kotoba`} items={lesson.content.kotoba} />
          ) : activeTab === 'bunpou' ? (
            <BunpouSection key={`${lesson.id}-bunpou`} items={lesson.content.bunpou} />
          ) : activeTab === 'kanji' ? (
            <KanjiSection key={`${lesson.id}-kanji`} items={lesson.content.kanji} />
          ) : activeTab === 'kaiwa' ? (
            <KaiwaSection
              key={`${lesson.id}-kaiwa`}
              lessonId={lesson.id}
              lessonTitle={lesson.title}
              kaiwaScenario={lesson.kaiwaScenario}
              kotoba={lesson.content.kotoba}
              onCompleted={() => void markSectionCompleted('kaiwa')}
            />
          ) : (
            <RenshuuSection
              key={`${lesson.id}-renshuu`}
              courseId={courseId}
              lessonId={lesson.id}
              courseTitle={lesson.module.courseTitle}
              questions={lesson.content.renshuu}
              reviewSections={lesson.content.reviewSections}
              initialAttempts={lesson.quizAttempts || []}
              initialQuizScore={lesson.userProgress?.quizScore}
              nextLesson={lesson.navigation.nextLesson}
              onQuizPassed={() => {
                setCompletedSections((prev) => Array.from(new Set([...prev, 'renshuu'])));
                setIsCompleted(true);
              }}
              onBackToMap={goBackToMap}
            />
          )}

          {/* Bottom Progression Bar */}
          <View className="gap-3 border-t border-[#e4e7ec] pt-4 dark:border-[#233048]">
            <Text className="text-[12.5px] font-medium text-[#667085] dark:text-[#a2aec4]">
              Hozirgi boʻlim:{' '}
              <Text className="font-bold text-[#101828] dark:text-[#f5f7fc]">
                {sectionTabs.find((t) => t.key === activeTab)?.label}
              </Text>
            </Text>

            {nextTabKey ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => void markSectionCompleted(activeTab, nextTabKey)}
                className="flex-row items-center justify-center gap-2 rounded-2xl bg-[#FF5A1F] py-3.5 active:opacity-90">
                <Text className="text-[13.5px] font-bold text-white">
                  Keyingisi ({sectionTabs.find((t) => t.key === nextTabKey)?.label})
                </Text>
                <ArrowRight color="#ffffff" size={16} />
              </Pressable>
            ) : isCompleted ? (
              <Pressable
                accessibilityRole="button"
                onPress={goBackToMap}
                className="flex-row items-center justify-center gap-2 rounded-2xl bg-[#22C55E] py-3.5 active:opacity-90">
                <CheckCircle2 color="#ffffff" size={16} />
                <Text className="text-[13.5px] font-bold text-white">
                  {lesson.navigation.nextLesson
                    ? 'Kurs xaritasiga qaytish (Keyingi dars)'
                    : 'Kurs xaritasiga qaytish'}
                </Text>
                <ArrowRight color="#ffffff" size={16} />
              </Pressable>
            ) : (
              <View className="flex-row items-center justify-center gap-2 rounded-2xl border border-[#e4e7ec] bg-white px-4 py-3.5 dark:border-[#233048] dark:bg-[#151e2e]">
                <Lock color={isDark ? '#94A3B8' : '#667085'} size={15} />
                <Text className="text-[12.5px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                  Keyingi dars uchun testdan 70%+ ball oling
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
