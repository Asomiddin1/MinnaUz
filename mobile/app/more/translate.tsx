import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  AlertCircle,
  ArrowRightLeft,
  Languages,
  RotateCcw,
  Share2,
  Sparkles,
  Volume2,
} from 'lucide-react-native';
import * as Speech from 'expo-speech';

import { AppHeader } from '../../components/AppHeader';
import {
  LEVEL_LABELS,
  MoreLevelSelector,
  type MoreJlptLevel,
} from '../../components/more/MoreLevelSelector';
import { aiApi, profileApi, type TranslateResponse } from '../../lib/api';
import { useAuth } from '../../lib/auth';

const QUICK_PROMPTS_JA_BY_LEVEL: Record<MoreJlptLevel, string[]> = {
  BEGINNER: ['こんにちは', 'ありがとうございます', 'あさごはん', 'さくらが きれいですね'],
  N5: [
    'こんにちは、お元気ですか？',
    '初めまして、よろしくお願いします。',
    '東京の駅はどこですか？',
    '日本語の勉強はとても面白いです。',
  ],
  N4: [
    '京都へ旅行に行きたいんですが、電車でどのくらいかかりますか？',
    '明日は雨が降るかもしれません。',
    '日本の食べ物を食べてみたいです。',
    '約束の時間に間に合うように急ぎます。',
  ],
  N3: [
    '富士山の景色を見るために、朝早く出発しました。',
    '毎日少しずつ漢字を覚えるようにしています。',
    '日本での生活にだいぶ慣れてきました。',
    'このことについて、どう思いますか？',
  ],
  N2: [
    '新幹線の普及により、地方への移動が格段に便利になった。',
    '会議の資料を事前に確認していただけますでしょうか。',
    '環境問題への取り組みがますます重要になっている。',
    '調査の結果、新しい傾向が明らかになった。',
  ],
  N1: [
    '伝統文化を守りつつ、新たな価値を創造することが求められている。',
    'その提案には一定の妥当性があるものの、慎重な検討が必要だ。',
    '厳しい自然環境の中で培われた知恵が今も受け継がれている。',
    '議論を重ねた末に、ようやく合意に達した。',
  ],
};

const QUICK_PROMPTS_UZ_BY_LEVEL: Record<MoreJlptLevel, string[]> = {
  BEGINNER: ['Salom!', 'Katta rahmat!', 'Mening ismim Ali.', 'Bu kitob.'],
  N5: [
    'Assalomu alaykum, ishlaringiz yaxshimi?',
    'Tanishganimdan juda xursandman.',
    'Yapon tilini oʻrganish qiziqarli.',
    'Kutubxona qayerda joylashgan?',
  ],
  N4: [
    'Kiotoga sayohatga borishni xohlayman.',
    'Ertaga yomgʻir yogʻishi mumkin.',
    'Yapon taomlarini tatib koʻrmoqchiman.',
    'Vaqtida yetib borish uchun shoshilyapman.',
  ],
  N3: [
    'Fuji togʻini koʻrish uchun erta yoʻlga chiqdik.',
    'Har kuni oz-ozdan kanji yodlashga harakat qilyapman.',
    'Yaponiyadagi hayotga ancha koʻnikib qoldim.',
    'Bu masala boʻyicha fikringiz qanday?',
  ],
  N2: [
    'Tezyurar poyezd tufayli hududlarga borish ancha qulaylashdi.',
    'Yigʻilish hujjatlarini oldindan koʻrib chiqa olasizmi?',
    'Ekologik muammolarga eʼtibor tobora ortib bormoqda.',
    'Tadqiqot natijasida yangi tendensiya aniqlandi.',
  ],
  N1: [
    'Anʼanaviy madaniyatni asragan holda yangi qadriyat yaratish muhim.',
    'Ushbu taklif asosli boʻlsa-da, chuqur tahlilni talab qiladi.',
    'Tabiat bilan uygʻun yashash tajribasi avloddan avlodga oʻtmoqda.',
    'Uzoq muhokamalardan soʻng nihoyat kelishuvga erishildi.',
  ],
};

export default function TranslateScreen() {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { authorizedRequest } = useAuth();

  const [activeLevel, setActiveLevel] = useState<MoreJlptLevel>('N5');
  const [direction, setDirection] = useState<'ja-uz' | 'uz-ja'>('ja-uz');
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<TranslateResponse | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      .catch(() => {
        // Fallback default N5
      });
    return () => {
      cancelled = true;
    };
  }, [authorizedRequest]);

  const handleTranslate = async (overrideText?: string) => {
    const query = (overrideText ?? inputText).trim();
    if (!query) {
      setResult(null);
      setError(null);
      return;
    }

    setIsTranslating(true);
    setError(null);
    try {
      const res = await authorizedRequest((t) => aiApi.translate(t, query, direction));
      setResult(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Tarjima qilishda xatolik yuz berdi. Qayta urinib koʻring.'
      );
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSwapDirection = () => {
    setDirection((prev) => (prev === 'ja-uz' ? 'uz-ja' : 'ja-uz'));
    if (result?.translation) {
      setInputText(result.translation);
      setResult(null);
    }
  };

  const speakJapanese = (text: string) => {
    if (!text) return;
    void Speech.stop();
    Speech.speak(text, { language: 'ja-JP', rate: 0.9 });
  };

  const handleShareResult = async () => {
    if (!result) return;
    const message = [
      inputText.trim(),
      `→ ${result.translation}`,
      result.furigana ? `Furigana: ${result.furigana}` : null,
      result.romaji ? `Romaji: ${result.romaji}` : null,
      result.notes ? `Izoh: ${result.notes}` : null,
    ]
      .filter(Boolean)
      .join('\n');
    await Share.share({ message }).catch(() => {});
  };

  const quickPrompts =
    direction === 'ja-uz'
      ? QUICK_PROMPTS_JA_BY_LEVEL[activeLevel]
      : QUICK_PROMPTS_UZ_BY_LEVEL[activeLevel];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]"
      style={{ paddingTop: insets.top + 8 }}>
      <View className="px-4 pb-3">
        <AppHeader title="AI Tarjimon" onBack={() => router.back()} />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 32, gap: 14 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Header Card */}
        <View className="rounded-[24px] border border-blue-500/25 bg-white p-4 dark:border-blue-500/30 dark:bg-[#151e2e]">
          <View className="flex-row items-center gap-2">
            <View className="rounded-full bg-blue-500/15 px-3 py-1">
              <Text className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                Smart Tarjimon · {LEVEL_LABELS[activeLevel].title}
              </Text>
            </View>
          </View>
          <Text className="mt-2.5 text-[18px] font-black text-[#101828] dark:text-[#f5f7fc]">
            Yaponcha ↔ Oʻzbekcha AI Tarjimon
          </Text>
          <Text className="mt-1 text-[12.5px] leading-5 text-[#667085] dark:text-[#a2aec4]">
            Kanji, furigana, romaji va grammatik tahlil bilan aniq tarjima.
          </Text>
        </View>

        <MoreLevelSelector
          value={activeLevel}
          onChange={(lvl) => {
            if (lvl !== 'ALL') setActiveLevel(lvl);
          }}
        />

        {/* Workspace Card */}
        <View className="gap-3.5 rounded-[24px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
          {/* Direction Switcher */}
          <View className="flex-row items-center justify-between border-b border-[#e4e7ec] pb-3 dark:border-[#233048]">
            <View className="flex-row items-center gap-2.5">
              <Text className="text-[13.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                {direction === 'ja-uz' ? 'Yapon tili (日本語)' : 'Oʻzbek tili'}
              </Text>
              <Pressable
                accessibilityLabel="Til yoʻnalishini almashtirish"
                onPress={handleSwapDirection}
                className="h-8 w-8 items-center justify-center rounded-full bg-blue-500/15">
                <ArrowRightLeft color="#3b82f6" size={15} />
              </Pressable>
              <Text className="text-[13.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                {direction === 'ja-uz' ? 'Oʻzbek tili' : 'Yapon tili (日本語)'}
              </Text>
            </View>

            {inputText ? (
              <Pressable
                onPress={() => {
                  setInputText('');
                  setResult(null);
                  setError(null);
                }}
                className="h-8 w-8 items-center justify-center rounded-full bg-[#f6f7fb] dark:bg-[#1b263a]">
                <RotateCcw color={isDark ? '#c5cfdf' : '#667085'} size={14} />
              </Pressable>
            ) : null}
          </View>

          <TextInput
            value={inputText}
            onChangeText={setInputText}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            placeholder={
              direction === 'ja-uz'
                ? 'Yaponcha matn, soʻz yoki gap kiriting...'
                : 'Oʻzbekcha matn yoki gap kiriting...'
            }
            placeholderTextColor="#98a2b3"
            className="min-h-[110px] rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3.5 text-[15px] text-[#101828] dark:border-[#2c3b55] dark:bg-[#1b263a] dark:text-[#f5f7fc]"
          />

          <View className="flex-row items-center justify-between gap-2">
            {direction === 'ja-uz' && inputText.trim() ? (
              <Pressable
                onPress={() => speakJapanese(inputText)}
                className="flex-row items-center gap-1.5 rounded-xl bg-[#f6f7fb] px-3 py-2.5 dark:bg-[#1b263a]">
                <Volume2 color="#FF5A1F" size={16} />
                <Text className="text-[12px] font-bold text-[#475467] dark:text-[#c5cfdf]">
                  Tinglash
                </Text>
              </Pressable>
            ) : (
              <View />
            )}

            <Pressable
              disabled={isTranslating || !inputText.trim()}
              onPress={() => void handleTranslate()}
              className={`flex-row items-center gap-2 rounded-2xl px-5 py-3 ${
                !inputText.trim() ? 'bg-[#FF5A1F]/40' : 'bg-[#FF5A1F]'
              }`}>
              {isTranslating ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Sparkles color="#ffffff" size={16} />
              )}
              <Text className="text-[13.5px] font-bold text-white">
                {isTranslating ? 'Tarjima qilinmoqda...' : 'Tarjima qilish'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Quick Prompts */}
        <View className="gap-2">
          <Text className="text-[11.5px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#a2aec4]">
            Namuna gaplar
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {quickPrompts.map((prompt) => (
              <Pressable
                key={prompt}
                onPress={() => {
                  setInputText(prompt);
                  void handleTranslate(prompt);
                }}
                className="rounded-2xl border border-[#e4e7ec] bg-white px-3 py-2 dark:border-[#233048] dark:bg-[#151e2e]">
                <Text className="text-[12px] font-medium text-[#344054] dark:text-[#d0d7e4]">
                  {prompt}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {error ? (
          <View className="flex-row items-center gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5">
            <AlertCircle color="#ef4444" size={18} />
            <Text className="flex-1 text-[12.5px] font-medium text-rose-600 dark:text-rose-400">
              {error}
            </Text>
          </View>
        ) : null}

        {result ? (
          <View className="gap-3 rounded-[24px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-1.5">
                <Languages color="#3b82f6" size={16} />
                <Text className="text-[12px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Tarjima natijasi
                </Text>
              </View>

              <View className="flex-row items-center gap-2">
                {direction === 'uz-ja' || result.furigana ? (
                  <Pressable
                    onPress={() => speakJapanese(result.translation)}
                    className="h-8 w-8 items-center justify-center rounded-xl bg-[#FF5A1F]/12">
                    <Volume2 color="#FF5A1F" size={15} />
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => void handleShareResult()}
                  className="h-8 w-8 items-center justify-center rounded-xl bg-[#f6f7fb] dark:bg-[#1b263a]">
                  <Share2 color={isDark ? '#c5cfdf' : '#475467'} size={15} />
                </Pressable>
              </View>
            </View>

            <Text className="text-[20px] font-black leading-7 text-[#101828] dark:text-[#f5f7fc]">
              {result.translation}
            </Text>

            {result.furigana ? (
              <View className="rounded-2xl bg-[#f6f7fb] p-3 dark:bg-[#1b263a]">
                <Text className="text-[10.5px] font-bold uppercase text-[#667085] dark:text-[#a2aec4]">
                  Furigana
                </Text>
                <Text className="mt-0.5 text-[14px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                  {result.furigana}
                </Text>
              </View>
            ) : null}

            {result.romaji ? (
              <View className="rounded-2xl bg-[#f6f7fb] p-3 dark:bg-[#1b263a]">
                <Text className="text-[10.5px] font-bold uppercase text-[#667085] dark:text-[#a2aec4]">
                  Romaji
                </Text>
                <Text className="mt-0.5 text-[13.5px] font-medium text-[#344054] dark:text-[#d0d7e4]">
                  {result.romaji}
                </Text>
              </View>
            ) : null}

            {result.notes ? (
              <View className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-3">
                <Text className="text-[10.5px] font-bold uppercase text-[#b45309] dark:text-[#F5B942]">
                  Grammatik izoh
                </Text>
                <Text className="mt-1 text-[12.5px] leading-5 text-[#475467] dark:text-[#d0d7e4]">
                  {result.notes}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
