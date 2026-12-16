import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { BarChart3, CheckCircle2, Coins, History, ShoppingBag, X } from 'lucide-react-native';

import type {
  CoinTransaction,
  StoreDiagnosticsResponse,
  StoreItem,
} from '../../lib/api';

type PurchaseModalProps = {
  item: StoreItem | null;
  userCoins: number;
  purchasing: boolean;
  onClose: () => void;
  onConfirm: (item: StoreItem) => void;
};

export function StorePurchaseModal({
  item,
  userCoins,
  purchasing,
  onClose,
  onConfirm,
}: PurchaseModalProps) {
  const isDark = useColorScheme() === 'dark';
  if (!item) return null;

  const canAfford = userCoins >= item.costCoins;

  return (
    <Modal visible={Boolean(item)} animationType="fade" transparent onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/55 px-5">
        <View className="w-full gap-4 rounded-[28px] border border-[#e4e7ec] bg-white p-5 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <ShoppingBag color="#E6A53A" size={20} />
              <Text className="text-[16px] font-black text-[#101828] dark:text-[#f5f7fc]">
                Xaridni tasdiqlash
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="h-8 w-8 items-center justify-center rounded-full bg-[#f6f7fb] dark:bg-[#1b263a]">
              <X color={isDark ? '#f5f7fc' : '#101828'} size={16} />
            </Pressable>
          </View>

          <View className="rounded-2xl bg-[#f6f7fb] p-4 dark:bg-[#1b263a]">
            <Text className="text-[16px] font-black text-[#101828] dark:text-[#f5f7fc]">
              {item.title}
            </Text>
            <Text className="mt-1 text-[12.5px] leading-5 text-[#667085] dark:text-[#a2aec4]">
              {item.description}
            </Text>
            <View className="mt-3 flex-row items-center justify-between border-t border-[#e4e7ec] pt-3 dark:border-[#2c3b55]">
              <Text className="text-[12px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                Narxi:
              </Text>
              <Text className="text-[15px] font-black text-[#d97706] dark:text-[#F5B942]">
                {item.costCoins} tanga
              </Text>
            </View>
            <View className="mt-1 flex-row items-center justify-between">
              <Text className="text-[12px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                Balansingiz:
              </Text>
              <Text
                className={`text-[13px] font-bold ${
                  canAfford ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                }`}>
                {userCoins} tanga
              </Text>
            </View>
          </View>

          {!canAfford ? (
            <Text className="text-center text-[12px] font-semibold text-rose-500">
              Tangalaringiz yetarli emas (yana {item.costCoins - userCoins} tanga kerak).
            </Text>
          ) : null}

          <View className="flex-row gap-2.5">
            <Pressable
              onPress={onClose}
              className="flex-1 items-center rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] py-3 dark:border-[#2c3b55] dark:bg-[#1b263a]">
              <Text className="text-[13px] font-bold text-[#475467] dark:text-[#c5cfdf]">
                Bekor qilish
              </Text>
            </Pressable>
            <Pressable
              disabled={!canAfford || purchasing}
              onPress={() => onConfirm(item)}
              className={`flex-1 items-center rounded-2xl py-3 ${
                !canAfford ? 'bg-[#FF5A1F]/40' : 'bg-[#FF5A1F]'
              }`}>
              {purchasing ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-[13px] font-extrabold text-white">Sotib olish</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

type HistoryModalProps = {
  visible: boolean;
  loading: boolean;
  transactions: CoinTransaction[];
  onClose: () => void;
};

export function StoreHistoryModal({
  visible,
  loading,
  transactions,
  onClose,
}: HistoryModalProps) {
  const isDark = useColorScheme() === 'dark';

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/55">
        <View className="max-h-[80%] rounded-t-[32px] border-t border-[#e4e7ec] bg-white p-5 pb-8 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="mb-3 flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <History color="#E6A53A" size={18} />
              <Text className="text-[17px] font-black text-[#101828] dark:text-[#f5f7fc]">
                Tangalar tarixi
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="h-9 w-9 items-center justify-center rounded-full bg-[#f6f7fb] dark:bg-[#1b263a]">
              <X color={isDark ? '#f5f7fc' : '#101828'} size={16} />
            </Pressable>
          </View>

          {loading ? (
            <View className="items-center py-10">
              <ActivityIndicator color="#FF5A1F" size="large" />
            </View>
          ) : transactions.length === 0 ? (
            <View className="items-center py-10">
              <Coins color="#98a2b3" size={28} />
              <Text className="mt-2 text-[13.5px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                Hozircha tranzaksiyalar mavjud emas.
              </Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {transactions.map((tx) => {
                const positive = tx.amount >= 0;
                return (
                  <View
                    key={tx.id}
                    className="flex-row items-center justify-between rounded-2xl bg-[#f6f7fb] p-3.5 dark:bg-[#1b263a]">
                    <View className="flex-1 pr-3">
                      <Text className="text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                        {tx.description}
                      </Text>
                      <Text className="mt-0.5 text-[11px] text-[#667085] dark:text-[#a2aec4]">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                    <Text
                      className={`text-[14px] font-black ${
                        positive ? 'text-emerald-500' : 'text-rose-500'
                      }`}>
                      {positive ? `+${tx.amount}` : tx.amount}
                    </Text>
                  </View>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

type DiagnosticsModalProps = {
  visible: boolean;
  loading: boolean;
  data: StoreDiagnosticsResponse | null;
  onClose: () => void;
};

export function StoreDiagnosticsModal({
  visible,
  loading,
  data,
  onClose,
}: DiagnosticsModalProps) {
  const isDark = useColorScheme() === 'dark';

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/55">
        <View className="max-h-[85%] rounded-t-[32px] border-t border-[#e4e7ec] bg-white p-5 pb-8 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="mb-3 flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <BarChart3 color="#FF5A1F" size={18} />
              <Text className="text-[17px] font-black text-[#101828] dark:text-[#f5f7fc]">
                Test xatolari diagnostikasi
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="h-9 w-9 items-center justify-center rounded-full bg-[#f6f7fb] dark:bg-[#1b263a]">
              <X color={isDark ? '#f5f7fc' : '#101828'} size={16} />
            </Pressable>
          </View>

          {loading ? (
            <View className="items-center py-10">
              <ActivityIndicator color="#FF5A1F" size="large" />
            </View>
          ) : !data ? (
            <View className="items-center py-10">
              <Text className="text-[13.5px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                Tahlil uchun test natijalari topilmadi.
              </Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              <View className="flex-row gap-2.5">
                <View className="flex-1 rounded-2xl bg-[#f6f7fb] p-3 dark:bg-[#1b263a]">
                  <Text className="text-[11px] text-[#667085] dark:text-[#a2aec4]">Testlar</Text>
                  <Text className="text-[18px] font-black text-[#101828] dark:text-[#f5f7fc]">
                    {data.totalTestsAnalyzed}
                  </Text>
                </View>
                <View className="flex-1 rounded-2xl bg-[#f6f7fb] p-3 dark:bg-[#1b263a]">
                  <Text className="text-[11px] text-[#667085] dark:text-[#a2aec4]">Oʻrtacha</Text>
                  <Text className="text-[18px] font-black text-[#FF5A1F]">
                    {data.avgPercentage}%
                  </Text>
                </View>
              </View>

              {data.recommendation ? (
                <View className="flex-row items-start gap-2 rounded-2xl bg-emerald-500/10 p-3.5">
                  <CheckCircle2 color="#10b981" size={16} />
                  <Text className="flex-1 text-[12.5px] leading-5 text-[#101828] dark:text-[#f5f7fc]">
                    {data.recommendation}
                  </Text>
                </View>
              ) : null}

              {data.breakdown?.map((b) => (
                <View
                  key={b.section}
                  className="flex-row items-center justify-between rounded-2xl bg-[#f6f7fb] p-3 dark:bg-[#1b263a]">
                  <Text className="text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                    {b.section}
                  </Text>
                  <Text className="text-[13px] font-black text-[#FF5A1F]">
                    {b.correct}/{b.total} ({b.accuracy}%)
                  </Text>
                </View>
              ))}

              {data.recentMistakes?.slice(0, 6).map((m, idx) => (
                <View
                  key={`${m.testTitle}-${idx}`}
                  className="gap-1 rounded-2xl border border-[#e4e7ec] p-3 dark:border-[#2c3b55]">
                  <Text className="text-[11px] font-bold text-[#667085] dark:text-[#a2aec4]">
                    {m.testTitle} · {m.section}
                  </Text>
                  <Text className="text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                    {m.questionText}
                  </Text>
                  <Text className="text-[12px] text-rose-500">
                    Sizning javob: {m.selectedAnswer || 'Belgilanmagan'}
                  </Text>
                  <Text className="text-[12px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Toʻgʻri javob: {m.correctAnswer}
                  </Text>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}
