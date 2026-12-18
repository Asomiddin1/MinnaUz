'use client';

import * as React from 'react';
import Image from 'next/image';
import {
  Sparkles,
  Send,
  Volume2,
  MapPin,
  MessageCircle,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useDashboardTab, type JlptLevel } from '@/components/dashboard/tab-context';
import { LEVEL_HERO_META } from '@/lib/lesson-path-data';

interface ChatTurn {
  id: string;
  sender: 'kitsune' | 'user';
  japanese: string;
  romaji?: string;
  uzbek?: string;
  correction?: string;
}

const LEVEL_SCENARIOS: Record<
  JlptLevel,
  {
    topic: string;
    starterJa: string;
    starterRomaji: string;
    starterUz: string;
    suggestions: string[];
  }
> = {
  BEGINNER: {
    topic: 'Hiragana & Katakana — Ilk salomlashish va boʻgʻinlar',
    starterJa: 'こんにちは！ひらがなと カタカナを いっしょに れんしゅうしましょう！',
    starterRomaji: 'Konnichiwa! Hiragana to katakana o issho ni renshū shimashō!',
    starterUz: 'Salom! Keling, Hiragana va Katakanani birga mashq qilaylik!',
    suggestions: [
      'あいうえお',
      'おはようございます',
      'ありがとう',
    ],
  },
  N5: {
    topic: 'Asakusada tanishuv va yoʻl soʻrash',
    starterJa: 'こんにちは！私はきつね先生です。お名前は何ですか？',
    starterRomaji: 'Konnichiwa! Watashi wa Kitsune-sensei desu. Onamae wa nan desu ka?',
    starterUz: 'Salom! Men Kitsune-senseiman. Ismingiz nima?',
    suggestions: [
      'はじめまして、私はアリです。',
      '浅草駅はどこですか？',
      '日本語を勉強しています。',
    ],
  },
  N4: {
    topic: 'Kiotoda poezd va sayohat rejasi',
    starterJa: 'ようこそ京都へ！今日はどこへ行ってみたいですか？',
    starterRomaji: 'Yōkoso Kyōto e! Kyō wa doko e itte mitai desu ka?',
    starterUz: 'Kiotoga xush kelibsiz! Bugun qayerga borib koʻrmoqchisiz?',
    suggestions: [
      '伏見稲荷に行ってみたいです。',
      '電車でどのくらいかかりますか？',
      'おいしいラーメンを食べたいです。',
    ],
  },
  N3: {
    topic: 'Fuji koʻli boʻyida taassurotlar',
    starterJa: '河口湖の景色はどうですか？日本の生活には慣れましたか？',
    starterRomaji: 'Kawaguchiko no keshiki wa dō desu ka? Nihon no seikatsu ni wa naremashita ka?',
    starterUz: 'Kawaguchiko manzarasi qanday ekan? Yaponiyadagi hayotga koʻnikdingizmi?',
    suggestions: [
      '富士山がとてもきれいに見えます！',
      'だいぶ慣れてきましたが、漢字がまだ難しいです。',
      '毎朝散歩するようにしています。',
    ],
  },
  N2: {
    topic: 'Kyushuda biznes va madaniy muloqot',
    starterJa: '本日の会議の準備は整いましたか？ご意見をお聞かせください。',
    starterRomaji: 'Honjitsu no kaigi no junbi wa totonoimashita ka? Go-iken o okikase kudasai.',
    starterUz: 'Bugungi uchrashuvga tayyorgarlik bitdimi? Fikringizni eshitsam degandim.',
    suggestions: [
      '資料はすでに確認いたしました。',
      '新しい企画について提案があります。',
      '現地の文化についても詳しく知りたいです。',
    ],
  },
  N1: {
    topic: 'Hokkaydo anʼanalari va chuqur suhbat',
    starterJa: '北海道の厳しい冬と街の工夫について、どのようにお考えですか？',
    starterRomaji: 'Hokkaidō no kibishii fuyu to machi no kufū ni tsuite, dono yō ni okangae desu ka?',
    starterUz: 'Hokkaydoning qattiq qishi va shahar yechimlari haqida qanday fikrdasiz?',
    suggestions: [
      '自然との調和が素晴らしいと感じます。',
      '寒冷地ならではの知恵が活かされていますね。',
      '伝統を守りつつ革新を続ける姿勢に感銘を受けます。',
    ],
  },
};

export function AiLiveCallTab() {
  const { activeLevel } = useDashboardTab();
  const regionMeta = LEVEL_HERO_META[activeLevel];
  const scenario = LEVEL_SCENARIOS[activeLevel];

  const [messagesByLevel, setMessagesByLevel] = React.useState<
    Partial<Record<JlptLevel, ChatTurn[]>>
  >({});
  const [historyLoading, setHistoryLoading] = React.useState(false);
  const loadedLevelsRef = React.useRef<Set<JlptLevel>>(new Set());
  const [input, setInput] = React.useState('');
  const [sending, setSending] = React.useState(false);
  const idCounterRef = React.useRef(1);

  const nextId = (prefix: string) => {
    idCounterRef.current += 1;
    return `${prefix}-${idCounterRef.current}`;
  };

  React.useEffect(() => {
    if (loadedLevelsRef.current.has(activeLevel)) return;
    loadedLevelsRef.current.add(activeLevel);

    let active = true;
    const lessonId = `ai-tutor-${activeLevel}`;
    setHistoryLoading(true);

    api
      .getKaiwaHistory(lessonId)
      .then((rows) => {
        if (!active || !Array.isArray(rows) || rows.length === 0) return;
        const turns: ChatTurn[] = rows.map((r) => ({
          id: r.id,
          sender: r.sender === 'user' ? 'user' : 'kitsune',
          japanese: r.japanese,
          romaji: r.romaji || undefined,
          uzbek: r.uzbek || undefined,
          correction: r.correction || undefined,
        }));
        setMessagesByLevel((prev) => ({
          ...prev,
          [activeLevel]: turns,
        }));
      })
      .catch(() => {
        // Guest or offline fallback keeps default starter message
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeLevel]);

  const messages: ChatTurn[] = React.useMemo(() => {
    return (
      messagesByLevel[activeLevel] || [
        {
          id: `init-${activeLevel}`,
          sender: 'kitsune',
          japanese: scenario.starterJa,
          romaji: scenario.starterRomaji,
          uzbek: scenario.starterUz,
        },
      ]
    );
  }, [messagesByLevel, activeLevel, scenario.starterJa, scenario.starterRomaji, scenario.starterUz]);

  const speakJapanese = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSend = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text || sending) return;

    const userMsg: ChatTurn = {
      id: nextId('user'),
      sender: 'user',
      japanese: text,
    };
    const nextHistory = [...messages, userMsg];
    setMessagesByLevel((prev) => ({ ...prev, [activeLevel]: nextHistory }));
    setInput('');
    setSending(true);

    try {
      const res = await api.sendKaiwaMessage({
        lessonId: `ai-tutor-${activeLevel}`,
        lessonTitle: `${activeLevel} · ${regionMeta.regionName}`,
        topic: scenario.topic,
        partnerName: 'Kitsune-sensei',
        step: Math.min(5, Math.ceil(nextHistory.length / 2)),
        userMessage: text,
        history: nextHistory.map((m) => ({
          sender: m.sender === 'user' ? 'user' : 'ai',
          japanese: m.japanese,
          romaji: m.romaji,
          uzbek: m.uzbek,
        })),
      });

      const reply: ChatTurn = {
        id: nextId('ai'),
        sender: 'kitsune',
        japanese: res.japanese || 'よくできました！続けましょう。',
        romaji: res.romaji,
        uzbek: res.uzbek || 'Ajoyib! Davom etamiz.',
        correction: res.correction || undefined,
      };
      setMessagesByLevel((prev) => ({
        ...prev,
        [activeLevel]: [...nextHistory, reply],
      }));
    } catch {
      const fallbackReply: ChatTurn = {
        id: nextId('fallback'),
        sender: 'kitsune',
        japanese: 'いいですね！その調子で次の文も話してみましょう。',
        romaji: 'Ii desu ne! Sono chōshi de tsugi no bun mo hanashite mimashō.',
        uzbek: 'Juda yaxshi! Shu ruhda keyingi gapni ham mashq qilib koʻraylik.',
      };
      setMessagesByLevel((prev) => ({
        ...prev,
        [activeLevel]: [...nextHistory, fallbackReply],
      }));
    } finally {
      setSending(false);
    }
  };

  const resetChat = async () => {
    setMessagesByLevel((prev) => ({
      ...prev,
      [activeLevel]: [
        {
          id: nextId(`reset-${activeLevel}`),
          sender: 'kitsune',
          japanese: scenario.starterJa,
          romaji: scenario.starterRomaji,
          uzbek: scenario.starterUz,
        },
      ],
    }));
    setInput('');
    api.clearKaiwaHistory(`ai-tutor-${activeLevel}`).catch(() => {});
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Header Banner adapted to activeLevel & region */}
      <div className="rounded-[16px] border border-border bg-card p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-border bg-secondary">
              <Image
                src="/kitsune/pozalar/P01_salom.png"
                alt="Kitsune-sensei"
                fill
                sizes="64px"
                className="object-contain p-1"
              />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-0.5 text-xs font-bold text-[#FF5A1F]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>AI ustoz · Kitsune-sensei</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-3 py-0.5 text-xs font-semibold text-muted-foreground">
                  <MapPin className="h-3 w-3 text-[#FF5A1F]" />
                  <span>
                    {activeLevel} · {regionMeta.regionName}
                  </span>
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-foreground">
                {scenario.topic}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Tanlangan darajangizga mos jonli yaponcha suhbat va talaffuz mashqi.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetChat}
            className="inline-flex items-center gap-1.5 self-start md:self-auto rounded-full border border-border bg-secondary hover:bg-secondary/80 px-4 py-2 text-xs font-semibold text-foreground cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Suhbatni yangilash</span>
          </button>
        </div>
      </div>

      {/* Chat Workspace */}
      <div className="rounded-[16px] border border-border bg-card p-5 sm:p-6 space-y-5 shadow-xs">
        {historyLoading && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FF5A1F]" />
            <span>Suhbat tarixi yuklanmoqda...</span>
          </div>
        )}
        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 space-y-1.5 ${
                  msg.sender === 'user'
                    ? 'bg-[#FF5A1F]/10 border border-[#FF5A1F]/30 text-foreground'
                    : 'bg-secondary/60 border border-border text-foreground'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-jp text-sm sm:text-base font-semibold leading-relaxed">
                    {msg.japanese}
                  </p>
                  <button
                    type="button"
                    onClick={() => speakJapanese(msg.japanese)}
                    aria-label="Ovozli eshitish"
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-border bg-background text-muted-foreground hover:text-[#FF5A1F] cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {msg.romaji && (
                  <p className="text-[11px] text-muted-foreground">{msg.romaji}</p>
                )}
                {msg.uzbek && (
                  <p className="uzbek-translation-label text-xs pt-1 border-t border-border/60">
                    {msg.uzbek}
                  </p>
                )}
                {msg.correction && (
                  <p className="text-[11px] font-semibold text-amber-600 dark:text-[#F5B942] pt-1">
                    Maslahat: {msg.correction}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Quick reply suggestions */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
            <MessageCircle className="h-3.5 w-3.5 text-[#FF5A1F]" />
            <span>Tayyor javoblar:</span>
          </span>
          {scenario.suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleSend(s)}
              disabled={sending}
              className="font-jp rounded-full border border-border bg-secondary hover:border-[#FF5A1F]/40 px-3 py-1.5 text-xs text-foreground transition-colors cursor-pointer disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Yaponcha yoki romajida javob yozing..."
            className="flex-1 h-11 rounded-full border border-border bg-secondary/50 px-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#FF5A1F]"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-2 h-11 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] px-5 text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-45"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>Yuborish</span>
          </button>
        </form>
      </div>
    </div>
  );
}
