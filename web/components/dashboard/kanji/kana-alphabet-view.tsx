'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Volume2,
  CheckCircle2,
  RotateCcw,
  Undo2,
  PenTool,
  X,
  Search,
  Layers,
  Grid3X3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Video,
  AlertCircle,
  Play,
  Lock,
  ArrowRight,
  MapPin,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import {
  api,
  type KanaLearningStatus,
  type KanaProgressItem,
  type KanaScript,
} from '@/lib/api';
import { useLang } from '@/lib/i18n';
import {
  fetchBeginnerVideoLessonsDeduped,
  type BeginnerLessonVideoItem,
} from '@/lib/dashboard-cache';
import { LessonVideoPlayer } from '@/components/shared/lesson-video-player';
import { LessonPath } from '@/components/dashboard/lesson-path';
import {
  buildKanaRoadmapStages,
  getEntriesForKanaStep,
  getKanaStepById,
  type KanaRoadmapStepSpec,
} from '@/lib/kana-roadmap';
import {
  getKanaList,
  GOJUON_HEADERS,
  GOJUON_ROWS,
  type KanaEntry,
  type KanaGroup,
} from '@/lib/kana-data';

type KanaViewMode = 'ROADMAP' | 'GRID' | 'FLASHCARDS';
type StatusFilter = 'ALL' | 'LEARNED' | 'UNLEARNED';

interface NormPoint {
  x: number;
  y: number;
}

function playAcousticFallbackTone() {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.19);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 300);
  } catch {
    // ignore audio context block
  }
}

function playKanaAudio(
  text: string,
  romaji: string,
  onFallbackNotice: (notice: string) => void,
) {
  if (typeof window === 'undefined') return;

  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  if (!synth) {
    playAcousticFallbackTone();
    onFallbackNotice(`Oʻqilishi: [${romaji}] — brauzeringizda ovozli sintez yoqilmagan.`);
    return;
  }

  try {
    const voices = synth.getVoices();
    const hasJapaneseVoice =
      voices.length === 0 || voices.some((v) => v.lang.toLowerCase().startsWith('ja'));

    if (!hasJapaneseVoice) {
      playAcousticFallbackTone();
      onFallbackNotice(`Yaponcha ovoz paketi topilmadi — fonetik oʻqilishi: [${romaji}]`);
      return;
    }

    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const jaVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ja'));
    if (jaVoice) utter.voice = jaVoice;
    utter.lang = 'ja-JP';
    utter.rate = 0.82;
    utter.onerror = () => {
      playAcousticFallbackTone();
      onFallbackNotice(`Oʻqilishi: [${romaji}]`);
    };
    synth.speak(utter);
  } catch {
    playAcousticFallbackTone();
    onFallbackNotice(`Oʻqilishi: [${romaji}]`);
  }
}

function KanaWritingCanvas({
  guideChar,
  onStrokeComplete,
}: {
  guideChar: string;
  onStrokeComplete?: () => void;
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const strokesRef = React.useRef<NormPoint[][]>([]);
  const activeStrokeRef = React.useRef<NormPoint[] | null>(null);
  const drawingRef = React.useRef(false);
  const [strokeCount, setStrokeCount] = React.useState(0);

  const redrawCanvas = React.useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(180, Math.floor(rect.width));
    const height = Math.max(180, Math.floor(rect.height));
    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));

    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Quadrant calligraphy guides
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw saved strokes + active stroke
    const isDark = document.documentElement.classList.contains('dark');
    ctx.strokeStyle = isDark ? '#F8FAFC' : '#0F172A';
    ctx.lineWidth = Math.max(5, Math.min(10, width * 0.032));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawStroke = (pts: NormPoint[]) => {
      if (pts.length === 0) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x * width, pts[0].y * height);
      if (pts.length === 1) {
        ctx.lineTo(pts[0].x * width + 0.1, pts[0].y * height + 0.1);
      } else {
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x * width, pts[i].y * height);
        }
      }
      ctx.stroke();
    };

    for (const s of strokesRef.current) drawStroke(s);
    if (activeStrokeRef.current) drawStroke(activeStrokeRef.current);

    ctx.restore();
  }, []);

  // ResizeObserver redraws vector strokes cleanly without quality loss
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    redrawCanvas();
    const observer = new ResizeObserver(() => redrawCanvas());
    observer.observe(el);
    return () => observer.disconnect();
  }, [redrawCanvas]);

  const toNormPoint = (e: React.PointerEvent<HTMLCanvasElement>): NormPoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    activeStrokeRef.current = [toNormPoint(e)];
    redrawCanvas();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !activeStrokeRef.current) return;
    e.preventDefault();
    activeStrokeRef.current.push(toNormPoint(e));
    redrawCanvas();
  };

  const finishStroke = () => {
    if (!drawingRef.current || !activeStrokeRef.current) return;
    drawingRef.current = false;
    if (activeStrokeRef.current.length > 0) {
      strokesRef.current = [...strokesRef.current, activeStrokeRef.current];
      setStrokeCount(strokesRef.current.length);
      onStrokeComplete?.();
    }
    activeStrokeRef.current = null;
    redrawCanvas();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
  };

  const handleClear = () => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    drawingRef.current = false;
    setStrokeCount(0);
    redrawCanvas();
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-muted-foreground inline-flex items-center gap-1.5">
          <PenTool className="h-3.5 w-3.5 text-primary" />
          <span>Yozib mashq qiling (sichqoncha / barmoq / stilus)</span>
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={strokeCount === 0}
            onClick={handleUndo}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-secondary/80 disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="h-3 w-3" />
            <span>Bekor</span>
          </button>
          <button
            type="button"
            disabled={strokeCount === 0}
            onClick={handleClear}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-secondary px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-secondary/80 disabled:opacity-40 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Tozalash</span>
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-2xl border-2 border-dashed border-border bg-secondary/30 select-none"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 grid place-items-center font-japanese text-[150px] font-bold text-muted-foreground/15 leading-none select-none"
        >
          {guideChar}
        </div>
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="relative z-10 h-full w-full touch-none cursor-crosshair"
        />
      </div>
    </div>
  );
}

export function KanaAlphabetView({
  onGoToBeginnerCourse,
}: {
  onGoToBeginnerCourse?: () => void;
}) {
  const { lang } = useLang();
  const [script, setScript] = React.useState<KanaScript>('HIRAGANA');
  const [group, setGroup] = React.useState<KanaGroup>('GOJUON');
  const [viewMode, setViewMode] = React.useState<KanaViewMode>('ROADMAP');
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('ALL');
  const [search, setSearch] = React.useState('');

  const [progressMap, setProgressMap] = React.useState<Record<string, KanaProgressItem>>({});
  const [stats, setStats] = React.useState({ hiraganaLearned: 0, katakanaLearned: 0, totalLearned: 0 });
  const [progressLoading, setProgressLoading] = React.useState(true);
  const [syncError, setSyncError] = React.useState<string | null>(null);
  const [audioNotice, setAudioNotice] = React.useState<string | null>(null);

  const [selectedKana, setSelectedKana] = React.useState<KanaEntry | null>(null);
  const [flashcardIndex, setFlashcardIndex] = React.useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = React.useState(false);

  const [courseVideos, setCourseVideos] = React.useState<BeginnerLessonVideoItem[]>([]);
  const [videosLoading, setVideosLoading] = React.useState(true);
  const [activeVideo, setActiveVideo] = React.useState<BeginnerLessonVideoItem | null>(null);

  const [passedKanaStages, setPassedKanaStages] = React.useState<number[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem('minna_passed_kana_stages');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [activeStep, setActiveStep] = React.useState<KanaRoadmapStepSpec | null>(null);
  const [stepSelectedEntry, setStepSelectedEntry] = React.useState<KanaEntry | null>(null);
  const [stepSavingBatch, setStepSavingBatch] = React.useState(false);
  const [stepQuizAnswers, setStepQuizAnswers] = React.useState<Record<number, string>>({});
  const [stepQuizChecked, setStepQuizChecked] = React.useState(false);

  const keyFor = (sc: KanaScript, ch: string) => `${sc}:${ch}`;

  React.useEffect(() => {
    let active = true;
    api
      .getKanaProgress()
      .then((res) => {
        if (!active) return;
        const map: Record<string, KanaProgressItem> = {};
        for (const item of res.items || []) {
          map[keyFor(item.script, item.kana)] = item;
        }
        setProgressMap(map);
        setStats(res.stats || { hiraganaLearned: 0, katakanaLearned: 0, totalLearned: 0 });
      })
      .catch(() => {
        // guest or offline fallback gracefully keeps empty progress
      })
      .finally(() => {
        if (active) setProgressLoading(false);
      });

    fetchBeginnerVideoLessonsDeduped(lang)
      .then((list) => {
        if (active) setCourseVideos(list);
      })
      .catch(() => {
        if (active) setCourseVideos([]);
      })
      .finally(() => {
        if (active) setVideosLoading(false);
      });

    return () => {
      active = false;
    };
  }, [lang]);

  const triggerAudio = (text: string, romaji: string) => {
    setAudioNotice(null);
    playKanaAudio(text, romaji, (msg) => {
      setAudioNotice(msg);
      window.setTimeout(() => setAudioNotice(null), 4000);
    });
  };

  const updateKanaStatus = async (
    entry: KanaEntry,
    nextStatus: KanaLearningStatus,
    practiced = false,
    targetScript: KanaScript = script,
  ) => {
    const mapKey = keyFor(targetScript, entry.kana);
    const prevMap = progressMap;
    const prevStats = stats;

    // Optimistic update
    const nextMap = { ...progressMap };
    const wasLearned =
      prevMap[mapKey]?.status === 'LEARNED' || prevMap[mapKey]?.status === 'MASTERED';
    const willBeLearned = nextStatus === 'LEARNED' || nextStatus === 'MASTERED';

    if (nextStatus === 'UNLEARNED') {
      delete nextMap[mapKey];
    } else {
      nextMap[mapKey] = {
        id: prevMap[mapKey]?.id || `temp-${mapKey}`,
        kana: entry.kana,
        script: targetScript,
        romaji: entry.romaji,
        status: nextStatus,
        practiceCount: (prevMap[mapKey]?.practiceCount || 0) + (practiced ? 1 : 0),
        lastPracticedAt: new Date().toISOString(),
      };
    }

    const delta = wasLearned === willBeLearned ? 0 : willBeLearned ? 1 : -1;
    setProgressMap(nextMap);
    setStats({
      hiraganaLearned: Math.max(
        0,
        stats.hiraganaLearned + (targetScript === 'HIRAGANA' ? delta : 0),
      ),
      katakanaLearned: Math.max(
        0,
        stats.katakanaLearned + (targetScript === 'KATAKANA' ? delta : 0),
      ),
      totalLearned: Math.max(0, stats.totalLearned + delta),
    });
    setSyncError(null);

    try {
      const res = await api.saveKanaProgress({
        kana: entry.kana,
        script: targetScript,
        romaji: entry.romaji,
        status: nextStatus,
        practiced,
      });
      if (res.stats) setStats(res.stats);
      if (res.items) {
        const synced: Record<string, KanaProgressItem> = {};
        for (const it of res.items) synced[keyFor(it.script, it.kana)] = it;
        setProgressMap(synced);
      }
    } catch {
      setProgressMap(prevMap);
      setStats(prevStats);
      setSyncError('Jarayonni saqlashda xatolik yuz berdi. Internetni tekshiring.');
    }
  };

  const handleCompleteRoadmapStep = async (
    step: KanaRoadmapStepSpec,
    entries: KanaEntry[],
  ) => {
    if (stepSavingBatch || entries.length === 0) return;
    const prevMap = progressMap;
    const prevStats = stats;

    // Optimistic batch update (max 60 per API contract; chunk if larger like Dakuten+Yoon 58)
    const nextMap = { ...progressMap };
    let addedDelta = 0;
    const nowIso = new Date().toISOString();
    for (const entry of entries) {
      const mk = keyFor(step.script, entry.kana);
      const already =
        nextMap[mk]?.status === 'LEARNED' || nextMap[mk]?.status === 'MASTERED';
      if (!already) addedDelta += 1;
      nextMap[mk] = {
        id: nextMap[mk]?.id || `temp-${mk}`,
        kana: entry.kana,
        script: step.script,
        romaji: entry.romaji,
        status: 'LEARNED',
        practiceCount: (nextMap[mk]?.practiceCount || 0) + 1,
        lastPracticedAt: nowIso,
      };
    }

    setProgressMap(nextMap);
    setStats({
      hiraganaLearned:
        stats.hiraganaLearned + (step.script === 'HIRAGANA' ? addedDelta : 0),
      katakanaLearned:
        stats.katakanaLearned + (step.script === 'KATAKANA' ? addedDelta : 0),
      totalLearned: stats.totalLearned + addedDelta,
    });
    setSyncError(null);
    setStepSavingBatch(true);

    try {
      const payload = entries.map((entry) => ({
        kana: entry.kana,
        script: step.script,
        romaji: entry.romaji,
        status: 'LEARNED' as KanaLearningStatus,
        practiced: true,
      }));
      // Chunk to <= 50 items safely within @ArrayMaxSize(60)
      let latestRes = null;
      for (let i = 0; i < payload.length; i += 50) {
        latestRes = await api.saveKanaProgressBatch(payload.slice(i, i + 50));
      }
      if (latestRes?.stats) setStats(latestRes.stats);
      if (latestRes?.items) {
        const synced: Record<string, KanaProgressItem> = {};
        for (const it of latestRes.items) synced[keyFor(it.script, it.kana)] = it;
        setProgressMap(synced);
      }
      setActiveStep(null);
    } catch {
      setProgressMap(prevMap);
      setStats(prevStats);
      setSyncError('Bosqich harflarini saqlashda xatolik yuz berdi. Qayta urinib koʻring.');
    } finally {
      setStepSavingBatch(false);
    }
  };

  const handleKanaStagePassed = (stageNumber: number) => {
    setPassedKanaStages((prev) => {
      const next = Array.from(new Set([...prev, stageNumber]));
      try {
        localStorage.setItem('minna_passed_kana_stages', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const openStepModal = (stepId: string) => {
    const spec = getKanaStepById(stepId);
    if (!spec) return;
    const entries = getEntriesForKanaStep(spec);
    setScript(spec.script);
    setActiveStep(spec);
    setStepSelectedEntry(entries[0] || null);
    setStepQuizAnswers({});
    setStepQuizChecked(false);
  };

  const allInScript = React.useMemo(() => getKanaList(script), [script]);

  const filteredKana = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return allInScript.filter((item) => {
      if (item.group !== group) return false;
      const saved = progressMap[keyFor(script, item.kana)];
      const isLearned = saved?.status === 'LEARNED' || saved?.status === 'MASTERED';
      if (statusFilter === 'LEARNED' && !isLearned) return false;
      if (statusFilter === 'UNLEARNED' && isLearned) return false;
      if (q) {
        return (
          item.kana.includes(q) ||
          item.pair.includes(q) ||
          item.romaji.toLowerCase().includes(q) ||
          item.exampleUz.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allInScript, group, progressMap, script, statusFilter, search]);

  const scriptLearnedCount =
    script === 'HIRAGANA' ? stats.hiraganaLearned : stats.katakanaLearned;
  const scriptPct = Math.min(100, Math.round((scriptLearnedCount / allInScript.length) * 100));
  const currentCard = filteredKana[flashcardIndex] || null;

  const scriptVideos = React.useMemo(() => {
    if (viewMode === 'ROADMAP') return courseVideos;
    const matched = courseVideos.filter((v) => v.script === script || v.script === 'BOTH');
    return matched.length > 0 ? matched : courseVideos;
  }, [courseVideos, script, viewMode]);

  const roadmapStages = React.useMemo(
    () => buildKanaRoadmapStages(progressMap, passedKanaStages),
    [progressMap, passedKanaStages],
  );

  const totalKanaCount = allInScript.length * 2; // 104 Hiragana + 104 Katakana
  const totalKanaPct = Math.min(100, Math.round((stats.totalLearned / Math.max(1, totalKanaCount)) * 100));

  return (
    <div id="kana-alphabet-root" className="space-y-5 animate-in fade-in duration-200">
      {/* Banner Header */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[#FF5A1F]/10 px-2.5 py-1 text-[11px] font-bold text-[#FF5A1F]">
              Yapon alifbosi · Hiragana & Katakana
            </span>
            <span className="text-xs font-semibold text-muted-foreground tabular-nums">
              {progressLoading
                ? '...'
                : viewMode === 'ROADMAP'
                  ? `Jami: ${stats.totalLearned} / ${totalKanaCount} belgi (${totalKanaPct}%)`
                  : `${scriptLearnedCount} / ${allInScript.length} oʻzlashtirildi (${scriptPct}%)`}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-foreground">
            {viewMode === 'ROADMAP'
              ? 'Hiragana (ひらがな) va Katakana (カタカナ) xaritasi'
              : `${script === 'HIRAGANA' ? 'Hiragana (ひらがな)' : 'Katakana (カタカナ)'} jadvali va yozuv mashqi`}
          </h2>
          <p className="text-xs text-muted-foreground">
            {viewMode === 'ROADMAP'
              ? 'Qadamma-qadam xarita orqali harflarni oʻrganing, talaffuz va yozuvni mashq qiling hamda bosqich testlarini topshiring.'
              : 'Har bir harfga bosing: talaffuzni tinglang, yozuv taxtachasida mashq qiling va oʻzlashtirilgan deb belgilang.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onGoToBeginnerCourse && (
            <button
              type="button"
              onClick={onGoToBeginnerCourse}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary hover:bg-secondary/80 px-3.5 py-2 text-xs font-bold text-foreground transition-colors cursor-pointer"
            >
              <Video className="h-3.5 w-3.5 text-[#FF5A1F]" />
              <span>Video kurs</span>
            </button>
          )}
          <div className="inline-flex rounded-xl border border-border bg-secondary/60 p-1">
            <button
              type="button"
              onClick={() => setViewMode('ROADMAP')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer transition-all ${
                viewMode === 'ROADMAP'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <MapPin className="h-3.5 w-3.5 text-[#FF5A1F]" />
              <span>Xarita</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('GRID');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer transition-all ${
                viewMode === 'GRID'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              <span>Jadval</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('FLASHCARDS');
                setFlashcardIndex(0);
                setFlashcardFlipped(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer transition-all ${
                viewMode === 'FLASHCARDS'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Flashcard</span>
            </button>
          </div>
        </div>
      </div>

      {/* Course Video Lessons for Hiragana / Katakana */}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-[#FF5A1F]/10 text-[#FF5A1F]">
              <Video className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-foreground">
                {script === 'HIRAGANA' ? 'Hiragana video darslari' : 'Katakana video darslari'}
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Boshlangʻich kurs ichidagi haqiqiy video darslar bilan harflarni oʻrganing
              </p>
            </div>
          </div>
          {onGoToBeginnerCourse && (
            <button
              type="button"
              onClick={onGoToBeginnerCourse}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5A1F] hover:underline cursor-pointer"
            >
              <span>Kurs xaritasi</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {videosLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-xl bg-secondary/50 animate-pulse" />
            ))}
          </div>
        ) : scriptVideos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-secondary/20 px-4 py-3 text-xs text-muted-foreground">
            {script === 'HIRAGANA' ? 'Hiragana' : 'Katakana'} video darslari tez kunda qoʻshiladi. Ungacha quyidagi interaktiv jadval, audio va yozuv taxtachasi bilan mashq qilishingiz mumkin.
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {scriptVideos.map((v) =>
              v.isLocked ? (
                <Link
                  key={v.id}
                  href={v.href}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-secondary/30 px-3.5 py-3 text-left opacity-80 hover:opacity-100 transition-opacity"
                >
                  <div className="min-w-0 space-y-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground truncate block">
                      {v.moduleTitle}
                    </span>
                    <p className="text-xs font-bold text-foreground truncate">{v.title}</p>
                  </div>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-secondary text-muted-foreground">
                    <Lock className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ) : (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setActiveVideo(v)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/30 hover:border-[#FF5A1F]/50 hover:bg-secondary/60 px-3.5 py-3 text-left transition-all cursor-pointer group"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground truncate">
                        {v.moduleTitle}
                      </span>
                      {v.isCompleted && (
                        <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                      )}
                    </div>
                    <p className="text-xs font-bold text-foreground truncate">{v.title}</p>
                  </div>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#FF5A1F]/15 text-[#FF5A1F] group-hover:bg-[#FF5A1F] group-hover:text-white transition-colors">
                    <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                  </span>
                </button>
              ),
            )}
          </div>
        )}
      </div>

      {/* Script Switcher + Progress Bar (shown in Jadval & Flashcard modes) */}
      {viewMode !== 'ROADMAP' && (
      <div className="rounded-2xl border border-border bg-card p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setScript('HIRAGANA');
                setFlashcardIndex(0);
                setFlashcardFlipped(false);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                script === 'HIRAGANA'
                  ? 'bg-[#FF5A1F] text-white shadow-sm'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="font-japanese">あ</span>
              <span>Hiragana</span>
              <span className="rounded-md bg-black/15 px-1.5 py-0.5 text-[10px] tabular-nums">
                {stats.hiraganaLearned}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setScript('KATAKANA');
                setFlashcardIndex(0);
                setFlashcardFlipped(false);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                script === 'KATAKANA'
                  ? 'bg-[#FF5A1F] text-white shadow-sm'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="font-japanese">ア</span>
              <span>Katakana</span>
              <span className="rounded-md bg-black/15 px-1.5 py-0.5 text-[10px] tabular-nums">
                {stats.katakanaLearned}
              </span>
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setFlashcardIndex(0);
              }}
              placeholder="Belgi yoki romaji qidirish..."
              className="w-full rounded-xl border border-border bg-secondary/40 pl-9 pr-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${scriptPct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'GOJUON', label: 'Asosiy (46)' },
                { id: 'DAKUTEN', label: 'Tovushli ゛゜ (25)' },
                { id: 'YOON', label: 'Qoʻshma (33)' },
              ] as { id: KanaGroup; label: string }[]
            ).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  setGroup(g.id);
                  setFlashcardIndex(0);
                  setFlashcardFlipped(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  group === g.id
                    ? 'bg-foreground text-background'
                    : 'bg-secondary/60 text-muted-foreground hover:text-foreground'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'ALL', label: 'Barchasi' },
                { id: 'LEARNED', label: 'Oʻzlashtirilgan' },
                { id: 'UNLEARNED', label: 'Oʻrganilmagan' },
              ] as { id: StatusFilter; label: string }[]
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setStatusFilter(st.id);
                  setFlashcardIndex(0);
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                    : 'bg-secondary/40 text-muted-foreground hover:text-foreground'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      )}

      {syncError && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs font-semibold text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{syncError}</span>
        </div>
      )}

      {audioNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-xs font-semibold text-foreground">
          <Volume2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{audioNotice}</span>
        </div>
      )}

      {/* VIEW 0: INTERACTIVE S-CURVE ROADMAP (XARITA) */}
      {viewMode === 'ROADMAP' ? (
        <LessonPath
          level="BEGINNER"
          stages={roadmapStages}
          loading={progressLoading}
          error={null}
          onRetry={() => {}}
          onStagePassed={handleKanaStagePassed}
          onCustomLessonSelect={(lesson) => openStepModal(lesson.id)}
        />
      ) : viewMode === 'GRID' ? (
        filteredKana.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center space-y-2">
            <BookOpen className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="text-sm font-bold text-foreground">Mos belgilar topilmadi</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
              }}
              className="text-xs font-bold text-primary hover:underline cursor-pointer"
            >
              Filtrni tozalash
            </button>
          </div>
        ) : group === 'GOJUON' && !search.trim() && statusFilter === 'ALL' ? (
          <div className="rounded-2xl border border-border bg-card p-3 sm:p-5 space-y-3 overflow-x-auto">
            <div className="min-w-[340px] space-y-2.5">
              <div className="grid grid-cols-5 gap-2 sm:gap-3 text-center">
                {GOJUON_HEADERS.map((h) => (
                  <div
                    key={h}
                    className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    {h}
                  </div>
                ))}
              </div>

              {GOJUON_ROWS.map((rowKey) => {
                const rowItems = filteredKana.filter((item) => item.rowLabel === rowKey);
                return (
                  <div key={rowKey} className="grid grid-cols-5 gap-2 sm:gap-3">
                    {[0, 1, 2, 3, 4].map((col) => {
                      const entry = rowItems.find((i) => i.colIndex === col);
                      if (!entry) {
                        return (
                          <div
                            key={`${rowKey}-${col}`}
                            className="h-20 sm:h-24 rounded-2xl border border-dashed border-border/40 bg-secondary/15"
                          />
                        );
                      }
                      const saved = progressMap[keyFor(script, entry.kana)];
                      const learned =
                        saved?.status === 'LEARNED' || saved?.status === 'MASTERED';

                      return (
                        <button
                          key={entry.kana}
                          type="button"
                          onClick={() => {
                            triggerAudio(entry.kana, entry.romaji);
                            setSelectedKana(entry);
                          }}
                          className={`group relative h-20 sm:h-24 rounded-2xl border p-2 flex flex-col items-center justify-center transition-all cursor-pointer hover:-translate-y-0.5 hover:border-primary/50 ${
                            learned
                              ? 'border-emerald-500/40 bg-emerald-500/10'
                              : 'border-border bg-secondary/40 hover:bg-secondary/80'
                          }`}
                        >
                          {learned && (
                            <CheckCircle2 className="absolute top-1.5 right-1.5 h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          )}
                          <span className="font-japanese text-2xl sm:text-3xl font-bold text-foreground leading-none">
                            {entry.kana}
                          </span>
                          <span className="mt-1.5 text-[11px] sm:text-xs font-mono font-bold text-muted-foreground group-hover:text-primary">
                            {entry.romaji}
                          </span>
                          <span className="hidden sm:block text-[10px] text-muted-foreground/60 font-japanese">
                            {entry.pair}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
            {filteredKana.map((entry) => {
              const saved = progressMap[keyFor(script, entry.kana)];
              const learned = saved?.status === 'LEARNED' || saved?.status === 'MASTERED';
              return (
                <button
                  key={entry.kana}
                  type="button"
                  onClick={() => {
                    triggerAudio(entry.kana, entry.romaji);
                    setSelectedKana(entry);
                  }}
                  className={`group relative rounded-2xl border p-3 flex flex-col items-center justify-center transition-all cursor-pointer hover:-translate-y-0.5 hover:border-primary/50 ${
                    learned
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-border bg-card hover:bg-secondary/60'
                  }`}
                >
                  {learned && (
                    <CheckCircle2 className="absolute top-1.5 right-1.5 h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  )}
                  <span className="font-japanese text-2xl sm:text-3xl font-bold text-foreground">
                    {entry.kana}
                  </span>
                  <span className="mt-1 text-xs font-mono font-bold text-muted-foreground group-hover:text-primary">
                    {entry.romaji}
                  </span>
                </button>
              );
            })}
          </div>
        )
      ) : (
        /* VIEW 2: KANA FLASHCARDS */
        <div className="max-w-md mx-auto space-y-5">
          {!currentCard ? (
            <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center space-y-2">
              <p className="text-sm font-bold text-foreground">Mashq uchun belgilar topilmadi</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
                <span>
                  {script === 'HIRAGANA' ? 'Hiragana' : 'Katakana'} · {group}
                </span>
                <span className="rounded-xl bg-primary/10 px-3 py-1 text-primary tabular-nums">
                  {flashcardIndex + 1} / {filteredKana.length}
                </span>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => setFlashcardFlipped((v) => !v)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFlashcardFlipped((v) => !v);
                  }
                }}
                className="min-h-[300px] rounded-3xl border-2 border-border bg-card p-6 sm:p-8 shadow-lg flex flex-col justify-between items-center text-center cursor-pointer select-none hover:border-primary/40 transition-colors"
              >
                <div className="w-full flex items-center justify-between text-xs text-muted-foreground">
                  <span className="rounded-lg bg-secondary px-2.5 py-1 font-semibold">
                    Juftligi: <strong className="font-japanese text-foreground">{currentCard.pair}</strong>
                  </span>
                  <span>{flashcardFlipped ? 'Maʼlumot' : 'Belgi'}</span>
                </div>

                {!flashcardFlipped ? (
                  <div className="my-auto py-4 space-y-3">
                    <div className="font-japanese text-7xl sm:text-8xl font-bold text-foreground">
                      {currentCard.kana}
                    </div>
                  </div>
                ) : (
                  <div className="my-auto py-4 space-y-3 animate-in fade-in zoom-in-95">
                    <div className="text-3xl font-black font-mono text-[#FF5A1F]">
                      {currentCard.romaji}
                    </div>
                    <p className="text-xs text-muted-foreground max-w-xs">{currentCard.uzTip}</p>
                    <div className="uzbek-translation-box px-4 py-2.5 text-xs">
                      <span className="font-japanese font-bold text-foreground">
                        {currentCard.exampleWord}
                      </span>{' '}
                      <span className="text-muted-foreground">({currentCard.exampleReading})</span> —{' '}
                      <strong>{currentCard.exampleUz}</strong>
                    </div>
                  </div>
                )}

                <div className="w-full flex items-center justify-between pt-3 border-t border-border">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerAudio(currentCard.kana, currentCard.romaji);
                    }}
                    className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground cursor-pointer"
                    title="Talaffuzni tinglash"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <span className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
                    <RotateCw className="h-3 w-3" />
                    Aylantirish uchun bosing
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={flashcardIndex === 0}
                  onClick={() => {
                    setFlashcardFlipped(false);
                    setFlashcardIndex((i) => Math.max(0, i - 1));
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl border border-border bg-secondary py-2.5 text-xs font-bold text-foreground disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Oldingi</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const isSaved = Boolean(progressMap[keyFor(script, currentCard.kana)]);
                    void updateKanaStatus(currentCard, isSaved ? 'UNLEARNED' : 'LEARNED');
                  }}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold cursor-pointer transition-colors ${
                    progressMap[keyFor(script, currentCard.kana)]
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {progressMap[keyFor(script, currentCard.kana)]
                      ? 'Oʻzlashtirilgan ✓'
                      : 'Oʻzlashtirdim'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={flashcardIndex >= filteredKana.length - 1}
                  onClick={() => {
                    setFlashcardFlipped(false);
                    setFlashcardIndex((i) => Math.min(filteredKana.length - 1, i + 1));
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-primary py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-40 cursor-pointer"
                >
                  <span>Keyingi</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* DETAIL & WRITING CANVAS MODAL */}
      {activeStep && (() => {
        const stepEntries = getEntriesForKanaStep(activeStep);
        const focused = stepSelectedEntry || stepEntries[0];
        const learnedInStep = stepEntries.filter((e) => {
          const s = progressMap[keyFor(activeStep.script, e.kana)];
          return s?.status === 'LEARNED' || s?.status === 'MASTERED';
        }).length;
        const quizPool = stepEntries.slice(0, 4);

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in"
            onClick={() => setActiveStep(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={activeStep.title}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl rounded-3xl border border-border bg-card shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4 bg-secondary/40">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#FF5A1F] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                      {activeStep.stepNumber}-qadam · {activeStep.script === 'HIRAGANA' ? 'Hiragana' : 'Katakana'}
                    </span>
                    <span className="text-xs font-bold text-muted-foreground tabular-nums">
                      {learnedInStep} / {stepEntries.length} oʻzlashtirildi
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-foreground truncate">
                    {activeStep.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">{activeStep.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStep(null)}
                  aria-label="Yopish"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {/* Step Characters Strip */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
                    <span>Ushbu bosqich harflari (ustiga bosing — eshitish va yozish):</span>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                    {stepEntries.map((entry) => {
                      const isSel = focused?.kana === entry.kana;
                      const isDone = Boolean(progressMap[keyFor(activeStep.script, entry.kana)]);
                      return (
                        <button
                          key={entry.kana}
                          type="button"
                          onClick={() => {
                            setStepSelectedEntry(entry);
                            triggerAudio(entry.kana, entry.romaji);
                          }}
                          className={`relative flex flex-col items-center justify-center rounded-xl border py-2.5 px-1.5 transition-all cursor-pointer ${
                            isSel
                              ? 'border-[#FF5A1F] bg-[#FF5A1F]/12 ring-2 ring-[#FF5A1F]/25'
                              : isDone
                                ? 'border-emerald-500/40 bg-emerald-500/10'
                                : 'border-border bg-secondary/35 hover:bg-secondary/70'
                          }`}
                        >
                          {isDone && (
                            <CheckCircle2 className="absolute top-1 right-1 h-3 w-3 text-emerald-500" />
                          )}
                          <span className="font-japanese text-xl font-bold text-foreground">
                            {entry.kana}
                          </span>
                          <span className="text-[11px] font-mono text-muted-foreground">
                            {entry.romaji}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Focused Character Practice: Details + Writing Canvas */}
                {focused && (
                  <div className="grid gap-4 md:grid-cols-2 rounded-2xl border border-border bg-secondary/20 p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="grid h-14 w-14 place-items-center rounded-2xl border border-border bg-card font-japanese text-3xl font-bold text-foreground">
                            {focused.kana}
                          </div>
                          <div>
                            <div className="text-lg font-black font-mono text-[#FF5A1F]">
                              {focused.romaji}
                            </div>
                            <div className="text-[11px] text-muted-foreground font-japanese">
                              Jufti: {focused.pair}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => triggerAudio(focused.kana, focused.romaji)}
                          className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground cursor-pointer"
                          title="Talaffuzni tinglash"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="text-xs text-foreground/90 leading-relaxed">{focused.uzTip}</p>

                      <div className="rounded-xl border border-border bg-card px-3 py-2.5 text-xs">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                          Misol soʻz
                        </span>
                        <span className="font-japanese font-bold text-foreground">
                          {focused.exampleWord}
                        </span>{' '}
                        <span className="font-mono text-muted-foreground">
                          ({focused.exampleReading})
                        </span>{' '}
                        — <span className="uzbek-translation-label font-semibold">{focused.exampleUz}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const isSaved = Boolean(progressMap[keyFor(activeStep.script, focused.kana)]);
                          void updateKanaStatus(
                            focused,
                            isSaved ? 'UNLEARNED' : 'LEARNED',
                            true,
                            activeStep.script,
                          );
                        }}
                        className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer transition-colors ${
                          progressMap[keyFor(activeStep.script, focused.kana)]
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                            : 'bg-secondary text-foreground hover:bg-secondary/80 border border-border'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          {progressMap[keyFor(activeStep.script, focused.kana)]
                            ? 'Bu belgi oʻzlashtirilgan ✓'
                            : 'Shu belgini belgilash'}
                        </span>
                      </button>
                    </div>

                    <KanaWritingCanvas
                      guideChar={focused.kana}
                      onStrokeComplete={() => {
                        if (!progressMap[keyFor(activeStep.script, focused.kana)]) {
                          void updateKanaStatus(focused, 'LEARNING', true, activeStep.script);
                        }
                      }}
                    />
                  </div>
                )}

                {/* Mini Recognition Quiz (4 chars) */}
                {quizPool.length >= 2 && (
                  <div className="rounded-2xl border border-border bg-secondary/20 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-foreground">
                        <HelpCircle className="h-4 w-4 text-[#FF5A1F]" />
                        <span>Tezkor tekshiruv (Oʻqilishini toping)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStepQuizChecked(true)}
                        className="rounded-lg bg-foreground text-background px-3 py-1 text-[11px] font-bold cursor-pointer hover:opacity-90"
                      >
                        Tekshirish
                      </button>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {quizPool.map((qItem, qIdx) => {
                        const opts = quizPool.map((o) => o.romaji);
                        const picked = stepQuizAnswers[qIdx];
                        return (
                          <div key={qItem.kana} className="rounded-xl border border-border bg-card p-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-japanese text-xl font-bold text-foreground">
                                {qItem.kana}
                              </span>
                              <button
                                type="button"
                                onClick={() => triggerAudio(qItem.kana, qItem.romaji)}
                                className="text-primary hover:opacity-80 cursor-pointer"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              {opts.map((opt) => {
                                const isSel = picked === opt;
                                const isCorrect = opt === qItem.romaji;
                                let cls = 'border-border bg-secondary/40 text-foreground';
                                if (isSel) cls = 'border-[#FF5A1F] bg-[#FF5A1F]/15 text-[#FF5A1F] font-bold';
                                if (stepQuizChecked) {
                                  if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold';
                                  else if (isSel) cls = 'border-destructive bg-destructive/20 text-destructive font-bold';
                                }
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() =>
                                      setStepQuizAnswers((prev) => ({ ...prev, [qIdx]: opt }))
                                    }
                                    className={`rounded-lg border px-2 py-1 text-xs font-mono cursor-pointer transition-colors ${cls}`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3.5 bg-card">
                <span className="text-xs text-muted-foreground">
                  Bosqich yakunlansa xaritadagi keyingi qadam yonadi.
                </span>
                <button
                  type="button"
                  disabled={stepSavingBatch}
                  onClick={() => void handleCompleteRoadmapStep(activeStep, stepEntries)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {stepSavingBatch
                      ? 'Saqlanmoqda...'
                      : `Bosqichni yakunlash (${stepEntries.length} ta belgi)`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="w-full max-w-3xl rounded-3xl border border-border bg-card overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5 bg-secondary/40">
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF5A1F]">
                  {activeVideo.courseTitle} · {activeVideo.moduleTitle}
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-foreground truncate">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Yopish"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <LessonVideoPlayer
              videoUrl={activeVideo.videoUrl}
              title={activeVideo.title}
              autoplay
            />

            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-border bg-card">
              <p className="text-xs text-muted-foreground">
                Videodan soʻng dars mashqlari va testini bajarib keyingi darsni ochishingiz mumkin.
              </p>
              <Link
                href={activeVideo.href}
                onClick={() => setActiveVideo(null)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF5A1F] hover:bg-[#FF7A45] px-4 py-2 text-xs font-bold text-white transition-colors"
              >
                <span>Toʻliq dars va testga oʻtish</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {selectedKana && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in"
          onClick={() => setSelectedKana(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedKana.kana} mashqi`}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
              <div className="flex items-center gap-3.5">
                <div className="grid h-16 w-16 place-items-center rounded-2xl border border-border bg-secondary font-japanese text-4xl font-bold text-foreground">
                  {selectedKana.kana}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-black font-mono text-[#FF5A1F]">
                      {selectedKana.romaji}
                    </span>
                    <span className="rounded-lg bg-secondary px-2 py-0.5 text-xs font-semibold text-muted-foreground font-japanese">
                      Jufti: {selectedKana.pair}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{selectedKana.uzTip}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedKana(null)}
                aria-label="Yopish"
                className="grid h-8 w-8 place-items-center rounded-full border border-border bg-secondary text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-secondary/40 px-4 py-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Misol soʻz
                </div>
                <div className="text-sm font-bold text-foreground font-japanese mt-0.5">
                  {selectedKana.exampleWord}{' '}
                  <span className="font-mono text-xs text-muted-foreground">
                    ({selectedKana.exampleReading})
                  </span>{' '}
                  — <span className="uzbek-translation-label font-sans">{selectedKana.exampleUz}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => triggerAudio(selectedKana.exampleWord, selectedKana.exampleReading)}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground cursor-pointer"
                title="Misolni tinglash"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>

            <KanaWritingCanvas
              key={selectedKana.kana}
              guideChar={selectedKana.kana}
              onStrokeComplete={() => {
                // Birinchi yozuv mashqidan soʻng agar hali saqlanmagan boʻlsa LEARNING holatida belgilab qoʻyamiz
                const existing = progressMap[keyFor(script, selectedKana.kana)];
                if (!existing) {
                  void updateKanaStatus(selectedKana, 'LEARNING', true);
                }
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => triggerAudio(selectedKana.kana, selectedKana.romaji)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3.5 py-2 text-xs font-bold text-foreground hover:bg-secondary/80 cursor-pointer"
              >
                <Volume2 className="h-4 w-4 text-primary" />
                <span>Talaffuzni tinglash</span>
              </button>

              {(() => {
                const current = progressMap[keyFor(script, selectedKana.kana)];
                const isLearned =
                  current?.status === 'LEARNED' || current?.status === 'MASTERED';
                return (
                  <button
                    type="button"
                    onClick={() =>
                      void updateKanaStatus(
                        selectedKana,
                        isLearned ? 'UNLEARNED' : 'LEARNED',
                        true,
                      )
                    }
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer transition-colors ${
                      isLearned
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{isLearned ? 'Oʻzlashtirilgan ✓' : 'Oʻzlashtirdim deb belgilash'}</span>
                  </button>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
