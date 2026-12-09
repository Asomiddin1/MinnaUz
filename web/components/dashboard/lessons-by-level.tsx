'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CheckCircle2,
  Lock,
  Play,
  Video,
  ClipboardCheck,
  Sparkles,
  Award,
  X,
  ChevronDown,
  Target,
} from 'lucide-react';
import { api } from '@/lib/api';

interface CourseProgressSummary {
  completed: number;
  total: number;
  percent: number;
}

interface LessonsByLevelProps {
  targetLevel: string;
  lang: string;
  onSummaryChange?: (summary: CourseProgressSummary) => void;
}

interface TextbookPart {
  partNumber: number;
  id: string;
  title: string;
  japaneseTitle?: string | null;
  href?: string;
  isCompleted: boolean;
  isCurrent: boolean;
  isLocked: boolean;
  isPlaceholder: boolean;
  tasksCount: number;
}

interface MiniQuestion {
  prompt: string;
  options: string[];
  correct: number;
  tip: string;
}

const BLOCK_QUIZZES: Record<number, { title: string; questions: MiniQuestion[] }> = {
  1: {
    title: '1–5-darslar kichik testi',
    questions: [
      {
        prompt: '«Men talabaman» gapida qaysi yuklama ishlatiladi?',
        options: ['は (wa)', 'を (o)', 'へ (e)'],
        correct: 0,
        tip: 'Mavzuni belgilash uchun は (wa) ishlatiladi: わたしは がくせいです。',
      },
      {
        prompt: '«Bu nima?» yapon tilida qanday aytiladi?',
        options: ['それは なんですか', 'これは なんですか', 'あれは だれですか'],
        correct: 1,
        tip: 'Yaqin narsa uchun これ (kore) ishlatiladi.',
      },
      {
        prompt: '«Soat nechada turasiz?» — toʻgʻri variantni toping:',
        options: ['なんじに おきますか', 'どこへ いきますか', 'だれと きますか'],
        correct: 0,
        tip: 'Vaqt bilan に (ni) qoʻshimchasi va おきます (turmoq) feʼli keladi.',
      },
    ],
  },
  2: {
    title: '6–10-darslar kichik testi',
    questions: [
      {
        prompt: '«Non yeyman» — パン___ たべます。Boʻsh joyga nima qoʻyiladi?',
        options: ['で (de)', 'を (o)', 'に (ni)'],
        correct: 1,
        tip: 'Toʻgʻridan-toʻgʻri obʼekt (nima? kimni?) uchun を (o) ishlatiladi.',
      },
      {
        prompt: '«Keling, birga boraylik» taklifi qanday tuziladi?',
        options: ['いっしょに いきましょう', 'いっしょに いきますか', 'いっしょに いきました'],
        correct: 0,
        tip: 'Taklif qilishda 〜ましょう shakli ishlatiladi.',
      },
      {
        prompt: 'Jonsiz narsa borligini aytish uchun qaysi feʼl kerak?',
        options: ['います (imasu)', 'あります (arimasu)', 'します (shimasu)'],
        correct: 1,
        tip: 'Narsa va oʻsimliklar uchun あります, odam va hayvonlar uchun います ishlatiladi.',
      },
    ],
  },
  3: {
    title: '11–15-darslar kichik testi',
    questions: [
      {
        prompt: '«Olmadan 3 ta bering» iborasi qaysi?',
        options: ['りんごを みっつ ください', 'りんごが さんにん ください', 'りんごを さんまい ください'],
        correct: 0,
        tip: 'Dona sanashda ひとつ, ふたつ, みっつ ishlatiladi.',
      },
      {
        prompt: '«Xonada boʻlish / ruxsat soʻrash» — 「〜ても いいですか」 nimani bildiradi?',
        options: ['Taqiqni', 'Ruxsat soʻrashni', 'Majburiyatni'],
        correct: 1,
        tip: 'Feʼlning て-shakli + も いいですか = «...sam maylimi?».',
      },
      {
        prompt: '«Tokioda yashayman» qanday aytiladi?',
        options: ['とうきょうに すんでいます', 'とうきょうを すみました', 'とうきょうへ すみます'],
        correct: 0,
        tip: 'Yashash joyi に + すんでいます (doimiy holat) bilan beriladi.',
      },
    ],
  },
  4: {
    title: '16–20-darslar kichik testi',
    questions: [
      {
        prompt: '«Kitob oʻqishni yaxshi koʻraman» — 本を ___ のが すきです。',
        options: ['よむ (yomu)', 'よんで (yonde)', 'よまない (yomanai)'],
        correct: 0,
        tip: 'Lugʻat shakli + のが すきです tuzilmasi ishlatiladi.',
      },
      {
        prompt: '«Iltimos, qilmang» (taqiqlash/iltimos) qaysi shaklda beriladi?',
        options: ['〜ないで ください', '〜て ください', '〜なければ なりません'],
        correct: 0,
        tip: 'ない-shakli + で ください = «...mang, iltimos».',
      },
      {
        prompt: 'Oddiy (norasmiy) nutqda です o‘rniga nima ishlatiladi?',
        options: ['だ (da)', 'ます (masu)', 'でした (deshita)'],
        correct: 0,
        tip: 'Do‘stona oddiy uslubda です → だ ga oʻzgaradi.',
      },
    ],
  },
  5: {
    title: '21–25-darslar yakuniy testi',
    questions: [
      {
        prompt: '«O‘ylaymanki...» iborasi yapon tilida qanday tugaydi?',
        options: ['〜と おもいます', '〜と いいました', '〜とき'],
        correct: 0,
        tip: 'Fikr bildirishda oddiy shakl + と おもいます ishlatiladi.',
      },
      {
        prompt: '«Agar vaqtim bo‘lsa, boraman» shart gapi qaysi?',
        options: ['じかんが あったら、いきます', 'じかんが あるので、いきます', 'じかんが あっても、いきます'],
        correct: 0,
        tip: 'た-shakli + ら (〜たら) shart gap yasaydi.',
      },
      {
        prompt: '«...ga qaramay / ...sa ham» maʼnosini qaysi shakl beradi?',
        options: ['〜ても', '〜から', '〜まえに'],
        correct: 0,
        tip: 'て-shakl + も («...sa ham») qarama-qarshilik bildiradi.',
      },
    ],
  },
};

function cleanLessonTopic(rawTitle: string, lessonNumber: number): string {
  const stripped = rawTitle
    .replace(/^\s*\d+\s*[-–—.]?\s*(?:dars|qism)\s*[:\-–—.]?\s*/i, '')
    .trim();
  return stripped || `${lessonNumber}-dars mavzusi`;
}

export function LessonsByLevel({ targetLevel, lang, onSummaryChange }: LessonsByLevelProps) {
  const onSummaryRef = React.useRef(onSummaryChange);
  React.useEffect(() => {
    onSummaryRef.current = onSummaryChange;
  }, [onSummaryChange]);

  const currentLessonRef = React.useRef<HTMLAnchorElement | null>(null);
  const autoScrolledKeyRef = React.useRef<string | null>(null);

  const [state, setState] = React.useState<{
    loadedLevel: string | null;
    courseTitle: string;
    parts: TextbookPart[];
  }>({
    loadedLevel: null,
    courseTitle: `Minna no Nihongo (${targetLevel})`,
    parts: [],
  });

  const [collapsedBlocks, setCollapsedBlocks] = React.useState<Record<number, boolean>>({});
  const [passedBlocks, setPassedBlocks] = React.useState<number[]>([]);
  const [activeQuizBlock, setActiveQuizBlock] = React.useState<number | null>(null);
  const [quizAnswers, setQuizAnswers] = React.useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = React.useState(false);

  const loading = state.loadedLevel !== targetLevel;

  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(`minna_passed_blocks_${targetLevel}`);
        if (raw) {
          setPassedBlocks(JSON.parse(raw));
        } else {
          setPassedBlocks([]);
        }
      } catch {
        setPassedBlocks([]);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [targetLevel]);

  React.useEffect(() => {
    let cancelled = false;

    async function loadTextbook() {
      try {
        const courses = await api.getCourses();
        const levelCourses = courses.filter((c) => c.level === targetLevel);
        const primaryCourse =
          levelCourses.find((c) => c.isMain) || levelCourses[0] || null;

        if (!primaryCourse) {
          if (!cancelled) {
            const placeholderParts: TextbookPart[] = Array.from({ length: 25 }, (_, i) => ({
              partNumber: i + 1,
              id: `placeholder-${targetLevel}-${i + 1}`,
              title: 'Tez kunda qoʻshiladi',
              isCompleted: false,
              isCurrent: false,
              isLocked: true,
              isPlaceholder: true,
              tasksCount: 0,
            }));
            setState({
              loadedLevel: targetLevel,
              courseTitle: `Minna no Nihongo (${targetLevel})`,
              parts: placeholderParts,
            });
            onSummaryRef.current?.({ completed: 0, total: 25, percent: 0 });
          }
          return;
        }

        const details = await api
          .getCourseDetails(primaryCourse.slug || primaryCourse.id)
          .catch(() => null);

        if (cancelled) return;

        const courseSlugOrId = details?.slug || primaryCourse.slug || primaryCourse.id;
        const realLessons: TextbookPart[] = [];

        if (details?.modules) {
          let index = 0;
          for (const mod of details.modules) {
            for (const lesson of mod.lessons || []) {
              index++;
              const tasksCount =
                (lesson.counts?.kotobaItems || 0) +
                (lesson.counts?.bunpouItems || 0) +
                (lesson.counts?.kanjiItems || 0) +
                (lesson.counts?.renshuuItems || 0);

              realLessons.push({
                partNumber: index,
                id: lesson.id,
                title: cleanLessonTopic(lesson.title, index),
                japaneseTitle: lesson.japaneseTitle,
                href: `/${lang}/dashboard/courses/${courseSlugOrId}/lessons/${lesson.id}`,
                isCompleted: Boolean(lesson.isCompleted),
                isCurrent: lesson.status === 'CURRENT',
                isLocked: Boolean(lesson.isLocked),
                isPlaceholder: false,
                tasksCount,
              });
            }
          }
        }

        const targetCount = Math.max(25, realLessons.length);
        const parts: TextbookPart[] = [...realLessons];
        for (let i = realLessons.length + 1; i <= targetCount; i++) {
          parts.push({
            partNumber: i,
            id: `upcoming-${targetLevel}-${i}`,
            title: 'Tez kunda qoʻshiladi',
            isCompleted: false,
            isCurrent: false,
            isLocked: true,
            isPlaceholder: true,
            tasksCount: 0,
          });
        }

        if (!parts.some((p) => p.isCurrent) && realLessons.length > 0) {
          const firstOpen = parts.find((p) => !p.isPlaceholder && !p.isCompleted && !p.isLocked);
          if (firstOpen) firstOpen.isCurrent = true;
        }

        const completedCount = parts.filter((p) => p.isCompleted).length;
        const totalParts = parts.length;
        const percent = totalParts > 0 ? Math.round((completedCount / totalParts) * 100) : 0;

        setState({
          loadedLevel: targetLevel,
          courseTitle: details?.title || primaryCourse.title,
          parts,
        });
        onSummaryRef.current?.({
          completed: completedCount,
          total: totalParts,
          percent,
        });
      } catch {
        if (!cancelled) {
          setState({
            loadedLevel: targetLevel,
            courseTitle: `Minna no Nihongo (${targetLevel})`,
            parts: [],
          });
        }
      }
    }

    loadTextbook();
    return () => {
      cancelled = true;
    };
  }, [targetLevel, lang]);

  // Auto-scroll smoothly to current lesson when user has progressed beyond lesson 1
  const currentPart = state.parts.find((p) => p.isCurrent);
  React.useEffect(() => {
    if (loading || !currentPart || currentPart.partNumber <= 1) return;
    const key = `${targetLevel}-${currentPart.id}`;
    if (autoScrolledKeyRef.current === key) return;
    autoScrolledKeyRef.current = key;

    const timer = setTimeout(() => {
      currentLessonRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [loading, currentPart, targetLevel]);

  const scrollToCurrentLesson = () => {
    currentLessonRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  if (loading) {
    return (
      <div className="rounded-[28px] border border-border border-b-[4px] bg-card p-6 space-y-4">
        <div className="h-8 w-56 rounded-xl bg-secondary animate-pulse" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-secondary/50 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const completedCount = state.parts.filter((p) => p.isCompleted).length;
  const totalParts = state.parts.length || 25;
  const overallPercent = Math.round((completedCount / totalParts) * 100);

  // Split into 5-lesson blocks: 1-5, 6-10, 11-15, 16-20, 21-25
  const blocks: { blockIndex: number; start: number; end: number; items: TextbookPart[] }[] = [];
  for (let i = 0; i < state.parts.length; i += 5) {
    const items = state.parts.slice(i, i + 5);
    blocks.push({
      blockIndex: Math.floor(i / 5) + 1,
      start: i + 1,
      end: i + items.length,
      items,
    });
  }

  const activeQuizData = activeQuizBlock ? BLOCK_QUIZZES[activeQuizBlock] || BLOCK_QUIZZES[1] : null;
  const quizCorrectCount = activeQuizData
    ? activeQuizData.questions.filter((q, idx) => quizAnswers[idx] === q.correct).length
    : 0;

  const openBlockQuiz = (blockIdx: number) => {
    setActiveQuizBlock(blockIdx);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const submitBlockQuiz = () => {
    if (!activeQuizData || !activeQuizBlock) return;
    setQuizSubmitted(true);
    if (quizCorrectCount >= 2 && !passedBlocks.includes(activeQuizBlock)) {
      const updated = [...passedBlocks, activeQuizBlock];
      setPassedBlocks(updated);
      try {
        localStorage.setItem(`minna_passed_blocks_${targetLevel}`, JSON.stringify(updated));
      } catch {
        // ignore
      }
    }
  };

  return (
    <section className="rounded-[28px] border border-border border-b-[4px] bg-card p-5 sm:p-8 shadow-xs space-y-6">
      {/* Textbook Header (no redundant Kurslar -> button) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--torii-soft)] px-3 py-1 text-[11px] font-extrabold text-[var(--torii)]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>JLPT {targetLevel}</span>
            </span>
            <span className="text-xs font-bold text-muted-foreground">
              {completedCount} / {totalParts} dars
            </span>
          </div>
          <h2 className="headline text-xl sm:text-2xl font-extrabold text-foreground">
            {state.courseTitle}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {currentPart && currentPart.partNumber > 1 && (
            <button
              type="button"
              onClick={scrollToCurrentLesson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--torii)]/30 bg-[var(--torii-soft)] px-3 py-2 text-xs font-bold text-[var(--torii)] hover:bg-[var(--torii)] hover:text-white transition-colors cursor-pointer"
            >
              <Target className="h-3.5 w-3.5" />
              <span>{currentPart.partNumber}-darsga oʻtish</span>
            </button>
          )}

          <div className="w-32 sm:w-40 space-y-1">
            <div className="flex justify-between text-[11px] font-bold text-muted-foreground">
              <span>Progress</span>
              <span className="text-foreground">{overallPercent}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${overallPercent > 0 ? Math.max(4, overallPercent) : 0}%`,
                  background: 'linear-gradient(90deg, var(--torii), var(--duo-gold))',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Grouped 5-Lesson Blocks (1-5, 6-10, 11-15, 16-20, 21-25) + Mini Test at end of each block */}
      <div className="space-y-6">
        {blocks.map((block) => {
          const blockDoneCount = block.items.filter((i) => i.isCompleted).length;
          const isBlockCurrent = block.items.some((i) => i.isCurrent);
          const isCollapsed = Boolean(collapsedBlocks[block.blockIndex]);
          const isQuizPassed = passedBlocks.includes(block.blockIndex);

          return (
            <div
              key={block.blockIndex}
              className={`rounded-3xl border p-4 sm:p-5 space-y-4 transition-colors ${
                isBlockCurrent
                  ? 'border-[var(--torii)]/35 bg-[var(--torii-soft)]/10'
                  : 'border-border/80 bg-secondary/15'
              }`}
            >
              {/* Block Header */}
              <button
                type="button"
                onClick={() =>
                  setCollapsedBlocks((prev) => ({
                    ...prev,
                    [block.blockIndex]: !prev[block.blockIndex],
                  }))
                }
                className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-xl text-xs font-black ${
                      isBlockCurrent
                        ? 'bg-[var(--torii)] text-white'
                        : 'bg-card border border-border text-foreground'
                    }`}
                  >
                    {block.blockIndex}
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-foreground">
                      {block.blockIndex}-blok · {block.start}–{block.end}-darslar
                    </h3>
                    <p className="text-[11px] font-medium text-muted-foreground">
                      {blockDoneCount} / {block.items.length} dars yakunlandi
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isQuizPassed && (
                    <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" />
                      Sinov oʻtildi
                    </span>
                  )}
                  <ChevronDown
                    className={`h-4 w-4 text-muted-foreground transition-transform ${
                      isCollapsed ? '-rotate-90' : ''
                    }`}
                  />
                </div>
              </button>

              {!isCollapsed && (
                <div className="space-y-3">
                  {/* Lessons inside block */}
                  <div className="relative space-y-2.5">
                    <div
                      aria-hidden
                      className="absolute left-[20px] sm:left-[22px] top-6 bottom-6 w-[2px] bg-border/80"
                    />

                    {block.items.map((part) => {
                      const isInteractive = !part.isPlaceholder && Boolean(part.href);
                      const nodeClass = part.isCompleted
                        ? 'bg-[var(--duo-green)] text-white shadow-[0_3px_0_var(--duo-green-shadow)]'
                        : part.isCurrent
                        ? 'bg-[var(--torii)] text-white shadow-[0_3px_0_var(--torii-shadow)] ring-4 ring-[var(--torii-soft)]'
                        : isInteractive && !part.isLocked
                        ? 'bg-card text-foreground border-2 border-border'
                        : 'bg-secondary text-muted-foreground border border-border/70';

                      const cardContent = (
                        <div
                          className={`relative flex items-center justify-between gap-3 sm:gap-4 rounded-2xl border p-3.5 sm:p-4 transition-all duration-200 ${
                            part.isCurrent
                              ? 'border-[var(--torii)]/60 bg-card shadow-sm hover:-translate-y-0.5'
                              : part.isCompleted
                              ? 'border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50'
                              : isInteractive
                              ? 'border-border bg-card hover:border-[var(--torii)]/40 hover:bg-secondary/30'
                              : 'border-border/50 bg-card/50 opacity-65'
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div
                              className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-xs sm:text-sm font-black transition-transform ${nodeClass}`}
                            >
                              {part.isCompleted ? (
                                <CheckCircle2 className="h-5 w-5" />
                              ) : (
                                <span>{part.partNumber}</span>
                              )}
                            </div>

                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--torii)]">
                                  {part.partNumber}-dars
                                  {part.japaneseTitle ? ` · ${part.japaneseTitle}` : ''}
                                </span>
                                {part.isCurrent && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--torii)] px-2 py-0.5 text-[10px] font-extrabold text-white">
                                    <Sparkles className="h-2.5 w-2.5" />
                                    Joriy
                                  </span>
                                )}
                              </div>

                              <h4 className="text-sm sm:text-base font-bold text-foreground truncate">
                                {part.title}
                              </h4>

                              <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-medium">
                                <span className="inline-flex items-center gap-1">
                                  <Video className="h-3 w-3 text-[var(--torii)]" />
                                  Video dars
                                </span>
                                <span>→</span>
                                <span className="inline-flex items-center gap-1">
                                  <ClipboardCheck className="h-3 w-3 text-[var(--duo-sky)]" />
                                  {part.tasksCount > 0 ? `${part.tasksCount} ta vazifa` : 'Vazifalar'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0 flex items-center gap-2.5">
                            {part.isPlaceholder ? (
                              <span className="inline-flex items-center gap-1 rounded-xl bg-secondary px-3 py-1.5 text-[11px] font-bold text-muted-foreground">
                                <Lock className="h-3 w-3" />
                                <span className="hidden sm:inline">Tez kunda</span>
                              </span>
                            ) : part.isLocked ? (
                              <span className="inline-flex items-center gap-1 rounded-xl bg-secondary px-3 py-1.5 text-[11px] font-bold text-muted-foreground">
                                <Lock className="h-3 w-3" />
                                <span className="hidden sm:inline">Yopiq</span>
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all ${
                                  part.isCurrent
                                    ? 'btn-3d btn-3d-torii'
                                    : part.isCompleted
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-secondary text-foreground group-hover:bg-[var(--torii)] group-hover:text-white'
                                }`}
                              >
                                <Play className="h-3.5 w-3.5 fill-current" />
                                <span className="hidden sm:inline">
                                  {part.isCompleted ? 'Takrorlash' : 'Boshlash'}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      );

                      if (isInteractive && part.href) {
                        return (
                          <Link
                            key={part.id}
                            ref={part.isCurrent ? currentLessonRef : undefined}
                            href={part.href}
                            className="group block"
                          >
                            {cardContent}
                          </Link>
                        );
                      }

                      return <div key={part.id}>{cardContent}</div>;
                    })}
                  </div>

                  {/* Mini Quiz Card at the end of each 5-lesson block */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-dashed border-[var(--duo-gold)]/50 bg-amber-500/5 p-3.5 sm:px-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-500">
                        <Award className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-extrabold text-foreground">
                          {block.start}–{block.end}-darslar boʻyicha kichik test
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          3 ta qisqa savol bilan bilimingizni mustahkamlang
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openBlockQuiz(block.blockIndex)}
                      className={`shrink-0 rounded-xl px-4 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                        isQuizPassed
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                          : 'btn-3d btn-3d-gold'
                      }`}
                    >
                      {isQuizPassed ? 'Qayta yechish ✓' : 'Kichik test'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Block Mini-Quiz Modal */}
      {activeQuizBlock !== null && activeQuizData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-[28px] border border-border bg-card p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-500" />
                <h3 className="text-base font-extrabold text-foreground">
                  {activeQuizData.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveQuizBlock(null)}
                className="grid h-8 w-8 place-items-center rounded-xl border border-border bg-secondary/40 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              {activeQuizData.questions.map((q, qIdx) => {
                const chosen = quizAnswers[qIdx];
                return (
                  <div key={qIdx} className="rounded-2xl border border-border bg-secondary/20 p-4 space-y-2.5">
                    <p className="text-xs sm:text-sm font-bold text-foreground">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = chosen === optIdx;
                        const isRight = q.correct === optIdx;
                        let style = 'border-border bg-card hover:bg-secondary/50';
                        if (quizSubmitted) {
                          if (isRight) style = 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400';
                          else if (isSelected && !isRight) style = 'border-destructive bg-destructive/10 text-destructive';
                        } else if (isSelected) {
                          style = 'border-[var(--torii)] bg-[var(--torii-soft)] text-[var(--torii)]';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() =>
                              setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                            }
                            className={`w-full rounded-xl border px-3.5 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p className="text-[11px] text-muted-foreground pt-1">
                        💡 {q.tip}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {quizSubmitted ? (
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-border">
                <p className="text-sm font-extrabold text-foreground">
                  Natija: <span className="text-[var(--torii)]">{quizCorrectCount} / {activeQuizData.questions.length}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setActiveQuizBlock(null)}
                  className="btn-3d btn-3d-torii px-5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Yopish
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={Object.keys(quizAnswers).length < activeQuizData.questions.length}
                onClick={submitBlockQuiz}
                className="btn-3d btn-3d-torii w-full py-2.5 rounded-xl text-xs font-extrabold cursor-pointer disabled:opacity-50"
              >
                Tekshirish
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
