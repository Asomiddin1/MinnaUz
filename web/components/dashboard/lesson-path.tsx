'use client';

import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  CheckCircle2,
  Coins,
  RefreshCw,
  Trophy,
  X,
} from 'lucide-react';
import { StageHeader } from '@/components/dashboard/stage-header';
import { PathNode } from '@/components/dashboard/path-node';
import { LessonPopover } from '@/components/dashboard/lesson-popover';
import type { JlptLevel } from '@/components/dashboard/tab-context';
import type { PathLessonNode, PathStage } from '@/lib/lesson-path-data';

interface LessonPathProps {
  level: JlptLevel;
  stages: PathStage[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onStagePassed: (stageNumber: number) => void;
}

const DESKTOP_OFFSETS = [0, 70, 100, 60, -20, -80];
const MOBILE_OFFSETS = [0, 38, 56, 34, -12, -46];
const ROW_STEP = 122;
const SVG_WIDTH = 400;
const SVG_CENTER_X = SVG_WIDTH / 2;

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x: ((i % 8) - 3.5) * 42,
  y: -140 - (i % 4) * 35,
  rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 18),
  color: ['#FF5A1F', '#F5B942', '#22C55E', '#38BDF8'][i % 4],
  delay: (i % 6) * 0.04,
}));

export function LessonPath({
  level,
  stages,
  loading,
  error,
  onRetry,
  onStagePassed,
}: LessonPathProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = React.useState(false);
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(null);
  const [showFloatingJump, setShowFloatingJump] = React.useState(false);

  // Stage Test Modal state
  const [activeTestStage, setActiveTestStage] = React.useState<PathStage | null>(null);
  const [testAnswers, setTestAnswers] = React.useState<Record<number, number>>({});
  const [testSubmitted, setTestSubmitted] = React.useState(false);
  const [celebrateCoins, setCelebrateCoins] = React.useState<number | null>(null);

  const currentNodeRef = React.useRef<HTMLButtonElement | null>(null);
  const autoScrolledKeyRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 640);
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  // Locate current lesson node
  let currentLessonNode: PathLessonNode | null = null;
  for (const st of stages) {
    const found = st.lessons.find((l) => l.status === 'current');
    if (found) {
      currentLessonNode = found;
      break;
    }
  }

  // Auto-scroll smoothly so the current node is centered on load
  React.useEffect(() => {
    if (loading || !currentLessonNode) return;
    const key = `${level}-${currentLessonNode.id}`;
    if (autoScrolledKeyRef.current === key) return;
    autoScrolledKeyRef.current = key;

    const timer = setTimeout(() => {
      currentNodeRef.current?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }, 240);
    return () => clearTimeout(timer);
  }, [loading, currentLessonNode, level, shouldReduceMotion]);

  // Show floating "↑ Joriy dars" button when current node is off screen
  React.useEffect(() => {
    const target = currentNodeRef.current;
    if (!target || loading) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowFloatingJump(!entry.isIntersecting);
      },
      { threshold: 0.2 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [loading, currentLessonNode?.id]);

  const scrollToCurrent = () => {
    currentNodeRef.current?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  const openStageTest = (stage: PathStage) => {
    setSelectedNodeId(null);
    setActiveTestStage(stage);
    setTestAnswers({});
    setTestSubmitted(false);
    setCelebrateCoins(null);
  };

  const handleTestSubmit = () => {
    if (!activeTestStage) return;
    setTestSubmitted(true);
    const correctCount = activeTestStage.quizQuestions.filter(
      (q, idx) => testAnswers[idx] === q.correctIndex,
    ).length;
    if (correctCount >= Math.ceil(activeTestStage.quizQuestions.length * 0.67)) {
      setCelebrateCoins(activeTestStage.rewardCoins);
      onStagePassed(activeTestStage.stageNumber);
    }
  };

  if (loading) {
    return (
      <div id="lesson-path" className="space-y-8 pt-2">
        {[1, 2].map((s) => (
          <div key={s} className="space-y-6">
            <div className="h-20 rounded-[16px] border border-white/[0.06] bg-[#111827] animate-pulse" />
            <div className="flex flex-col items-center gap-8 py-4">
              {[0, 1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  style={{
                    transform: `translateX(${(isMobile ? MOBILE_OFFSETS : DESKTOP_OFFSETS)[n]}px)`,
                  }}
                  className="h-[72px] w-[72px] rounded-full bg-[#151D2E] animate-pulse"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error && stages.length === 0) {
    return (
      <div
        id="lesson-path"
        className="rounded-[16px] border border-white/[0.06] bg-[#111827] p-10 text-center space-y-4"
      >
        <p className="text-sm font-semibold text-[#F1F5F9]">
          Darslar yoʻlini yuklashda xatolik yuz berdi
        </p>
        <p className="text-xs text-[#94A3B8]">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Qayta urinish</span>
        </button>
      </div>
    );
  }

  if (stages.length === 0) {
    return (
      <div
        id="lesson-path"
        className="rounded-[16px] border border-white/[0.06] bg-[#111827] p-10 text-center space-y-2"
      >
        <p className="text-sm font-bold text-[#F1F5F9]">
          {level} darajasi uchun darslar tez kunda qoʻshiladi
        </p>
        <p className="text-xs text-[#94A3B8]">
          Yuqoridagi daraja tanlagich orqali boshqa darajani tanlab koʻrishingiz mumkin.
        </p>
      </div>
    );
  }

  const offsets = isMobile ? MOBILE_OFFSETS : DESKTOP_OFFSETS;

  return (
    <div id="lesson-path" className="relative space-y-12 pb-16">
      {stages.map((stage) => {
        const isStageActive = stage.lessons.some((l) => l.status === 'current');
        const totalNodesInStage = stage.lessons.length + 1; // 5 lessons + 1 stage test
        const svgHeight = (totalNodesInStage - 1) * ROW_STEP + 92;

        // Build coordinates for 5 lesson nodes + 1 trophy node
        const coords = Array.from({ length: totalNodesInStage }, (_, idx) => {
          const offset = offsets[idx % offsets.length];
          return {
            x: SVG_CENTER_X + offset,
            y: idx * ROW_STEP + 44,
            offset,
          };
        });

        return (
          <section key={stage.stageNumber} className="space-y-8">
            <StageHeader stage={stage} isActive={isStageActive} />

            {/* Sine-curve trail container */}
            <div className="relative mx-auto flex flex-col items-center w-full max-w-[400px]">
              {/* Curved SVG connecting line behind nodes */}
              <svg
                aria-hidden
                width={SVG_WIDTH}
                height={svgHeight}
                viewBox={`0 0 ${SVG_WIDTH} ${svgHeight}`}
                className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 overflow-visible"
              >
                {coords.slice(0, -1).map((start, idx) => {
                  const end = coords[idx + 1];
                  const prevLesson = stage.lessons[idx];
                  const isSolidCompleted = prevLesson?.status === 'completed';
                  const d = `M ${start.x} ${start.y} C ${start.x} ${start.y + 56}, ${end.x} ${end.y - 56}, ${end.x} ${end.y}`;

                  return (
                    <path
                      key={idx}
                      d={d}
                      fill="none"
                      stroke={isSolidCompleted ? '#FF5A1F' : '#334155'}
                      strokeWidth={isSolidCompleted ? 4 : 3}
                      strokeLinecap="round"
                      strokeDasharray={isSolidCompleted ? undefined : '7 7'}
                    />
                  );
                })}
              </svg>

              {/* 5 Lesson Nodes */}
              <div className="relative z-10 w-full flex flex-col items-center">
                {stage.lessons.map((lesson, idx) => {
                  const { offset } = coords[idx];
                  const isSelected = selectedNodeId === lesson.id;

                  return (
                    <div
                      key={lesson.id}
                      style={{ height: ROW_STEP }}
                      className="relative flex flex-col items-center justify-start pt-1"
                    >
                      <PathNode
                        node={lesson}
                        offsetX={offset}
                        isSelected={isSelected}
                        nodeRef={lesson.status === 'current' ? currentNodeRef : undefined}
                        onSelect={() =>
                          setSelectedNodeId((prev) => (prev === lesson.id ? null : lesson.id))
                        }
                      />

                      <AnimatePresence>
                        {isSelected && (
                          <div className="absolute top-[94px] z-30 flex justify-center">
                            <LessonPopover
                              node={lesson}
                              onClose={() => setSelectedNodeId(null)}
                              onSkipViaStageTest={() => openStageTest(stage)}
                            />
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}

                {/* Stage Test Node (Gold rounded-square with trophy) */}
                <div
                  style={{ height: 112 }}
                  className="relative flex flex-col items-center justify-start pt-1"
                >
                  <div
                    className="flex flex-col items-center"
                    style={{
                      transform: `translateX(${coords[totalNodesInStage - 1].offset}px)`,
                    }}
                  >
                    <motion.button
                      type="button"
                      onClick={() => openStageTest(stage)}
                      whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                      aria-label={`${stage.stageNumber}-bosqich testi (+${stage.rewardCoins} tanga)`}
                      className={`grid h-[72px] w-[72px] place-items-center rounded-2xl cursor-pointer transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B942] ${
                        stage.stageTestPassed
                          ? 'bg-[#22C55E] text-white shadow-[0_10px_24px_-8px_rgba(34,197,94,0.6)]'
                          : 'bg-[#F5B942] text-[#0A0F1C] shadow-[0_10px_28px_-6px_rgba(245,185,66,0.55),inset_0_2px_0_rgba(255,255,255,0.4)]'
                      }`}
                    >
                      {stage.stageTestPassed ? (
                        <CheckCircle2 className="h-7 w-7 stroke-[2.5]" />
                      ) : (
                        <Trophy className="h-7 w-7 stroke-[2.25]" />
                      )}
                    </motion.button>

                    <span className="mt-2 text-xs font-bold text-[#F5B942]">
                      Bosqich testi
                    </span>
                    <span className="text-[11px] font-semibold text-[#94A3B8]">
                      +{stage.rewardCoins} tanga
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* Floating "↑ Joriy dars" button when current node is off screen */}
      <AnimatePresence>
        {showFloatingJump && currentLessonNode && (
          <motion.button
            type="button"
            onClick={scrollToCurrent}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            aria-label="Joriy darsga qaytish"
            className="fixed bottom-20 md:bottom-6 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#151D2E]/95 backdrop-blur-md px-4 py-2.5 text-xs font-bold text-[#F1F5F9] shadow-[0_12px_32px_rgba(0,0,0,0.6)] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[#FF5A1F]" />
            <span>Joriy dars</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Stage Test + Confetti Modal */}
      <AnimatePresence>
        {activeTestStage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${activeTestStage.stageNumber}-bosqich testi`}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.22 }}
              className="relative w-full max-w-lg overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#111827] p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            >
              {/* Confetti burst on passing stage test */}
              {celebrateCoins && !shouldReduceMotion && (
                <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 flex justify-center overflow-visible">
                  {CONFETTI_PIECES.map((piece) => (
                    <motion.span
                      key={piece.id}
                      initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                      animate={{
                        x: piece.x,
                        y: piece.y,
                        opacity: 0,
                        scale: 0.8,
                        rotate: piece.rotate,
                      }}
                      transition={{ duration: 1.1, delay: piece.delay, ease: 'easeOut' }}
                      style={{ backgroundColor: piece.color }}
                      className="absolute h-2.5 w-2.5 rounded-sm"
                    />
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#F5B942]/15 text-[#F5B942]">
                    <Trophy className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#F1F5F9]">
                      {activeTestStage.stageNumber}-bosqich testi: {activeTestStage.title}
                    </h3>
                    <p className="text-[11px] text-[#94A3B8]">
                      Mukofot: +{activeTestStage.rewardCoins} tanga
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTestStage(null)}
                  aria-label="Testni yopish"
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/[0.06] bg-[#151D2E] text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {celebrateCoins ? (
                <div className="py-6 text-center space-y-4">
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#22C55E]/15 text-[#22C55E]">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xl font-bold text-[#F1F5F9]">
                      Bosqich muvaffaqiyatli yakunlandi!
                    </h4>
                    <p className="text-xs text-[#94A3B8]">
                      Keyingi bosqich ochildi va hisobingizga tangalar qoʻshildi.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#F5B942]/40 bg-[#F5B942]/15 px-4 py-2 text-sm font-bold text-[#F5B942]">
                    <Coins className="h-4 w-4" />
                    <span>+{celebrateCoins} tanga</span>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveTestStage(null)}
                      className="mt-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-7 py-2.5 text-xs font-bold text-white cursor-pointer"
                    >
                      Davom ettirish
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {activeTestStage.quizQuestions.map((q, qIdx) => {
                      const chosen = testAnswers[qIdx];
                      return (
                        <div
                          key={qIdx}
                          className="rounded-2xl border border-white/[0.06] bg-[#151D2E] p-4 space-y-2.5"
                        >
                          <p className="text-xs sm:text-sm font-semibold text-[#F1F5F9]">
                            {qIdx + 1}. {q.prompt}
                          </p>
                          <div className="space-y-1.5">
                            {q.options.map((opt, optIdx) => {
                              const selected = chosen === optIdx;
                              const isRight = q.correctIndex === optIdx;
                              let cls =
                                'border-white/[0.06] bg-[#111827] text-[#F1F5F9] hover:border-white/20';
                              if (testSubmitted) {
                                if (isRight) {
                                  cls = 'border-[#22C55E] bg-[#22C55E]/15 text-[#22C55E]';
                                } else if (selected && !isRight) {
                                  cls = 'border-rose-500 bg-rose-500/15 text-rose-400';
                                }
                              } else if (selected) {
                                cls = 'border-[#FF5A1F] bg-[#FF5A1F]/15 text-[#FF5A1F]';
                              }

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  disabled={testSubmitted}
                                  onClick={() =>
                                    setTestAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                                  }
                                  className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {testSubmitted && (
                            <p className="text-[11px] text-[#94A3B8] pt-1">
                              Izoh: {q.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {testSubmitted ? (
                    <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                      <p className="text-xs font-semibold text-[#94A3B8]">
                        Oʻtish uchun kamida 2 ta toʻgʻri javob kerak.
                      </p>
                      <button
                        type="button"
                        onClick={() => openStageTest(activeTestStage)}
                        className="rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-5 py-2 text-xs font-bold text-white cursor-pointer"
                      >
                        Qayta urinish
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={
                        Object.keys(testAnswers).length < activeTestStage.quizQuestions.length
                      }
                      onClick={handleTestSubmit}
                      className="w-full rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] py-3 text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-45"
                    >
                      Testni yakunlash
                    </button>
                  )}
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
