import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View, useColorScheme } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowUp, RefreshCw, Sparkles, X } from 'lucide-react-native';

import { HeroBanner } from '../../components/home/HeroBanner';
import { HomeHeader } from '../../components/home/HomeHeader';
import { LanternNode } from '../../components/home/LanternNode';
import { LessonDetailModal } from '../../components/home/LessonDetailModal';
import {
  MOBILE_AMPLITUDE,
  MOBILE_ROW_STEP,
  PATH_LIST_TOP_PAD,
  PathRoad,
  buildStageCurvePoints,
} from '../../components/home/PathRoad';
import { StageSign } from '../../components/home/StageSign';
import { StageTestModal } from '../../components/home/StageTestModal';
import { ToriiGateNode } from '../../components/home/ToriiGateNode';
import {
  coursesApi,
  getErrorMessage,
  profileApi,
  type CourseListItem,
  type UserDashboardStats,
} from '../../lib/api';
import { useAuth } from '../../lib/auth';
import {
  buildStagesFromLessons,
  getCurriculumConfig,
  isJlptLevel,
  type JlptLevel,
  type PathLessonNode,
  type PathStage,
} from '../../lib/curriculum';

type LoadedLevelData = {
  stages: PathStage[];
  courseSlug: string | null;
};

export default function HomeScreen() {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { user, authorizedRequest } = useAuth();

  const [activeLevel, setActiveLevel] = useState<JlptLevel>('N5');
  const [statsData, setStatsData] = useState<UserDashboardStats | null>(null);
  const [coursesList, setCoursesList] = useState<CourseListItem[]>([]);
  const [coins, setCoins] = useState<number>(user?.coins ?? 0);
  const [stages, setStages] = useState<PathStage[]>([]);
  const [courseSlug, setCourseSlug] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dailyRewardMessage, setDailyRewardMessage] = useState<string | null>(null);

  const [selectedLesson, setSelectedLesson] = useState<PathLessonNode | null>(null);
  const [activeTestStage, setActiveTestStage] = useState<PathStage | null>(null);
  const [showJumpButton, setShowJumpButton] = useState(false);

  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const currentLessonYRef = useRef<number | null>(null);
  const pathStartYRef = useRef<number>(0);
  const stageYMapRef = useRef<Record<number, number>>({});
  const roadYMapRef = useRef<Record<number, number>>({});
  const dailyCheckedRef = useRef(false);
  const loadSeqRef = useRef(0);

  const loadCourseForLevel = useCallback(
    async (level: JlptLevel, availableCourses: CourseListItem[]): Promise<LoadedLevelData> => {
      const levelCourses = availableCourses.filter((c) => c.level === level);
      const primaryCourse = levelCourses.find((c) => c.isMain) || levelCourses[0] || null;

      if (!primaryCourse) {
        return { stages: [], courseSlug: null };
      }

      const details = await authorizedRequest((token) =>
        coursesApi.getCourseDetails(token, primaryCourse.slug || primaryCourse.id)
      );

      const resolvedSlug = details.slug || primaryCourse.slug || primaryCourse.id;
      const rawLessons = (details.modules || []).flatMap((mod) =>
        (mod.lessons || []).map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          japaneseTitle: lesson.japaneseTitle,
          isCompleted: Boolean(lesson.isCompleted),
          isCurrent: lesson.status === 'CURRENT',
          isLocked: Boolean(lesson.isLocked),
          completedSections: lesson.completedSections || [],
          courseSlug: resolvedSlug,
          counts: lesson.counts,
        }))
      );

      const builtStages = buildStagesFromLessons(
        level,
        rawLessons,
        details.passedStageNumbers || [],
        details.stageReviews
      );

      return { stages: builtStages, courseSlug: resolvedSlug };
    },
    [authorizedRequest]
  );

  const fetchHomeSnapshot = useCallback(
    async (explicitLevel?: JlptLevel) => {
      const seq = ++loadSeqRef.current;

      const [statsRes, coursesRes, coinsRes] = await Promise.allSettled([
        authorizedRequest((token) => profileApi.getUserStats(token)),
        authorizedRequest((token) => coursesApi.getCourses(token)),
        authorizedRequest((token) => profileApi.getCoinsBalance(token)),
      ]);

      if (seq !== loadSeqRef.current) {
        return null;
      }

      const nextStats = statsRes.status === 'fulfilled' ? statsRes.value : null;
      const nextCourses = coursesRes.status === 'fulfilled' ? coursesRes.value : [];
      const nextCoins = coinsRes.status === 'fulfilled' ? coinsRes.value.coins : undefined;

      const resolvedLevel: JlptLevel =
        explicitLevel ??
        (isJlptLevel(nextStats?.studyPlan?.targetLevel) ? nextStats.studyPlan.targetLevel : 'N5');

      let levelData: LoadedLevelData = { stages: [], courseSlug: null };
      let levelError: string | null = null;

      try {
        levelData = await loadCourseForLevel(resolvedLevel, nextCourses);
      } catch (caught) {
        levelError = getErrorMessage(caught);
      }

      if (seq !== loadSeqRef.current) {
        return null;
      }

      if (!levelError && coursesRes.status === 'rejected' && statsRes.status === 'rejected') {
        levelError = getErrorMessage(coursesRes.reason);
      }

      return {
        stats: nextStats,
        courses: nextCourses,
        coins: nextCoins,
        level: resolvedLevel,
        stages: levelData.stages,
        courseSlug: levelData.courseSlug,
        error: levelError,
      };
    },
    [authorizedRequest, loadCourseForLevel]
  );

  useEffect(() => {
    let active = true;

    fetchHomeSnapshot()
      .then((snapshot) => {
        if (!active || !snapshot) return;
        if (snapshot.stats) setStatsData(snapshot.stats);
        setCoursesList(snapshot.courses);
        if (snapshot.coins !== undefined) setCoins(snapshot.coins);
        setActiveLevel(snapshot.level);
        setStages(snapshot.stages);
        setCourseSlug(snapshot.courseSlug);
        setError(snapshot.error);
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

    if (!dailyCheckedRef.current) {
      dailyCheckedRef.current = true;
      void authorizedRequest((token) => profileApi.dailyCheckin(token))
        .then((res) => {
          if (!active) return;
          setCoins(res.coins);
          if (!res.alreadyClaimed && res.earnedCoins) {
            setDailyRewardMessage(res.message);
          }
        })
        .catch(() => {
          // Best-effort daily check-in; ignore transient failures.
        });
    }

    return () => {
      active = false;
    };
  }, [authorizedRequest, fetchHomeSnapshot]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const snapshot = await fetchHomeSnapshot(activeLevel);
      if (snapshot) {
        if (snapshot.stats) setStatsData(snapshot.stats);
        setCoursesList(snapshot.courses);
        if (snapshot.coins !== undefined) setCoins(snapshot.coins);
        setStages(snapshot.stages);
        setCourseSlug(snapshot.courseSlug);
        setError(snapshot.error);
      }
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setRefreshing(false);
    }
  }, [activeLevel, fetchHomeSnapshot]);

  const handleSelectLevel = useCallback(
    async (nextLevel: JlptLevel) => {
      if (nextLevel === activeLevel) {
        return;
      }

      setActiveLevel(nextLevel);
      setSelectedLesson(null);
      setLoading(true);
      setError(null);
      currentLessonYRef.current = null;

      const levelCourses = coursesList.filter((c) => c.level === nextLevel);
      const primaryCourse = levelCourses.find((c) => c.isMain) || levelCourses[0] || null;

      if (primaryCourse) {
        void authorizedRequest((token) =>
          coursesApi.selectMainCourse(token, primaryCourse.id)
        ).catch(() => {
          // Non-blocking preference sync.
        });
      }

      try {
        const levelData = await loadCourseForLevel(nextLevel, coursesList);
        setStages(levelData.stages);
        setCourseSlug(levelData.courseSlug);
      } catch (caught) {
        setError(getErrorMessage(caught));
        setStages([]);
        setCourseSlug(null);
      } finally {
        setLoading(false);
      }
    },
    [activeLevel, authorizedRequest, coursesList, loadCourseForLevel]
  );

  const activeLevelRef = useRef<JlptLevel>('N5');
  const hasMountedOnceRef = useRef(false);

  const handleStartLesson = (lesson: PathLessonNode) => {
    setSelectedLesson(null);
    const targetCourse = lesson.courseSlug || courseSlug;
    if (!targetCourse) {
      return;
    }
    router.push(`/lesson/${targetCourse}/${lesson.id}`);
  };

  const handleStagePassed = (stageNumber: number, earnedCoins: number) => {
    setStages((prev) =>
      prev.map((s) => (s.stageNumber === stageNumber ? { ...s, stageTestPassed: true } : s))
    );
    setCoins((prev) => prev + earnedCoins);
  };

  useEffect(() => {
    activeLevelRef.current = activeLevel;
  }, [activeLevel]);

  useFocusEffect(
    useCallback(() => {
      if (!hasMountedOnceRef.current) {
        hasMountedOnceRef.current = true;
        return;
      }

      let active = true;
      fetchHomeSnapshot(activeLevelRef.current)
        .then((snapshot) => {
          if (!active || !snapshot) return;
          if (snapshot.stats) setStatsData(snapshot.stats);
          setCoursesList(snapshot.courses);
          if (snapshot.coins !== undefined) setCoins(snapshot.coins);
          setStages(snapshot.stages);
          setCourseSlug(snapshot.courseSlug);
        })
        .catch(() => {
          // Keep current map data if background refresh fails.
        });

      return () => {
        active = false;
      };
    }, [fetchHomeSnapshot])
  );

  const allNodes = useMemo(() => stages.flatMap((s) => s.lessons), [stages]);
  const currentLesson = useMemo(
    () => allNodes.find((n) => n.status === 'current') || allNodes[0] || null,
    [allNodes]
  );
  const completedLessonsCount = allNodes.filter((n) => n.status === 'completed').length;
  const totalLessonsCount = allNodes.length;
  const isNewLearner =
    completedLessonsCount === 0 && (currentLesson?.completedSteps.length ?? 0) === 0;

  const streakDays = statsData?.streakDays ?? 0;
  const todayMinutes = statsData?.studyTime?.todayMinutes ?? 0;
  const dailyGoalMinutes = statsData?.studyPlan?.dailyMinutes ?? 35;
  const cfg = getCurriculumConfig(activeLevel);

  const handlePrimaryHeroPress = () => {
    if (currentLesson) {
      setSelectedLesson(currentLesson);
    } else {
      scrollRef.current?.scrollTo({ y: pathStartYRef.current, animated: true });
    }
  };

  const scrollToCurrentLesson = () => {
    const targetY = currentLessonYRef.current;
    if (targetY !== null) {
      scrollRef.current?.scrollTo({ y: Math.max(0, targetY - 200), animated: true });
    }
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]">
      <LessonDetailModal
        node={selectedLesson}
        onClose={() => setSelectedLesson(null)}
        onStartLesson={handleStartLesson}
        onSkipViaStageTest={() => {
          const lessonId = selectedLesson?.id;
          setSelectedLesson(null);
          const ownerStage =
            stages.find((s) => s.lessons.some((l) => l.id === lessonId)) ?? stages[0] ?? null;
          if (ownerStage) {
            setActiveTestStage(ownerStage);
          }
        }}
      />

      <StageTestModal
        key={activeTestStage?.stageNumber ?? 'none'}
        stage={activeTestStage}
        courseSlug={courseSlug}
        onClose={() => setActiveTestStage(null)}
        onPassed={handleStagePassed}
      />

      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 8,
          paddingBottom: insets.bottom + 104,
          gap: 16,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void handleRefresh()}
            tintColor="#FF5A1F"
          />
        }
        onScroll={(event) => {
          const scrollY = event.nativeEvent.contentOffset.y;
          const currentY = currentLessonYRef.current;
          if (currentY !== null && currentLesson) {
            setShowJumpButton(Math.abs(scrollY + 260 - currentY) > 360);
          } else {
            setShowJumpButton(false);
          }
        }}
        scrollEventThrottle={32}
        showsVerticalScrollIndicator={false}>
        <HomeHeader
          avatarUrl={user?.avatarUrl}
          userName={user?.fullName}
          activeLevel={activeLevel}
          coins={coins}
          onSelectLevel={(lvl) => void handleSelectLevel(lvl)}
        />

        {dailyRewardMessage ? (
          <View className="flex-row items-center justify-between gap-2.5 rounded-2xl border border-[#e4e7ec] bg-white px-4 py-2.5 dark:border-[#233048] dark:bg-[#151e2e]">
            <View className="min-w-0 flex-1 flex-row items-center gap-2">
              <LinearGradient
                colors={['#fff0a3', '#e6a53a']}
                style={{ height: 16, width: 16, borderRadius: 8 }}
              />
              <Text className="flex-1 text-[12px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                {dailyRewardMessage}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yopish"
              onPress={() => setDailyRewardMessage(null)}>
              <X color={isDark ? '#94A3B8' : '#667085'} size={15} />
            </Pressable>
          </View>
        ) : null}

        <HeroBanner
          level={activeLevel}
          userName={user?.fullName}
          currentLessonNumber={currentLesson?.lessonNumber ?? 1}
          streakDays={streakDays}
          todayMinutes={todayMinutes}
          dailyGoalMinutes={dailyGoalMinutes}
          completedLessons={completedLessonsCount}
          totalLessons={totalLessonsCount}
          isNewLearner={isNewLearner}
          onPrimaryPress={handlePrimaryHeroPress}
        />

        {/* Dars xaritasi (Winding Japanese Road Map) */}
        <View
          onLayout={(event) => {
            pathStartYRef.current = event.nativeEvent.layout.y;
          }}
          className="pt-1">
          {loading ? (
            <HomeMapSkeleton />
          ) : error && stages.length === 0 ? (
            <View className="items-center gap-3 rounded-[24px] border border-[#e4e7ec] bg-white p-7 dark:border-[#233048] dark:bg-[#151e2e]">
              <Text className="text-center text-[15px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                Darslar yoʻlini yuklashda xatolik yuz berdi
              </Text>
              <Text className="text-center text-[12px] text-[#667085] dark:text-[#a2aec4]">
                {error}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => void handleRefresh()}
                className="mt-1 flex-row items-center gap-2 rounded-full bg-[#FF5A1F] px-5 py-2.5 active:opacity-90">
                <RefreshCw color="#ffffff" size={14} />
                <Text className="text-[12.5px] font-bold text-white">Qayta urinish</Text>
              </Pressable>
            </View>
          ) : stages.length === 0 ? (
            <View className="items-center gap-3 rounded-[24px] border border-[#e4e7ec] bg-white p-7 dark:border-[#233048] dark:bg-[#151e2e]">
              <View className="h-12 w-12 items-center justify-center rounded-2xl border border-[#e4e7ec] bg-[#f6f7fb] dark:border-[#2c3b55] dark:bg-[#1b263a]">
                <Sparkles color="#FF5A1F" size={24} />
              </View>
              <View className="bg-[#FF5A1F]/12 rounded-full px-3 py-1">
                <Text className="text-[11px] font-bold text-[#FF5A1F]">
                  {cfg.regionJapanese} · {cfg.bookName}
                </Text>
              </View>
              <Text className="text-center text-[16px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                Bu daraja uchun darslar tez kunda qoʻshiladi
              </Text>
              <Text className="text-center text-[12px] leading-5 text-[#667085] dark:text-[#a2aec4]">
                {cfg.bookName} bosqichi darslari tez orada platformaga joylanadi. Hozircha mavjud
                darajalar orqali oʻqishni davom ettirishingiz mumkin.
              </Text>
              {activeLevel !== 'N5' ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void handleSelectLevel('N5')}
                  className="mt-1 rounded-full border border-[#e4e7ec] bg-[#f6f7fb] px-5 py-2.5 active:opacity-80 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                  <Text className="text-[12.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                    JLPT N5 darslariga oʻtish
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : (
            <View className="gap-8">
              {stages.map((stage, stageIdx) => {
                const isStageActive = stage.lessons.some((l) => l.status === 'current');
                const dir: 1 | -1 = stageIdx % 2 === 0 ? 1 : -1;
                const { entry, points } = buildStageCurvePoints(
                  stage.lessons.length,
                  dir,
                  MOBILE_AMPLITUDE,
                  MOBILE_ROW_STEP
                );
                const allCurveNodes = [entry, ...points];
                const svgHeight = points[points.length - 1].y + 48;

                return (
                  <View
                    key={stage.stageNumber}
                    onLayout={(event) => {
                      stageYMapRef.current[stage.stageNumber] = event.nativeEvent.layout.y;
                    }}
                    className="gap-5">
                    <StageSign stage={stage} isActive={isStageActive} />

                    <View
                      onLayout={(event) => {
                        roadYMapRef.current[stage.stageNumber] = event.nativeEvent.layout.y;
                      }}
                      className="relative w-full items-center">
                      <PathRoad stage={stage} allCurveNodes={allCurveNodes} svgHeight={svgHeight} />

                      <View
                        style={{ paddingTop: PATH_LIST_TOP_PAD }}
                        className="w-full items-center">
                        {stage.lessons.map((lesson, idx) => {
                          const { offset } = points[idx];
                          const labelSide: 'left' | 'right' = offset >= 0 ? 'right' : 'left';
                          const isCurrent = lesson.status === 'current';

                          return (
                            <View
                              key={lesson.id}
                              onLayout={
                                isCurrent
                                  ? (event) => {
                                      const stageY = stageYMapRef.current[stage.stageNumber] ?? 0;
                                      const roadY = roadYMapRef.current[stage.stageNumber] ?? 0;
                                      currentLessonYRef.current =
                                        pathStartYRef.current +
                                        stageY +
                                        roadY +
                                        event.nativeEvent.layout.y;
                                    }
                                  : undefined
                              }
                              style={{ height: MOBILE_ROW_STEP }}
                              className="items-center justify-center">
                              <LanternNode
                                node={lesson}
                                offsetX={offset}
                                labelSide={labelSide}
                                isSelected={selectedLesson?.id === lesson.id}
                                onSelect={() => setSelectedLesson(lesson)}
                              />
                            </View>
                          );
                        })}

                        <View className="pt-2">
                          <ToriiGateNode
                            label={stage.stageTestLabel}
                            rewardCoins={stage.rewardCoins}
                            isPassed={stage.stageTestPassed}
                            onPress={() => setActiveTestStage(stage)}
                          />
                        </View>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {showJumpButton && currentLesson ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Joriy darsga qaytish"
          onPress={scrollToCurrentLesson}
          style={{ bottom: insets.bottom + 84 }}
          className="absolute right-4 flex-row items-center gap-1.5 rounded-full border border-[#e4e7ec] bg-white px-4 py-2.5 shadow-lg active:opacity-85 dark:border-[#2c3b55] dark:bg-[#151e2e]">
          <ArrowUp color="#FF5A1F" size={14} />
          <Text className="text-[12px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            Joriy dars
          </Text>
        </Pressable>
      ) : null}
    </SafeAreaView>
  );
}

function HomeMapSkeleton() {
  const offsets = [0, 48, 56, 20, -42];

  return (
    <View className="items-center gap-8 pt-2">
      <View className="h-20 w-full rounded-[18px] border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]" />
      <View className="items-center gap-10 py-2">
        {offsets.map((offset, idx) => (
          <View
            key={idx}
            style={{ transform: [{ translateX: offset }] }}
            className="flex-row items-center gap-3">
            <View
              className={`border border-[#e4e7ec] bg-white dark:border-[#2c3b55] dark:bg-[#151e2e] ${
                idx === 0 ? 'h-[78px] w-[78px] rounded-[24px]' : 'h-[66px] w-[66px] rounded-[22px]'
              }`}
            />
            <View className="h-6 w-14 rounded-full border border-[#e4e7ec] bg-white dark:border-[#2c3b55] dark:bg-[#151e2e]" />
          </View>
        ))}
      </View>
    </View>
  );
}
