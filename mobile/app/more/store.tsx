import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  Share,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  Backpack,
  BarChart3,
  Coins,
  Crown,
  Flame,
  History,
  Share2,
  Shield,
  ShoppingBag,
  Sparkles,
  Zap,
} from 'lucide-react-native';

import { AppHeader } from '../../components/AppHeader';
import {
  StoreDiagnosticsModal,
  StoreHistoryModal,
  StorePurchaseModal,
} from '../../components/more/StoreModals';
import {
  profileApi,
  storeApi,
  type CoinTransaction,
  type StoreDiagnosticsResponse,
  type StoreItem,
  type UserCoinsState,
  type UserInventoryItem,
} from '../../lib/api';
import { useAuth } from '../../lib/auth';

const DEFAULT_DAILY_LADDER = [2, 3, 4, 5, 6, 8, 12];
const DEFAULT_SOCIAL_REWARD = 5;

const SOCIAL_CHANNELS: {
  id: 'telegram' | 'youtube' | 'instagram';
  name: string;
  href: string;
  color: string;
}[] = [
  { id: 'telegram', name: 'Telegram', href: 'https://t.me/MinaUzBot', color: '#26A5E4' },
  { id: 'youtube', name: 'YouTube', href: 'https://youtube.com/@MinnaUz', color: '#FF0000' },
  {
    id: 'instagram',
    name: 'Instagram',
    href: 'https://instagram.com/minnauz',
    color: '#DD2A7B',
  },
];

type StoreTabFilter = 'ALL' | 'INVENTORY' | 'DISCOUNT' | 'POWERUP' | 'AI_PERK' | 'COSMETIC';

export default function StoreScreen() {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { user, authorizedRequest, refreshProfile } = useAuth();

  const [items, setItems] = useState<StoreItem[]>([]);
  const [inventory, setInventory] = useState<UserInventoryItem[]>([]);
  const [userCoins, setUserCoins] = useState<UserCoinsState | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedTab, setSelectedTab] = useState<StoreTabFilter>('ALL');
  const [claimingDaily, setClaimingDaily] = useState(false);
  const [claimingSocial, setClaimingSocial] = useState<string | null>(null);

  const [selectedItem, setSelectedItem] = useState<StoreItem | null>(null);
  const [purchasing, setPurchasing] = useState(false);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [transactions, setTransactions] = useState<CoinTransaction[]>([]);

  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false);
  const [diagnosticsLoading, setDiagnosticsLoading] = useState(false);
  const [diagnosticsData, setDiagnosticsData] = useState<StoreDiagnosticsResponse | null>(null);

  const loadStoreData = useCallback(async () => {
    try {
      const [itemsRes, invRes, coinsRes] = await Promise.all([
        authorizedRequest((t) => storeApi.getStoreItems(t)),
        authorizedRequest((t) => storeApi.getUserInventory(t)).catch(() => []),
        authorizedRequest((t) => profileApi.getCoinsBalance(t)).catch(() => null),
      ]);
      setItems(itemsRes || []);
      setInventory(invRes || []);
      setUserCoins(coinsRes);
    } catch {
      Alert.alert('Xatolik', 'Doʻkon maʼlumotlarini yuklab boʻlmadi.');
    } finally {
      setLoading(false);
    }
  }, [authorizedRequest]);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      authorizedRequest((t) => storeApi.getStoreItems(t)),
      authorizedRequest((t) => storeApi.getUserInventory(t)).catch(() => []),
      authorizedRequest((t) => profileApi.getCoinsBalance(t)).catch(() => null),
    ])
      .then(([itemsRes, invRes, coinsRes]) => {
        if (cancelled) return;
        setItems(itemsRes || []);
        setInventory(invRes || []);
        setUserCoins(coinsRes);
      })
      .catch(() => {
        if (!cancelled) {
          Alert.alert('Xatolik', 'Doʻkon maʼlumotlarini yuklab boʻlmadi.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authorizedRequest]);

  const handleDailyCheckin = async () => {
    if (claimingDaily || userCoins?.todayBonusClaimed) return;
    setClaimingDaily(true);
    try {
      const res = await authorizedRequest((t) => profileApi.dailyCheckin(t));
      setUserCoins((prev) =>
        prev
          ? {
              ...prev,
              coins: res.coins,
              streakDays: res.streakDays,
              todayBonusClaimed: true,
            }
          : prev
      );
      Alert.alert('Kunlik bonus!', res.message || `+${res.earnedCoins || 0} tanga olindi.`);
    } catch (err) {
      Alert.alert('Xatolik', err instanceof Error ? err.message : 'Bonusni olib boʻlmadi.');
    } finally {
      setClaimingDaily(false);
    }
  };

  const handleClaimSocial = async (ch: (typeof SOCIAL_CHANNELS)[number]) => {
    void Linking.openURL(ch.href).catch(() => {});
    if (claimingSocial || userCoins?.claimedSocials?.includes(ch.id)) return;
    setClaimingSocial(ch.id);
    try {
      const res = await authorizedRequest((t) => storeApi.claimSocialReward(t, ch.id));
      setUserCoins((prev) =>
        prev
          ? {
              ...prev,
              coins: res.coins,
              claimedSocials: Array.from(new Set([...(prev.claimedSocials || []), ch.id])),
            }
          : prev
      );
      if (!res.alreadyClaimed) {
        Alert.alert('Mukofot!', res.message);
      }
    } catch {
      // Ignore if offline or already claimed
    } finally {
      setClaimingSocial(null);
    }
  };

  const handlePurchase = async (item: StoreItem) => {
    if (purchasing) return;
    setPurchasing(true);
    try {
      const res = await authorizedRequest((t) => storeApi.purchaseStoreItem(t, item.id));
      setSelectedItem(null);
      await Promise.all([loadStoreData(), refreshProfile()]);
      Alert.alert('Muvaffaqiyatli!', res.message || `${item.title} xarid qilindi.`);
    } catch (err) {
      Alert.alert('Xatolik', err instanceof Error ? err.message : 'Xarid amalga oshmadi.');
    } finally {
      setPurchasing(false);
    }
  };

  const handleEquipFrame = async (frameKey: string | null) => {
    try {
      await authorizedRequest((t) => storeApi.equipAvatarFrame(t, frameKey));
      await refreshProfile();
      Alert.alert('Saqlandi', frameKey ? 'Avatar ramkasi taqildi!' : 'Ramka yechildi.');
    } catch {
      Alert.alert('Xatolik', 'Ramkani almashtirib boʻlmadi.');
    }
  };

  const openHistory = async () => {
    setHistoryOpen(true);
    setHistoryLoading(true);
    try {
      const res = await authorizedRequest((t) => storeApi.getCoinHistory(t));
      setTransactions(res || []);
    } catch {
      setTransactions([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const openDiagnostics = async () => {
    setDiagnosticsOpen(true);
    setDiagnosticsLoading(true);
    try {
      const res = await authorizedRequest((t) => storeApi.getStoreDiagnostics(t));
      setDiagnosticsData(res);
    } catch {
      setDiagnosticsData(null);
    } finally {
      setDiagnosticsLoading(false);
    }
  };

  const filteredItems = useMemo(() => {
    if (selectedTab === 'ALL') return items;
    if (selectedTab === 'INVENTORY') return [];
    return items.filter((i) => i.category === selectedTab);
  }, [items, selectedTab]);

  const dailyLadder = userCoins?.economy?.dailyLadder ?? DEFAULT_DAILY_LADDER;
  const socialReward = userCoins?.economy?.socialReward ?? DEFAULT_SOCIAL_REWARD;
  const currentCoins = userCoins?.coins ?? 0;
  const streakDays = userCoins?.streakDays ?? 0;

  return (
    <View
      className="flex-1 bg-[#f6f7fb] dark:bg-[#0d1421]"
      style={{ paddingTop: insets.top + 8 }}>
      <View className="px-4 pb-3">
        <AppHeader title="Tanga Doʻkoni" onBack={() => router.back()} />
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#FF5A1F" size="large" />
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 32, gap: 14 }}
          showsVerticalScrollIndicator={false}>
          {/* Balance Card */}
          <View className="gap-3 rounded-[24px] border border-amber-500/30 bg-white p-5 dark:border-amber-500/35 dark:bg-[#151e2e]">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-[11.5px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#a2aec4]">
                  Sizning balansingiz
                </Text>
                <View className="mt-1 flex-row items-center gap-2">
                  <Coins color="#E6A53A" size={26} />
                  <Text className="text-[28px] font-black text-[#101828] dark:text-[#f5f7fc]">
                    {currentCoins} tanga
                  </Text>
                </View>
              </View>

              <View className="items-end gap-1">
                <View className="flex-row items-center gap-1 rounded-full bg-orange-500/15 px-3 py-1">
                  <Flame color="#FF5A1F" size={14} />
                  <Text className="text-[12px] font-extrabold text-[#FF5A1F]">
                    {streakDays} kun
                  </Text>
                </View>
                {userCoins?.streakFrozen ? (
                  <View className="flex-row items-center gap-1">
                    <Shield color="#38BDF8" size={12} />
                    <Text className="text-[10.5px] font-bold text-sky-500">Himoyalangan</Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View className="flex-row gap-2">
              <Pressable
                onPress={() => void openHistory()}
                className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-[#f6f7fb] py-2.5 dark:bg-[#1b263a]">
                <History color={isDark ? '#c5cfdf' : '#475467'} size={14} />
                <Text className="text-[12px] font-bold text-[#344054] dark:text-[#d0d7e4]">
                  Tanga tarixi
                </Text>
              </Pressable>

              <Pressable
                onPress={() => void openDiagnostics()}
                className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-[#f6f7fb] py-2.5 dark:bg-[#1b263a]">
                <BarChart3 color="#FF5A1F" size={14} />
                <Text className="text-[12px] font-bold text-[#344054] dark:text-[#d0d7e4]">
                  Xatolar tahlili
                </Text>
              </Pressable>
            </View>
          </View>

          {/* 7-Day Daily Check-in */}
          <View className="gap-3 rounded-[24px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
            <View className="flex-row items-center justify-between">
              <Text className="text-[14.5px] font-black text-[#101828] dark:text-[#f5f7fc]">
                Kunlik bonus (7 kunlik zinapoya)
              </Text>
              <Pressable
                disabled={claimingDaily || Boolean(userCoins?.todayBonusClaimed)}
                onPress={() => void handleDailyCheckin()}
                className={`rounded-xl px-3.5 py-2 ${
                  userCoins?.todayBonusClaimed ? 'bg-emerald-500/15' : 'bg-[#FF5A1F]'
                }`}>
                <Text
                  className={`text-[12px] font-bold ${
                    userCoins?.todayBonusClaimed
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-white'
                  }`}>
                  {claimingDaily
                    ? 'Olinmoqda...'
                    : userCoins?.todayBonusClaimed
                      ? 'Bugun olindi'
                      : 'Olish'}
                </Text>
              </Pressable>
            </View>

            <View className="flex-row justify-between gap-1">
              {dailyLadder.map((reward, idx) => {
                const dayNumber = idx + 1;
                const currentDayInCycle = streakDays === 0 ? 0 : ((streakDays - 1) % 7) + 1;
                const claimed = dayNumber <= currentDayInCycle && (streakDays > 0 || userCoins?.todayBonusClaimed);
                return (
                  <View
                    key={dayNumber}
                    className={`flex-1 items-center rounded-xl border py-2 ${
                      claimed
                        ? 'border-emerald-500/40 bg-emerald-500/12'
                        : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                    }`}>
                    <Text className="text-[10px] font-bold text-[#667085] dark:text-[#a2aec4]">
                      {dayNumber}-k
                    </Text>
                    <Text className="mt-0.5 text-[12px] font-black text-[#d97706] dark:text-[#F5B942]">
                      +{reward}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Social Rewards */}
          <View className="gap-2.5 rounded-[24px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="text-[14px] font-black text-[#101828] dark:text-[#f5f7fc]">
              Ijtimoiy tarmoqlar (+{socialReward} tanga)
            </Text>
            <View className="flex-row gap-2">
              {SOCIAL_CHANNELS.map((ch) => {
                const isClaimed = userCoins?.claimedSocials?.includes(ch.id);
                return (
                  <Pressable
                    key={ch.id}
                    onPress={() => void handleClaimSocial(ch)}
                    className={`flex-1 items-center rounded-2xl border p-2.5 ${
                      isClaimed
                        ? 'border-emerald-500/40 bg-emerald-500/10'
                        : 'border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]'
                    }`}>
                    <Text
                      style={{ color: ch.color }}
                      className="text-[12.5px] font-extrabold">
                      {ch.name}
                    </Text>
                    <Text className="mt-0.5 text-[10.5px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                      {isClaimed ? 'Olindi ✓' : `+${socialReward} tanga`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Category Chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {(
              [
                { id: 'ALL', label: `Barchasi (${items.length})` },
                { id: 'INVENTORY', label: `Menda bor (${inventory.length})` },
                { id: 'DISCOUNT', label: 'Chegirmalar' },
                { id: 'POWERUP', label: 'Kuchaytirgichlar' },
                { id: 'AI_PERK', label: 'AI imkoniyatlar' },
                { id: 'COSMETIC', label: 'Ramkalar' },
              ] as const
            ).map((chip) => {
              const active = selectedTab === chip.id;
              return (
                <Pressable
                  key={chip.id}
                  onPress={() => setSelectedTab(chip.id)}
                  className={`rounded-full border px-3.5 py-1.5 ${
                    active
                      ? 'border-[#FF5A1F] bg-[#FF5A1F]'
                      : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
                  }`}>
                  <Text
                    className={`text-[12px] font-bold ${
                      active ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
                    }`}>
                    {chip.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Inventory OR Shop Cards */}
          {selectedTab === 'INVENTORY' ? (
            inventory.length === 0 ? (
              <View className="items-center rounded-[24px] border border-[#e4e7ec] bg-white p-8 dark:border-[#233048] dark:bg-[#151e2e]">
                <Backpack color="#98a2b3" size={28} />
                <Text className="mt-2 text-[14px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  Inventaringiz hozircha boʻsh
                </Text>
              </View>
            ) : (
              <View className="gap-2.5">
                {inventory.map((inv) => {
                  const isCosmetic = inv.item.category === 'COSMETIC';
                  const isEquipped =
                    isCosmetic && Boolean(inv.item.actionKey) && user?.avatarFrame === inv.item.actionKey;
                  return (
                    <View
                      key={inv.id}
                      className="gap-2.5 rounded-[22px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1">
                          <Text className="text-[15px] font-black text-[#101828] dark:text-[#f5f7fc]">
                            {inv.item.title}
                          </Text>
                          <Text className="mt-0.5 text-[12px] text-[#667085] dark:text-[#a2aec4]">
                            {inv.item.description}
                          </Text>
                        </View>
                        {inv.isUsed ? (
                          <View className="rounded-lg bg-[#f6f7fb] px-2 py-1 dark:bg-[#1b263a]">
                            <Text className="text-[10.5px] font-bold text-[#98a2b3]">Ishlatilgan</Text>
                          </View>
                        ) : null}
                      </View>

                      {inv.code ? (
                        <View className="flex-row items-center justify-between rounded-xl bg-[#f6f7fb] px-3 py-2 dark:bg-[#1b263a]">
                          <Text className="font-mono text-[13px] font-extrabold text-[#101828] dark:text-[#f5f7fc]">
                            {inv.code}
                          </Text>
                          <View className="flex-row gap-2">
                            <Pressable
                              onPress={() => void Share.share({ message: inv.code || '' }).catch(() => {})}
                              className="rounded-lg bg-white px-2.5 py-1 dark:bg-[#151e2e]">
                              <Share2 color="#667085" size={13} />
                            </Pressable>
                            {inv.item.category === 'DISCOUNT' && !inv.isUsed ? (
                              <Pressable
                                onPress={() =>
                                  router.push(`/more/premium?promoCode=${encodeURIComponent(inv.code || '')}`)
                                }
                                className="rounded-lg bg-[#FF5A1F] px-3 py-1">
                                <Text className="text-[11px] font-bold text-white">Ishlatish</Text>
                              </Pressable>
                            ) : null}
                          </View>
                        </View>
                      ) : null}

                      {isCosmetic && inv.item.actionKey ? (
                        <Pressable
                          onPress={() =>
                            void handleEquipFrame(isEquipped ? null : inv.item.actionKey || null)
                          }
                          className={`items-center rounded-xl py-2.5 ${
                            isEquipped
                              ? 'border border-emerald-500/40 bg-emerald-500/15'
                              : 'bg-[#FF5A1F]'
                          }`}>
                          <Text
                            className={`text-[12.5px] font-bold ${
                              isEquipped
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-white'
                            }`}>
                            {isEquipped ? 'Taqilgan (Yechish)' : 'Ramkani taqish'}
                          </Text>
                        </Pressable>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            )
          ) : (
            <View className="gap-2.5">
              {filteredItems.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => setSelectedItem(item)}
                  className="rounded-[22px] border border-[#e4e7ec] bg-white p-4 active:opacity-80 dark:border-[#233048] dark:bg-[#151e2e]">
                  <View className="flex-row items-start justify-between gap-2">
                    <View className="flex-1 flex-row items-start gap-3">
                      <View className="h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15">
                        {item.category === 'DISCOUNT' ? (
                          <Crown color="#f59e0b" size={20} />
                        ) : item.category === 'POWERUP' ? (
                          <Zap color="#22c55e" size={20} />
                        ) : item.category === 'AI_PERK' ? (
                          <Sparkles color="#f472b6" size={20} />
                        ) : (
                          <ShoppingBag color="#E6A53A" size={20} />
                        )}
                      </View>
                      <View className="flex-1">
                        <View className="flex-row flex-wrap items-center gap-1.5">
                          <Text className="text-[15px] font-black text-[#101828] dark:text-[#f5f7fc]">
                            {item.title}
                          </Text>
                          {item.badge ? (
                            <View className="rounded-md bg-[#FF5A1F]/15 px-1.5 py-0.5">
                              <Text className="text-[9.5px] font-extrabold text-[#FF5A1F]">
                                {item.badge}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <Text className="mt-0.5 text-[12px] leading-4 text-[#667085] dark:text-[#a2aec4]">
                          {item.description}
                        </Text>
                      </View>
                    </View>

                    <View className="items-end rounded-xl bg-amber-500/15 px-3 py-1.5">
                      <Text className="text-[13px] font-black text-[#b45309] dark:text-[#F5B942]">
                        {item.costCoins}
                      </Text>
                      <Text className="text-[9.5px] font-semibold text-[#b45309] dark:text-[#F5B942]">
                        tanga
                      </Text>
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      <StorePurchaseModal
        item={selectedItem}
        userCoins={currentCoins}
        purchasing={purchasing}
        onClose={() => setSelectedItem(null)}
        onConfirm={(it) => void handlePurchase(it)}
      />

      <StoreHistoryModal
        visible={historyOpen}
        loading={historyLoading}
        transactions={transactions}
        onClose={() => setHistoryOpen(false)}
      />

      <StoreDiagnosticsModal
        visible={diagnosticsOpen}
        loading={diagnosticsLoading}
        data={diagnosticsData}
        onClose={() => setDiagnosticsOpen(false)}
      />
    </View>
  );
}
