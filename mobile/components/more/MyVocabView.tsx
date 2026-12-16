import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import {
  Check,
  CheckCircle2,
  Edit3,
  Film,
  Layers,
  Plus,
  RotateCw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react-native';
import * as Speech from 'expo-speech';

import {
  videosApi,
  type FlashcardStatus,
  type PersonalVocabularyItem,
} from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { FlashcardDeck, type FlashcardDeckItem } from './FlashcardDeck';

type MyVocabViewProps = {
  items: PersonalVocabularyItem[];
  loading: boolean;
  onItemsChange: (nextItems: PersonalVocabularyItem[]) => void;
};

export function MyVocabView({ items, loading, onItemsChange }: MyVocabViewProps) {
  const isDark = useColorScheme() === 'dark';
  const { authorizedRequest } = useAuth();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | FlashcardStatus>('ALL');
  const [videoFilter, setVideoFilter] = useState<string>('ALL');
  const [drillMode, setDrillMode] = useState(false);

  // Add custom word form
  const [addOpen, setAddOpen] = useState(false);
  const [newWord, setNewWord] = useState('');
  const [newReading, setNewReading] = useState('');
  const [newMeaningUz, setNewMeaningUz] = useState('');
  const [newExample, setNewExample] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [adding, setAdding] = useState(false);

  // Inline edit meaning
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMeaning, setEditMeaning] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const uniqueVideos = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items) {
      if (item.video?.id && item.video.title) {
        map.set(item.video.id, item.video.title);
      }
    }
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [items]);

  const filtered = useMemo(() => {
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
        item.meaningUz.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter, videoFilter]);

  const deckItems: FlashcardDeckItem[] = useMemo(
    () =>
      filtered.map((item) => ({
        id: item.id,
        primary: item.word,
        secondary: item.reading || null,
        tertiary: item.romaji || null,
        meaningUz: item.meaningUz,
        example: item.exampleSentence || null,
        levelLabel: item.video?.title ? 'Video' : 'Shaxsiy',
        flashcardStatus: item.status,
      })),
    [filtered]
  );

  const speak = (text: string) => {
    void Speech.stop();
    Speech.speak(text, { language: 'ja-JP', rate: 0.85 });
  };

  const handleLookup = async () => {
    const query = newWord.trim();
    if (!query || lookingUp) return;
    setLookingUp(true);
    try {
      const res = await authorizedRequest((t) =>
        videosApi.lookupWord(t, { word: query })
      );
      if (res.reading) setNewReading(res.reading);
      if (res.meaningUz) setNewMeaningUz(res.meaningUz);
    } catch {
      Alert.alert('Xatolik', 'Soʻzni avtomatik aniqlashda xatolik yuz berdi.');
    } finally {
      setLookingUp(false);
    }
  };

  const handleAddCustom = async () => {
    const word = newWord.trim();
    const meaningUz = newMeaningUz.trim();
    if (!word || !meaningUz || adding) {
      Alert.alert('Maʼlumot yetishmaydi', 'Yaponcha soʻz va oʻzbekcha maʼnosini kiriting.');
      return;
    }

    setAdding(true);
    try {
      const saved = await authorizedRequest((t) =>
        videosApi.saveMyVocabulary(t, {
          word,
          reading: newReading.trim() || undefined,
          meaningUz,
          exampleSentence: newExample.trim() || undefined,
          status: 'LEARNING',
        })
      );
      onItemsChange([saved, ...items.filter((i) => i.id !== saved.id)]);
      setNewWord('');
      setNewReading('');
      setNewMeaningUz('');
      setNewExample('');
      setAddOpen(false);
    } catch (err) {
      Alert.alert(
        'Xatolik',
        err instanceof Error ? err.message : 'Soʻzni saqlab boʻlmadi.'
      );
    } finally {
      setAdding(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: FlashcardStatus) => {
    setUpdatingId(id);
    try {
      const updated = await authorizedRequest((t) =>
        videosApi.updateMyVocabulary(t, id, { status })
      );
      onItemsChange(items.map((item) => (item.id === id ? updated : item)));
    } catch {
      Alert.alert('Xatolik', 'Holatni yangilab boʻlmadi.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveEdit = async (id: string) => {
    const trimmed = editMeaning.trim();
    if (!trimmed) return;
    setUpdatingId(id);
    try {
      const updated = await authorizedRequest((t) =>
        videosApi.updateMyVocabulary(t, id, { meaningUz: trimmed })
      );
      onItemsChange(items.map((item) => (item.id === id ? updated : item)));
      setEditingId(null);
    } catch {
      Alert.alert('Xatolik', 'Tarjimani yangilab boʻlmadi.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Soʻzni oʻchirish', 'Ushbu shaxsiy soʻzni lugʻatdan oʻchirasizmi?', [
      { text: 'Bekor qilish', style: 'cancel' },
      {
        text: 'Oʻchirish',
        style: 'destructive',
        onPress: () => {
          setUpdatingId(id);
          void authorizedRequest((t) => videosApi.deleteMyVocabulary(t, id))
            .then(() => {
              onItemsChange(items.filter((item) => item.id !== id));
            })
            .catch(() => {
              Alert.alert('Xatolik', 'Soʻzni oʻchirib boʻlmadi.');
            })
            .finally(() => {
              setUpdatingId(null);
            });
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View className="items-center py-12">
        <ActivityIndicator color="#FF5A1F" size="large" />
      </View>
    );
  }

  return (
    <View className="gap-4">
      <View className="flex-row items-center justify-between gap-2">
        <Pressable
          onPress={() => setAddOpen((prev) => !prev)}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl bg-[#FF5A1F] px-4 py-2.5">
          {addOpen ? <X color="#ffffff" size={16} /> : <Plus color="#ffffff" size={16} />}
          <Text className="text-[12.5px] font-bold text-white">
            {addOpen ? 'Yopish' : 'Yangi soʻz qoʻshish'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setDrillMode((prev) => !prev)}
          className={`flex-row items-center gap-1.5 rounded-2xl border px-3.5 py-2.5 ${
            drillMode
              ? 'border-[#FF5A1F] bg-[#FF5A1F]/12'
              : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
          }`}>
          <Layers color={drillMode ? '#FF5A1F' : isDark ? '#c5cfdf' : '#475467'} size={15} />
          <Text
            className={`text-[12.5px] font-bold ${
              drillMode ? 'text-[#FF5A1F]' : 'text-[#475467] dark:text-[#c5cfdf]'
            }`}>
            {drillMode ? 'Roʻyxat' : 'Mashq'}
          </Text>
        </Pressable>
      </View>

      {addOpen ? (
        <View className="gap-3 rounded-[24px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
          <Text className="text-[14px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            Shaxsiy lugʻatga soʻz qoʻshish
          </Text>
          <View className="flex-row gap-2">
            <TextInput
              value={newWord}
              onChangeText={setNewWord}
              placeholder="Yaponcha soʻz (masalan: 約束)"
              placeholderTextColor="#98a2b3"
              className="flex-1 rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-3 py-2.5 text-[13.5px] text-[#101828] dark:border-[#2c3b55] dark:bg-[#1b263a] dark:text-[#f5f7fc]"
            />
            <Pressable
              disabled={lookingUp || !newWord.trim()}
              onPress={() => void handleLookup()}
              className="flex-row items-center gap-1 rounded-xl bg-amber-500/15 px-3 py-2.5">
              {lookingUp ? (
                <ActivityIndicator color="#d97706" size="small" />
              ) : (
                <Sparkles color="#d97706" size={15} />
              )}
              <Text className="text-[12px] font-bold text-[#d97706] dark:text-[#F5B942]">
                AI
              </Text>
            </Pressable>
          </View>
          <TextInput
            value={newReading}
            onChangeText={setNewReading}
            placeholder="Oʻqilishi (hiragana / furigana)"
            placeholderTextColor="#98a2b3"
            className="rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-3 py-2.5 text-[13.5px] text-[#101828] dark:border-[#2c3b55] dark:bg-[#1b263a] dark:text-[#f5f7fc]"
          />
          <TextInput
            value={newMeaningUz}
            onChangeText={setNewMeaningUz}
            placeholder="Oʻzbekcha maʼnosi *"
            placeholderTextColor="#98a2b3"
            className="rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-3 py-2.5 text-[13.5px] text-[#101828] dark:border-[#2c3b55] dark:bg-[#1b263a] dark:text-[#f5f7fc]"
          />
          <TextInput
            value={newExample}
            onChangeText={setNewExample}
            placeholder="Misol gap (ixtiyoriy)"
            placeholderTextColor="#98a2b3"
            className="rounded-xl border border-[#e4e7ec] bg-[#f9fafb] px-3 py-2.5 text-[13.5px] text-[#101828] dark:border-[#2c3b55] dark:bg-[#1b263a] dark:text-[#f5f7fc]"
          />
          <Pressable
            disabled={adding}
            onPress={() => void handleAddCustom()}
            className="items-center rounded-xl bg-[#FF5A1F] py-3">
            {adding ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <Text className="text-[13px] font-bold text-white">Saqlash</Text>
            )}
          </Pressable>
        </View>
      ) : null}

      {/* Search & Status Filters */}
      <View className="flex-row items-center gap-2 rounded-2xl border border-[#e4e7ec] bg-white px-3.5 py-2.5 dark:border-[#233048] dark:bg-[#151e2e]">
        <Search color="#98a2b3" size={16} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Shaxsiy lugʻatdan qidirish..."
          placeholderTextColor="#98a2b3"
          className="flex-1 text-[13.5px] text-[#101828] dark:text-[#f5f7fc]"
        />
      </View>

      <View className="flex-row gap-2">
        {(
          [
            { key: 'ALL', label: 'Barchasi' },
            { key: 'LEARNING', label: 'Yodlanmoqda' },
            { key: 'MASTERED', label: 'Yodlangan' },
          ] as const
        ).map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setStatusFilter(tab.key)}
              className={`rounded-full border px-3 py-1 ${
                active
                  ? 'border-[#FF5A1F] bg-[#FF5A1F]'
                  : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
              }`}>
              <Text
                className={`text-[11.5px] font-bold ${
                  active ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
                }`}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {uniqueVideos.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Pressable
            onPress={() => setVideoFilter('ALL')}
            className={`flex-row items-center gap-1 rounded-full border px-3 py-1 ${
              videoFilter === 'ALL'
                ? 'border-sky-500 bg-sky-500/15'
                : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
            }`}>
            <Film color={videoFilter === 'ALL' ? '#0284c7' : '#98a2b3'} size={12} />
            <Text
              className={`text-[11px] font-semibold ${
                videoFilter === 'ALL'
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-[#667085] dark:text-[#a2aec4]'
              }`}>
              Barcha videolar
            </Text>
          </Pressable>
          {uniqueVideos.map((v) => {
            const active = videoFilter === v.id;
            return (
              <Pressable
                key={v.id}
                onPress={() => setVideoFilter(v.id)}
                className={`rounded-full border px-3 py-1 ${
                  active
                    ? 'border-sky-500 bg-sky-500/15'
                    : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
                }`}>
                <Text
                  numberOfLines={1}
                  className={`max-w-[160px] text-[11px] font-semibold ${
                    active
                      ? 'text-sky-600 dark:text-sky-400'
                      : 'text-[#667085] dark:text-[#a2aec4]'
                  }`}>
                  {v.title}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {drillMode ? (
        <FlashcardDeck
          items={deckItems}
          emptyTitle="Mashq uchun shaxsiy soʻz topilmadi"
          emptySubtitle="Video darslardan yoki yuqoridagi tugma orqali soʻzlar qoʻshing."
          onUpdateStatus={(id, status) => void handleUpdateStatus(id, status)}
          onRemove={(id) => handleDelete(id)}
          updatingId={updatingId}
        />
      ) : filtered.length === 0 ? (
        <View className="items-center rounded-[24px] border border-[#e4e7ec] bg-white p-8 dark:border-[#233048] dark:bg-[#151e2e]">
          <Text className="text-center text-[15px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            Hozircha shaxsiy soʻzlar yoʻq
          </Text>
          <Text className="mt-1.5 text-center text-[12.5px] leading-5 text-[#667085] dark:text-[#a2aec4]">
            Video subtitrlardan soʻz saqlang yoki yuqoridagi tugma orqali oʻzingiz qoʻshing.
          </Text>
        </View>
      ) : (
        <View className="gap-2.5">
          {filtered.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <View
                key={item.id}
                className="rounded-[22px] border border-[#e4e7ec] bg-white p-4 dark:border-[#233048] dark:bg-[#151e2e]">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <View className="flex-row flex-wrap items-baseline gap-2">
                      <Text className="text-[19px] font-black text-[#101828] dark:text-[#f5f7fc]">
                        {item.word}
                      </Text>
                      {item.reading ? (
                        <Text className="text-[12.5px] font-semibold text-[#667085] dark:text-[#a2aec4]">
                          {item.reading}
                        </Text>
                      ) : null}
                    </View>
                    {isEditing ? (
                      <View className="mt-2 flex-row items-center gap-2">
                        <TextInput
                          value={editMeaning}
                          onChangeText={setEditMeaning}
                          className="flex-1 rounded-xl border border-[#FF5A1F] bg-[#f9fafb] px-3 py-1.5 text-[13px] text-[#101828] dark:bg-[#1b263a] dark:text-[#f5f7fc]"
                        />
                        <Pressable
                          disabled={updatingId === item.id}
                          onPress={() => void handleSaveEdit(item.id)}
                          className="h-8 w-8 items-center justify-center rounded-xl bg-emerald-500">
                          <Check color="#ffffff" size={15} />
                        </Pressable>
                        <Pressable
                          onPress={() => setEditingId(null)}
                          className="h-8 w-8 items-center justify-center rounded-xl bg-[#f6f7fb] dark:bg-[#1b263a]">
                          <X color="#667085" size={15} />
                        </Pressable>
                      </View>
                    ) : (
                      <Text className="mt-1 text-[13.5px] font-semibold text-[#344054] dark:text-[#d0d7e4]">
                        {item.meaningUz}
                      </Text>
                    )}
                    {item.exampleSentence ? (
                      <Text className="mt-1.5 text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
                        {item.exampleSentence}
                      </Text>
                    ) : null}
                    {item.video?.title ? (
                      <Text className="mt-1 text-[10.5px] font-medium text-sky-600 dark:text-sky-400">
                        {item.video.title}
                      </Text>
                    ) : null}
                  </View>

                  <View className="flex-row items-center gap-1.5">
                    <Pressable
                      onPress={() => speak(item.word)}
                      className="h-8 w-8 items-center justify-center rounded-xl bg-[#FF5A1F]/12">
                      <Volume2 color="#FF5A1F" size={15} />
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        setEditingId(item.id);
                        setEditMeaning(item.meaningUz);
                      }}
                      className="h-8 w-8 items-center justify-center rounded-xl bg-[#f6f7fb] dark:bg-[#1b263a]">
                      <Edit3 color={isDark ? '#c5cfdf' : '#475467'} size={14} />
                    </Pressable>
                    <Pressable
                      disabled={updatingId === item.id}
                      onPress={() =>
                        void handleUpdateStatus(
                          item.id,
                          item.status === 'MASTERED' ? 'LEARNING' : 'MASTERED'
                        )
                      }
                      className={`h-8 w-8 items-center justify-center rounded-xl ${
                        item.status === 'MASTERED' ? 'bg-emerald-500/15' : 'bg-amber-500/15'
                      }`}>
                      {item.status === 'MASTERED' ? (
                        <CheckCircle2 color="#10b981" size={15} />
                      ) : (
                        <RotateCw color="#f59e0b" size={15} />
                      )}
                    </Pressable>
                    <Pressable
                      disabled={updatingId === item.id}
                      onPress={() => handleDelete(item.id)}
                      className="h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10">
                      <Trash2 color="#ef4444" size={14} />
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}
