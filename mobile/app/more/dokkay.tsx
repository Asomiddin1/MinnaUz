import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react-native';
import * as Speech from 'expo-speech';

import { AppHeader } from '../../components/AppHeader';
import {
  MoreLevelSelector,
  type MoreJlptLevel,
} from '../../components/more/MoreLevelSelector';
import { aiApi, profileApi } from '../../lib/api';
import { useAuth } from '../../lib/auth';

type DokkaiStory = {
  id: string;
  title: string;
  titleUz: string;
  level: MoreJlptLevel;
  readingTime: string;
  japaneseText: string;
  furiganaText: string;
  uzbekTranslation: string;
  vocabulary: { word: string; meaning: string }[];
  question: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  isAiGenerated?: boolean;
};

const SAMPLE_STORIES: DokkaiStory[] = [
  {
    id: 'dokkai-1',
    title: '私の家族と日曜日',
    titleUz: 'Mening oilam va yakshanba kuni',
    level: 'N5',
    readingTime: '3 daqiqa',
    japaneseText:
      '日曜日、私の家族は公園へ行きます。公園で散歩をして、お弁当を食べます。妹は花が好きです。とても楽しいです。',
    furiganaText:
      'にちようび、わたしの かぞくは こうえんへ いきます。こうえんで さんぽをして、おべんとうを たべます。いもうとは はなが すきです。とても たのしいです。',
    uzbekTranslation:
      'Yakshanba kuni mening oilam boqqa boradi. Bogʻda sayr qilib, tushlik (bento) yeymiz. Singlim gullarni yoqtiradi. Juda maroqli.',
    vocabulary: [
      { word: '家族 (かぞく)', meaning: 'Oila' },
      { word: '公園 (こうえん)', meaning: "Bog', park" },
      { word: 'お弁当 (おべんとう)', meaning: 'Bento / tayyor tushlik' },
      { word: '妹 (いもうと)', meaning: 'Singil' },
    ],
    question: {
      prompt: '日曜日、家族はどこへ行きますか？ (Yakshanba kuni oila qayerga boradi?)',
      options: ['学校 (Maktabga)', '公園 (Boqqa / Parkka)', '海 (Dengizga)', '病院 (Shifoxonaga)'],
      correctIndex: 1,
      explanation: "Matnda '私の家族は公園へ行きます' (Mening oilam boqqa boradi) deb keltirilgan.",
    },
  },
  {
    id: 'dokkai-2',
    title: '日本の四季',
    titleUz: 'Yaponiyaning toʻrt fasli',
    level: 'N4',
    readingTime: '4 daqiqa',
    japaneseText:
      '日本には春、夏、秋、冬の四季があります。春には桜が咲いて、花見をします。秋は紅葉がとても美しいです。',
    furiganaText:
      'にほんには はる、なつ、あき、ふゆの しきが あります。はるには さくらが さいて、はなみを します。あきは こうようが とても うつくしいです。',
    uzbekTranslation:
      'Yaponiyada bahor, yoz, kuz, qish toʻrt fasli bor. Bahorda sakura gullab, odamlar xanami qilishadi. Kuzda qizil barglar juda chiroyli boʻladi.',
    vocabulary: [
      { word: '四季 (しき)', meaning: 'Toʻrt fasl' },
      { word: '桜 (さくら)', meaning: 'Sakura guli' },
      { word: '花見 (はなみ)', meaning: 'Gul tomoshasi' },
      { word: '紅葉 (こうよう)', meaning: 'Kuzgi qizil yaproqlar' },
    ],
    question: {
      prompt: '春に人々は何をしますか？ (Bahorda odamlar nima qilishadi?)',
      options: [
        '花見をします (Gul tomosha qiladi)',
        'スキーをします (Changʻi uchadi)',
        '水泳をします (Suzadi)',
        '紅葉を見ます (Kuzgi yaproqlarni koʻradi)',
      ],
      correctIndex: 0,
      explanation: 'Matnda «春には桜が咲いて、花見をします» deb taʼkidlangan.',
    },
  },
  {
    id: 'dokkai-3',
    title: '富士山の見える町',
    titleUz: 'Fuji togʻi koʻrinadigan shahar',
    level: 'N3',
    readingTime: '5 daqiqa',
    japaneseText:
      '先月、友達と河口湖へ旅行に行きました。朝早く起きると、湖の向こうに雪をかぶった富士山がきれいに見えました。',
    furiganaText:
      'せんげつ、ともだちと かわぐちこへ りょこうに いきました。あさ はやく おきると、みずうみの むこうに ゆきを かぶった ふじさんが きれいに みえました。',
    uzbekTranslation:
      'Oʻtgan oy doʻstim bilan Kawaguchiko koʻliga sayohatga bordik. Ertalab barvaqt uygʻonganimizda, koʻl ortidan qor bilan qoplangan Fuji togʻi chiroyli koʻrinib turardi.',
    vocabulary: [
      { word: '河口湖 (かわぐちこ)', meaning: 'Kawaguchiko koʻli' },
      { word: '旅行 (りょこう)', meaning: 'Sayohat' },
      { word: '湖 (みずうみ)', meaning: 'Koʻl' },
    ],
    question: {
      prompt: '富士山はいつきれいに見えましたか？',
      options: [
        '朝早く起きたとき (Ertalab barvaqt turganda)',
        '夜遅く (Kechasi)',
        '昼ご飯のあと (Tushlikdan keyin)',
        '雨が降ったとき (Yomgʻir yogʻganda)',
      ],
      correctIndex: 0,
      explanation: 'Matnda «朝早く起きると... 富士山がきれいに見えました» deyilgan.',
    },
  },
  {
    id: 'dokkai-4',
    title: '新幹線と地方の旅',
    titleUz: 'Shinkansen va hududlar sayohati',
    level: 'N2',
    readingTime: '6 daqiqa',
    japaneseText:
      '新幹線を利用すれば、東京から九州まで短時間で移動できます。現地の食文化に触れることで、日本への理解がいっそう深まります。',
    furiganaText:
      'しんかんせんを りようすれば、とうきょうから きゅうしゅうまで たんじかんで いどうできます。げんちの しょくぶんかに ふれることで、にほんへの りかいが いっそう ふかまります。',
    uzbekTranslation:
      'Tezyurar Shinkansen poyezdidan foydalanilsa, Tokiodan Kyushugacha qisqa vaqtda yetib borish mumkin. Mahalliy taom madaniyati bilan tanishish Yaponiyani yanada chuqurroq tushunishga yordam beradi.',
    vocabulary: [
      { word: '利用 (りよう)', meaning: 'Foydalanish' },
      { word: '移動 (いどう)', meaning: 'Koʻchish, harakatlanish' },
      { word: '理解 (りかい)', meaning: 'Tushunish' },
    ],
    question: {
      prompt: '日本への理解が深まる理由は何ですか？',
      options: [
        '現地の食文化に触れること (Mahalliy taom madaniyatiga shoʻngʻish)',
        '高いホテルに泊まること',
        '家で休むこと',
        '夜行バスに乗ること',
      ],
      correctIndex: 0,
      explanation: '«現地の食文化に触れることで、日本への理解がいっそう深まります».',
    },
  },
  {
    id: 'dokkai-5',
    title: '北海道の冬と暮らし',
    titleUz: 'Hokkaydo qishi va turmush tarzi',
    level: 'N1',
    readingTime: '7 daqiqa',
    japaneseText:
      '厳しい寒さが続く北海道では、雪と共生するための工夫が街の随所に見られます。寒冷地ならではの知恵が、豊かな生活を支えています。',
    furiganaText:
      'きびしい さむさが つづく ほっかいどうでは、ゆきと きょうせいするための くふうが まちの ずいしょに みられます。かんれいちならではの ちえが、ゆたかな せいかつを ささえています。',
    uzbekTranslation:
      'Qattiq sovuq davom etadigan Hokkaydoda qor bilan uygʻun yashashga qaratilgan ixtirolarni shaharning har yerida uchratish mumkin. Sovuq iqlimga xos donishmandlik farovon hayotni taʼminlab kelmoqda.',
    vocabulary: [
      { word: '共生 (きょうせい)', meaning: 'Birga uygʻun yashash' },
      { word: '工夫 (くふう)', meaning: 'Ijodiy yechim, ixtiro' },
      { word: '知恵 (ちえ)', meaning: 'Donishmandlik, tajriba' },
    ],
    question: {
      prompt: '北海道の豊かな生活を支えているものは何ですか？',
      options: [
        '寒冷地ならではの知恵 (Sovuq iqlimga xos donishmandlik)',
        '夏の祭り',
        '観光バス',
        '温暖な気候',
      ],
      correctIndex: 0,
      explanation: 'Matn oxirida «寒冷地ならではの知恵が、豊かな生活を支えています» deb yozilgan.',
    },
  },
];

const SUGGESTED_TOPICS = [
  'Yapon oshxonasi (Sushi va Ramen)',
  'Tokioda poezd bilan sayohat',
  'Yapon choy marosimi',
  'Universitet kutubxonasida',
  'Onsen (issiq buloq) safari',
];

export default function DokkayScreen() {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { authorizedRequest } = useAuth();

  const [activeLevel, setActiveLevel] = useState<MoreJlptLevel>('N5');
  const [stories, setStories] = useState<DokkaiStory[]>(SAMPLE_STORIES);
  const [selectedStoryId, setSelectedStoryId] = useState<string>(SAMPLE_STORIES[0].id);
  const [showFurigana, setShowFurigana] = useState(true);
  const [showTranslation, setShowTranslation] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // AI Story Generator Modal
  const [genOpen, setGenOpen] = useState(false);
  const [genLevel, setGenLevel] = useState<'N5' | 'N4' | 'N3'>('N5');
  const [genTopic, setGenTopic] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void authorizedRequest((t) => profileApi.getUserStats(t))
      .then((stats) => {
        if (cancelled) return;
        const lvl = stats?.activeCourse?.level || stats?.studyPlan?.targetLevel;
        if (lvl === 'N5' || lvl === 'N4' || lvl === 'N3' || lvl === 'N2' || lvl === 'N1') {
          setActiveLevel(lvl);
          const match = SAMPLE_STORIES.find((s) => s.level === lvl);
          if (match) setSelectedStoryId(match.id);
          if (lvl === 'N5' || lvl === 'N4' || lvl === 'N3') setGenLevel(lvl);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authorizedRequest]);

  const handleSelectLevel = (lvl: MoreJlptLevel) => {
    setActiveLevel(lvl);
    const match = stories.find((s) => s.level === lvl);
    if (match) {
      setSelectedStoryId(match.id);
      setSelectedOption(null);
      setSubmitted(false);
      setShowTranslation(false);
    }
    if (lvl === 'N5' || lvl === 'N4' || lvl === 'N3') {
      setGenLevel(lvl);
    }
  };

  const selectedStory =
    stories.find((s) => s.id === selectedStoryId) ||
    stories.find((s) => s.level === activeLevel) ||
    stories[0];

  const speak = (text: string) => {
    void Speech.stop();
    Speech.speak(text, { language: 'ja-JP', rate: 0.85 });
  };

  const handleGenerateStory = async () => {
    const topic = genTopic.trim();
    if (!topic || generating) return;
    setGenerating(true);
    try {
      const res = await authorizedRequest((t) =>
        aiApi.generateDokkai(t, { level: genLevel, topic })
      );
      const newStory: DokkaiStory = {
        id: `ai-dokkai-${Date.now()}`,
        level: genLevel,
        title: res.title,
        titleUz: res.titleUz,
        readingTime: res.readingTime,
        japaneseText: res.japaneseText,
        furiganaText: res.furiganaText,
        uzbekTranslation: res.uzbekTranslation,
        vocabulary: res.vocabulary,
        question: res.question,
        isAiGenerated: true,
      };
      setStories((prev) => [newStory, ...prev]);
      setActiveLevel(genLevel);
      setSelectedStoryId(newStory.id);
      setSelectedOption(null);
      setSubmitted(false);
      setShowTranslation(false);
      setGenTopic('');
      setGenOpen(false);
    } catch (err) {
      Alert.alert(
        'Xatolik',
        err instanceof Error ? err.message : 'AI hikoyani yaratishda xatolik yuz berdi.'
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <View
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]"
      style={{ paddingTop: insets.top + 8 }}>
      <View className="px-4 pb-3">
        <AppHeader
          title="Dokkay (Oʻqish)"
          onBack={() => router.back()}
          right={
            <Pressable
              accessibilityLabel="AI hikoya yaratish"
              onPress={() => setGenOpen(true)}
              className="h-10 w-10 items-center justify-center rounded-full bg-[#FF5A1F]">
              <Plus color="#ffffff" size={18} />
            </Pressable>
          }
        />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 32, gap: 14 }}
        showsVerticalScrollIndicator={false}>
        <MoreLevelSelector
          value={activeLevel}
          onChange={(lvl) => {
            if (lvl !== 'ALL') handleSelectLevel(lvl);
          }}
          excludeBeginner
        />

        {/* Story Picker Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {stories.map((story) => {
            const active = story.id === selectedStory.id;
            return (
              <Pressable
                key={story.id}
                onPress={() => {
                  setSelectedStoryId(story.id);
                  setSelectedOption(null);
                  setSubmitted(false);
                  setShowTranslation(false);
                }}
                className={`rounded-2xl border px-3.5 py-2 ${
                  active
                    ? 'border-[#A78BFA] bg-[#A78BFA]/15'
                    : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
                }`}>
                <View className="flex-row items-center gap-1.5">
                  <Text
                    className={`text-[12px] font-bold ${
                      active
                        ? 'text-purple-700 dark:text-purple-300'
                        : 'text-[#101828] dark:text-[#f5f7fc]'
                    }`}>
                    {story.title}
                  </Text>
                  <Text className="text-[10px] font-extrabold text-[#667085] dark:text-[#a2aec4]">
                    · {story.level}
                  </Text>
                </View>
                <Text
                  numberOfLines={1}
                  className="mt-0.5 text-[11px] text-[#667085] dark:text-[#a2aec4]">
                  {story.titleUz}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Story Reading Card */}
        <View className="gap-4 rounded-[24px] border border-[#e4e7ec] bg-white p-5 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="flex-row items-start justify-between gap-2">
            <View className="flex-1">
              <View className="flex-row items-center gap-2">
                <View className="rounded-md bg-purple-500/15 px-2 py-0.5">
                  <Text className="text-[10px] font-extrabold text-purple-600 dark:text-purple-300">
                    {selectedStory.level}
                  </Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <Clock color="#98a2b3" size={12} />
                  <Text className="text-[11px] text-[#667085] dark:text-[#a2aec4]">
                    {selectedStory.readingTime}
                  </Text>
                </View>
                {selectedStory.isAiGenerated ? (
                  <View className="rounded-md bg-amber-500/15 px-2 py-0.5">
                    <Text className="text-[10px] font-bold text-[#b45309] dark:text-[#F5B942]">
                      AI
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text className="mt-2 text-[20px] font-black text-[#101828] dark:text-[#f5f7fc]">
                {selectedStory.title}
              </Text>
              <Text className="text-[13px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                {selectedStory.titleUz}
              </Text>
            </View>

            <Pressable
              onPress={() => speak(selectedStory.japaneseText)}
              className="h-10 w-10 items-center justify-center rounded-2xl bg-[#FF5A1F]/12">
              <Volume2 color="#FF5A1F" size={18} />
            </Pressable>
          </View>

          <View className="flex-row gap-2">
            <Pressable
              onPress={() => setShowFurigana((prev) => !prev)}
              className={`flex-row items-center gap-1.5 rounded-xl border px-3 py-1.5 ${
                showFurigana
                  ? 'border-[#A78BFA] bg-[#A78BFA]/12'
                  : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
              }`}>
              <BookOpen color={showFurigana ? '#7c3aed' : '#98a2b3'} size={13} />
              <Text
                className={`text-[11.5px] font-bold ${
                  showFurigana
                    ? 'text-purple-700 dark:text-purple-300'
                    : 'text-[#667085] dark:text-[#a2aec4]'
                }`}>
                Furigana
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowTranslation((prev) => !prev)}
              className={`flex-row items-center gap-1.5 rounded-xl border px-3 py-1.5 ${
                showTranslation
                  ? 'border-sky-500 bg-sky-500/12'
                  : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
              }`}>
              {showTranslation ? <EyeOff color="#0284c7" size={13} /> : <Eye color="#98a2b3" size={13} />}
              <Text
                className={`text-[11.5px] font-bold ${
                  showTranslation
                    ? 'text-sky-600 dark:text-sky-400'
                    : 'text-[#667085] dark:text-[#a2aec4]'
                }`}>
                {showTranslation ? 'Tarjimani yashirish' : 'Tarjimani koʻrsatish'}
              </Text>
            </Pressable>
          </View>

          <View className="rounded-2xl bg-[#f6f7fb] p-4 dark:bg-[#1b263a]">
            <Text className="text-[17px] font-semibold leading-8 text-[#101828] dark:text-[#f5f7fc]">
              {showFurigana ? selectedStory.furiganaText : selectedStory.japaneseText}
            </Text>
          </View>

          {showTranslation ? (
            <View className="rounded-2xl border border-sky-500/25 bg-sky-500/10 p-3.5">
              <Text className="text-[11px] font-bold uppercase text-sky-700 dark:text-sky-300">
                Oʻzbekcha tarjima
              </Text>
              <Text className="mt-1 text-[13.5px] leading-5 text-[#101828] dark:text-[#f5f7fc]">
                {selectedStory.uzbekTranslation}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Vocabulary */}
        <View className="gap-2.5 rounded-[24px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
          <Text className="text-[13px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#a2aec4]">
            Asosiy soʻzlar
          </Text>
          {selectedStory.vocabulary.map((v) => (
            <Pressable
              key={v.word}
              onPress={() => speak(v.word.split('(')[0].trim())}
              className="flex-row items-center justify-between rounded-xl bg-[#f6f7fb] px-3.5 py-2.5 dark:bg-[#1b263a]">
              <View className="flex-1 pr-2">
                <Text className="text-[13.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  {v.word}
                </Text>
                <Text className="text-[12px] text-[#667085] dark:text-[#a2aec4]">{v.meaning}</Text>
              </View>
              <Volume2 color="#FF5A1F" size={15} />
            </Pressable>
          ))}
        </View>

        {/* Comprehension Question */}
        <View className="gap-3 rounded-[24px] border border-[#e4e7ec] bg-white p-5 dark:border-[#233048] dark:bg-[#151e2e]">
          <Text className="text-[12px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-300">
            Matn yuzasidan savol
          </Text>
          <Text className="text-[15px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            {selectedStory.question.prompt}
          </Text>

          <View className="gap-2">
            {selectedStory.question.options.map((opt, idx) => {
              const chosen = selectedOption === idx;
              const isCorrect = idx === selectedStory.question.correctIndex;
              let borderStyle =
                'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]';
              if (submitted) {
                if (isCorrect) borderStyle = 'border-emerald-500 bg-emerald-500/12';
                else if (chosen) borderStyle = 'border-rose-500 bg-rose-500/12';
              } else if (chosen) {
                borderStyle = 'border-[#FF5A1F] bg-[#FF5A1F]/12';
              }

              return (
                <Pressable
                  key={opt}
                  disabled={submitted}
                  onPress={() => setSelectedOption(idx)}
                  className={`rounded-2xl border p-3.5 ${borderStyle}`}>
                  <Text className="text-[13.5px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {!submitted ? (
            <Pressable
              disabled={selectedOption === null}
              onPress={() => setSubmitted(true)}
              className={`items-center rounded-2xl py-3 ${
                selectedOption === null ? 'bg-[#FF5A1F]/40' : 'bg-[#FF5A1F]'
              }`}>
              <Text className="text-[13.5px] font-bold text-white">Tekshirish</Text>
            </Pressable>
          ) : (
            <View className="flex-row items-start gap-2 rounded-2xl bg-emerald-500/10 p-3.5">
              <CheckCircle2 color="#10b981" size={18} />
              <Text className="flex-1 text-[12.5px] leading-5 text-[#101828] dark:text-[#f5f7fc]">
                {selectedStory.question.explanation}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* AI Story Generator Modal */}
      <Modal
        visible={genOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setGenOpen(false)}>
        <View className="flex-1 justify-end bg-black/55">
          <View className="gap-4 rounded-t-[32px] border-t border-[#e4e7ec] bg-white p-5 pb-8 dark:border-[#233048] dark:bg-[#151e2e]">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Sparkles color="#FF5A1F" size={18} />
                <Text className="text-[17px] font-black text-[#101828] dark:text-[#f5f7fc]">
                  AI Hikoya Yaratish
                </Text>
              </View>
              <Pressable
                onPress={() => setGenOpen(false)}
                className="h-9 w-9 items-center justify-center rounded-full bg-[#f6f7fb] dark:bg-[#1b263a]">
                <X color={isDark ? '#f5f7fc' : '#101828'} size={17} />
              </Pressable>
            </View>

            <View className="flex-row gap-2">
              {(['N5', 'N4', 'N3'] as const).map((lvl) => (
                <Pressable
                  key={lvl}
                  onPress={() => setGenLevel(lvl)}
                  className={`flex-1 items-center rounded-xl border py-2.5 ${
                    genLevel === lvl
                      ? 'border-[#FF5A1F] bg-[#FF5A1F]'
                      : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                  }`}>
                  <Text
                    className={`text-[12.5px] font-bold ${
                      genLevel === lvl ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
                    }`}>
                    {lvl}
                  </Text>
                </Pressable>
              ))}
            </View>

            <TextInput
              value={genTopic}
              onChangeText={setGenTopic}
              placeholder="Mavzuni kiriting (masalan: Yapon choy marosimi)"
              placeholderTextColor="#98a2b3"
              className="rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] px-4 py-3 text-[13.5px] text-[#101828] dark:border-[#2c3b55] dark:bg-[#1b263a] dark:text-[#f5f7fc]"
            />

            <View className="flex-row flex-wrap gap-1.5">
              {SUGGESTED_TOPICS.map((topic) => (
                <Pressable
                  key={topic}
                  onPress={() => setGenTopic(topic)}
                  className="rounded-full border border-[#e4e7ec] bg-[#f6f7fb] px-3 py-1.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                  <Text className="text-[11px] font-semibold text-[#475467] dark:text-[#c5cfdf]">
                    {topic}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              disabled={generating || !genTopic.trim()}
              onPress={() => void handleGenerateStory()}
              className={`items-center rounded-2xl py-3.5 ${
                !genTopic.trim() ? 'bg-[#FF5A1F]/40' : 'bg-[#FF5A1F]'
              }`}>
              {generating ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-[14px] font-extrabold text-white">Hikoya yaratish</Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
