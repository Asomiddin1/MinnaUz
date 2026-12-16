import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { Check, UserRound, X } from 'lucide-react-native';

import { getErrorMessage } from '../../lib/api';

type EditNameModalProps = {
  visible: boolean;
  initialName: string;
  onClose: () => void;
  onSave: (fullName: string) => Promise<void>;
};

export function EditNameModal({ visible, initialName, onClose, onSave }: EditNameModalProps) {
  const isDark = useColorScheme() === 'dark';
  const [fullName, setFullName] = useState(initialName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    const trimmed = fullName.trim();

    if (!trimmed) {
      setError('Ism va familiyani kiritishingiz shart.');
      return;
    }

    if (trimmed.length > 80) {
      setError('Ism uzunligi 80 ta belgidan oshmasligi kerak.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(trimmed);
      onClose();
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        className="flex-1 justify-center bg-black/55 px-5"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable className="absolute inset-0" onPress={saving ? undefined : onClose} />

        <View className="overflow-hidden rounded-[28px] border border-[#e4e7ec] bg-white p-5 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="flex-row items-center justify-between border-b border-[#e4e7ec] pb-4 dark:border-[#233048]">
            <View className="flex-row items-center gap-2.5">
              <View className="h-9 w-9 items-center justify-center rounded-2xl bg-[#fff1eb] dark:bg-[#31261f]">
                <UserRound color="#ff5b28" size={18} />
              </View>
              <View>
                <Text className="text-[16px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                  Profilni tahrirlash
                </Text>
                <Text className="text-[11.5px] text-[#667085] dark:text-[#a2aec4]">
                  Ism va familiyangizni yangilang
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yopish"
              disabled={saving}
              onPress={onClose}
              className="h-8 w-8 items-center justify-center rounded-full border border-[#e4e7ec] bg-[#f9fafb] active:opacity-70 dark:border-[#2c3b55] dark:bg-[#1b263a]">
              <X color={isDark ? '#c5cfdf' : '#475467'} size={16} />
            </Pressable>
          </View>

          <View className="mt-4">
            <Text className="text-[10.5px] font-bold uppercase tracking-widest text-[#667085] dark:text-[#a2aec4]">
              Toʻliq ism
            </Text>
            <View className="mt-2 flex-row items-center rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] px-3.5 dark:border-[#2c3b55] dark:bg-[#1b263a]">
              <TextInput
                value={fullName}
                onChangeText={(text) => {
                  setFullName(text);
                  if (error) setError(null);
                }}
                placeholder="Masalan: Alimardon Karimov"
                placeholderTextColor={isDark ? '#64748b' : '#98a2b3'}
                maxLength={80}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleSave}
                className="flex-1 py-3 text-[14.5px] font-medium text-[#101828] dark:text-[#f5f7fc]"
              />
              <Text className="ml-2 text-[11px] font-medium text-[#98a2b3]">
                {fullName.length}/80
              </Text>
            </View>

            {error ? (
              <View className="mt-3 rounded-2xl border border-[#fda29b] bg-[#fef3f2] px-3.5 py-2.5 dark:border-[#912018] dark:bg-[#3a1618]">
                <Text className="text-[12px] font-medium text-[#b42318] dark:text-[#fda29b]">
                  {error}
                </Text>
              </View>
            ) : null}

            <View className="mt-5 flex-row justify-end gap-2.5">
              <Pressable
                accessibilityRole="button"
                disabled={saving}
                onPress={onClose}
                className="rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] px-4 py-2.5 active:opacity-75 disabled:opacity-50 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                <Text className="text-[13px] font-semibold text-[#475467] dark:text-[#c5cfdf]">
                  Bekor qilish
                </Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                disabled={saving}
                onPress={handleSave}
                className="flex-row items-center gap-1.5 rounded-2xl bg-[#ff5b28] px-5 py-2.5 active:opacity-85 disabled:opacity-60">
                {saving ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <Check color="#ffffff" size={15} />
                )}
                <Text className="text-[13px] font-bold text-white">
                  {saving ? 'Saqlanmoqda…' : 'Saqlash'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
