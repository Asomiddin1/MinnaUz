'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Video,
  Headphones,
  Film,
  Music,
  Play,
  Volume2,
  Clock,
  Sparkles,
  X,
  Lock,
  CheckCircle2,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { useLang } from '@/lib/i18n';
import {
  fetchBeginnerVideoLessonsDeduped,
  type BeginnerLessonVideoItem,
} from '@/lib/dashboard-cache';
import { LessonVideoPlayer } from '@/components/shared/lesson-video-player';

type MediaCategory = 'ALL' | 'PODCAST' | 'ANIME' | 'SONG';

interface MediaItem {
  id: string;
  category: Exclude<MediaCategory, 'ALL'>;
  level: 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  youtubeId: string;
  title: string;
  japaneseTitle: string;
  duration: string;
  description: string;
  lines: { ja: string; romaji: string; uz: string }[];
}

const CATEGORIES: { id: MediaCategory; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'ALL', label: 'Barchasi', icon: Video },
  { id: 'PODCAST', label: 'Podkastlar', icon: Headphones },
  { id: 'ANIME', label: 'Animelar', icon: Film },
  { id: 'SONG', label: 'Qoʻshiqlar', icon: Music },
];

const LEVELS = ['ALL', 'BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1'];

const MEDIA_LIBRARY: MediaItem[] = [
  {
    id: 'podcast-morning-routine',
    category: 'PODCAST',
    level: 'N5',
    youtubeId: 'rGrBHiuPlT0',
    title: 'Ertalabki odatlar · Yaponcha podkast',
    japaneseTitle: '朝のルーティン',
    duration: '09 daq',
    description: 'Sekin va tushunarli nutq. Boshlovchilar uchun kundalik iboralar.',
    lines: [
      { ja: 'おはようございます。今日もいい天気ですね。', romaji: 'Ohayō gozaimasu. Kyō mo ii tenki desu ne.', uz: 'Xayrli tong. Bugun ham havo yaxshi-a.' },
      { ja: '毎朝七時に起きて、コーヒーを飲みます。', romaji: 'Maiasa shichiji ni okite, kōhī o nomimasu.', uz: 'Har tong soat 7 da turib, qahva ichaman.' },
      { ja: '一緒に日本語を練習しましょう。', romaji: 'Issho ni Nihongo o renshū shimashō.', uz: 'Birga yapon tilini mashq qilaylik.' },
    ],
  },
  {
    id: 'podcast-shadowing-n2',
    category: 'PODCAST',
    level: 'N2',
    youtubeId: 'lTRiuFIWV54',
    title: 'Tokio hayoti · Shadowing podkast',
    japaneseTitle: '東京での暮らし',
    duration: '26 daq',
    description: 'Tabiiy tezlikdagi suhbat va eshitib tushunish mashqlari.',
    lines: [
      { ja: '全部聞き取ろうとしないでください。', romaji: 'Zenbu kikitorō to shinaide kudasai.', uz: 'Hamma soʻzni tushunishga urinmang.' },
      { ja: '大切なのは話の流れです。', romaji: 'Taisetsu na no wa hanashi no nagare desu.', uz: 'Muhimi — suhbatning umumiy mazmuni.' },
      { ja: '毎日十分でも聞いてみましょう。', romaji: 'Mainichi juppun demo kiite mimashō.', uz: 'Har kuni 10 daqiqa boʻlsa ham tinglab koʻring.' },
    ],
  },
  {
    id: 'anime-school-friends',
    category: 'ANIME',
    level: 'N5',
    youtubeId: '6p9Il_j0zjc',
    title: 'Maktab va doʻstlar · Anime dialoglar',
    japaneseTitle: '学校と友達の会話',
    duration: '14 daq',
    description: 'Animelarda eng koʻp uchraydigan samimiy iboralar.',
    lines: [
      { ja: 'ちょっと待って！一緒に行こう！', romaji: 'Chotto matte! Issho ni ikō!', uz: 'Biroz kut! Birga ketamiz!' },
      { ja: 'すごい！本当に上手だね。', romaji: 'Sugoi! Hontō ni jōzu da ne.', uz: 'Qoyil! Rostdan ham zoʻr ekan.' },
      { ja: 'また明日ね、約束だよ。', romaji: 'Mata ashita ne, yakusoku da yo.', uz: 'Ertagacha, kelishdik-a!' },
    ],
  },
  {
    id: 'anime-dream-journey',
    category: 'ANIME',
    level: 'N4',
    youtubeId: 'z8fJEA4KHrE',
    title: 'Orzular sari · Anime sahnalari',
    japaneseTitle: '夢への旅',
    duration: '18 daq',
    description: 'て-shakl va his-tuygʻuni bildiruvchi jonli anime jumlalari.',
    lines: [
      { ja: 'あきらめないで、最後まで頑張ろう。', romaji: 'Akiramenaide, saigo made ganbarō.', uz: 'Taslim boʻlma, oxirigacha harakat qilaylik.' },
      { ja: 'きっと大丈夫だよ。信じてる。', romaji: 'Kitto daijōbu da yo. Shinjiteru.', uz: 'Albatta hammasi yaxshi boʻladi. Ishonaman.' },
      { ja: 'いつか日本に行ってみたいです。', romaji: 'Itsuka Nihon ni itte mitai desu.', uz: 'Qachondir Yaponiyaga borib koʻrmoqchiman.' },
    ],
  },
  {
    id: 'song-sakura-melody',
    category: 'SONG',
    level: 'N4',
    youtubeId: 'Zop5-lLBFvA',
    title: 'Sakura · Yaponcha lirik qoʻshiq',
    japaneseTitle: 'さくら・春の歌',
    duration: '05 daq',
    description: 'Ohang orqali yangi soʻzlar va toʻgʻri talaffuzni oʻrganing.',
    lines: [
      { ja: 'さくら、さくら、いま咲き誇る。', romaji: 'Sakura, sakura, ima sakihokoru.', uz: 'Sakura, sakura, hozir gullab-yashnamoqda.' },
      { ja: '春風がそっと頬をなでる。', romaji: 'Harukaze ga sotto hoho o naderu.', uz: 'Bahor shabadasi yonoqni mayin silaydi.' },
      { ja: '新しい季節が今始まる。', romaji: 'Atarashii kisetsu ga ima hajimaru.', uz: 'Yangi fasl hozir boshlanmoqda.' },
    ],
  },
  {
    id: 'song-acoustic-night',
    category: 'SONG',
    level: 'N3',
    youtubeId: 'YQHsXMglC9A',
    title: 'Yozgi kecha · Akustik qoʻshiq',
    japaneseTitle: '夏の夜のメロディ',
    duration: '04 daq',
    description: 'Qoʻshiq matni bilan birga kuylash va talaffuzni charxlash.',
    lines: [
      { ja: '星がきれいな夜だね。', romaji: 'Hoshi ga kirei na yoru da ne.', uz: 'Yulduzlar juda chiroyli tun ekan.' },
      { ja: '君の笑顔を忘れない。', romaji: 'Kimi no egao o wasurenai.', uz: 'Sening tabassumingni unutmayman.' },
      { ja: '明日も笑顔で会えますように。', romaji: 'Ashita mo egao de aemasu yō ni.', uz: 'Ertaga ham tabassum bilan koʻrishaylik.' },
    ],
  },
];

export default function VideosPage() {
  const { lang } = useLang();
  const [category, setCategory] = React.useState<MediaCategory>('ALL');
  const [level, setLevel] = React.useState<string>('ALL');
  const [activeItem, setActiveItem] = React.useState<MediaItem | null>(null);
  const [beginnerVideos, setBeginnerVideos] = React.useState<BeginnerLessonVideoItem[]>([]);
  const [beginnerLoading, setBeginnerLoading] = React.useState(true);
  const [activeBeginnerVideo, setActiveBeginnerVideo] =
    React.useState<BeginnerLessonVideoItem | null>(null);

  React.useEffect(() => {
    let active = true;
    fetchBeginnerVideoLessonsDeduped(lang)
      .then((list) => {
        if (active) setBeginnerVideos(list);
      })
      .catch(() => {
        if (active) setBeginnerVideos([]);
      })
      .finally(() => {
        if (active) setBeginnerLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lang]);

  const speakJa = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    utter.rate = 0.88;
    window.speechSynthesis.speak(utter);
  };

  const filtered = MEDIA_LIBRARY.filter((item) => {
    const matchCategory = category === 'ALL' || item.category === category;
    const matchLevel = level === 'ALL' || item.level === level;
    return matchCategory && matchLevel;
  });

  const getCategoryMeta = (cat: Exclude<MediaCategory, 'ALL'>) => {
    if (cat === 'PODCAST') return { label: 'Podkast', icon: Headphones, color: 'bg-sky-500/15 text-sky-400' };
    if (cat === 'ANIME') return { label: 'Anime', icon: Film, color: 'bg-[var(--torii-soft)] text-[var(--torii)]' };
    return { label: 'Qoʻshiq', icon: Music, color: 'bg-amber-500/15 text-amber-400' };
  };

  return (
    <div className="space-y-7 max-w-[1240px] mx-auto pb-12 animate-in fade-in duration-300">
      {/* Header */}
      <div className="relative overflow-hidden rounded-[28px] border border-border border-b-[4px] bg-card p-6 sm:p-8 shadow-xs">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 opacity-50"
          style={{
            background:
              'radial-gradient(circle at center, color-mix(in srgb, var(--torii) 28%, transparent), transparent 65%)',
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--torii-soft)] px-3 py-1 text-[11px] font-extrabold text-[var(--torii)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Yaponcha media</span>
            </span>
            <h1 className="headline text-2xl sm:text-3xl font-extrabold text-foreground">
              Podkastlar, Animelar va Qoʻshiqlar
            </h1>
            <p className="text-sm text-muted-foreground">
              Eshitib tushunish va talaffuzni tabiiy yaponcha kontent bilan rivojlantiring.
            </p>
          </div>
        </div>
      </div>

      {/* Category & Level Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--torii)] text-white shadow-[0_2px_0_var(--torii-shadow)]'
                    : 'bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {LEVELS.map((lvl) => {
            const active = level === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevel(lvl)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer ${
                  active
                    ? 'bg-foreground text-background'
                    : 'bg-secondary/60 text-muted-foreground hover:text-foreground'
                }`}
              >
                {lvl === 'ALL' ? 'Barcha' : lvl === 'BEGINNER' ? 'Boshlangʻich' : lvl}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Media Player Modal / Panel */}
      {activeBeginnerVideo && (
        <div className="rounded-[28px] border border-[#FF5A1F]/40 border-b-[4px] bg-card overflow-hidden shadow-xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between px-5 py-3.5 bg-secondary/40 border-b border-border">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="rounded-lg bg-[#FF5A1F] px-2.5 py-0.5 text-[11px] font-extrabold text-white shrink-0">
                Boshlangʻich
              </span>
              <h2 className="text-sm sm:text-base font-extrabold text-foreground truncate">
                {activeBeginnerVideo.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveBeginnerVideo(null)}
              className="grid h-8 w-8 place-items-center rounded-xl border border-border bg-card hover:bg-secondary cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <LessonVideoPlayer
            videoUrl={activeBeginnerVideo.videoUrl}
            title={activeBeginnerVideo.title}
            autoplay
          />

          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-border bg-secondary/15">
            <div className="min-w-0">
              <p className="text-xs font-bold text-foreground truncate">
                {activeBeginnerVideo.courseTitle} · {activeBeginnerVideo.moduleTitle}
              </p>
              {activeBeginnerVideo.summary && (
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {activeBeginnerVideo.summary}
                </p>
              )}
            </div>
            <Link
              href={activeBeginnerVideo.href}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF5A1F] hover:bg-[#FF7A45] px-4 py-2 text-xs font-bold text-white transition-colors shrink-0"
            >
              <span>Dars va testga oʻtish</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {activeItem && (
        <div className="rounded-[28px] border border-[var(--torii)]/40 border-b-[4px] bg-card overflow-hidden shadow-xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between px-5 py-3.5 bg-secondary/40 border-b border-border">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="rounded-lg bg-[var(--torii)] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                {activeItem.level}
              </span>
              <h2 className="text-sm sm:text-base font-extrabold text-foreground truncate">
                {activeItem.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              className="grid h-8 w-8 place-items-center rounded-xl border border-border bg-card hover:bg-secondary cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid lg:grid-cols-[1.3fr_1fr]">
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeItem.youtubeId}?autoplay=1`}
                title={activeItem.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>

            <div className="p-5 space-y-3 border-t lg:border-t-0 lg:border-l border-border bg-secondary/15">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--torii)]">
                Yaponcha matn va tarjima
              </p>
              <div className="space-y-2.5">
                {activeItem.lines.map((line, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => speakJa(line.ja)}
                    className="w-full rounded-2xl border border-border bg-card p-3 text-left hover:border-[var(--torii)]/50 transition-colors cursor-pointer space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-jp text-sm font-bold text-foreground">{line.ja}</p>
                      <Volume2 className="h-4 w-4 text-[var(--torii)] shrink-0 mt-0.5" />
                    </div>
                    <p className="text-[11px] font-mono text-muted-foreground">{line.romaji}</p>
                    <p className="text-xs font-medium text-foreground/90">{line.uz}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Beginner Course Video Lessons (Hiragana & Katakana) */}
      {(level === 'ALL' || level === 'BEGINNER') && category === 'ALL' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#FF5A1F]" />
              <h2 className="text-sm sm:text-base font-extrabold text-foreground">
                Boshlangʻich kurs · Hiragana va Katakana video darslari
              </h2>
            </div>
            <Link
              href={`/${lang}/dashboard?level=BEGINNER`}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5A1F] hover:underline"
            >
              <span>Kurs xaritasiga oʻtish</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {beginnerLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-36 rounded-[24px] bg-secondary/50 animate-pulse" />
              ))}
            </div>
          ) : beginnerVideos.length === 0 ? (
            level === 'BEGINNER' && (
              <div className="rounded-[24px] border border-dashed border-border bg-secondary/20 p-8 text-center space-y-2">
                <p className="text-sm font-bold text-foreground">
                  Boshlangʻich Hiragana va Katakana video darslari tez kunda qoʻshiladi
                </p>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  Video darslar tayyor boʻlgunicha dashboarddagi{' '}
                  <Link href={`/${lang}/dashboard?level=BEGINNER`} className="font-bold text-[#FF5A1F] hover:underline">
                    Darslar → Boshlangʻich (Alifbo)
                  </Link>{' '}
                  boʻlimida interaktiv xarita, jadval va yozuv mashqlaridan foydalanishingiz mumkin.
                </p>
              </div>
            )
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {beginnerVideos.map((item) =>
                item.isLocked ? (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="rounded-[24px] border border-border/70 bg-card/70 p-4 flex flex-col justify-between gap-3 opacity-80 hover:opacity-100 transition-opacity"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-secondary px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                        {item.script === 'KATAKANA' ? 'Katakana' : item.script === 'HIRAGANA' ? 'Hiragana' : 'Alifbo'}
                      </span>
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold text-muted-foreground truncate">
                        {item.moduleTitle}
                      </p>
                      <h3 className="text-sm font-bold text-foreground line-clamp-2">{item.title}</h3>
                    </div>
                    <span className="text-[11px] font-bold text-muted-foreground">
                      Darsni ochish uchun oldingi darsni yakunlang
                    </span>
                  </Link>
                ) : (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveItem(null);
                      setActiveBeginnerVideo(item);
                    }}
                    className="group text-left rounded-[24px] border border-border border-b-[4px] bg-card overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg flex flex-col justify-between cursor-pointer"
                  >
                    <div
                      className="relative h-32 w-full p-4 flex flex-col justify-between text-white"
                      style={{
                        background:
                          item.script === 'KATAKANA'
                            ? 'linear-gradient(135deg, #1b2238 0%, #3b1d2e 60%, #C8372D 140%)'
                            : 'linear-gradient(135deg, #172554 0%, #2b1e3e 55%, #FF5A1F 140%)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold bg-black/35 text-white backdrop-blur-xs">
                          <Video className="h-3 w-3" />
                          <span>{item.script === 'KATAKANA' ? 'Katakana' : item.script === 'HIRAGANA' ? 'Hiragana' : 'Boshlangʻich'}</span>
                        </span>
                        {item.isCompleted && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/85 px-2 py-0.5 text-[10px] font-bold text-white">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Koʻrildi</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-end justify-between gap-2">
                        <p className="font-jp text-sm font-extrabold text-white/95 truncate">
                          {item.japaneseTitle || (item.script === 'KATAKANA' ? 'カタカナ' : 'ひらがな')}
                        </p>
                        <div className="grid h-9 w-9 place-items-center rounded-full bg-[#FF5A1F] text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                          <Play className="h-4 w-4 fill-current ml-0.5" />
                        </div>
                      </div>
                    </div>

                    <div className="p-4 space-y-1">
                      <p className="text-[11px] font-semibold text-muted-foreground truncate">
                        {item.moduleTitle}
                      </p>
                      <h3 className="text-sm font-bold text-foreground line-clamp-1">{item.title}</h3>
                    </div>
                  </button>
                ),
              )}
            </div>
          )}
        </div>
      )}

      {/* Media Cards Grid */}
      {filtered.length === 0 ? (
        level === 'BEGINNER' && category === 'ALL' ? null : (
          <div className="rounded-[28px] border border-dashed border-border bg-secondary/20 p-12 text-center">
            <p className="text-sm font-bold text-foreground">Bu filtr boʻyicha kontent topilmadi</p>
          </div>
        )
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const meta = getCategoryMeta(item.category);
            const Icon = meta.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveBeginnerVideo(null);
                  setActiveItem(item);
                }}
                className="group text-left rounded-[24px] border border-border border-b-[4px] bg-card overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg flex flex-col justify-between cursor-pointer"
              >
                <div
                  className="relative h-36 w-full p-4 flex flex-col justify-between text-white"
                  style={{
                    background:
                      item.category === 'PODCAST'
                        ? 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #0284c7 140%)'
                        : item.category === 'ANIME'
                        ? 'linear-gradient(135deg, #1b2238 0%, #2b1e3e 55%, #f04e23 140%)'
                        : 'linear-gradient(135deg, #1f1635 0%, #3b1d52 60%, #d97706 140%)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold bg-black/35 text-white backdrop-blur-xs`}>
                      <Icon className="h-3 w-3" />
                      <span>{meta.label}</span>
                    </span>
                    <span className="rounded-lg bg-white/15 px-2 py-0.5 text-[11px] font-extrabold">
                      {item.level}
                    </span>
                  </div>

                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <p className="font-jp text-sm font-extrabold text-white/95">
                        {item.japaneseTitle}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] text-white/75 mt-0.5">
                        <Clock className="h-3 w-3" />
                        {item.duration}
                      </span>
                    </div>
                    <div className="grid h-10 w-10 place-items-center rounded-full bg-[var(--torii)] text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                      <Play className="h-4 w-4 fill-current ml-0.5" />
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-1.5">
                  <h3 className="text-sm font-bold text-foreground line-clamp-1">{item.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
