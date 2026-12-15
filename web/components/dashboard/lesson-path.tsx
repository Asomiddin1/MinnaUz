'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { api, type StageReviewSubmitResponse } from '@/lib/api';
import { CoinIcon } from '@/components/shared/coin-icon';
import { StageSign } from '@/components/dashboard/stage-header';
import { LanternNode } from '@/components/dashboard/path-node';
import { LessonPopover } from '@/components/dashboard/lesson-popover';
import { ToriiGate } from '@/components/dashboard/torii-gate-node';
import { Kitsune } from '@/components/dashboard/kitsune';
import { CityDiorama3D } from '@/components/dashboard/city-diorama-3d';
import type { JlptLevel } from '@/components/dashboard/tab-context';
import { getCurriculumConfig, type RoadStyleId } from '@/lib/curriculum';
import type { PathLessonNode, PathStage } from '@/lib/lesson-path-data';
import { useAdaptiveQuality } from '@/lib/use-adaptive-quality';

interface LessonPathProps {
  level: JlptLevel;
  stages: PathStage[];
  courseSlug?: string | null;
  highlightLessonId?: string | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onStagePassed: (stageNumber: number) => void;
  onOpenAlphabet?: () => void;
  onSwitchLevel?: (level: JlptLevel) => void;
  onCustomLessonSelect?: (lesson: PathLessonNode, stage: PathStage) => void;
}

const DESKTOP_ROW_STEP = 142;
const MOBILE_ROW_STEP = 118;
const DESKTOP_AMPLITUDE = 270; // Full-screen wide sweeping S-curve
const MOBILE_AMPLITUDE = 104;
const SVG_WIDTH = 900;
const SVG_CENTER_X = SVG_WIDTH / 2;
const LIST_TOP_PAD = 14;

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  x: ((i % 8) - 3.5) * 42,
  y: -140 - (i % 4) * 35,
  rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 18),
  color: ['#FF5A1F', '#F5B942', '#22C55E', '#38BDF8'][i % 4],
  delay: (i % 6) * 0.04,
}));

interface CurvePoint {
  x: number;
  y: number;
  offset: number;
  slopeX: number;
}

/**
 * Generates an angled, sweeping S-curve across the full screen width
 * so consecutive lessons always step diagonally (never vertically flat).
 */
function buildStageCurvePoints(
  nodeCount: number,
  dir: 1 | -1,
  amplitude: number,
  rowStep: number,
): { entry: CurvePoint; points: CurvePoint[] } {
  const totalSpanY = (nodeCount + 1.2) * rowStep;

  const makePoint = (theta: number, y: number): CurvePoint => {
    const offset = dir * amplitude * Math.sin(theta);
    const dxDtheta = dir * amplitude * Math.cos(theta);
    const dthetaDy = (2 * Math.PI) / totalSpanY;
    const slopeX = dxDtheta * dthetaDy;
    return {
      x: SVG_CENTER_X + offset,
      y,
      offset,
      slopeX,
    };
  };

  const entry = makePoint(0, 6);
  const points: CurvePoint[] = [];
  for (let i = 0; i < nodeCount; i++) {
    // Non-uniform phase avoids sin(60deg)==sin(120deg) vertical alignment
    const theta = ((i + 0.85) / (nodeCount + 1.2)) * Math.PI * 2;
    const y = LIST_TOP_PAD + i * rowStep + rowStep / 2;
    points.push(makePoint(theta, y));
  }
  points.push(makePoint(Math.PI * 2, LIST_TOP_PAD + nodeCount * rowStep + 56));

  return { entry, points };
}

function bezierSegment(a: CurvePoint, b: CurvePoint): string {
  const dy = b.y - a.y;
  const cp1x = a.x + (a.slopeX * dy) / 3;
  const cp1y = a.y + dy / 3;
  const cp2x = b.x - (b.slopeX * dy) / 3;
  const cp2y = b.y - dy / 3;
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(
    1,
  )}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

function StoneLanternProp({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      {lit && <circle cx="0" cy="-10" r="14" fill="#F5B942" opacity="0.16" />}
      <rect x="-5" y="0" width="10" height="4" rx="1" fill="#334155" />
      <rect x="-2.5" y="-7" width="5" height="7" fill="#475569" />
      <rect
        x="-4.5"
        y="-14"
        width="9"
        height="7"
        rx="1"
        fill={lit ? '#FDE68A' : '#1E293B'}
        stroke="#64748B"
        strokeWidth="1"
      />
      <path d="M-8 -14 L0 -21 L8 -14 Z" fill="#475569" stroke="#64748B" strokeWidth="1" />
    </g>
  );
}

function RoadsideSceneryProp({
  x,
  y,
  roadStyle,
}: {
  x: number;
  y: number;
  roadStyle: RoadStyleId;
}) {
  if (roadStyle === 'tokyo-asphalt' || roadStyle === 'kanazawa-garden') {
    return (
      <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
        <rect x="-2.5" y="-6" width="5" height="14" rx="1" fill="#5C4033" />
        <circle cx="0" cy="-14" r="13" fill="#FB7185" opacity="0.88" />
        <circle cx="-9" cy="-10" r="8" fill="#FDA4AF" opacity="0.9" />
        <circle cx="9" cy="-9" r="8" fill="#F43F5E" opacity="0.8" />
      </g>
    );
  }

  if (roadStyle === 'kyoto-torii' || roadStyle === 'miyajima-tide') {
    return (
      <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
        <rect x="-10" y="-18" width="3.5" height="22" fill="#C8372D" />
        <rect x="6.5" y="-18" width="3.5" height="22" fill="#C8372D" />
        <path d="M-14 -19 Q0 -24 14 -19 L12 -15 Q0 -19 -12 -15 Z" fill="#C8372D" />
        <rect x="-11" y="-12" width="22" height="2.5" fill="#FF5A1F" />
      </g>
    );
  }

  if (roadStyle === 'osaka-canal') {
    return (
      <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
        <rect x="-1.5" y="-18" width="3" height="22" fill="#334155" />
        <rect
          x="-6"
          y="-22"
          width="12"
          height="8"
          rx="2"
          fill="#0F172A"
          stroke="#38BDF8"
          strokeWidth="1.2"
        />
        <circle cx="0" cy="-18" r="2.2" fill="#FF5A1F" />
      </g>
    );
  }

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      <rect x="-2" y="-4" width="4" height="11" fill="#475569" />
      <path d="M-12 -4 L0 -22 L12 -4 Z" fill="#166534" opacity="0.88" />
      <path d="M-9 -12 L0 -28 L9 -12 Z" fill="#22C55E" opacity="0.72" />
    </g>
  );
}

export function PathRoad({
  stage,
  allCurveNodes,
  svgHeight,
}: {
  stage: PathStage;
  allCurveNodes: CurvePoint[];
  svgHeight: number;
}) {
  const fullRoadD = allCurveNodes
    .slice(0, -1)
    .map((start, idx) => {
      const seg = bezierSegment(start, allCurveNodes[idx + 1]);
      return idx === 0 ? seg : seg.replace(/^M\s+[\d.-]+\s+[\d.-]+\s+/, '');
    })
    .join(' ');

  const roadStyle = stage.theme.roadStyle;

  return (
    <svg
      aria-hidden
      width={SVG_WIDTH}
      height={svgHeight}
      viewBox={`0 0 ${SVG_WIDTH} ${svgHeight}`}
      className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 overflow-visible"
    >
      <defs>
        <filter
          id={`orange-glow-${stage.stageNumber}`}
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
        >
          <feGaussianBlur stdDeviation="4.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Distant Japanese Mountain Horizon */}
      <g opacity="0.2">
        <path
          d={`M -60 ${svgHeight * 0.45} L 90 ${svgHeight * 0.32} L 230 ${svgHeight * 0.41} L 450 ${svgHeight * 0.26} L 650 ${svgHeight * 0.39} L 810 ${svgHeight * 0.31} L 960 ${svgHeight * 0.45} Z`}
          fill="#1E293B"
        />
      </g>

      {/* Paved Japanese Roadbed */}
      {fullRoadD && (
        <g>
          <path
            d={fullRoadD}
            fill="none"
            stroke="#334155"
            strokeWidth={42}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.7}
          />
          <path
            d={fullRoadD}
            fill="none"
            stroke="#1A2438"
            strokeWidth={36}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={fullRoadD}
            fill="none"
            stroke="#223049"
            strokeWidth={24}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {roadStyle === 'tokyo-asphalt' && (
            <path
              d={fullRoadD}
              fill="none"
              stroke="rgba(241,245,249,0.34)"
              strokeWidth={2.5}
              strokeDasharray="10 12"
              strokeLinecap="round"
            />
          )}
          {roadStyle === 'kyoto-torii' && (
            <path
              d={fullRoadD}
              fill="none"
              stroke="rgba(200,55,45,0.45)"
              strokeWidth={28}
              strokeDasharray="4 26"
              strokeLinecap="butt"
            />
          )}
          {roadStyle === 'nara-gravel' && (
            <path
              d={fullRoadD}
              fill="none"
              stroke="rgba(245,185,66,0.22)"
              strokeWidth={28}
              strokeDasharray="14 6"
              strokeLinecap="butt"
            />
          )}
          {roadStyle === 'osaka-canal' && (
            <path
              d={fullRoadD}
              fill="none"
              stroke="rgba(56,189,248,0.28)"
              strokeWidth={39}
              strokeLinecap="round"
            />
          )}
          {roadStyle === 'fuji-trail' && (
            <path
              d={fullRoadD}
              fill="none"
              stroke="rgba(226,232,240,0.22)"
              strokeWidth={24}
              strokeDasharray="12 10"
              strokeLinecap="round"
            />
          )}
        </g>
      )}

      {/* Per-segment 10px Traveled Orange Line vs Visible Guide + Roadside Props */}
      {allCurveNodes.slice(0, -1).map((start, idx) => {
        const end = allCurveNodes[idx + 1];
        const segPath = bezierSegment(start, end);
        const lessonForSeg = idx === 0 ? stage.lessons[0] : stage.lessons[idx - 1];
        const isTraveled =
          idx === 0
            ? stage.lessons[0]?.status !== 'locked'
            : lessonForSeg?.status === 'completed';

        const midX = (start.x + end.x) / 2;
        const midY = (start.y + end.y) / 2;
        const propOnRight = idx % 2 === 0;
        const propX = midX + (propOnRight ? 48 : -48);

        return (
          <g key={idx}>
            {isTraveled && (
              <path
                d={segPath}
                fill="none"
                stroke="#FF5A1F"
                strokeWidth={14}
                strokeLinecap="round"
                opacity={0.28}
                filter={`url(#orange-glow-${stage.stageNumber})`}
              />
            )}

            <path
              d={segPath}
              fill="none"
              stroke={isTraveled ? '#FF5A1F' : '#475569'}
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray={isTraveled ? undefined : '10 10'}
              opacity={isTraveled ? 1 : 0.72}
            />

            {idx > 0 && idx % 2 === 1 && (
              <StoneLanternProp x={propX} y={midY + 6} lit={isTraveled} />
            )}
            {idx > 0 && idx % 2 === 0 && (
              <RoadsideSceneryProp x={propX} y={midY + 8} roadStyle={roadStyle} />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function VirtualizedStageSection({
  stage,
  rowStep,
  eagerRender,
  children,
}: {
  stage: PathStage;
  rowStep: number;
  eagerRender: boolean;
  children: React.ReactNode;
}) {
  const sectionRef = React.useRef<HTMLElement | null>(null);
  const [isNearViewport, setIsNearViewport] = React.useState(eagerRender);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mountObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
        }
      },
      { rootMargin: '600px 0px' },
    );

    mountObserver.observe(el);
    return () => mountObserver.disconnect();
  }, []);

  const estimatedHeight = 120 + stage.lessons.length * rowStep + 145;

  return (
    <section
      ref={sectionRef}
      style={{ minHeight: estimatedHeight }}
      className="space-y-8"
    >
      {isNearViewport || eagerRender ? (
        children
      ) : (
        <div className="space-y-8 py-4">
          <div className="mx-auto h-20 max-w-[540px] rounded-[16px] border border-white/[0.06] bg-[#111827]" />
          <div className="flex flex-col items-center gap-12">
            {stage.lessons.map((l) => (
              <div
                key={l.id}
                className="h-[72px] w-[72px] rounded-[26px] border border-white/[0.06] bg-[#151D2E]"
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function LessonPath({
  level,
  stages,
  courseSlug,
  highlightLessonId,
  loading,
  error,
  onRetry,
  onStagePassed,
  onOpenAlphabet,
  onSwitchLevel,
  onCustomLessonSelect,
}: LessonPathProps) {
  const { reducedMotion } = useAdaptiveQuality();
  const cfg = getCurriculumConfig(level);

  const [isMobile, setIsMobile] = React.useState(false);
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(null);
  const [showFloatingJump, setShowFloatingJump] = React.useState(false);
  const [justAdvancedNodeId, setJustAdvancedNodeId] = React.useState<string | null>(null);
  const [walkingThroughStage, setWalkingThroughStage] = React.useState<number | null>(null);

  const [activeTestStage, setActiveTestStage] = React.useState<PathStage | null>(null);
  const [testAnswers, setTestAnswers] = React.useState<Record<number, number>>({});
  const [testSubmitted, setTestSubmitted] = React.useState(false);
  const [submittingTest, setSubmittingTest] = React.useState(false);
  const [testSubmitError, setTestSubmitError] = React.useState<string | null>(null);
  const [serverStageResult, setServerStageResult] = React.useState<StageReviewSubmitResponse | null>(null);
  const [celebrateCoins, setCelebrateCoins] = React.useState<number | null>(null);
  const stageIdempotencyRef = React.useRef<string>('');
  const stageReqSeqRef = React.useRef(0);

  const pathContainerRef = React.useRef<HTMLDivElement | null>(null);
  const currentNodeRef = React.useRef<HTMLButtonElement | null>(null);
  const highlightedNodeRef = React.useRef<HTMLButtonElement | null>(null);
  const nodeButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const autoScrolledKeyRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  const orderedNodeIds = React.useMemo(
    () => stages.flatMap((s) => s.lessons.map((l) => l.id)),
    [stages],
  );

  let currentLessonNode: PathLessonNode | null = null;
  let currentStageIndex = 0;
  for (let sIdx = 0; sIdx < stages.length; sIdx++) {
    const found = stages[sIdx].lessons.find((l) => l.status === 'current');
    if (found) {
      currentLessonNode = found;
      currentStageIndex = sIdx;
      break;
    }
  }

  React.useEffect(() => {
    if (loading || !currentLessonNode) return;
    const storageKey = `minna_last_current_${level}`;
    let clearTimer: ReturnType<typeof setTimeout> | undefined;
    const rafId = requestAnimationFrame(() => {
      try {
        const prevId = sessionStorage.getItem(storageKey);
        if (prevId && prevId !== currentLessonNode.id) {
          setJustAdvancedNodeId(currentLessonNode.id);
          clearTimer = setTimeout(() => setJustAdvancedNodeId(null), 1800);
        }
        sessionStorage.setItem(storageKey, currentLessonNode.id);
      } catch {
        // ignore
      }
    });
    return () => {
      cancelAnimationFrame(rafId);
      if (clearTimer) clearTimeout(clearTimer);
    };
  }, [loading, currentLessonNode, level]);

  React.useEffect(() => {
    if (loading || !highlightLessonId || stages.length === 0) return;
    const scrollTimer = setTimeout(() => {
      setJustAdvancedNodeId(highlightLessonId);
      const target = highlightedNodeRef.current || currentNodeRef.current;
      target?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }, 260);
    const clearTimer = setTimeout(() => setJustAdvancedNodeId(null), 3200);
    return () => {
      clearTimeout(scrollTimer);
      clearTimeout(clearTimer);
    };
  }, [loading, highlightLessonId, stages.length, reducedMotion]);

  React.useEffect(() => {
    if (loading || !currentLessonNode || highlightLessonId) return;
    const key = `${level}-${currentLessonNode.id}`;
    if (autoScrolledKeyRef.current === key) return;
    autoScrolledKeyRef.current = key;

    const timer = setTimeout(() => {
      currentNodeRef.current?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }, 240);
    return () => clearTimeout(timer);
  }, [loading, currentLessonNode, highlightLessonId, level, reducedMotion]);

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
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  const handleNavigateArrow = React.useCallback(
    (currentId: string, direction: 'prev' | 'next') => {
      const idx = orderedNodeIds.indexOf(currentId);
      if (idx === -1) return;
      const targetIdx = direction === 'next' ? idx + 1 : idx - 1;
      const targetId = orderedNodeIds[targetIdx];
      if (!targetId) return;
      const targetBtn = nodeButtonRefs.current.get(targetId);
      targetBtn?.focus();
    },
    [orderedNodeIds],
  );

  const openStageTest = (stage: PathStage) => {
    setSelectedNodeId(null);
    setActiveTestStage(stage);
    setTestAnswers({});
    setTestSubmitted(false);
    setSubmittingTest(false);
    setTestSubmitError(null);
    setServerStageResult(null);
    setCelebrateCoins(null);
    stageReqSeqRef.current += 1;
    stageIdempotencyRef.current =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `stage-${stage.stageNumber}-${stageReqSeqRef.current}`;
  };

  const handleTestSubmit = async () => {
    if (!activeTestStage || submittingTest) return;

    if (activeTestStage.hasBackendReview && courseSlug) {
      setSubmittingTest(true);
      setTestSubmitError(null);
      try {
        const res = await api.submitStageReview(courseSlug, activeTestStage.stageNumber, {
          answers: activeTestStage.quizQuestions.map((q, idx) => ({
            questionIndex: idx,
            selectedAnswer: q.options[testAnswers[idx] ?? -1] ?? '',
          })),
          idempotencyKey: stageIdempotencyRef.current,
        });
        setServerStageResult(res);
        setTestSubmitted(true);
        if (res.passed) {
          setCelebrateCoins(res.earnedCoins || activeTestStage.rewardCoins);
          setWalkingThroughStage(activeTestStage.stageNumber);
          onStagePassed(activeTestStage.stageNumber);
          setTimeout(() => setWalkingThroughStage(null), 2200);
        }
      } catch (err: any) {
        setTestSubmitError(err?.message || 'Bosqich testini tekshirishda xatolik yuz berdi');
      } finally {
        setSubmittingTest(false);
      }
      return;
    }

    setTestSubmitted(true);
    const correctCount = activeTestStage.quizQuestions.filter(
      (q, idx) => testAnswers[idx] === q.correctIndex,
    ).length;
    const minNeeded = Math.ceil((activeTestStage.quizQuestions.length * (activeTestStage.passingPercent || 70)) / 100);
    if (correctCount >= minNeeded) {
      setCelebrateCoins(activeTestStage.rewardCoins);
      setWalkingThroughStage(activeTestStage.stageNumber);
      onStagePassed(activeTestStage.stageNumber);
      setTimeout(() => setWalkingThroughStage(null), 2200);
    }
  };

  if (loading) {
    const skeletonOffsets = [0, 74, 108, 60, -48];
    return (
      <div id="lesson-path" className="space-y-10 pt-2" aria-label="Darslar yuklanmoqda">
        <div className="mx-auto w-full max-w-[540px] rounded-[18px] border border-border bg-card p-4 shadow-xs animate-pulse">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="h-11 w-11 rounded-xl bg-secondary shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <div className="h-5 w-36 rounded-full bg-secondary" />
                  <div className="h-4 w-12 rounded-full bg-secondary/80" />
                </div>
                <div className="h-4 w-3/4 rounded-lg bg-secondary" />
              </div>
            </div>
            <div className="h-7 w-20 rounded-full bg-secondary shrink-0" />
          </div>
        </div>

        <div className="relative mx-auto flex max-w-[540px] flex-col items-center gap-10 py-4">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-4 w-1 rounded-full bg-border/60"
          />
          {skeletonOffsets.map((x, idx) => (
            <div
              key={idx}
              style={{ transform: `translateX(${isMobile ? Math.round(x * 0.55) : x}px)` }}
              className="relative z-10 flex items-center gap-3 animate-pulse"
            >
              <div
                className={`border border-border bg-card shadow-sm flex items-center justify-center ${
                  idx === 0
                    ? 'h-[84px] w-[84px] rounded-[26px]'
                    : 'h-[72px] w-[72px] rounded-[24px]'
                }`}
              >
                <div className="h-8 w-8 rounded-full bg-secondary" />
              </div>
              <div className="h-6 w-16 rounded-full border border-border bg-card" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error && stages.length === 0) {
    return (
      <div
        id="lesson-path"
        className="rounded-[20px] border border-border bg-card p-10 text-center space-y-4 shadow-xs"
      >
        <p className="text-sm font-semibold text-foreground">
          Darslar yoʻlini yuklashda xatolik yuz berdi
        </p>
        <p className="text-xs text-muted-foreground">{error}</p>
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
        className="rounded-[24px] border border-border bg-card p-8 sm:p-12 text-center space-y-4 shadow-xs"
      >
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-border bg-secondary">
          <Sparkles className="h-7 w-7 text-[#FF5A1F]" />
        </div>
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5A1F]/10 px-3 py-1 text-[11px] font-bold text-[#FF5A1F]">
            <span className="font-japanese">{cfg.regionJapanese}</span>
            <span>·</span>
            <span>{cfg.bookName}</span>
          </div>
          <h3 className="text-lg font-extrabold text-foreground">
            Bu daraja uchun darslar tez kunda qoʻshiladi
          </h3>
          <p className="mx-auto max-w-md text-xs sm:text-sm leading-relaxed text-muted-foreground">
            {level === 'BEGINNER'
              ? 'Boshlangʻich Hiragana va Katakana video darslari tayyorlanmoqda. Ungacha Boshlangʻich (Kana) darajasidagi interaktiv xarita orqali barcha harflarni oʻrganishingiz mumkin.'
              : `${cfg.bookName} bosqichi darslari tez orada platformaga joylanadi. Hozircha mavjud kurslar orqali oʻqishni davom ettirishingiz mumkin.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          {level === 'BEGINNER' && onOpenAlphabet && (
            <button
              type="button"
              onClick={onOpenAlphabet}
              className="inline-flex items-center gap-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-5 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer shadow-sm"
            >
              <span>Yapon alifbosini ochish (Hiragana / Katakana)</span>
            </button>
          )}
          {level !== 'N5' && onSwitchLevel && (
            <button
              type="button"
              onClick={() => onSwitchLevel('N5')}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary hover:bg-secondary/80 px-5 py-2.5 text-xs font-bold text-foreground transition-colors cursor-pointer"
            >
              <span>JLPT N5 darslariga oʻtish</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const amplitude = isMobile ? MOBILE_AMPLITUDE : DESKTOP_AMPLITUDE;
  const rowStep = isMobile ? MOBILE_ROW_STEP : DESKTOP_ROW_STEP;

  return (
    <div id="lesson-path" ref={pathContainerRef} className="relative pt-1 pb-6 w-full">
      <div className="relative z-10 space-y-12">
        {stages.map((stage, stageIdx) => {
          const isStageActive = stage.lessons.some((l) => l.status === 'current');
          const eagerRender =
            stageIdx === currentStageIndex ||
            stageIdx === currentStageIndex + 1 ||
            Boolean(highlightLessonId && stage.lessons.some((l) => l.id === highlightLessonId));
          const dir: 1 | -1 = stageIdx % 2 === 0 ? 1 : -1;

          const { entry, points } = buildStageCurvePoints(
            stage.lessons.length,
            dir,
            amplitude,
            rowStep,
          );
          const allCurveNodes = [entry, ...points];
          const svgHeight = points[points.length - 1].y + 52;

          return (
            <VirtualizedStageSection
              key={stage.stageNumber}
              stage={stage}
              rowStep={rowStep}
              eagerRender={eagerRender}
            >
              <StageSign stage={stage} isActive={isStageActive} />

              <div className="relative mx-auto flex flex-col items-center w-full max-w-[960px]">
                {/* 3D Famous City Diorama tucked cleanly inside the wide-open pocket */}
                <div
                  className={`hidden lg:flex absolute top-[14%] z-[5] ${
                    dir === 1 ? 'left-4 xl:left-8' : 'right-4 xl:right-8'
                  }`}
                >
                  <CityDiorama3D
                    kind={stage.theme.diorama}
                    cityName={stage.placeName}
                    japaneseName={stage.placeJapanese}
                    landmark={stage.landmark}
                    accentColor={stage.theme.accentColor}
                    reducedMotion={reducedMotion}
                  />
                </div>

                <PathRoad
                  stage={stage}
                  allCurveNodes={allCurveNodes}
                  svgHeight={svgHeight}
                />

                <div
                  style={{ paddingTop: LIST_TOP_PAD }}
                  className="relative z-10 w-full flex flex-col items-center"
                >
                  {stage.lessons.map((lesson, idx) => {
                    const { offset } = points[idx];
                    const isSelected = selectedNodeId === lesson.id;
                    const isCurrentNode = lesson.status === 'current';
                    const isJustLit = justAdvancedNodeId === lesson.id;
                    const labelSide: 'left' | 'right' = offset >= 0 ? 'right' : 'left';

                    const kitsuneSideOffset =
                      labelSide === 'right'
                        ? isMobile
                          ? -74
                          : -96
                        : isMobile
                        ? 74
                        : 96;

                    return (
                      <div
                        key={lesson.id}
                        style={{ height: rowStep }}
                        className="relative flex items-center justify-center"
                      >
                        {isCurrentNode && (
                          <div
                            aria-hidden
                            style={{
                              transform: `translateX(${offset}px)`,
                              background:
                                'radial-gradient(240px circle at center, rgba(255,90,31,0.08), transparent 70%)',
                            }}
                            className="pointer-events-none absolute -inset-y-44 w-[480px]"
                          />
                        )}

                        {isCurrentNode && (
                          <motion.div
                            initial={
                              isJustLit && !reducedMotion
                                ? {
                                    x: offset - kitsuneSideOffset,
                                    y: -rowStep,
                                    scale: 0.85,
                                    opacity: 0,
                                  }
                                : { x: offset + kitsuneSideOffset, y: 0, opacity: 1 }
                            }
                            animate={{ x: offset + kitsuneSideOffset, y: 0, scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                            className="pointer-events-none absolute top-8 z-10 flex flex-col items-center"
                            aria-hidden
                          >
                            <Kitsune size={68} pose="idle" />
                          </motion.div>
                        )}

                        <LanternNode
                          node={lesson}
                          offsetX={offset}
                          labelSide={labelSide}
                          isSelected={isSelected}
                          justLit={isJustLit}
                          nodeRef={(el) => {
                            if (el) nodeButtonRefs.current.set(lesson.id, el);
                            else nodeButtonRefs.current.delete(lesson.id);
                            if (isCurrentNode) currentNodeRef.current = el;
                            if (highlightLessonId === lesson.id) highlightedNodeRef.current = el;
                          }}
                          onNavigateArrow={(direction) =>
                            handleNavigateArrow(lesson.id, direction)
                          }
                          onSelect={() => {
                            if (onCustomLessonSelect) {
                              onCustomLessonSelect(lesson, stage);
                              return;
                            }
                            setSelectedNodeId((prev) => (prev === lesson.id ? null : lesson.id));
                          }}
                        />

                        {!onCustomLessonSelect && (
                          <AnimatePresence>
                            {isSelected && (
                              <div
                                style={{ transform: `translateX(${isMobile ? 0 : offset * 0.45}px)` }}
                                className="absolute top-[116px] z-30 flex justify-center"
                              >
                                <LessonPopover
                                  node={lesson}
                                  onClose={() => setSelectedNodeId(null)}
                                  onSkipViaStageTest={() => openStageTest(stage)}
                                />
                              </div>
                            )}
                          </AnimatePresence>
                        )}
                      </div>
                    );
                  })}

                  <div className="relative flex items-center justify-center pt-2 pb-3">
                    <ToriiGate
                      label={stage.stageTestLabel}
                      rewardCoins={stage.rewardCoins}
                      isPassed={stage.stageTestPassed}
                      isWalkingThrough={walkingThroughStage === stage.stageNumber}
                      onOpenTest={() => openStageTest(stage)}
                    />
                  </div>
                </div>
              </div>
            </VirtualizedStageSection>
          );
        })}
      </div>

      {/* Dedicated Safe Area for Floating "↑ Joriy dars" Button */}
      <div className="sticky bottom-20 md:bottom-4 z-30 mt-4 flex h-11 items-center justify-end pointer-events-none">
        <AnimatePresence>
          {showFloatingJump && currentLessonNode && (
            <motion.button
              type="button"
              onClick={scrollToCurrent}
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: 12 }}
              transition={{ duration: 0.25 }}
              aria-label="Joriy darsga qaytish"
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border bg-card/95 backdrop-blur-md px-4 py-2.5 text-xs font-bold text-foreground shadow-lg hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]"
            >
              <ArrowUp className="h-3.5 w-3.5 text-[#FF5A1F]" />
              <span>Joriy dars</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Stage Test + Confetti Modal */}
      <AnimatePresence>
        {activeTestStage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${activeTestStage.stageNumber}-bosqich testi`}
              initial={reducedMotion ? false : { opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="relative w-full max-w-lg overflow-hidden rounded-[20px] border border-border bg-card p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            >
              {celebrateCoins && !reducedMotion && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-1/2 flex justify-center overflow-visible"
                >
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

              <div className="flex items-center justify-between border-b border-border pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-[#F5B942]">
                    <Trophy className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-foreground">
                      {activeTestStage.placeName} · {activeTestStage.stageTestLabel}
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      Mukofot: +{activeTestStage.rewardCoins} tanga • Oʻtish: {activeTestStage.passingPercent}%+
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTestStage(null)}
                  aria-label="Testni yopish"
                  className="grid h-8 w-8 place-items-center rounded-full border border-border bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {testSubmitError && (
                <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
                  {testSubmitError}
                </div>
              )}

              {celebrateCoins ? (
                <div className="py-6 text-center space-y-4">
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-[#22C55E]">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xl font-bold text-foreground">
                      Torii darvozasidan oʻtdingiz!
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Keyingi hudud ochildi va hisobingizga tangalar qoʻshildi.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2 text-sm font-bold text-amber-600 dark:text-[#F5B942]">
                    <CoinIcon size={16} />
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
                      const srvAns = serverStageResult?.answers?.find((a) => a.questionIndex === qIdx);
                      return (
                        <div
                          key={qIdx}
                          className="rounded-2xl border border-border bg-secondary/40 p-4 space-y-2.5"
                        >
                          <p className="text-xs sm:text-sm font-semibold text-foreground">
                            {qIdx + 1}. {q.prompt}
                          </p>
                          <div className="space-y-1.5">
                            {q.options.map((opt, optIdx) => {
                              const selected = chosen === optIdx;
                              const isRight = srvAns
                                ? srvAns.correctAnswer === opt
                                : q.correctIndex === optIdx;
                              let cls =
                                'border-border bg-card text-foreground hover:border-primary/40';
                              if (testSubmitted) {
                                if (isRight) {
                                  cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                                } else if (selected && !isRight) {
                                  cls = 'border-destructive bg-destructive/15 text-destructive';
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
                          {testSubmitted && (srvAns?.explanation || q.explanation) && (
                            <div className="uzbek-translation-box px-3 py-2 text-[11px] leading-relaxed">
                              <strong>Izoh:</strong> {srvAns?.explanation || q.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {testSubmitted ? (
                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <p className="text-xs font-semibold text-muted-foreground">
                        Oʻtish uchun kamida {activeTestStage.passingPercent}% natija kerak.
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
                        submittingTest ||
                        Object.keys(testAnswers).length < activeTestStage.quizQuestions.length
                      }
                      onClick={handleTestSubmit}
                      className="w-full rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] py-3 text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-45"
                    >
                      {submittingTest ? 'Tekshirilmoqda...' : 'Testni yakunlash'}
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
