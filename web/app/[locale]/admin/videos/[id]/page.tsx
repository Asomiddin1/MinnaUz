'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Captions,
  FileUp,
  BookMarked,
  Plus,
  Trash2,
  Save,
  Clock,
  ArrowUpDown,
  Loader2,
  CheckCircle2,
  Download,
  Repeat,
  Bot,
  Subtitles,
  Sparkles,
  Languages,
  AlertTriangle,
} from 'lucide-react';
import {
  api,
  type AiLearningPointsResponse,
  type MediaSubtitleCue,
  type MediaVideoDetail,
  type MediaVocabularyItem,
  type SubtitleLanguage,
  type UnifiedSubtitleMatrixRow,
} from '@/lib/api';
import { useLang } from '@/lib/i18n';
import { MediaVideoPlayer } from '@/components/videos/media-video-player';
import { formatMediaDuration, parseClientSubtitlePreview } from '@/lib/subtitle-sync';

type StudioTab = 'matrix' | 'import' | 'vocabulary';

const LANGUAGES: { id: SubtitleLanguage; label: string }[] = [
  { id: 'JA', label: '日本語 (Yaponcha)' },
  { id: 'UZ', label: 'Oʻzbekcha' },
  { id: 'EN', label: 'English' },
  { id: 'RU', label: 'Русский' },
];

function buildMatrixFromTracks(detail: MediaVideoDetail): UnifiedSubtitleMatrixRow[] {
  const jaTrack = detail.subtitleTracks.find((t) => t.language === 'JA')?.cues || [];
  const uzTrack = detail.subtitleTracks.find((t) => t.language === 'UZ')?.cues || [];
  const enTrack = detail.subtitleTracks.find((t) => t.language === 'EN')?.cues || [];
  const ruTrack = detail.subtitleTracks.find((t) => t.language === 'RU')?.cues || [];

  const buckets = new Map<string, UnifiedSubtitleMatrixRow>();

  const attach = (
    cues: MediaSubtitleCue[],
    assign: (row: UnifiedSubtitleMatrixRow, cue: MediaSubtitleCue) => void,
  ) => {
    for (const cue of cues) {
      const key = `${Math.round(cue.startTime * 10)}:${Math.round(cue.endTime * 10)}`;
      let row = buckets.get(key);
      if (!row) {
        row = {
          id: cue.id,
          startTime: cue.startTime,
          endTime: cue.endTime,
          ja: '',
          jaFurigana: '',
          romaji: '',
          uz: '',
          en: '',
          ru: '',
          note: '',
        };
        buckets.set(key, row);
      }
      assign(row, cue);
    }
  };

  attach(jaTrack, (row, c) => {
    row.ja = c.text;
    row.jaFurigana = c.furiganaText || '';
    row.romaji = c.romaji || '';
    row.note = c.note || '';
  });
  attach(uzTrack, (row, c) => {
    row.uz = c.text;
  });
  attach(enTrack, (row, c) => {
    row.en = c.text;
  });
  attach(ruTrack, (row, c) => {
    row.ru = c.text;
  });

  return Array.from(buckets.values()).sort((a, b) => a.startTime - b.startTime);
}

function serializeToVtt(cues: MediaSubtitleCue[]): string {
  const fmt = (sec: number) => {
    const ms = Math.round((sec % 1) * 1000);
    const total = Math.floor(sec);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const pad = (n: number, len = 2) => String(n).padStart(len, '0');
    return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms, 3)}`;
  };
  return [
    'WEBVTT\n',
    ...cues.map((c, idx) => `${idx + 1}\n${fmt(c.startTime)} --> ${fmt(c.endTime)}\n${c.text}\n`),
  ].join('\n');
}

export default function AdminVideoStudioPage() {
  const { lang } = useLang();
  const params = useParams();
  const videoId = params.id as string;

  const [video, setVideo] = React.useState<MediaVideoDetail | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [tab, setTab] = React.useState<StudioTab>('matrix');
  const [liveTime, setLiveTime] = React.useState(0);
  const [seekReq, setSeekReq] = React.useState<{ seconds: number; nonce: number } | null>(null);
  const [loopReq, setLoopReq] = React.useState<{
    startTime: number;
    endTime: number;
    nonce: number;
  } | null>(null);
  const reqNonceRef = React.useRef(0);

  // Matrix state
  const [matrixRows, setMatrixRows] = React.useState<UnifiedSubtitleMatrixRow[]>([]);
  const [savingMatrix, setSavingMatrix] = React.useState(false);

  // Import state
  const [importLang, setImportLang] = React.useState<SubtitleLanguage>('JA');
  const [importFormat, setImportFormat] = React.useState<'srt' | 'vtt' | 'json' | 'youtube'>('youtube');
  const [importContent, setImportContent] = React.useState('');
  const [importing, setImporting] = React.useState(false);

  // Vocabulary state
  const [vocabItems, setVocabItems] = React.useState<MediaVocabularyItem[]>([]);
  const [savingVocab, setSavingVocab] = React.useState(false);
  const [aiExtracting, setAiExtracting] = React.useState(false);
  const [aiLearningPoints, setAiLearningPoints] = React.useState<AiLearningPointsResponse | null>(null);
  const [aiExtractError, setAiExtractError] = React.useState<string | null>(null);

  // FreeTranscriptAPI auto-fetch state
  const [ftLang, setFtLang] = React.useState('ja');
  const [ftMergeSegments, setFtMergeSegments] = React.useState(true);
  const [ftFetching, setFtFetching] = React.useState(false);
  const [ftError, setFtError] = React.useState<string | null>(null);
  const [ftSummary, setFtSummary] = React.useState<string | null>(null);

  // Groq AI batch translation & Furigana state
  const [aiSourceLang, setAiSourceLang] = React.useState<SubtitleLanguage>('JA');
  const [aiTargets, setAiTargets] = React.useState<{ UZ: boolean; EN: boolean; RU: boolean }>({
    UZ: true,
    EN: true,
    RU: true,
  });
  const [aiGenFurigana, setAiGenFurigana] = React.useState(true);
  const [aiGenRomaji, setAiGenRomaji] = React.useState(true);
  const [aiOverwrite, setAiOverwrite] = React.useState(false);
  const [aiTranslating, setAiTranslating] = React.useState(false);
  const [aiTranslateError, setAiTranslateError] = React.useState<string | null>(null);
  const [aiTranslateSummary, setAiTranslateSummary] = React.useState<string | null>(null);

  const [toastMsg, setToastMsg] = React.useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const loadVideo = async () => {
    try {
      const detail = await api.getAdminMediaVideo(videoId);
      setVideo(detail);
      setMatrixRows(buildMatrixFromTracks(detail));
      setVocabItems(detail.vocabulary || []);
    } catch (err) {
      console.error('Failed to load video studio:', err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    let active = true;
    api
      .getAdminMediaVideo(videoId)
      .then((detail) => {
        if (!active) return;
        setVideo(detail);
        setMatrixRows(buildMatrixFromTracks(detail));
        setVocabItems(detail.vocabulary || []);
      })
      .catch((err) => {
        console.error('Failed to load video studio:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [videoId]);

  const addMatrixRow = () => {
    const lastEnd =
      matrixRows.length > 0 ? matrixRows[matrixRows.length - 1].endTime : Math.floor(liveTime);
    setMatrixRows((prev) => [
      ...prev,
      {
        id: `row-${Date.now()}`,
        startTime: Number(lastEnd.toFixed(1)),
        endTime: Number((lastEnd + 5).toFixed(1)),
        ja: '',
        jaFurigana: '',
        romaji: '',
        uz: '',
        en: '',
        ru: '',
        note: '',
      },
    ]);
  };

  const updateMatrixRow = (idx: number, patch: Partial<UnifiedSubtitleMatrixRow>) => {
    setMatrixRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row)),
    );
  };

  const removeMatrixRow = (idx: number) => {
    setMatrixRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const sortMatrixRows = () => {
    setMatrixRows((prev) => [...prev].sort((a, b) => a.startTime - b.startTime));
  };

  const handleSaveMatrix = async () => {
    setSavingMatrix(true);
    try {
      const updated = await api.saveAdminSubtitleMatrix(videoId, matrixRows);
      setVideo(updated);
      setMatrixRows(buildMatrixFromTracks(updated));
      showToast('Barcha subtitr tillari muvaffaqiyatli saqlandi!');
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Subtitrlarni saqlashda xatolik');
    } finally {
      setSavingMatrix(false);
    }
  };

  const handleFetchFreeTranscript = async () => {
    setFtFetching(true);
    setFtError(null);
    setFtSummary(null);
    try {
      const res = await api.fetchAdminFreeTranscript(videoId, {
        lang: ftLang.trim() || 'ja',
        mergeShortSegments: ftMergeSegments,
        saveDirectly: true,
      });
      setVideo(res.video);
      setMatrixRows(buildMatrixFromTracks(res.video));
      setFtSummary(
        `FreeTranscriptAPI (${res.detectedLanguage} -> ${res.trackLanguage}): ${res.cueCount} ta gap saqlandi (xom qatorlar: ${res.rawCount} ta).`,
      );
      showToast(`${res.cueCount} ta subtitr qatori FreeTranscriptAPI orqali yuklandi!`);
    } catch (err: unknown) {
      setFtError(
        err instanceof Error
          ? err.message
          : 'FreeTranscriptAPIʼdan transkript yuklashda xatolik yuz berdi',
      );
    } finally {
      setFtFetching(false);
    }
  };

  const handleAiTranslateSubtitles = async () => {
    const selectedTargets = (['UZ', 'EN', 'RU'] as const).filter((l) => aiTargets[l]);
    if (selectedTargets.length === 0 && !aiGenFurigana && !aiGenRomaji) {
      setAiTranslateError('Kamida bitta tarjima tili yoki Furigana/Romaji tanlang.');
      return;
    }

    setAiTranslating(true);
    setAiTranslateError(null);
    setAiTranslateSummary(null);
    try {
      const res = await api.aiTranslateAdminSubtitles(videoId, {
        sourceLanguage: aiSourceLang,
        targetLanguages: selectedTargets,
        generateFurigana: aiSourceLang === 'JA' ? aiGenFurigana : false,
        generateRomaji: aiSourceLang === 'JA' ? aiGenRomaji : false,
        overwriteExisting: aiOverwrite,
      });
      setVideo(res.video);
      setMatrixRows(buildMatrixFromTracks(res.video));
      setAiTranslateSummary(
        `Groq AI (${res.batchesProcessed} paket): ${res.translatedCount} ta qator uchun Furigana/tarjimalar yaratildi. Jadvalda tahrirlashingiz mumkin.`,
      );
      showToast(`Groq AI orqali ${res.translatedCount} ta qator tarjima qilindi!`);
    } catch (err: unknown) {
      setAiTranslateError(
        err instanceof Error ? err.message : 'Groq AI subtitr tarjimasida xatolik yuz berdi',
      );
    } finally {
      setAiTranslating(false);
    }
  };

  const parsedPreview = React.useMemo(
    () => parseClientSubtitlePreview(importContent, importFormat),
    [importContent, importFormat],
  );

  const handleFileRead = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.srt')) setImportFormat('srt');
    else if (lower.endsWith('.vtt')) setImportFormat('vtt');
    else if (lower.endsWith('.json')) setImportFormat('json');

    const reader = new FileReader();
    reader.onload = () => {
      setImportContent(String(reader.result || ''));
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleImportTrack = async () => {
    if (!importContent.trim()) return;
    setImporting(true);
    try {
      await api.importAdminSubtitleTrack(videoId, importLang, {
        format: importFormat,
        content: importContent,
      });
      await loadVideo();
      setImportContent('');
      showToast(`${importLang} subtitr treki import qilindi!`);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Import qilishda xatolik');
    } finally {
      setImporting(false);
    }
  };

  const handleDeleteTrack = async (language: SubtitleLanguage) => {
    if (!confirm(`${language} subtitr trekini oʻchirmoqchimisiz?`)) return;
    try {
      await api.deleteAdminSubtitleTrack(videoId, language);
      await loadVideo();
      showToast(`${language} subtitr treki oʻchirildi`);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Oʻchirishda xatolik');
    }
  };

  const handleExportVtt = (language: SubtitleLanguage) => {
    const track = video?.subtitleTracks.find((t) => t.language === language);
    if (!track || track.cues.length === 0) return;
    const content = serializeToVtt(track.cues);
    const blob = new Blob([content], { type: 'text/vtt;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${video?.slug || 'subtitles'}-${language.toLowerCase()}.vtt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addVocabItem = () => {
    setVocabItems((prev) => [
      ...prev,
      {
        id: `voc-${Date.now()}`,
        word: '',
        reading: '',
        romaji: '',
        meaningUz: '',
        meaningEn: '',
        meaningRu: '',
        timestamp: Math.floor(liveTime),
        exampleSentence: '',
      },
    ]);
  };

  const updateVocabItem = (idx: number, patch: Partial<MediaVocabularyItem>) => {
    setVocabItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const handleSaveVocab = async () => {
    setSavingVocab(true);
    try {
      const res = await api.saveAdminVideoVocabulary(videoId, vocabItems);
      setVocabItems(res.vocabulary);
      showToast('Lugʻat roʻyxati saqlandi!');
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Lugʻatni saqlashda xatolik');
    } finally {
      setSavingVocab(false);
    }
  };

  const handleAiExtractLearningPoints = async () => {
    setAiExtracting(true);
    setAiExtractError(null);
    try {
      const res = await api.extractAdminVideoLearningPoints(videoId, {
        level: video?.level,
      });
      setAiLearningPoints(res);
    } catch (err: unknown) {
      setAiExtractError(
        err instanceof Error ? err.message : 'AI tahlilida xatolik yuz berdi',
      );
    } finally {
      setAiExtracting(false);
    }
  };

  const appendSuggestedVocab = (
    item: AiLearningPointsResponse['vocabulary'][number],
  ) => {
    setVocabItems((prev) => {
      if (prev.some((v) => v.word === item.word)) return prev;
      return [
        ...prev,
        {
          id: `ai-voc-${Date.now()}-${prev.length}`,
          word: item.word,
          reading: item.reading || '',
          romaji: item.romaji || '',
          meaningUz: item.meaningUz,
          meaningEn: item.meaningEn || '',
          meaningRu: item.meaningRu || '',
          exampleSentence: item.exampleSentence || '',
        },
      ];
    });
  };

  if (loading) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#0071e3]" />
      </div>
    );
  }

  if (!video) {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-3">
        <p className="text-sm font-bold text-foreground">Video topilmadi</p>
        <Link
          href={`/${lang}/admin/videos`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0071e3] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Orqaga qaytish</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={`/${lang}/admin/videos`}
            className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-card hover:bg-secondary shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#0071e3]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#0071e3]">
                {video.category} · {video.level}
              </span>
              <h1 className="text-lg sm:text-xl font-extrabold text-foreground truncate">
                {video.title}
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Subtitrlar (JA + Furigana, UZ, EN, RU) va lugʻat studiyasi
            </p>
          </div>
        </div>

        {toastMsg && (
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            <span>{toastMsg}</span>
          </div>
        )}
      </div>

      {/* Live Preview Player */}
      <div className="rounded-3xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-secondary/30 text-xs">
          <span className="font-bold text-foreground">Jonli koʻrish (Preview)</span>
          <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#0071e3]">
            <Clock className="h-3.5 w-3.5" />
            <span>Joriy vaqt: {liveTime.toFixed(1)}s ({formatMediaDuration(liveTime)})</span>
          </span>
        </div>
        <div className="max-w-3xl mx-auto">
          <MediaVideoPlayer
            key={video.id}
            videoId={video.id}
            title={video.title}
            youtubeId={video.youtubeId}
            videoUrl={video.videoUrl}
            resolvedVideoUrl={video.resolvedVideoUrl}
            subtitleTracks={video.subtitleTracks}
            defaultShadowingMode={false}
            externalSeekRequest={seekReq}
            externalLoopRequest={loopReq}
            onTimeUpdate={setLiveTime}
          />
        </div>
      </div>

      {/* Studio Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {[
          { id: 'matrix', label: `Subtitrlar jadvali (${matrixRows.length})`, icon: Captions },
          { id: 'import', label: 'SRT / VTT / JSON Import', icon: FileUp },
          { id: 'vocabulary', label: `Lugʻat (${vocabItems.length})`, icon: BookMarked },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as StudioTab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0071e3] text-white'
                  : 'bg-secondary/70 text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Unified Cue Matrix */}
      {tab === 'matrix' && (
        <div className="space-y-4">
          {/* FreeTranscriptAPI + Groq AI Automation Panel */}
          <div className="grid lg:grid-cols-2 gap-3.5">
            {video.youtubeId && (
              <div className="rounded-2xl border border-[#0071e3]/25 bg-[#0071e3]/5 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-foreground">
                      <Captions className="h-4 w-4 text-[#0071e3]" />
                      <span>FreeTranscriptAPI — Avto Transkript</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      YouTube videodan vaqtli transkriptni avtomatik yuklaydi va trekka saqlaydi.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-1.5">
                    <label className="text-[11px] font-bold text-muted-foreground">Til:</label>
                    <input
                      type="text"
                      value={ftLang}
                      onChange={(e) => setFtLang(e.target.value)}
                      placeholder="ja"
                      className="h-8 w-16 rounded-lg border border-border bg-background px-2 text-xs font-bold text-center"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ftMergeSegments}
                      onChange={(e) => setFtMergeSegments(e.target.checked)}
                      className="rounded accent-[#0071e3]"
                    />
                    <span>Qisqa qatorlarni gapga birlashtirish</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleFetchFreeTranscript}
                    disabled={ftFetching}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#0071e3] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#0077ed] disabled:opacity-50 cursor-pointer"
                  >
                    {ftFetching ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    <span>{ftFetching ? 'Yuklanmoqda...' : 'FreeTranscriptAPIʼdan olish'}</span>
                  </button>
                </div>

                {ftError && (
                  <div className="flex items-start gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-[11px] text-red-600 dark:text-red-400">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{ftError}</span>
                  </div>
                )}
                {ftSummary && (
                  <div className="flex items-start gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{ftSummary}</span>
                  </div>
                )}
              </div>
            )}

            <div
              className={`rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 space-y-3 ${
                video.youtubeId ? '' : 'lg:col-span-2'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-foreground">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <span>Groq AI — Furigana va Koʻp Tilli Tarjima</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Jadvaldagi qatorlarga Furigana (<code className="font-mono">漢字[かな]</code>), Romaji va UZ/EN/RU tarjima qoʻshadi (tahrirlash mumkin).
                  </p>
                </div>
                <select
                  value={aiSourceLang}
                  onChange={(e) => setAiSourceLang(e.target.value as SubtitleLanguage)}
                  className="h-8 rounded-lg border border-border bg-background px-2 text-[11px] font-bold"
                  aria-label="Manba subtitr tili"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>
                      Manba: {l.id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-[11px] font-semibold text-foreground">
                {aiSourceLang === 'JA' && (
                  <>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aiGenFurigana}
                        onChange={(e) => setAiGenFurigana(e.target.checked)}
                        className="rounded accent-amber-500"
                      />
                      <span>Furigana</span>
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aiGenRomaji}
                        onChange={(e) => setAiGenRomaji(e.target.checked)}
                        className="rounded accent-amber-500"
                      />
                      <span>Romaji</span>
                    </label>
                  </>
                )}
                {(['UZ', 'EN', 'RU'] as const).map((langCode) => (
                  <label key={langCode} className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={aiTargets[langCode]}
                      onChange={(e) =>
                        setAiTargets((prev) => ({ ...prev, [langCode]: e.target.checked }))
                      }
                      className="rounded accent-amber-500"
                    />
                    <span>{langCode}</span>
                  </label>
                ))}
                <label className="inline-flex items-center gap-1 text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aiOverwrite}
                    onChange={(e) => setAiOverwrite(e.target.checked)}
                    className="rounded accent-amber-500"
                  />
                  <span>Mavjudini almashtirish</span>
                </label>

                <button
                  type="button"
                  onClick={handleAiTranslateSubtitles}
                  disabled={aiTranslating || matrixRows.length === 0}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-600 disabled:opacity-50 cursor-pointer"
                >
                  {aiTranslating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Languages className="h-3.5 w-3.5" />
                  )}
                  <span>{aiTranslating ? 'AI tarjima qilmoqda...' : 'AI bilan tarjima qilish (Groq)'}</span>
                </button>
              </div>

              {aiTranslateError && (
                <div className="flex items-start gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-[11px] text-red-600 dark:text-red-400">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{aiTranslateError}</span>
                </div>
              )}
              {aiTranslateSummary && (
                <div className="flex items-start gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{aiTranslateSummary}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Furigana uchun <code className="rounded bg-secondary px-1.5 py-0.5 font-mono">今日[きょう]</code> formatidan foydalaning.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={sortMatrixRows}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground hover:bg-secondary cursor-pointer"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span>Saralash</span>
              </button>
              <button
                type="button"
                onClick={addMatrixRow}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground hover:bg-secondary cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Qator qoʻshish</span>
              </button>
              <button
                type="button"
                onClick={handleSaveMatrix}
                disabled={savingMatrix}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0071e3] px-4 py-2 text-xs font-bold text-white hover:bg-[#0077ed] disabled:opacity-50 cursor-pointer"
              >
                {savingMatrix ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>Saqlash</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {matrixRows.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-xs text-muted-foreground">
                Hali subtitr qatorlari yoʻq. &ldquo;Qator qoʻshish&rdquo; tugmasini bosing yoki SRT/VTT import qiling.
              </div>
            ) : (
              matrixRows.map((row, idx) => (
                <div
                  key={row.id || idx}
                  className="rounded-2xl border border-border bg-card p-4 space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-secondary px-2 py-1 text-[11px] font-extrabold text-muted-foreground">
                        #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <label className="text-[11px] font-bold text-muted-foreground">Boshlash (s):</label>
                        <input
                          type="number"
                          step="0.1"
                          min={0}
                          value={row.startTime}
                          onChange={(e) =>
                            updateMatrixRow(idx, { startTime: Number(e.target.value) || 0 })
                          }
                          className="h-8 w-20 rounded-lg border border-border bg-background px-2 text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateMatrixRow(idx, { startTime: Number(liveTime.toFixed(1)) })
                          }
                          title="Videoning joriy vaqtini olish"
                          className="rounded-lg bg-[#0071e3]/10 px-2 py-1 text-[10px] font-bold text-[#0071e3] hover:bg-[#0071e3]/20 cursor-pointer"
                        >
                          Vaqtni olish
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <label className="text-[11px] font-bold text-muted-foreground">Tugash (s):</label>
                        <input
                          type="number"
                          step="0.1"
                          min={0}
                          value={row.endTime}
                          onChange={(e) =>
                            updateMatrixRow(idx, { endTime: Number(e.target.value) || 0 })
                          }
                          className="h-8 w-20 rounded-lg border border-border bg-background px-2 text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateMatrixRow(idx, { endTime: Number(liveTime.toFixed(1)) })
                          }
                          className="rounded-lg bg-[#0071e3]/10 px-2 py-1 text-[10px] font-bold text-[#0071e3] hover:bg-[#0071e3]/20 cursor-pointer"
                        >
                          Vaqtni olish
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          reqNonceRef.current += 1;
                          setSeekReq({ seconds: row.startTime, nonce: reqNonceRef.current });
                        }}
                        className="rounded-lg bg-secondary px-2 py-1 text-[10px] font-bold text-foreground hover:bg-secondary/80 cursor-pointer"
                      >
                        Shu joyga sakrash
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          reqNonceRef.current += 1;
                          setLoopReq({
                            startTime: row.startTime,
                            endTime: row.endTime,
                            nonce: reqNonceRef.current,
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--torii-soft)] px-2 py-1 text-[10px] font-bold text-[var(--torii)] hover:bg-[var(--torii)] hover:text-white cursor-pointer"
                      >
                        <Repeat className="h-3 w-3" />
                        <span>Loop sinash</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeMatrixRow(idx)}
                      className="grid h-7 w-7 place-items-center rounded-lg text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid md:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-muted-foreground mb-1">
                        Yaponcha (日本語)
                      </label>
                      <input
                        type="text"
                        value={row.ja || ''}
                        onChange={(e) => updateMatrixRow(idx, { ja: e.target.value })}
                        placeholder="おはようございます。"
                        className="h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs font-jp"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-muted-foreground mb-1">
                        Furigana (漢字[かな])
                      </label>
                      <input
                        type="text"
                        value={row.jaFurigana || ''}
                        onChange={(e) => updateMatrixRow(idx, { jaFurigana: e.target.value })}
                        placeholder="今日[きょう]もいい天気[てんき]ですね。"
                        className="h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs font-jp"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-muted-foreground mb-1">
                        Romaji
                      </label>
                      <input
                        type="text"
                        value={row.romaji || ''}
                        onChange={(e) => updateMatrixRow(idx, { romaji: e.target.value })}
                        placeholder="Ohayō gozaimasu."
                        className="h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-muted-foreground mb-1">
                        Oʻzbekcha (UZ)
                      </label>
                      <input
                        type="text"
                        value={row.uz || ''}
                        onChange={(e) => updateMatrixRow(idx, { uz: e.target.value })}
                        className="h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-muted-foreground mb-1">
                        English (EN)
                      </label>
                      <input
                        type="text"
                        value={row.en || ''}
                        onChange={(e) => updateMatrixRow(idx, { en: e.target.value })}
                        className="h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-muted-foreground mb-1">
                        Русский (RU)
                      </label>
                      <input
                        type="text"
                        value={row.ru || ''}
                        onChange={(e) => updateMatrixRow(idx, { ru: e.target.value })}
                        className="h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-muted-foreground mb-1">
                      Shadowing talaffuz / ohang izohi (ixtiyoriy)
                    </label>
                    <input
                      type="text"
                      value={row.note || ''}
                      onChange={(e) => updateMatrixRow(idx, { note: e.target.value })}
                      placeholder="Masalan: 「ですね」 oxirida ohangni koʻtaring"
                      className="h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SRT / VTT / JSON Import & Export */}
      {tab === 'import' && (
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-5">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            {video.youtubeId && (
              <div className="rounded-xl border border-[#0071e3]/25 bg-[#0071e3]/5 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="block text-xs font-extrabold text-foreground">
                    FreeTranscriptAPI orqali tezkor yuklash
                  </span>
                  <span className="block text-[11px] text-muted-foreground">
                    YouTube sahifasidan nusxa koʻchirmasdan transkriptni toʻgʻridan-toʻgʻri oling.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleFetchFreeTranscript}
                  disabled={ftFetching}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0071e3] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0077ed] disabled:opacity-50 cursor-pointer"
                >
                  {ftFetching ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>{ftFetching ? 'Yuklanmoqda...' : `Avto yuklash (${ftLang || 'ja'})`}</span>
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[11px] font-bold text-muted-foreground mb-1">
                  Qaysi tilga import qilinsin?
                </label>
                <select
                  value={importLang}
                  onChange={(e) => setImportLang(e.target.value as SubtitleLanguage)}
                  className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-bold"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-muted-foreground mb-1">
                  Format
                </label>
                <select
                  value={importFormat}
                  onChange={(e) =>
                    setImportFormat(e.target.value as 'srt' | 'vtt' | 'json' | 'youtube')
                  }
                  className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-bold"
                >
                  <option value="youtube">YouTube Transkript (copy-paste)</option>
                  <option value="vtt">WebVTT (.vtt)</option>
                  <option value="srt">SubRip (.srt)</option>
                  <option value="json">JSON</option>
                </select>
              </div>

              <label className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-secondary px-3 text-xs font-bold hover:bg-secondary/80 cursor-pointer">
                <FileUp className="h-3.5 w-3.5" />
                <span>Fayldan yuklash</span>
                <input
                  type="file"
                  accept=".srt,.vtt,.json,.txt"
                  onChange={handleFileRead}
                  className="hidden"
                />
              </label>
            </div>

            <textarea
              rows={10}
              value={importContent}
              onChange={(e) => setImportContent(e.target.value)}
              placeholder={
                importFormat === 'youtube'
                  ? `YouTubeʼdagi "Show transcript" matnini nusxalab qoʻying:\n0:00\nおはようございます。\n0:07\n今日もいい天気ですね。`
                  : `WEBVTT\n\n00:00.000 --> 00:05.000\nおはようございます。`
              }
              className="w-full rounded-xl border border-border bg-background p-3 font-mono text-xs text-foreground"
            />

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                Aniqlangan qatorlar: <strong className="text-foreground">{parsedPreview.length}</strong>
              </span>
              <button
                type="button"
                disabled={importing || parsedPreview.length === 0}
                onClick={handleImportTrack}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0071e3] px-4 py-2 text-xs font-bold text-white hover:bg-[#0077ed] disabled:opacity-50 cursor-pointer"
              >
                {importing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{importLang} trekiga saqlash</span>
              </button>
            </div>
          </div>

          {/* Existing Tracks Overview & Export */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-foreground">Mavjud subtitr treklari</h3>
            <div className="rounded-xl border border-border bg-secondary/25 p-3 text-[11px] text-muted-foreground space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-foreground">
                <Subtitles className="h-3.5 w-3.5 text-[#0071e3]" />
                <span>
                  YouTube subtitr holati:{' '}
                  {video.hasCaptions ? 'Mavjud (YouTubeʼda aniqlangan)' : 'Aniqlanmagan / Qoʻlda'}
                </span>
              </div>
              <p>
                YouTube API uchinchi tomon videolaridan subtitrni toʻgʻridan-toʻgʻri yuklab olishga ruxsat bermaydi (`captions.download`). Chap tomondan YouTube &ldquo;Show transcript&rdquo; matnini yoki `.vtt`/`.srt` faylni import qiling.
              </p>
            </div>
            <div className="space-y-2.5">
              {LANGUAGES.map((l) => {
                const track = video.subtitleTracks.find((t) => t.language === l.id);
                const count = track?.cues.length || 0;
                return (
                  <div
                    key={l.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/20 p-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-foreground">{l.label}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {count > 0 ? `${count} ta vaqtli qator` : 'Hali yuklanmagan'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {count > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleExportVtt(l.id)}
                            title=".vtt yuklab olish"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-card hover:bg-secondary cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTrack(l.id)}
                            title="Trekni oʻchirish"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-card text-destructive hover:bg-destructive/10 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Vocabulary */}
      {tab === 'vocabulary' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Videoda uchraydigan muhim soʻzlar va ularning vaqt belgisi.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAiExtractLearningPoints}
                disabled={aiExtracting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-600 dark:text-purple-300 px-3 py-2 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {aiExtracting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Bot className="h-3.5 w-3.5" />
                )}
                <span>AI bilan soʻz va grammatika ajratish</span>
              </button>
              <button
                type="button"
                onClick={addVocabItem}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold hover:bg-secondary cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Soʻz qoʻshish</span>
              </button>
              <button
                type="button"
                onClick={handleSaveVocab}
                disabled={savingVocab}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0071e3] px-4 py-2 text-xs font-bold text-white hover:bg-[#0077ed] disabled:opacity-50 cursor-pointer"
              >
                {savingVocab ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                <span>Saqlash</span>
              </button>
            </div>
          </div>

          {aiExtractError && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {aiExtractError}
            </div>
          )}

          {aiLearningPoints && (
            <div className="rounded-2xl border border-purple-500/30 bg-purple-500/5 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-purple-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                    AI Tavsiyasi (tahrirlash mumkin)
                  </span>
                  <span className="text-xs font-bold text-foreground">
                    {aiLearningPoints.vocabulary.length} ta soʻz · {aiLearningPoints.grammarPoints.length} ta grammatika
                  </span>
                </div>
                {aiLearningPoints.vocabulary.length > 0 && (
                  <button
                    type="button"
                    onClick={() => aiLearningPoints.vocabulary.forEach(appendSuggestedVocab)}
                    className="rounded-lg bg-purple-600 hover:bg-purple-700 px-3 py-1 text-[11px] font-bold text-white cursor-pointer"
                  >
                    Barcha soʻzlarni qoʻshish
                  </button>
                )}
              </div>

              {aiLearningPoints.vocabulary.length > 0 && (
                <div className="grid sm:grid-cols-2 gap-2">
                  {aiLearningPoints.vocabulary.map((v, i) => (
                    <div
                      key={`${v.word}-${i}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card p-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-jp font-bold text-foreground truncate">
                          {v.word} {v.reading ? `(${v.reading})` : ''}
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {v.meaningUz}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => appendSuggestedVocab(v)}
                        className="rounded-lg bg-secondary hover:bg-[#0071e3] hover:text-white px-2.5 py-1 text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        + Qoʻshish
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {aiLearningPoints.grammarPoints.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-border/60">
                  <p className="text-[11px] font-bold text-foreground">Grammatika nuqtalari:</p>
                  {aiLearningPoints.grammarPoints.map((g, i) => (
                    <div key={`${g.pattern}-${i}`} className="rounded-xl border border-border bg-card p-2.5 text-xs space-y-0.5">
                      <p className="font-jp font-bold text-purple-600 dark:text-purple-300">
                        {g.pattern}
                      </p>
                      <p className="text-[11px] text-foreground/90">{g.explanationUz}</p>
                      {g.example && (
                        <p className="font-jp text-[11px] text-muted-foreground">{g.example}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="space-y-3">
            {vocabItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-xs text-muted-foreground">
                Lugʻat soʻzlari qoʻshilmagan.
              </div>
            ) : (
              vocabItems.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="rounded-2xl border border-border bg-card p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-secondary px-2 py-1 text-[11px] font-bold text-muted-foreground">
                        #{idx + 1}
                      </span>
                      <label className="text-[11px] font-bold text-muted-foreground">Vaqt (s):</label>
                      <input
                        type="number"
                        min={0}
                        step="1"
                        value={item.timestamp ?? ''}
                        onChange={(e) =>
                          updateVocabItem(idx, {
                            timestamp: e.target.value === '' ? undefined : Number(e.target.value),
                          })
                        }
                        className="h-8 w-20 rounded-lg border border-border bg-background px-2 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => updateVocabItem(idx, { timestamp: Math.floor(liveTime) })}
                        className="rounded-lg bg-[#0071e3]/10 px-2 py-1 text-[10px] font-bold text-[#0071e3] cursor-pointer"
                      >
                        Joriy vaqt
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVocabItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="grid h-7 w-7 place-items-center rounded-lg text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={item.word}
                      onChange={(e) => updateVocabItem(idx, { word: e.target.value })}
                      placeholder="Soʻz (天気) *"
                      className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs font-jp"
                    />
                    <input
                      type="text"
                      value={item.reading || ''}
                      onChange={(e) => updateVocabItem(idx, { reading: e.target.value })}
                      placeholder="Oʻqilishi (てんき)"
                      className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs font-jp"
                    />
                    <input
                      type="text"
                      value={item.romaji || ''}
                      onChange={(e) => updateVocabItem(idx, { romaji: e.target.value })}
                      placeholder="Romaji (tenki)"
                      className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs font-mono"
                    />
                  </div>

                  <div className="grid sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={item.meaningUz}
                      onChange={(e) => updateVocabItem(idx, { meaningUz: e.target.value })}
                      placeholder="Maʼnosi (UZ) *"
                      className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={item.meaningEn || ''}
                      onChange={(e) => updateVocabItem(idx, { meaningEn: e.target.value })}
                      placeholder="Meaning (EN)"
                      className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={item.meaningRu || ''}
                      onChange={(e) => updateVocabItem(idx, { meaningRu: e.target.value })}
                      placeholder="Значение (RU)"
                      className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
