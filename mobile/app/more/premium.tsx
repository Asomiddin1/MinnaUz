import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Crown,
  Send,
  ShieldCheck,
  Ticket,
  X,
} from 'lucide-react-native';

import { AppHeader } from '../../components/AppHeader';
import {
  profileApi,
  subscriptionApi,
  type MySubscriptionResponse,
  type SubscriptionPlanItem,
  type SubscriptionTier,
} from '../../lib/api';
import { useAuth } from '../../lib/auth';

const PRO_TELEGRAM_USERNAME = 'Mira1_08';
const PRO_TELEGRAM_BASE_URL = `https://t.me/${PRO_TELEGRAM_USERNAME}`;

function buildProTelegramUrl(options?: {
  planName?: string;
  priceText?: string;
  promoCode?: string;
  userEmail?: string;
}) {
  const parts: string[] = ['Assalomu alaykum! Minna.uz Pro obunasini sotib olmoqchiman.'];
  if (options?.planName) parts.push(`Tarif: ${options.planName}`);
  if (options?.priceText) parts.push(`Narxi: ${options.priceText}`);
  if (options?.promoCode) parts.push(`Promokod: ${options.promoCode}`);
  if (options?.userEmail) parts.push(`Akkaunt (email): ${options.userEmail}`);
  return `${PRO_TELEGRAM_BASE_URL}?text=${encodeURIComponent(parts.join('\n'))}`;
}

export default function PremiumScreen() {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { promoCode: initialPromo } = useLocalSearchParams<{ promoCode?: string }>();
  const { user, authorizedRequest, refreshProfile } = useAuth();

  const [plans, setPlans] = useState<SubscriptionPlanItem[]>([]);
  const [mySub, setMySub] = useState<MySubscriptionResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>('ANNUAL');

  const [promoInput, setPromoInput] = useState(
    typeof initialPromo === 'string' ? initialPromo : ''
  );
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    discountPercent: number;
    discountAmount: number;
    finalPrice: number;
  } | null>(null);
  const [validatingCode, setValidatingCode] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [plansData, subData] = await Promise.all([
        authorizedRequest((t) => subscriptionApi.getSubscriptionPlans(t)).catch(() => []),
        authorizedRequest((t) => profileApi.getMySubscription(t)).catch(() => null),
      ]);
      if (plansData && plansData.length > 0) {
        setPlans(plansData);
      }
      setMySub(subData);
    } catch {
      Alert.alert('Xatolik', 'Obuna maʼlumotlarini yuklab boʻlmadi.');
    } finally {
      setLoading(false);
    }
  }, [authorizedRequest]);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      authorizedRequest((t) => subscriptionApi.getSubscriptionPlans(t)).catch(() => []),
      authorizedRequest((t) => profileApi.getMySubscription(t)).catch(() => null),
    ])
      .then(([plansData, subData]) => {
        if (cancelled) return;
        if (plansData && plansData.length > 0) {
          setPlans(plansData);
        }
        setMySub(subData);
      })
      .catch(() => {
        if (!cancelled) {
          Alert.alert('Xatolik', 'Obuna maʼlumotlarini yuklab boʻlmadi.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authorizedRequest]);

  const validatePromo = useCallback(
    async (codeToApply?: string, tierOverride?: SubscriptionTier) => {
      const code = (codeToApply ?? promoInput).trim().toUpperCase();
      if (!code) {
        setCodeError('Iltimos, promokod yoki vaucher kodini kiriting.');
        return;
      }
      setValidatingCode(true);
      setCodeError(null);
      try {
        const res = await authorizedRequest((t) =>
          subscriptionApi.validateSubscriptionCode(t, code, tierOverride ?? selectedTier)
        );
        setAppliedDiscount({
          code: res.code,
          discountPercent: res.discountPercent,
          discountAmount: res.discountAmount,
          finalPrice: res.finalPrice,
        });
        setPromoInput(res.code);
      } catch (err) {
        setAppliedDiscount(null);
        setCodeError(err instanceof Error ? err.message : 'Promokod yaroqsiz yoki eskirgan.');
      } finally {
        setValidatingCode(false);
      }
    },
    [authorizedRequest, promoInput, selectedTier]
  );

  const handleSelectTier = (tier: SubscriptionTier) => {
    setSelectedTier(tier);
    if (appliedDiscount) {
      void validatePromo(appliedDiscount.code, tier);
    }
  };

  const handleOpenTelegram = async () => {
    const finalAmount = selectedPlan
      ? appliedDiscount
        ? appliedDiscount.finalPrice
        : selectedPlan.priceUzs
      : undefined;
    const url = buildProTelegramUrl({
      planName: selectedPlan?.name,
      priceText: finalAmount !== undefined ? `${finalAmount.toLocaleString()} soʻm` : undefined,
      promoCode: appliedDiscount?.code,
      userEmail: user?.email,
    });

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        'Telegram',
        `Telegram ilovasini ochib boʻlmadi. Iltimos, Telegramda @${PRO_TELEGRAM_USERNAME} manziliga yozing.`
      );
    }
  };

  const handleCancelSubscription = () => {
    Alert.alert(
      'Avto-yangilanishni bekor qilish',
      'Obunaning avto-yangilanishini bekor qilmoqchimisiz? Joriy muddat tugaguncha Pro imkoniyatlar saqlanadi.',
      [
        { text: 'Yoʻq', style: 'cancel' },
        {
          text: 'Bekor qilish',
          style: 'destructive',
          onPress: () => {
            void authorizedRequest((t) => subscriptionApi.cancelSubscription(t))
              .then(async () => {
                await Promise.all([loadData(), refreshProfile()]);
                Alert.alert('Bajarildi', 'Avto-yangilanish bekor qilindi.');
              })
              .catch((err) => {
                Alert.alert(
                  'Xatolik',
                  err instanceof Error ? err.message : 'Bekor qilib boʻlmadi.'
                );
              });
          },
        },
      ]
    );
  };

  const selectedPlan = plans.find((p) => p.tier === selectedTier) || plans[0];

  return (
    <View className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]" style={{ paddingTop: insets.top + 8 }}>
      <View className="px-4 pb-3">
        <AppHeader title="MinnaUz Pro" onBack={() => router.back()} />
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#FF5A1F" size="large" />
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: insets.bottom + 36,
            gap: 14,
          }}
          showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <View className="gap-2 rounded-[24px] border border-amber-500/30 bg-white p-5 dark:border-amber-500/35 dark:bg-[#151e2e]">
            <View className="flex-row items-center gap-2 self-start rounded-full bg-amber-500/15 px-3 py-1">
              <Crown color="#f59e0b" size={15} />
              <Text className="text-[11px] font-extrabold text-[#b45309] dark:text-[#F5B942]">
                MinnaUz Pro Obuna
              </Text>
            </View>
            <Text className="text-[20px] font-black leading-6 text-[#101828] dark:text-[#f5f7fc]">
              Barcha darslar, JLPT testlar va AI ustoz cheklovsiz!
            </Text>
            <Text className="text-[12.5px] leading-5 text-[#667085] dark:text-[#a2aec4]">
              N5–N1 darajadagi barcha video, kanji, lugʻat va simulyatsiya imtihonlariga toʻliq
              kirish imkoniyati.
            </Text>
          </View>

          {/* Active Subscription Card */}
          {mySub?.isPro ? (
            <View className="gap-3 rounded-[24px] border border-emerald-500/30 bg-emerald-500/10 p-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <CheckCircle2 color="#10b981" size={20} />
                  <Text className="text-[15px] font-black text-[#101828] dark:text-[#f5f7fc]">
                    Pro obuna faol
                  </Text>
                </View>
                <View className="rounded-full bg-emerald-500/20 px-2.5 py-0.5">
                  <Text className="text-[10.5px] font-extrabold text-emerald-700 dark:text-emerald-300">
                    {mySub.subscription?.tier || 'PRO'}
                  </Text>
                </View>
              </View>

              {mySub.subscription ? (
                <>
                  <Text className="text-[12.5px] text-[#344054] dark:text-[#d0d7e4]">
                    Qolgan muddat: {mySub.subscription.daysRemaining} kun (
                    {new Date(mySub.subscription.endDate).toLocaleDateString()} gacha)
                  </Text>
                  {mySub.subscription.autoRenew ? (
                    <Pressable
                      onPress={handleCancelSubscription}
                      className="self-start rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5">
                      <Text className="text-[11.5px] font-bold text-rose-600 dark:text-rose-400">
                        Avto-yangilanishni bekor qilish
                      </Text>
                    </Pressable>
                  ) : null}
                </>
              ) : null}
            </View>
          ) : null}

          {/* Plans */}
          <View className="gap-2.5">
            <Text className="text-[12px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#a2aec4]">
              Tarif rejalari
            </Text>
            {plans.map((plan) => {
              const active = selectedTier === plan.tier;
              return (
                <Pressable
                  key={plan.id}
                  onPress={() => handleSelectTier(plan.tier)}
                  className={`gap-2.5 rounded-[24px] border p-4 ${
                    active
                      ? 'bg-[#FF5A1F]/8 dark:bg-[#FF5A1F]/12 border-[#FF5A1F]'
                      : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
                  }`}>
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-2">
                      <Text className="text-[16px] font-black text-[#101828] dark:text-[#f5f7fc]">
                        {plan.name}
                      </Text>
                      {plan.tag ? (
                        <View className="rounded-md bg-amber-500/20 px-2 py-0.5">
                          <Text className="text-[10px] font-extrabold text-[#b45309] dark:text-[#F5B942]">
                            {plan.tag}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text className="text-[16px] font-black text-[#FF5A1F]">
                      {plan.priceUzs.toLocaleString()} soʻm
                    </Text>
                  </View>

                  <View className="gap-1">
                    {plan.features.slice(0, 4).map((feat) => (
                      <View key={feat} className="flex-row items-center gap-2">
                        <Check color="#10b981" size={14} />
                        <Text className="flex-1 text-[12px] text-[#475467] dark:text-[#c5cfdf]">
                          {feat}
                        </Text>
                      </View>
                    ))}
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Store Discount Vouchers */}
          {mySub?.availableDiscounts && mySub.availableDiscounts.length > 0 ? (
            <View className="gap-2 rounded-[22px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
              <View className="flex-row items-center gap-2">
                <Ticket color="#E6A53A" size={16} />
                <Text className="text-[13px] font-black text-[#101828] dark:text-[#f5f7fc]">
                  Sizdagi chegirma vaucherlari
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {mySub.availableDiscounts.map((v) => (
                  <Pressable
                    key={v.id}
                    onPress={() => void validatePromo(v.code)}
                    className="bg-amber-500/12 rounded-xl border border-amber-500/35 px-3 py-2">
                    <Text className="text-[12px] font-extrabold text-[#b45309] dark:text-[#F5B942]">
                      {v.code} (-{v.discountPercent}%)
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Promo Code */}
          <View className="gap-2.5 rounded-[22px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="text-[13px] font-black text-[#101828] dark:text-[#f5f7fc]">
              Promokod yoki vaucher
            </Text>
            <View className="flex-row gap-2">
              <TextInput
                value={promoInput}
                onChangeText={setPromoInput}
                autoCapitalize="characters"
                placeholder="Masalan: PRO25"
                placeholderTextColor="#98a2b3"
                className="flex-1 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-3.5 py-2.5 text-[13.5px] font-bold text-[#101828] dark:border-[#2c3b55] dark:bg-[#1b263a] dark:text-[#f5f7fc]"
              />
              <Pressable
                disabled={validatingCode}
                onPress={() => void validatePromo()}
                className="items-center justify-center rounded-xl bg-[#101828] px-4 dark:bg-[#f5f7fc]">
                {validatingCode ? (
                  <ActivityIndicator color={isDark ? '#0d1421' : '#ffffff'} size="small" />
                ) : (
                  <Text className="text-[12.5px] font-bold text-white dark:text-[#0d1421]">
                    Tekshirish
                  </Text>
                )}
              </Pressable>
            </View>

            {codeError ? (
              <View className="flex-row items-center gap-1.5">
                <AlertCircle color="#ef4444" size={14} />
                <Text className="text-[12px] font-semibold text-rose-500">{codeError}</Text>
              </View>
            ) : null}

            {appliedDiscount ? (
              <View className="bg-emerald-500/12 flex-row items-center justify-between rounded-xl px-3 py-2">
                <Text className="text-[12px] font-bold text-emerald-600 dark:text-emerald-400">
                  {appliedDiscount.code} (-{appliedDiscount.discountPercent}%) →{' '}
                  {appliedDiscount.finalPrice.toLocaleString()} soʻm
                </Text>
                <Pressable
                  onPress={() => {
                    setAppliedDiscount(null);
                    setPromoInput('');
                    setCodeError(null);
                  }}>
                  <X color="#10b981" size={15} />
                </Pressable>
              </View>
            ) : null}
          </View>

          {/* Telegram Purchase Notice */}
          <View className="gap-2 rounded-[22px] border border-sky-500/30 bg-sky-500/10 p-4">
            <View className="flex-row items-center gap-2">
              <ShieldCheck color="#0ea5e9" size={17} />
              <Text className="flex-1 text-[13px] font-black text-[#101828] dark:text-[#f5f7fc]">
                Pro obunani sotib olish Telegram orqali amalga oshiriladi
              </Text>
            </View>
            <Text className="text-[12px] leading-5 text-[#475467] dark:text-[#c5cfdf]">
              Hozircha ilova ichidagi onlayn toʻlov vaqtincha toʻxtatilgan. Pro obunani olish uchun
              Telegram orqali @{PRO_TELEGRAM_USERNAME} manziliga yozing — hisobingiz tezkor
              faollashtirib beriladi.
            </Text>
          </View>

          {/* CTA */}
          <Pressable
            onPress={() => void handleOpenTelegram()}
            className="flex-row items-center justify-center gap-2 rounded-2xl bg-[#0ea5e9] py-4 active:opacity-90">
            <Send color="#ffffff" size={18} />
            <Text className="text-[15px] font-black text-white">
              Telegram orqali olish (@{PRO_TELEGRAM_USERNAME})
            </Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}
