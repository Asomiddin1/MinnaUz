'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  BookMarked,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Edit3,
  Film,
  Layers,
  Loader2,
  Plus,
  RotateCw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  api,
  type FlashcardStatus,
  type PersonalVocabularyItem,
} from '@/lib/api';
import { useLang } from '@/lib/i18n';
import { formatMediaDuration } from '@/lib/subtitle-sync';

export function MyVocabPanel({
  items,
  stats,
  loading,
  onItemsChange,
}: {
  items: PersonalVocabularyItem[];
  stats: { total: number; learning: number; mastered: number };
  loading: boolean;
  onItemsChange: (nextItems: PersonalVocabularyItem[]) => void;
}) {
  const { lang } = useLang();

  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | 'LEARNING' | 'MASTERED'>('ALL');
  const [videoFilter, setVideoFilter] = React.useState<string>('ALL');
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  // Quick Add custom word state
  const [addFormOpen, setAddFormOpen] = React.useState(false);
  const [newWord, setNewWord] = React.useState('');
  const [newReading, setNewReading] = React.useState('');
  const [newMeaningUz, setNewMeaningUz] = React.useState('');
  const [newExample, setNewExample] = React.useState('');
  const [addingWord, setAddingWord] = React.useState(false);
  const [lookingUpNew, setLookingUpNew] = React.useState(false);

  // Inline meaning editor state
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editMeaning, setEditMeaning] = React.useState('');
  const [updatingId, setUpdatingId] = React.useState<string | null>(null);

  // Personal Flashcards drill mode
  const [drillMode, setDrillMode] = React.useState(false);
  const [cardIndex, setCardIndex] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);

  const speakWord = (text: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  const uniqueVideos = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items) {
      if (item.video?.id && item.video.title) {
        map.set(item.video.id, item.video.title);
      }
    }
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [items]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (videoFilter !== 'ALL' && item.videoId !== videoFilter) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        (item.baseForm || '').toLowerCase().includes(q) ||
        (item.reading || '').toLowerCase().includes(q) ||
        (item.romaji || '').toLowerCase().includes(q) ||
        item.meaningUz.toLowerCase().includes(q) ||
        (item.exampleSentence || '').toLowerCase().includes(q) ||
        (item.video?.title || '').toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter, videoFilter]);

  const handleToggleStatus = async (item: PersonalVocabularyItem, targetStatus?: FlashcardStatus) => {
    const nextStatus =
      targetStatus || (item.status === 'MASTERED' ? 'LEARNING' : 'MASTERED');
    setUpdatingId(item.id);
    try {
      const updated = await api.updateMyPersonalVocabulary(item.id, { status: nextStatus });
      onItemsChange(items.map((it) => (it.id === updated.id ? updated : it)));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Holatni yangilashda xatolik');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveEdit = async (item: PersonalVocabularyItem) => {
    if (!editMeaning.trim()) return;
    setUpdatingId(item.id);
    try {
      const updated = await api.updateMyPersonalVocabulary(item.id, {
        meaningUz: editMeaning.trim(),
      });
      onItemsChange(items.map((it) => (it.id === updated.id ? updated : it)));
      setEditingId(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Saqlashda xatolik');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setUpdatingId(id);
    try {
      await api.deleteMyPersonalVocabulary(id);
      const next = items.filter((it) => it.id !== id);
      onItemsChange(next);
      if (cardIndex >= Math.max(0, next.length - 1)) {
        setCardIndex(0);
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Oʻchirishda xatolik');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLookupNewWord = async () => {
    if (!newWord.trim()) return;
    setLookingUpNew(true);
    try {
      const res = await api.lookupVideoWord({
        word: newWord.trim(),
        sentence: newExample.trim() || undefined,
      });
      if (!newReading.trim() && res.reading) setNewReading(res.reading);
      if (!newMeaningUz.trim() && res.meaningUz) setNewMeaningUz(res.meaningUz);
    } catch {
      // ignore optional lookup errors
    } finally {
      setLookingUpNew(false);
    }
  };

  const handleCreateCustomWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim()) return;
    setAddingWord(true);
    try {
      const saved = await api.saveMyPersonalVocabulary({
        word: newWord.trim(),
        reading: newReading.trim() || undefined,
        meaningUz: newMeaningUz.trim() || undefined,
        exampleSentence: newExample.trim() || undefined,
      });
      const rest = items.filter((it) => it.id !== saved.id && it.word !== saved.word);
      onItemsChange([saved, ...rest]);
      setNewWord('');
      setNewReading('');
      setNewMeaningUz('');
      setNewExample('');
      setAddFormOpen(false);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Soʻz qoʻshishda xatolik');
    } finally {
      setAddingWord(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="text-xs font-semibold text-muted-foreground">
          Mening lugʻatim yuklanmoqda...
        </p>
      </div>
    );
  }

  const safeCardIndex = filtered.length > 0 ? cardIndex % filtered.length : 0;
  const activeCard = filtered[safeCardIndex] || null;

  return (
    <div className="space-y-4">
      {/* Personal Toolbar */}
      <div className="rounded-2xl border border-border/70 bg-card p-3.5 sm:p-4 space-y-3 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCardIndex(0);
              }}
              placeholder="Saqlangan soʻz, oʻzbekcha maʼno yoki video nomi boʻyicha qidirish..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border/60 bg-secondary/30 text-xs sm:text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAddFormOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-secondary/70 hover:bg-secondary text-xs font-bold text-foreground cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-[var(--torii)]" />
              <span>Yangi soʻz</span>
            </button>
            <button
              type="button"
              disabled={filtered.length === 0}
              onClick={() => {
                setDrillMode((d) => !d);
                setFlipped(false);
                setCardIndex(0);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-45 ${
                drillMode
                  ? 'bg-[var(--torii)] text-white'
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{drillMode ? 'Roʻyxatga qaytish' : 'Flashcard mashq'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/40">
          <div className="flex items-center gap-1 flex-wrap">
            {(
              [
                { id: 'ALL', label: `Barchasi (${stats.total})` },
                { id: 'LEARNING', label: `🟡 Yodlanmoqda (${stats.learning})` },
                { id: 'MASTERED', label: `🟢 Yodlangan (${stats.mastered})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setStatusFilter(opt.id);
                  setCardIndex(0);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  statusFilter === opt.id
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'bg-secondary/40 text-muted-foreground hover:text-foreground hover:bg-secondary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {uniqueVideos.length > 0 && (
            <select
              value={videoFilter}
              onChange={(e) => {
                setVideoFilter(e.target.value);
                setCardIndex(0);
              }}
              aria-label="Video manbasi boʻyicha saralash"
              className="h-8 max-w-[240px] rounded-lg border border-border bg-background px-2.5 text-[11px] font-bold text-foreground"
            >
              <option value="ALL">Barcha videolardan</option>
              {uniqueVideos.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.title}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Add Custom Word Drawer */}
      {addFormOpen && (
        <form
          onSubmit={handleCreateCustomWord}
          className="rounded-2xl border border-[var(--torii)]/30 bg-[var(--torii)]/5 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-foreground">
              Shaxsiy lugʻatga yangi soʻz qoʻshish
            </span>
            <button
              type="button"
              disabled={!newWord.trim() || lookingUpNew}
              onClick={() => void handleLookupNewWord()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-600 disabled:opacity-50 cursor-pointer"
            >
              {lookingUpNew ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Sparkles className="h-3 w-3" />
              )}
              <span>AI bilan toʻldirish</span>
            </button>
          </div>
          <div className="grid sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              placeholder="Soʻz (masalan: 勉強)"
              required
              className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-jp"
            />
            <input
              type="text"
              value={newReading}
              onChange={(e) => setNewReading(e.target.value)}
              placeholder="Furigana (masalan: べんきょう)"
              className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-jp"
            />
            <input
              type="text"
              value={newMeaningUz}
              onChange={(e) => setNewMeaningUz(e.target.value)}
              placeholder="Maʼnosi (boʻsh boʻlsa AI aniqlaydi)"
              className="h-9 rounded-xl border border-border bg-background px-3 text-xs"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newExample}
              onChange={(e) => setNewExample(e.target.value)}
              placeholder="Misol gap (ixtiyoriy)"
              className="h-9 flex-1 rounded-xl border border-border bg-background px-3 text-xs font-jp"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddFormOpen(false)}
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={addingWord || !newWord.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--torii)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--torii-hover)] disabled:opacity-50 cursor-pointer"
              >
                {addingWord && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Saqlash</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-[var(--torii-soft)] text-[var(--torii)] flex items-center justify-center mx-auto">
            <BookMarked className="h-6 w-6" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-sm font-extrabold text-foreground">
              {items.length === 0
                ? 'Shaxsiy lugʻatingizda hali soʻzlar yoʻq'
                : 'Qidiruv boʻyicha soʻz topilmadi'}
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {items.length === 0
                ? 'Videolar boʻlimida video subtitr yoki matnidagi istalgan soʻz ustiga kursor olib boring va «+ Lugʻatga qoʻshish» tugmasini bosing.'
                : 'Qidiruv matnini yoki filtrlarni oʻzgartirib koʻring.'}
            </p>
          </div>
          {items.length === 0 && (
            <Link
              href={`/${lang}/dashboard/videos`}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--torii)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--torii-hover)]"
            >
              <Film className="h-3.5 w-3.5" />
              <span>Videolarga oʻtish</span>
            </Link>
          )}
        </div>
      ) : drillMode && activeCard ? (
        /* Personal Vocabulary Flashcard Mode */
        <div className="max-w-xl mx-auto space-y-4 py-2">
          <div className="flex items-center justify-between text-xs font-bold text-muted-foreground px-1">
            <span>
              <strong className="text-foreground">{safeCardIndex + 1}</strong> / {filtered.length} ta shaxsiy soʻz
            </span>
            {activeCard.video && (
              <Link
                href={`/${lang}/dashboard/videos?video=${encodeURIComponent(
                  activeCard.video.slug || activeCard.video.id,
                )}${
                  activeCard.cueTimestamp !== null && activeCard.cueTimestamp !== undefined
                    ? `&t=${activeCard.cueTimestamp}`
                    : ''
                }`}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--torii)] hover:underline"
              >
                <Film className="h-3 w-3" />
                <span className="truncate max-w-[180px]">{activeCard.video.title}</span>
              </Link>
            )}
          </div>

          <div
            onClick={() => setFlipped((f) => !f)}
            className="min-h-[280px] rounded-[28px] border border-border bg-card p-7 flex flex-col justify-between cursor-pointer select-none shadow-md hover:border-[var(--torii)]/50 transition-all"
          >
            <div className="flex items-center justify-between">
              <span
                className={`rounded-lg px-2.5 py-0.5 text-[11px] font-extrabold ${
                  activeCard.status === 'MASTERED'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                {activeCard.status === 'MASTERED' ? '🟢 Yodlangan' : '🟡 Yodlanmoqda'}
              </span>
              <button
                type="button"
                onClick={(e) => speakWord(activeCard.word, e)}
                className="h-8 w-8 rounded-xl bg-secondary hover:bg-[var(--torii)] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Talaffuzni tinglash"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>

            <div className="my-auto py-5 text-center space-y-2.5">
              {!flipped ? (
                <>
                  <h2 className="font-jp text-3xl sm:text-4xl font-black text-foreground">
                    {activeCard.word}
                  </h2>
                  {activeCard.reading && activeCard.reading !== activeCard.word && (
                    <p className="font-jp text-base font-bold text-[var(--torii)]">
                      {activeCard.reading}
                    </p>
                  )}
                  {activeCard.romaji && (
                    <p className="font-mono text-xs text-muted-foreground">
                      {activeCard.romaji}
                    </p>
                  )}
                  <p className="text-[11px] text-muted-foreground pt-3">
                    Maʼnosini koʻrish uchun bosing
                  </p>
                </>
              ) : (
                <>
                  {activeCard.partOfSpeech && (
                    <span className="inline-block rounded-md bg-secondary px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
                      {activeCard.partOfSpeech}
                    </span>
                  )}
                  <h3 className="text-2xl font-black text-foreground">
                    {activeCard.meaningUz}
                  </h3>
                  {activeCard.baseForm && activeCard.baseForm !== activeCard.word && (
                    <p className="text-xs text-muted-foreground">
                      Lugʻat shakli: <strong className="font-jp text-foreground">{activeCard.baseForm}</strong>
                    </p>
                  )}
                  {activeCard.exampleSentence && (
                    <div className="mt-3 rounded-2xl border border-border bg-secondary/30 p-3 text-left text-xs space-y-1">
                      <p className="font-jp font-bold text-foreground">
                        {activeCard.exampleSentence}
                      </p>
                      {activeCard.exampleTranslationUz && (
                        <p className="text-muted-foreground text-[11px]">
                          {activeCard.exampleTranslationUz}
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="text-center text-[11px] text-muted-foreground">
              {flipped ? 'Pastdan holatni belgilang' : 'Old tomoni'}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                void handleToggleStatus(activeCard, 'LEARNING');
                setFlipped(false);
                setCardIndex((i) => (i + 1) % filtered.length);
              }}
              className="py-2.5 px-4 rounded-2xl border border-amber-500/30 bg-card hover:bg-secondary text-amber-600 dark:text-amber-400 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>Hali yodlanmadi</span>
            </button>
            <button
              type="button"
              onClick={() => {
                void handleToggleStatus(activeCard, 'MASTERED');
                setFlipped(false);
                setCardIndex((i) => (i + 1) % filtered.length);
              }}
              className="py-2.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>Yodladim!</span>
            </button>
          </div>

          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i - 1 + filtered.length) % filtered.length);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Oldingisi</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i + 1) % filtered.length);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <span>Keyingisi</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Compact Personal Word List */
        <div className="rounded-2xl border border-border/70 bg-card divide-y divide-border/50 overflow-hidden shadow-2xs">
          {filtered.map((item) => {
            const isExpanded = expandedId === item.id;
            const hasContext = Boolean(item.exampleSentence || item.video);
            return (
              <div key={item.id} className="group hover:bg-secondary/20 transition-colors">
                <div
                  onClick={() => {
                    if (hasContext) setExpandedId(isExpanded ? null : item.id);
                  }}
                  className="px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={(e) => speakWord(item.word, e)}
                      className="h-8 w-8 rounded-lg bg-secondary/60 hover:bg-[var(--torii)] hover:text-white text-muted-foreground flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      title="Talaffuzni tinglash"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>

                    <div className="flex items-baseline gap-2 min-w-0 flex-wrap">
                      <span className="font-jp text-base sm:text-lg font-black text-foreground">
                        {item.word}
                      </span>
                      {item.baseForm && item.baseForm !== item.word && (
                        <span className="font-jp text-xs font-semibold text-[var(--torii)]">
                          → {item.baseForm}
                        </span>
                      )}
                      {item.reading && item.reading !== item.word && (
                        <span className="font-jp text-xs text-muted-foreground">
                          [{item.reading}]
                        </span>
                      )}
                      {item.romaji && (
                        <span className="hidden md:inline font-mono text-xs text-muted-foreground">
                          {item.romaji}
                        </span>
                      )}
                      {item.video && (
                        <Link
                          href={`/${lang}/dashboard/videos?video=${encodeURIComponent(
                            item.video.slug || item.video.id,
                          )}${
                            item.cueTimestamp !== null && item.cueTimestamp !== undefined
                              ? `&t=${item.cueTimestamp}`
                              : ''
                          }`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 rounded-md bg-[var(--torii-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--torii)] hover:bg-[var(--torii)] hover:text-white transition-colors"
                          title="Videoning shu joyini ochish"
                        >
                          <Film className="h-2.5 w-2.5" />
                          <span className="truncate max-w-[140px]">{item.video.title}</span>
                          {item.cueTimestamp !== null && item.cueTimestamp !== undefined && (
                            <span className="font-mono">
                              · {formatMediaDuration(item.cueTimestamp)}
                            </span>
                          )}
                        </Link>
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 sm:flex-1 text-right sm:text-left pr-1">
                    {editingId === item.id ? (
                      <div
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          value={editMeaning}
                          onChange={(e) => setEditMeaning(e.target.value)}
                          autoFocus
                          className="h-8 w-full min-w-[140px] rounded-lg border border-border bg-background px-2 text-xs text-foreground"
                        />
                        <button
                          type="button"
                          onClick={() => void handleSaveEdit(item)}
                          disabled={updatingId === item.id}
                          className="rounded-lg bg-[var(--torii)] px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                        >
                          Saqlash
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs sm:text-sm font-bold text-foreground truncate block">
                        {lang === 'ru' && item.meaningRu ? item.meaningRu : item.meaningUz}
                      </span>
                    )}
                  </div>

                  <div
                    className="flex items-center gap-1 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {hasContext && (
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="hidden sm:grid h-7 w-7 place-items-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditMeaning(item.meaningUz);
                      }}
                      title="Maʼnosini tahrirlash"
                      className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(item)}
                      disabled={updatingId === item.id}
                      className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition-colors cursor-pointer ${
                        item.status === 'MASTERED'
                          ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {updatingId === item.id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : item.status === 'MASTERED' ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <RotateCw className="h-3 w-3" />
                      )}
                      <span className="hidden sm:inline">
                        {item.status === 'MASTERED' ? 'Yodlandi' : 'Yodlanmoqda'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(item.id)}
                      disabled={updatingId === item.id}
                      title="Oʻchirish"
                      className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {isExpanded && item.exampleSentence && (
                  <div className="px-4 py-2.5 bg-secondary/15 border-t border-border/40 text-xs space-y-1">
                    <p className="font-jp font-bold text-foreground">
                      {item.exampleSentence}
                    </p>
                    {item.exampleTranslationUz && (
                      <p className="text-muted-foreground text-[11px]">
                        {item.exampleTranslationUz}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
