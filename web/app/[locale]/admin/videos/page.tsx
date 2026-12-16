'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Video,
  Headphones,
  Film,
  Music,
  Plus,
  Search,
  Edit2,
  Trash2,
  Captions,
  Eye,
  EyeOff,
  Clock,
  UploadCloud,
  PlayCircle,
  Loader2,
  CheckCircle2,
  X,
  BookMarked,
  Sparkles,
  AlertTriangle,
  Bot,
  ExternalLink,
  Subtitles,
} from 'lucide-react';
import {
  api,
  type AdminMediaVideoItem,
  type AiVideoMetadataSuggestion,
  type CreateMediaVideoDto,
  type MediaCategory,
  type YouTubeMetadataResponse,
} from '@/lib/api';
import { useLang } from '@/lib/i18n';
import { formatDurationBadge, formatMediaDuration } from '@/lib/subtitle-sync';

const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'] as const;

const CATEGORY_OPTIONS: { id: MediaCategory; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'PODCAST', label: 'Podkast', icon: Headphones },
  { id: 'ANIME', label: 'Anime', icon: Film },
  { id: 'SONG', label: 'Qoʻshiq', icon: Music },
];

export default function AdminVideosPage() {
  const { lang } = useLang();
  const router = useRouter();

  const [videos, setVideos] = React.useState<AdminMediaVideoItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState<'ALL' | MediaCategory>('ALL');
  const [levelFilter, setLevelFilter] = React.useState<string>('ALL');

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [sourceType, setSourceType] = React.useState<'youtube' | 'upload'>('youtube');
  const [uploadingVideo, setUploadingVideo] = React.useState(false);
  const [uploadPercent, setUploadPercent] = React.useState(0);
  const [uploadingThumb, setUploadingThumb] = React.useState(false);
  const [fetchingYtMeta, setFetchingYtMeta] = React.useState(false);
  const [ytMeta, setYtMeta] = React.useState<YouTubeMetadataResponse | null>(null);
  const [ytMetaError, setYtMetaError] = React.useState<string | null>(null);
  const [aiSuggesting, setAiSuggesting] = React.useState(false);
  const [aiSuggestion, setAiSuggestion] = React.useState<AiVideoMetadataSuggestion | null>(null);
  const [aiError, setAiError] = React.useState<string | null>(null);
  const [autoFetchTranscript, setAutoFetchTranscript] = React.useState(true);
  const [savePhaseLabel, setSavePhaseLabel] = React.useState<string | null>(null);
  const lastAutoFetchedUrlRef = React.useRef<string>('');

  const [form, setForm] = React.useState<CreateMediaVideoDto>({
    category: 'PODCAST',
    level: 'N5',
    title: '',
    titleRu: '',
    titleEn: '',
    japaneseTitle: '',
    description: '',
    descriptionRu: '',
    descriptionEn: '',
    videoUrl: '',
    thumbnailUrl: '',
    durationSeconds: 0,
    defaultSpeed: 1,
    shadowingPauseSeconds: 3,
    shadowingTip: '',
    order: 0,
    isPublished: true,
    isFeatured: false,
  });

  const loadVideos = React.useCallback(async () => {
    try {
      const list = await api.getAdminMediaVideos();
      setVideos(list || []);
    } catch (err) {
      console.error('Failed to load admin videos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    api
      .getAdminMediaVideos()
      .then((list) => {
        if (active) setVideos(list || []);
      })
      .catch((err) => {
        console.error('Failed to load admin videos:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setSourceType('youtube');
    setUploadPercent(0);
    setYtMeta(null);
    setYtMetaError(null);
    setAiSuggestion(null);
    setAiError(null);
    setAutoFetchTranscript(true);
    setSavePhaseLabel(null);
    lastAutoFetchedUrlRef.current = '';
    setForm({
      category: 'PODCAST',
      level: 'N5',
      title: '',
      titleRu: '',
      titleEn: '',
      japaneseTitle: '',
      description: '',
      descriptionRu: '',
      descriptionEn: '',
      videoUrl: '',
      thumbnailUrl: '',
      durationSeconds: 300,
      defaultSpeed: 0.85,
      shadowingPauseSeconds: 3,
      shadowingTip: '',
      order: videos.length + 1,
      isPublished: true,
      isFeatured: false,
    });
    setModalOpen(true);
  };

  const openEditModal = (v: AdminMediaVideoItem) => {
    setEditingId(v.id);
    const isUpload = Boolean(v.videoUrl) && !v.youtubeId && !v.videoUrl.toLowerCase().includes('youtu');
    setSourceType(isUpload ? 'upload' : 'youtube');
    setUploadPercent(0);
    setYtMeta(null);
    setYtMetaError(null);
    setAiSuggestion(null);
    setAiError(null);
    lastAutoFetchedUrlRef.current = v.videoUrl || '';
    setForm({
      category: v.category,
      level: v.level,
      title: v.title || '',
      titleRu: v.titleRu || '',
      titleEn: v.titleEn || '',
      japaneseTitle: v.japaneseTitle || '',
      description: v.description || '',
      descriptionRu: v.descriptionRu || '',
      descriptionEn: v.descriptionEn || '',
      videoUrl: v.videoUrl || '',
      thumbnailUrl: v.thumbnailUrl || '',
      durationSeconds: v.durationSeconds || 0,
      defaultSpeed: v.defaultSpeed ?? 1,
      shadowingPauseSeconds: v.shadowingPauseSeconds ?? 3,
      shadowingTip: v.shadowingTip || '',
      order: v.order || 0,
      isPublished: v.isPublished,
      isFeatured: v.isFeatured,
    });
    setModalOpen(true);
  };

  const runFetchYouTubeMeta = React.useCallback(
    async (rawUrl: string, forceRefresh = false) => {
      const trimmed = rawUrl.trim();
      if (!trimmed) return;
      setFetchingYtMeta(true);
      setYtMetaError(null);
      try {
        const meta = await api.getAdminYouTubeMeta(trimmed, {
          excludeId: editingId || undefined,
          refresh: forceRefresh,
        });
        setYtMeta(meta);
        setForm((prev) => ({
          ...prev,
          videoUrl: meta.videoUrl,
          title: prev.title.trim() ? prev.title : meta.title || prev.title,
          description: prev.description?.trim()
            ? prev.description
            : meta.description
              ? meta.description.slice(0, 450)
              : prev.description,
          thumbnailUrl: prev.thumbnailUrl?.trim() ? prev.thumbnailUrl : meta.thumbnailUrl,
          durationSeconds:
            prev.durationSeconds && prev.durationSeconds > 0
              ? prev.durationSeconds
              : meta.durationSeconds || prev.durationSeconds,
          channelTitle: meta.channelTitle || undefined,
          channelId: meta.channelId || undefined,
          channelUrl: meta.channelUrl || undefined,
          publishedAt: meta.publishedAt || undefined,
          defaultAudioLanguage: meta.defaultAudioLanguage || undefined,
          hasCaptions: meta.hasCaptions,
          youtubeMeta: {
            thumbnails: meta.thumbnails,
            viewCount: meta.viewCount,
            likeCount: meta.likeCount,
            captionTracks: meta.captionStatus.tracks,
            source: meta.source,
          },
        }));
      } catch (err: unknown) {
        setYtMeta(null);
        setYtMetaError(
          err instanceof Error ? err.message : 'YouTube maʼlumotini olishda xatolik',
        );
      } finally {
        setFetchingYtMeta(false);
      }
    },
    [editingId],
  );

  // Auto-fetch metadata when admin pastes a YouTube URL in create modal
  React.useEffect(() => {
    if (!modalOpen || sourceType !== 'youtube' || editingId) return;
    const trimmed = form.videoUrl.trim();
    if (!trimmed || trimmed === lastAutoFetchedUrlRef.current) return;
    const looksLikeYouTube =
      /(?:youtube\.com|youtu\.be)/i.test(trimmed) || /^[a-zA-Z0-9_-]{11}$/.test(trimmed);
    if (!looksLikeYouTube) return;

    const timer = setTimeout(() => {
      lastAutoFetchedUrlRef.current = trimmed;
      void runFetchYouTubeMeta(trimmed, false);
    }, 550);
    return () => clearTimeout(timer);
  }, [modalOpen, sourceType, editingId, form.videoUrl, runFetchYouTubeMeta]);

  const handleFetchYouTubeMeta = () => {
    lastAutoFetchedUrlRef.current = form.videoUrl.trim();
    void runFetchYouTubeMeta(form.videoUrl, true);
  };

  const handleAiSuggestMetadata = async () => {
    const titleForAi = form.title.trim() || ytMeta?.title || '';
    if (!titleForAi) {
      setAiError('AI tavsiya olish uchun avval video sarlavhasini kiriting yoki YouTubeʼdan oling');
      return;
    }
    setAiSuggesting(true);
    setAiError(null);
    try {
      const suggestion = await api.suggestAdminVideoMetadata({
        title: titleForAi,
        description: ytMeta?.description || form.description || undefined,
        channelTitle: ytMeta?.channelTitle || form.channelTitle || undefined,
        defaultAudioLanguage:
          ytMeta?.defaultAudioLanguage || form.defaultAudioLanguage || undefined,
      });
      setAiSuggestion(suggestion);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'AI tavsiyasini olishda xatolik');
    } finally {
      setAiSuggesting(false);
    }
  };

  const applyAiSuggestion = () => {
    if (!aiSuggestion) return;
    setForm((prev) => ({
      ...prev,
      level: aiSuggestion.suggestedLevel,
      category: aiSuggestion.suggestedCategory,
      title: aiSuggestion.suggestedTitleUz || prev.title,
      description: aiSuggestion.suggestedDescriptionUz || prev.description,
      shadowingTip: aiSuggestion.suggestedShadowingTip || prev.shadowingTip,
    }));
  };

  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024 * 1024) {
      alert('Video fayl hajmi 500 MB dan oshmasligi kerak');
      return;
    }
    setUploadingVideo(true);
    setUploadPercent(0);
    try {
      const res = await api.uploadVideo(file, (pct) => setUploadPercent(pct));
      setForm((prev) => ({ ...prev, videoUrl: res.url }));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Video yuklashda xatolik yuz berdi');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    try {
      const res = await api.directUpload(file, 'images');
      setForm((prev) => ({ ...prev, thumbnailUrl: res.url }));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Muqova rasmini yuklashda xatolik');
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.videoUrl.trim()) {
      alert('Sarlavha va Video URL/fayl kiritilishi shart');
      return;
    }
    setSubmitting(true);
    setSavePhaseLabel(editingId ? 'Yangilanmoqda...' : 'Video saqlanmoqda...');
    try {
      if (editingId) {
        await api.updateAdminMediaVideo(editingId, form);
        setModalOpen(false);
        await loadVideos();
        return;
      }

      const created = await api.createAdminMediaVideo(form);
      if (sourceType === 'youtube' && autoFetchTranscript) {
        setSavePhaseLabel('FreeTranscriptAPIʼdan subtitr olinmoqda...');
        try {
          await api.fetchAdminFreeTranscript(created.id, {
            lang: 'ja',
            mergeShortSegments: true,
            saveDirectly: true,
          });
          setModalOpen(false);
          router.push(`/${lang}/admin/videos/${created.id}`);
          return;
        } catch (ftErr: unknown) {
          await loadVideos();
          setModalOpen(false);
          alert(
            `Video saqlandi, lekin FreeTranscriptAPI orqali subtitr avtomatik yuklanmadi: ${
              ftErr instanceof Error ? ftErr.message : 'Xatolik'
            }. Subtitr Studiyasidan qoʻlda yoki qayta urinib koʻring.`,
          );
          return;
        }
      }

      setModalOpen(false);
      await loadVideos();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Saqlashda xatolik yuz berdi');
    } finally {
      setSubmitting(false);
      setSavePhaseLabel(null);
    }
  };

  const handleTogglePublish = async (v: AdminMediaVideoItem) => {
    try {
      await api.updateAdminMediaVideo(v.id, { isPublished: !v.isPublished });
      setVideos((prev) =>
        prev.map((item) =>
          item.id === v.id ? { ...item, isPublished: !v.isPublished } : item,
        ),
      );
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Holatni oʻzgartirishda xatolik');
    }
  };

  const handleDelete = async (v: AdminMediaVideoItem) => {
    if (!confirm(`Haqiqatan ham "${v.title}" videosini oʻchirmoqchimisiz?`)) return;
    try {
      await api.deleteAdminMediaVideo(v.id);
      setVideos((prev) => prev.filter((item) => item.id !== v.id));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Oʻchirishda xatolik');
    }
  };

  const stats = React.useMemo(() => {
    return {
      total: videos.length,
      podcasts: videos.filter((v) => v.category === 'PODCAST').length,
      anime: videos.filter((v) => v.category === 'ANIME').length,
      songs: videos.filter((v) => v.category === 'SONG').length,
      published: videos.filter((v) => v.isPublished).length,
    };
  }, [videos]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return videos.filter((v) => {
      if (categoryFilter !== 'ALL' && v.category !== categoryFilter) return false;
      if (levelFilter !== 'ALL' && v.level !== levelFilter) return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        (v.japaneseTitle || '').toLowerCase().includes(q) ||
        v.slug.toLowerCase().includes(q)
      );
    });
  }, [videos, categoryFilter, levelFilter, search]);

  const getCategoryMeta = (cat: MediaCategory) => {
    return CATEGORY_OPTIONS.find((c) => c.id === cat) || CATEGORY_OPTIONS[0];
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="headline text-[26px] font-bold text-foreground">
            Media & Videolar Boshqaruvi
          </h1>
          <p className="text-[14px] text-muted-foreground mt-0.5">
            Podkastlar, animelar, qoʻshiqlar va koʻp tilli subtitrlar (JA/Furigana, UZ, EN, RU)
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0071e3] px-4 py-2.5 text-[14px] font-semibold text-white shadow-md hover:bg-[#0077ed] transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Yangi media qoʻshish</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Jami videolar', value: stats.total, color: 'text-foreground' },
          { label: 'Podkastlar', value: stats.podcasts, color: 'text-sky-500' },
          { label: 'Animelar', value: stats.anime, color: 'text-[var(--torii)]' },
          { label: 'Qoʻshiqlar', value: stats.songs, color: 'text-amber-500' },
          { label: 'Nashr qilingan', value: stats.published, color: 'text-emerald-500' },
        ].map((st) => (
          <div
            key={st.label}
            className="rounded-2xl border border-border bg-card p-4 shadow-xs"
          >
            <p className="text-xs font-medium text-muted-foreground">{st.label}</p>
            <p className={`text-2xl font-extrabold mt-1 ${st.color}`}>{st.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
              categoryFilter === 'ALL'
                ? 'bg-foreground text-background'
                : 'bg-secondary/70 text-muted-foreground hover:text-foreground'
            }`}
          >
            Barchasi
          </button>
          {CATEGORY_OPTIONS.map((cat) => {
            const Icon = cat.icon;
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  active
                    ? 'bg-[#0071e3] text-white'
                    : 'bg-secondary/70 text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="h-9 rounded-xl border border-border bg-secondary/50 px-3 text-xs font-bold text-foreground"
          >
            <option value="ALL">Barcha darajalar</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>

          <div className="relative min-w-[210px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Qidirish..."
              className="h-9 w-full rounded-xl border border-border bg-secondary/50 pl-9 pr-3 text-xs text-foreground"
            />
          </div>
        </div>
      </div>

      {/* Videos List */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 rounded-2xl bg-secondary/60 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center space-y-2">
          <Video className="h-8 w-8 mx-auto text-muted-foreground/60" />
          <p className="text-sm font-bold text-foreground">Media videolar topilmadi</p>
          <p className="text-xs text-muted-foreground">
            Yangi podkast, anime yoki qoʻshiq qoʻshib koʻring.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((v) => {
            const meta = getCategoryMeta(v.category);
            const Icon = meta.icon;
            const thumb =
              v.thumbnailUrl ||
              (v.youtubeId ? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg` : null);

            return (
              <div
                key={v.id}
                className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col justify-between shadow-xs hover:border-border/80 transition-all"
              >
                <div>
                  <div className="relative h-36 bg-slate-900 overflow-hidden">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={v.title}
                        className="h-full w-full object-cover opacity-75"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-white/40">
                        <Icon className="h-10 w-10" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/40" />

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs">
                        <Icon className="h-3 w-3" />
                        <span>{meta.label}</span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-lg bg-white/20 px-2 py-0.5 text-[11px] font-extrabold text-white backdrop-blur-xs">
                          {v.level}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(v)}
                          title={v.isPublished ? 'Yashirish' : 'Nashr qilish'}
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-extrabold cursor-pointer ${
                            v.isPublished
                              ? 'bg-emerald-500/90 text-white'
                              : 'bg-amber-500/90 text-white'
                          }`}
                        >
                          {v.isPublished ? (
                            <>
                              <Eye className="h-3 w-3" />
                              <span>Faol</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3 w-3" />
                              <span>Qoralama</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                      <div className="min-w-0">
                        {v.japaneseTitle && (
                          <p className="font-jp text-xs font-bold text-white/95 truncate">
                            {v.japaneseTitle}
                          </p>
                        )}
                        <span className="inline-flex items-center gap-1 text-[11px] text-white/75">
                          <Clock className="h-3 w-3" />
                          {formatDurationBadge(v.durationSeconds)}
                        </span>
                      </div>
                      {v.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[var(--torii)] px-2 py-0.5 text-[10px] font-extrabold">
                          <Sparkles className="h-2.5 w-2.5" />
                          Tavsiya
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div>
                      <h3 className="text-sm font-bold text-foreground line-clamp-1">{v.title}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {v.description || 'Tavsif kiritilmagan'}
                      </p>
                    </div>

                    {/* Subtitle Track Badges */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(['JA', 'UZ', 'EN', 'RU'] as const).map((langCode) => {
                        const track = v.subtitleTracks.find((t) => t.language === langCode);
                        const hasCues = track && track.cueCount > 0;
                        return (
                          <span
                            key={langCode}
                            className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold border ${
                              hasCues
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : 'border-border bg-secondary/50 text-muted-foreground/60'
                            }`}
                          >
                            {langCode} {hasCues ? `(${track.cueCount})` : '—'}
                          </span>
                        );
                      })}
                      <span className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary/50 px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                        <BookMarked className="h-2.5 w-2.5" />
                        {v.vocabularyCount}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-border bg-secondary/20">
                  <Link
                    href={`/${lang}/admin/videos/${v.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0071e3]/10 hover:bg-[#0071e3]/20 text-[#0071e3] px-3 py-1.5 text-xs font-bold transition-colors"
                  >
                    <Captions className="h-3.5 w-3.5" />
                    <span>Subtitr & Lugʻat</span>
                  </Link>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(v)}
                      title="Tahrirlash"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(v)}
                      title="Oʻchirish"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-card text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl border border-border bg-card shadow-2xl overflow-hidden my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-secondary/30">
              <h2 className="text-base font-extrabold text-foreground">
                {editingId ? 'Media videoni tahrirlash' : 'Yangi media video qoʻshish'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-xl border border-border bg-card hover:bg-secondary cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Category & Level */}
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">
                    Kategoriya
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value as MediaCategory }))
                    }
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs font-bold text-foreground"
                  >
                    <option value="PODCAST">Podkast</option>
                    <option value="ANIME">Anime</option>
                    <option value="SONG">Qoʻshiq</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">
                    JLPT Daraja
                  </label>
                  <select
                    value={form.level}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        level: e.target.value as CreateMediaVideoDto['level'],
                      }))
                    }
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs font-bold text-foreground"
                  >
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">
                    Davomiyligi (soniyada)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.durationSeconds ?? 0}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, durationSeconds: Number(e.target.value) || 0 }))
                    }
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs font-bold text-foreground"
                  />
                </div>
              </div>

              {/* Titles */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">
                    Sarlavha (Oʻzbekcha) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Masalan: Ertalabki odatlar · Yaponcha podkast"
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">
                    Yaponcha sarlavha (日本語)
                  </label>
                  <input
                    type="text"
                    value={form.japaneseTitle || ''}
                    onChange={(e) => setForm((p) => ({ ...p, japaneseTitle: e.target.value }))}
                    placeholder="朝のルーティン"
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs font-jp text-foreground"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">
                    Sarlavha (Русский, ixtiyoriy)
                  </label>
                  <input
                    type="text"
                    value={form.titleRu || ''}
                    onChange={(e) => setForm((p) => ({ ...p, titleRu: e.target.value }))}
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">
                    Sarlavha (English, ixtiyoriy)
                  </label>
                  <input
                    type="text"
                    value={form.titleEn || ''}
                    onChange={(e) => setForm((p) => ({ ...p, titleEn: e.target.value }))}
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1">
                  Tavsif (Oʻzbekcha)
                </label>
                <textarea
                  rows={2}
                  value={form.description || ''}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Qisqacha mazmun..."
                  className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground"
                />
              </div>

              {/* Video Source Toggle */}
              <div className="rounded-2xl border border-border bg-secondary/20 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">Video manbasi *</span>
                  <div className="inline-flex rounded-xl bg-secondary p-1">
                    <button
                      type="button"
                      onClick={() => setSourceType('youtube')}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                        sourceType === 'youtube' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
                      }`}
                    >
                      <PlayCircle className="h-3.5 w-3.5 text-red-500" />
                      <span>YouTube URL / ID</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSourceType('upload')}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                        sourceType === 'upload' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
                      }`}
                    >
                      <UploadCloud className="h-3.5 w-3.5 text-[#0071e3]" />
                      <span>Boshqa (R2 MP4)</span>
                    </button>
                  </div>
                </div>

                {sourceType === 'youtube' ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        required
                        value={form.videoUrl}
                        onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
                        placeholder="https://www.youtube.com/watch?v=... yoki youtu.be/... yoki shorts/..."
                        className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                      />
                      <button
                        type="button"
                        disabled={fetchingYtMeta || !form.videoUrl.trim()}
                        onClick={handleFetchYouTubeMeta}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0071e3]/10 hover:bg-[#0071e3]/20 text-[#0071e3] px-3 text-xs font-bold disabled:opacity-50 cursor-pointer shrink-0"
                      >
                        {fetchingYtMeta ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" />
                        )}
                        <span>YouTubeʼdan olish</span>
                      </button>
                    </div>

                    {ytMetaError && (
                      <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{ytMetaError}</span>
                      </div>
                    )}

                    {ytMeta?.existingVideo && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-800 dark:text-amber-300">
                        <div className="flex items-center gap-2 min-w-0">
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                          <span className="font-bold truncate">
                            Dublikat aniqlandi: &ldquo;{ytMeta.existingVideo.title}&rdquo; allaqachon mavjud.
                          </span>
                        </div>
                        <Link
                          href={`/${lang}/admin/videos/${ytMeta.existingVideo.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold hover:bg-amber-500/30 shrink-0"
                        >
                          <span>Studiyada ochish</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                    )}

                    {ytMeta && (
                      <div className="rounded-xl border border-border bg-card p-3 space-y-2.5">
                        <div className="flex flex-col sm:flex-row gap-3">
                          <img
                            src={ytMeta.thumbnailUrl}
                            alt={ytMeta.title || ytMeta.youtubeId}
                            className="h-20 w-36 rounded-lg object-cover border border-border shrink-0"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                                  ytMeta.source === 'youtube_data_api'
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                }`}
                              >
                                {ytMeta.source === 'youtube_data_api'
                                  ? 'YouTube Data API v3'
                                  : 'oEmbed Fallback'}
                              </span>
                              {ytMeta.defaultAudioLanguage && (
                                <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-bold text-foreground">
                                  Audio: {ytMeta.defaultAudioLanguage}
                                </span>
                              )}
                              {ytMeta.durationSeconds ? (
                                <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-mono font-bold text-foreground">
                                  {formatMediaDuration(ytMeta.durationSeconds)}
                                </span>
                              ) : null}
                            </div>

                            <p className="text-xs font-bold text-foreground line-clamp-1">
                              {ytMeta.title || ytMeta.youtubeId}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                              {ytMeta.channelTitle && (
                                <span>Kanal: {ytMeta.channelTitle}</span>
                              )}
                              {ytMeta.viewCount !== null && (
                                <span>· {ytMeta.viewCount.toLocaleString()} koʻrish</span>
                              )}
                              {ytMeta.likeCount !== null && (
                                <span>· {ytMeta.likeCount.toLocaleString()} like</span>
                              )}
                            </div>

                            <div className="flex items-start gap-1.5 text-[11px] text-muted-foreground pt-0.5">
                              <Subtitles className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#0071e3]" />
                              <span>{ytMeta.captionStatus.accessibilityNote}</span>
                            </div>
                          </div>
                        </div>

                        {ytMeta.fallbackReason && (
                          <p className="text-[11px] text-amber-600 dark:text-amber-400">
                            {ytMeta.fallbackReason}
                          </p>
                        )}

                        {/* Optional AI Classification & Description Suggestion */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
                          <span className="text-[11px] text-muted-foreground">
                            AI yordamchi JLPT daraja, kategoriya va oʻzbekcha tavsif taklif qiladi (tahrirlanadi).
                          </span>
                          <button
                            type="button"
                            disabled={aiSuggesting}
                            onClick={handleAiSuggestMetadata}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 text-purple-600 dark:text-purple-300 px-3 py-1.5 text-[11px] font-bold cursor-pointer disabled:opacity-50"
                          >
                            {aiSuggesting ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Bot className="h-3.5 w-3.5" />
                            )}
                            <span>AI bilan tahlil qilish</span>
                          </button>
                        </div>

                        {aiError && (
                          <p className="text-[11px] text-destructive">{aiError}</p>
                        )}

                        {aiSuggestion && (
                          <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-3 space-y-2 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span className="rounded-md bg-purple-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                                  AI Tavsiyasi
                                </span>
                                <span className="font-bold text-foreground">
                                  {aiSuggestion.suggestedCategory} · {aiSuggestion.suggestedLevel}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                  ({aiSuggestion.isLikelyJapanese ? 'Yaponcha kontent' : 'Til tekshirilsin'})
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={applyAiSuggestion}
                                className="rounded-lg bg-purple-600 hover:bg-purple-700 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                              >
                                Maydonlarga qoʻllash
                              </button>
                            </div>
                            <p className="text-[11px] text-foreground/90">
                              <strong>Tavsif:</strong> {aiSuggestion.suggestedDescriptionUz}
                            </p>
                            <p className="text-[11px] text-foreground/90">
                              <strong>Shadowing:</strong> {aiSuggestion.suggestedShadowingTip}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {aiSuggestion.confidenceNote}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background p-4 text-xs font-bold text-foreground hover:border-[#0071e3] cursor-pointer">
                      {uploadingVideo ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-[#0071e3]" />
                          <span>Yuklanmoqda... {uploadPercent}%</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="h-4 w-4 text-[#0071e3]" />
                          <span>MP4 / WebM / MOV fayl tanlash (maks 500 MB)</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        className="hidden"
                        disabled={uploadingVideo}
                        onChange={handleVideoFileUpload}
                      />
                    </label>
                    {form.videoUrl && (
                      <p className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-600 dark:text-emerald-400 truncate">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{form.videoUrl}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Thumbnail URL or Upload */}
              <div className="grid sm:grid-cols-[1fr_auto] gap-2 items-end">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">
                    Muqova rasmi URL (ixtiyoriy, YouTube boʻlsa avtomatik olinadi)
                  </label>
                  <input
                    type="text"
                    value={form.thumbnailUrl || ''}
                    onChange={(e) => setForm((p) => ({ ...p, thumbnailUrl: e.target.value }))}
                    placeholder="https://..."
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                  />
                </div>
                <label className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-secondary px-3 text-xs font-bold text-foreground hover:bg-secondary/80 cursor-pointer">
                  {uploadingThumb ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <UploadCloud className="h-3.5 w-3.5" />
                  )}
                  <span>Rasm yuklash</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploadingThumb}
                    onChange={handleThumbUpload}
                  />
                </label>
              </div>

              {/* Shadowing Defaults */}
              <div className="rounded-2xl border border-border bg-secondary/15 p-4 space-y-3">
                <span className="block text-xs font-extrabold text-foreground">
                  Shadowing mashqi sozlamalari
                </span>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-muted-foreground mb-1">
                      Boshlangʻich tezlik
                    </label>
                    <select
                      value={form.defaultSpeed ?? 1}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, defaultSpeed: Number(e.target.value) }))
                      }
                      className="h-9 w-full rounded-xl border border-border bg-background px-3 text-xs font-bold text-foreground"
                    >
                      <option value={0.7}>0.7x (Sekin)</option>
                      <option value={0.85}>0.85x (Oʻquvchilar uchun)</option>
                      <option value={1}>1.0x (Tabiiy tezlik)</option>
                      <option value={1.15}>1.15x (Tez)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-muted-foreground mb-1">
                      Gaplar orasidagi pauza (Shadowing)
                    </label>
                    <select
                      value={form.shadowingPauseSeconds ?? 3}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          shadowingPauseSeconds: Number(e.target.value),
                        }))
                      }
                      className="h-9 w-full rounded-xl border border-border bg-background px-3 text-xs font-bold text-foreground"
                    >
                      <option value={0}>0s (Pauzasiz)</option>
                      <option value={2}>2 soniya</option>
                      <option value={3}>3 soniya</option>
                      <option value={5}>5 soniya</option>
                      <option value={-1}>Auto (Gap uzunligiga teng)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-muted-foreground mb-1">
                    Shadowing boʻyicha murabbiy maslahati (ixtiyoriy)
                  </label>
                  <input
                    type="text"
                    value={form.shadowingTip || ''}
                    onChange={(e) => setForm((p) => ({ ...p, shadowingTip: e.target.value }))}
                    placeholder="Masalan: Avval 0.85x da tinglang, soʻng pauzada ohangni takrorlang."
                    className="h-9 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                  />
                </div>
              </div>

              {/* Order & Flags */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.isPublished)}
                      onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
                      className="rounded accent-[#0071e3]"
                    />
                    <span>Nashr qilingan</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-xs font-bold text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.isFeatured)}
                      onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                      className="rounded accent-[#0071e3]"
                    />
                    <span>Tavsiya etilgan</span>
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground">Tartib:</span>
                  <input
                    type="number"
                    value={form.order ?? 0}
                    onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value) || 0 }))}
                    className="h-8 w-20 rounded-lg border border-border bg-background px-2 text-xs font-bold text-foreground"
                  />
                </div>
              </div>

              {!editingId && sourceType === 'youtube' && (
                <div className="rounded-2xl border border-[#0071e3]/20 bg-[#0071e3]/5 px-4 py-3">
                  <label className="inline-flex items-start gap-2.5 text-xs font-semibold text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoFetchTranscript}
                      onChange={(e) => setAutoFetchTranscript(e.target.checked)}
                      className="mt-0.5 rounded accent-[#0071e3]"
                    />
                    <span>
                      <span className="block font-extrabold text-foreground">
                        Yaratilgach FreeTranscriptAPIʼdan subtitrni avtomatik yuklash
                      </span>
                      <span className="block text-[11px] font-normal text-muted-foreground mt-0.5">
                        Saqlangandan soʻng YouTube transkripti olinadi va Subtitr &amp; Groq AI tarjima studiyasi ochiladi.
                      </span>
                    </span>
                  </label>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-bold text-foreground hover:bg-secondary cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={
                    submitting ||
                    uploadingVideo ||
                    uploadingThumb ||
                    Boolean(!editingId && ytMeta?.existingVideo)
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0071e3] px-5 py-2 text-xs font-bold text-white hover:bg-[#0077ed] disabled:opacity-50 cursor-pointer"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>
                    {submitting && savePhaseLabel
                      ? savePhaseLabel
                      : editingId
                        ? 'Yangilash'
                        : 'Saqlash'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
