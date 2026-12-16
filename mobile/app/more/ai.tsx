import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { RotateCcw, Send, Sparkles, Volume2 } from 'lucide-react-native';
import * as Speech from 'expo-speech';

import { AppHeader } from '../../components/AppHeader';
import {
  LEVEL_LABELS,
  MoreLevelSelector,
  type MoreJlptLevel,
} from '../../components/more/MoreLevelSelector';
import { aiApi, profileApi } from '../../lib/api';
import { useAuth } from '../../lib/auth';

type ChatTurn = {
  id: string;
  sender: 'kitsune' | 'user';
  japanese: string;
  romaji?: string;
  uzbek?: string;
  correction?: string;
};

const LEVEL_SCENARIOS: Record<
  MoreJlptLevel,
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
    suggestions: ['あいうえお', 'おはようございます', 'ありがとう'],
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

export default function AiTutorScreen() {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { authorizedRequest } = useAuth();

  const [activeLevel, setActiveLevel] = useState<MoreJlptLevel>('N5');
  const [messagesByLevel, setMessagesByLevel] = useState<Partial<Record<MoreJlptLevel, ChatTurn[]>>>(
    {}
  );
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const idCounterRef = useRef(1);
  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);

  useEffect(() => {
    let cancelled = false;
    void authorizedRequest((t) => profileApi.getUserStats(t))
      .then((stats) => {
        if (cancelled) return;
        const lvl = stats?.activeCourse?.level || stats?.studyPlan?.targetLevel;
        if (
          lvl === 'BEGINNER' ||
          lvl === 'N5' ||
          lvl === 'N4' ||
          lvl === 'N3' ||
          lvl === 'N2' ||
          lvl === 'N1'
        ) {
          setActiveLevel(lvl);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authorizedRequest]);

  const scenario = LEVEL_SCENARIOS[activeLevel];
  const messages: ChatTurn[] = useMemo(
    () =>
      messagesByLevel[activeLevel] || [
        {
          id: `init-${activeLevel}`,
          sender: 'kitsune',
          japanese: scenario.starterJa,
          romaji: scenario.starterRomaji,
          uzbek: scenario.starterUz,
        },
      ],
    [messagesByLevel, activeLevel, scenario.starterJa, scenario.starterRomaji, scenario.starterUz]
  );

  const nextId = (prefix: string) => {
    idCounterRef.current += 1;
    return `${prefix}-${idCounterRef.current}`;
  };

  const speakJapanese = (text: string) => {
    void Speech.stop();
    Speech.speak(text, { language: 'ja-JP', rate: 0.9 });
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
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);

    try {
      const res = await authorizedRequest((t) =>
        aiApi.sendKaiwaMessage(t, {
          lessonId: `ai-tutor-${activeLevel}`,
          lessonTitle: `${activeLevel} · ${LEVEL_LABELS[activeLevel].region}`,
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
        })
      );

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
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
    }
  };

  const handleReset = () => {
    setMessagesByLevel((prev) => ({
      ...prev,
      [activeLevel]: [
        {
          id: `init-${activeLevel}-${Date.now()}`,
          sender: 'kitsune',
          japanese: scenario.starterJa,
          romaji: scenario.starterRomaji,
          uzbek: scenario.starterUz,
        },
      ],
    }));
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]"
      style={{ paddingTop: insets.top + 8 }}>
      <View className="px-4 pb-2">
        <AppHeader
          title="AI Ustoz (Kaiwa)"
          onBack={() => router.back()}
          right={
            <Pressable
              accessibilityLabel="Suhbatni yangilash"
              onPress={handleReset}
              className="h-10 w-10 items-center justify-center rounded-full border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
              <RotateCcw color={isDark ? '#f5f7fc' : '#101828'} size={16} />
            </Pressable>
          }
        />
      </View>

      <View className="gap-2 px-4 pb-2">
        <MoreLevelSelector
          value={activeLevel}
          onChange={(lvl) => {
            if (lvl !== 'ALL') setActiveLevel(lvl);
          }}
        />

        <View className="flex-row items-center gap-2 rounded-2xl border border-[#e4e7ec] bg-white px-3.5 py-2.5 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="h-8 w-8 items-center justify-center rounded-xl bg-pink-500/15">
            <Sparkles color="#f472b6" size={16} />
          </View>
          <View className="flex-1">
            <Text className="text-[12px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
              Kitsune-sensei · {LEVEL_LABELS[activeLevel].region}
            </Text>
            <Text numberOfLines={1} className="text-[11px] text-[#667085] dark:text-[#a2aec4]">
              {scenario.topic}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8, gap: 10 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <View
              key={msg.id}
              className={`max-w-[88%] rounded-[22px] p-3.5 ${
                isUser
                  ? 'self-end rounded-br-md bg-[#FF5A1F]'
                  : 'self-start rounded-bl-md border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
              }`}>
              <View className="flex-row items-start justify-between gap-2">
                <Text
                  className={`flex-1 text-[15px] font-bold leading-6 ${
                    isUser ? 'text-white' : 'text-[#101828] dark:text-[#f5f7fc]'
                  }`}>
                  {msg.japanese}
                </Text>
                {!isUser ? (
                  <Pressable
                    onPress={() => speakJapanese(msg.japanese)}
                    className="h-7 w-7 items-center justify-center rounded-full bg-[#FF5A1F]/12">
                    <Volume2 color="#FF5A1F" size={14} />
                  </Pressable>
                ) : null}
              </View>

              {msg.romaji ? (
                <Text className="mt-1 text-[11.5px] font-medium text-[#667085] dark:text-[#a2aec4]">
                  {msg.romaji}
                </Text>
              ) : null}

              {msg.uzbek ? (
                <Text className="mt-1.5 text-[12.5px] font-semibold text-[#344054] dark:text-[#d0d7e4]">
                  {msg.uzbek}
                </Text>
              ) : null}

              {msg.correction ? (
                <View className="mt-2 rounded-xl bg-amber-500/12 p-2.5">
                  <Text className="text-[11px] font-bold text-[#b45309] dark:text-[#F5B942]">
                    Maslahat: {msg.correction}
                  </Text>
                </View>
              ) : null}
            </View>
          );
        })}

        {sending ? (
          <View className="flex-row items-center gap-2 self-start rounded-2xl border border-[#e4e7ec] bg-white px-4 py-2.5 dark:border-[#233048] dark:bg-[#151e2e]">
            <ActivityIndicator color="#f472b6" size="small" />
            <Text className="text-[12px] font-medium text-[#667085] dark:text-[#a2aec4]">
              Kitsune-sensei yozmoqda...
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Suggestions & Input Composer */}
      <View
        className="border-t border-[#e4e7ec] bg-white px-4 pt-2.5 dark:border-[#233048] dark:bg-[#151e2e]"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 6, paddingBottom: 8 }}>
          {scenario.suggestions.map((sug) => (
            <Pressable
              key={sug}
              onPress={() => void handleSend(sug)}
              className="rounded-full border border-[#e4e7ec] bg-[#f6f7fb] px-3 py-1.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
              <Text className="text-[11.5px] font-semibold text-[#344054] dark:text-[#d0d7e4]">
                {sug}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View className="flex-row items-center gap-2">
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Yaponcha yoki romajida javob yozing..."
            placeholderTextColor="#98a2b3"
            onSubmitEditing={() => void handleSend()}
            returnKeyType="send"
            className="flex-1 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] px-4 py-2.5 text-[14px] text-[#101828] dark:border-[#2c3b55] dark:bg-[#1b263a] dark:text-[#f5f7fc]"
          />
          <Pressable
            disabled={sending || !input.trim()}
            onPress={() => void handleSend()}
            className={`h-11 w-11 items-center justify-center rounded-2xl ${
              !input.trim() ? 'bg-[#FF5A1F]/40' : 'bg-[#FF5A1F]'
            }`}>
            <Send color="#ffffff" size={18} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
