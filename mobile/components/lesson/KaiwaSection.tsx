import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View, useColorScheme } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, Bot, CheckCircle2, Sparkles, Volume2 } from 'lucide-react-native';

import {
  aiApi,
  getErrorMessage,
  type KaiwaResponse,
  type KotobaItem,
  type LessonDetailsResponse,
} from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { playJapaneseAudio } from '../../lib/speech';

type KaiwaMessage = {
  sender: 'ai' | 'user';
  japanese: string;
  romaji?: string;
  uzbek?: string;
  correction?: string;
  encouragement?: string;
};

type KaiwaSectionProps = {
  lessonId: string;
  lessonTitle: string;
  kaiwaScenario?: LessonDetailsResponse['kaiwaScenario'];
  kotoba: KotobaItem[];
  onCompleted: () => void;
};

export function KaiwaSection({
  lessonId,
  lessonTitle,
  kaiwaScenario,
  kotoba,
  onCompleted,
}: KaiwaSectionProps) {
  const isDark = useColorScheme() === 'dark';
  const { authorizedRequest } = useAuth();

  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(1);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<KaiwaMessage[]>([]);
  const [summary, setSummary] = useState<KaiwaResponse['summary'] | null>(null);
  const [coinsAwarded, setCoinsAwarded] = useState<number | null>(null);

  const startKaiwa = () => {
    setStarted(true);
    setStep(1);
    setError(null);
    setSummary(null);
    setCoinsAwarded(null);

    const firstLine = kaiwaScenario?.sampleDialog?.[0];
    setMessages([
      {
        sender: 'ai',
        japanese: firstLine?.text || 'こんにちは！はじめまして。お名前は何ですか？',
        uzbek: firstLine?.uz || 'Salom! Tanishganimdan xursandman. Ismingiz nima?',
        romaji: 'Konnichiwa! Hajimemashite. Onamae wa nan desu ka?',
        encouragement: 'Suhbatni boshlash uchun yaponcha javob yozing!',
      },
    ]);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading || step > 5) return;

    setInput('');
    setError(null);
    const nextHistory: KaiwaMessage[] = [...messages, { sender: 'user', japanese: text }];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const res = await authorizedRequest((token) =>
        aiApi.sendKaiwaMessage(token, {
          lessonId,
          lessonTitle,
          topic: kaiwaScenario?.topic,
          goal: kaiwaScenario?.goal,
          partnerName: kaiwaScenario?.partnerName,
          kotobaWords: kotoba.map((k) => k.word),
          history: nextHistory.map((m) => ({
            sender: m.sender,
            japanese: m.japanese,
            romaji: m.romaji,
            uzbek: m.uzbek,
          })),
          userMessage: text,
          step,
        })
      );

      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          japanese: res.japanese,
          romaji: res.romaji,
          uzbek: res.uzbek,
          correction: res.correction,
          encouragement: res.encouragement,
        },
      ]);

      if (res.isCompleted || step >= 5) {
        if (res.summary) setSummary(res.summary);
        if (res.coinsAwarded) setCoinsAwarded(res.coinsAwarded);
        onCompleted();
      } else {
        setStep((prev) => prev + 1);
      }
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="gap-4 rounded-[24px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
      {/* Header */}
      <View className="flex-row items-center gap-3">
        <LinearGradient
          colors={['#a855f7', '#4f46e5']}
          style={{
            height: 46,
            width: 46,
            borderRadius: 15,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Bot color="#ffffff" size={23} />
        </LinearGradient>
        <View className="min-w-0 flex-1">
          <View className="flex-row flex-wrap items-center gap-2">
            <View className="rounded-full bg-purple-500/15 px-2.5 py-0.5">
              <Text className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                AI Speaking Sensei
              </Text>
            </View>
            <Text className="text-[11px] text-[#667085] dark:text-[#a2aec4]">
              2–5 daqiqalik muloqot
            </Text>
          </View>
          <Text className="mt-0.5 text-[16.5px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
            {kaiwaScenario?.topic || 'Dars mavzusiga mos interaktiv suhbat'}
          </Text>
        </View>
      </View>

      {/* Goal */}
      <View className="gap-1.5 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
        <Text className="text-[10.5px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#a2aec4]">
          Suhbat maqsadi
        </Text>
        <Text className="text-[13px] leading-5 text-[#101828] dark:text-[#f5f7fc]">
          {kaiwaScenario?.goal ||
            'Oʻzingizning ismingiz, kasbingiz va qayerdan ekanligingizni aytib suhbatdosh bilan tanishing.'}
        </Text>
      </View>

      {/* Sample dialog */}
      {kaiwaScenario?.sampleDialog && kaiwaScenario.sampleDialog.length > 0 ? (
        <View className="gap-2.5">
          <Text className="text-[11px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#a2aec4]">
            Namunaviy dialog
          </Text>
          {kaiwaScenario.sampleDialog.map((line, idx) => (
            <View
              key={idx}
              className="gap-1 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
              <View className="flex-row items-center justify-between">
                <Text className="text-[11.5px] font-bold text-[#FF5A1F]">{line.speaker}:</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => playJapaneseAudio(line.text)}
                  className="bg-[#FF5A1F]/12 h-7 w-7 items-center justify-center rounded-full active:opacity-75">
                  <Volume2 color="#FF5A1F" size={14} />
                </Pressable>
              </View>
              <Text className="text-[14.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                {line.text}
              </Text>
              <Text className="text-[12px] text-[#667085] dark:text-[#a2aec4]">{line.uz}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Interactive AI Chat */}
      {!started ? (
        <View className="items-center gap-3 rounded-2xl border border-purple-500/25 bg-purple-500/10 p-5">
          <LinearGradient
            colors={['#a855f7', '#4f46e5']}
            style={{
              height: 54,
              width: 54,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Sparkles color="#ffffff" size={26} />
          </LinearGradient>

          <Text className="text-center text-[16px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            AI Sensei bilan 5-qadamli muloqot
          </Text>
          <Text className="text-center text-[12.5px] leading-5 text-[#475467] dark:text-[#c5cfdf]">
            Darsda oʻrgangan grammatika va soʻzlaringizni sinab koʻring. Yakunida +20 tanga mukofot
            beriladi!
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={startKaiwa}
            className="mt-1 overflow-hidden rounded-2xl active:opacity-90">
            <LinearGradient
              colors={['#9333ea', '#4f46e5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                paddingHorizontal: 22,
                paddingVertical: 13,
              }}>
              <Bot color="#ffffff" size={16} />
              <Text className="text-[13.5px] font-bold text-white">
                Suhbatni boshlash (1/5 qadam)
              </Text>
              <ArrowRight color="#ffffff" size={16} />
            </LinearGradient>
          </Pressable>
        </View>
      ) : (
        <View className="gap-4">
          {/* Step Progress */}
          <View className="gap-2 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] p-3.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-1.5">
                <Bot color="#9333ea" size={15} />
                <Text className="text-[12px] font-bold text-purple-600 dark:text-purple-400">
                  AI Sensei Muloqoti
                </Text>
              </View>
              <Text className="text-[11.5px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                {summary ? 'Yakunlandi 🎉' : `Qadam ${step} / 5`}
              </Text>
            </View>
            <View className="h-2 w-full overflow-hidden rounded-full bg-[#e4e7ec] dark:bg-[#233048]">
              <View
                className="h-full rounded-full bg-purple-600"
                style={{ width: summary ? '100%' : `${(step / 5) * 100}%` }}
              />
            </View>
          </View>

          {/* Messages */}
          <View className="gap-3">
            {messages.map((msg, idx) => {
              const isAi = msg.sender === 'ai';
              return (
                <View
                  key={idx}
                  className={`flex-row gap-2.5 ${isAi ? 'justify-start' : 'justify-end'}`}>
                  {isAi ? (
                    <View className="mt-1 h-8 w-8 items-center justify-center rounded-xl bg-purple-600">
                      <Bot color="#ffffff" size={16} />
                    </View>
                  ) : null}

                  <View
                    className={`max-w-[82%] gap-1.5 rounded-2xl p-3.5 ${
                      isAi
                        ? 'border border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                        : 'bg-[#FF5A1F]'
                    }`}>
                    <View className="flex-row items-center justify-between gap-3">
                      <Text
                        className={`text-[10.5px] font-bold uppercase tracking-wider ${
                          isAi ? 'text-purple-600 dark:text-purple-400' : 'text-white/80'
                        }`}>
                        {isAi ? 'Sensei' : 'Siz'}
                      </Text>
                      {isAi ? (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => playJapaneseAudio(msg.japanese)}>
                          <Volume2 color={isDark ? '#c5cfdf' : '#475467'} size={15} />
                        </Pressable>
                      ) : null}
                    </View>

                    <Text
                      className={`text-[14.5px] font-bold ${
                        isAi ? 'text-[#101828] dark:text-[#f5f7fc]' : 'text-white'
                      }`}>
                      {msg.japanese}
                    </Text>

                    {isAi && msg.romaji ? (
                      <Text className="text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
                        {msg.romaji}
                      </Text>
                    ) : null}

                    {isAi && msg.uzbek ? (
                      <Text className="border-t border-[#e4e7ec] pt-1.5 text-[11.5px] text-[#475467] dark:border-[#2c3b55] dark:text-[#c5cfdf]">
                        {msg.uzbek}
                      </Text>
                    ) : null}

                    {msg.correction ? (
                      <View className="mt-1 rounded-xl border border-amber-500/25 bg-amber-500/10 p-2.5">
                        <Text className="text-[11.5px] leading-4 text-amber-700 dark:text-amber-300">
                          <Text className="font-bold">Maslahat: </Text>
                          {msg.correction}
                        </Text>
                      </View>
                    ) : null}

                    {msg.encouragement ? (
                      <Text className="text-[11px] font-bold text-[#15803d] dark:text-[#22C55E]">
                        ✨ {msg.encouragement}
                      </Text>
                    ) : null}
                  </View>
                </View>
              );
            })}

            {loading ? (
              <View className="flex-row items-center gap-2 py-1">
                <ActivityIndicator color="#9333ea" size="small" />
                <Text className="text-[12px] font-semibold text-purple-600 dark:text-purple-400">
                  Sensei javob bermoqda…
                </Text>
              </View>
            ) : null}

            {error ? (
              <View className="rounded-2xl border border-[#fda29b] bg-[#fef3f2] px-3.5 py-2.5 dark:border-[#912018] dark:bg-[#3a1618]">
                <Text className="text-[12px] font-medium text-[#b42318] dark:text-[#fda29b]">
                  {error}
                </Text>
              </View>
            ) : null}
          </View>

          {summary ? (
            <View className="items-center gap-3.5 rounded-3xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-5">
              <View className="flex-row items-center gap-1.5 rounded-full bg-[#22C55E]/20 px-3 py-1">
                <CheckCircle2 color="#22C55E" size={14} />
                <Text className="text-[11.5px] font-bold text-[#15803d] dark:text-[#22C55E]">
                  Muloqot muvaffaqiyatli yakunlandi!
                </Text>
              </View>

              <View className="w-full flex-row gap-2">
                <View className="flex-1 items-center rounded-2xl border border-[#e4e7ec] bg-white p-3 dark:border-[#233048] dark:bg-[#151e2e]">
                  <Text className="text-[18px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                    {summary.accuracyPercent}%
                  </Text>
                  <Text className="text-[10.5px] text-[#667085] dark:text-[#a2aec4]">Aniqlik</Text>
                </View>
                <View className="flex-1 items-center rounded-2xl border border-[#e4e7ec] bg-white p-3 dark:border-[#233048] dark:bg-[#151e2e]">
                  <Text className="text-[18px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                    {summary.wordsUsedCount} ta
                  </Text>
                  <Text className="text-[10.5px] text-[#667085] dark:text-[#a2aec4]">Soʻzlar</Text>
                </View>
                <View className="flex-1 items-center rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3">
                  <Text className="text-[18px] font-extrabold text-[#d97706] dark:text-[#F5B942]">
                    +{coinsAwarded || summary.rewardCoins || 20}
                  </Text>
                  <Text className="text-[10.5px] text-[#667085] dark:text-[#a2aec4]">Tanga</Text>
                </View>
              </View>

              <Text className="text-center text-[12.5px] leading-5 text-[#101828] dark:text-[#e2e8f0]">
                {summary.feedback}
              </Text>

              <Pressable
                accessibilityRole="button"
                onPress={startKaiwa}
                className="rounded-xl border border-[#e4e7ec] bg-white px-5 py-2.5 active:opacity-80 dark:border-[#2c3b55] dark:bg-[#151e2e]">
                <Text className="text-[12.5px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                  Qaytadan mashq qilish
                </Text>
              </Pressable>
            </View>
          ) : (
            <View className="gap-2.5 pt-1">
              {kotoba.length > 0 ? (
                <View className="gap-1.5">
                  <Text className="text-[11px] font-medium text-[#667085] dark:text-[#a2aec4]">
                    Yordamchi soʻzlar (bosib kiriting):
                  </Text>
                  <View className="flex-row flex-wrap gap-1.5">
                    {kotoba.slice(0, 6).map((k) => (
                      <Pressable
                        key={k.id}
                        accessibilityRole="button"
                        onPress={() => setInput((prev) => (prev ? `${prev} ${k.word}` : k.word))}
                        className="rounded-lg border border-[#e4e7ec] bg-[#f9fafb] px-2.5 py-1 active:opacity-75 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                        <Text className="text-[11px] font-medium text-[#475467] dark:text-[#c5cfdf]">
                          {k.word} ({k.meaningUz})
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}

              <View className="flex-row items-center gap-2">
                <TextInput
                  value={input}
                  onChangeText={setInput}
                  onSubmitEditing={() => void sendMessage()}
                  placeholder="Yaponcha javob yozing…"
                  placeholderTextColor={isDark ? '#64748b' : '#98a2b3'}
                  editable={!loading}
                  returnKeyType="send"
                  className="flex-1 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] px-4 py-3 text-[14px] text-[#101828] dark:border-[#2c3b55] dark:bg-[#1b263a] dark:text-[#f5f7fc]"
                />
                <Pressable
                  accessibilityRole="button"
                  disabled={loading || !input.trim()}
                  onPress={() => void sendMessage()}
                  className="h-12 flex-row items-center justify-center gap-1 rounded-2xl bg-purple-600 px-4 active:opacity-85 disabled:opacity-45">
                  {loading ? (
                    <ActivityIndicator color="#ffffff" size="small" />
                  ) : (
                    <>
                      <Text className="text-[13px] font-bold text-white">Yuborish</Text>
                      <ArrowRight color="#ffffff" size={14} />
                    </>
                  )}
                </Pressable>
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}
