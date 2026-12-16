import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View, useColorScheme } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImagePlus, Sparkles, Trash2, X } from 'lucide-react-native';

import { getErrorMessage, type UploadAvatarFile } from '../../lib/api';

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

type AvatarPickerModalProps = {
  visible: boolean;
  hasAvatar: boolean;
  hasGoogleAvatar: boolean;
  onClose: () => void;
  onUploadFile: (file: UploadAvatarFile) => Promise<void>;
  onSelectGoogleAvatar: () => Promise<void>;
  onRemoveAvatar: () => Promise<void>;
};

function resolveImageMeta(asset: ImagePicker.ImagePickerAsset): UploadAvatarFile {
  const mime = asset.mimeType?.toLowerCase() ?? '';
  if (mime === 'image/png') {
    return { uri: asset.uri, name: `avatar-${Date.now()}.png`, type: 'image/png' };
  }
  if (mime === 'image/webp') {
    return { uri: asset.uri, name: `avatar-${Date.now()}.webp`, type: 'image/webp' };
  }
  return { uri: asset.uri, name: `avatar-${Date.now()}.jpg`, type: 'image/jpeg' };
}

export function AvatarPickerModal({
  visible,
  hasAvatar,
  hasGoogleAvatar,
  onClose,
  onUploadFile,
  onSelectGoogleAvatar,
  onRemoveAvatar,
}: AvatarPickerModalProps) {
  const isDark = useColorScheme() === 'dark';
  const [busyAction, setBusyAction] = useState<null | 'pick' | 'google' | 'remove'>(null);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (busyAction !== null) {
      return;
    }
    setError(null);
    onClose();
  };

  const handlePickImage = async () => {
    setError(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setError('Galereyaga kirish ruxsati berilmadi.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });

    if (result.canceled || !result.assets?.[0]) {
      return;
    }

    const asset = result.assets[0];
    if (asset.fileSize && asset.fileSize > MAX_AVATAR_BYTES) {
      setError('Rasm hajmi 5 MB dan oshmasligi kerak.');
      return;
    }

    setBusyAction('pick');
    try {
      await onUploadFile(resolveImageMeta(asset));
      onClose();
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setBusyAction(null);
    }
  };

  const handleGoogleAvatar = async () => {
    setError(null);
    setBusyAction('google');
    try {
      await onSelectGoogleAvatar();
      onClose();
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setBusyAction(null);
    }
  };

  const handleRemoveAvatar = async () => {
    setError(null);
    setBusyAction('remove');
    try {
      await onRemoveAvatar();
      onClose();
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View className="flex-1 justify-end bg-black/55">
        <Pressable className="flex-1" onPress={handleClose} />

        <View className="rounded-t-[30px] border-t border-[#e4e7ec] bg-white px-5 pb-8 pt-5 dark:border-[#233048] dark:bg-[#151e2e]">
          <View className="flex-row items-center justify-between pb-4">
            <View>
              <Text className="text-[17px] font-bold text-[#101828] dark:text-[#f5f7fc]">
                Profil rasmi
              </Text>
              <Text className="mt-0.5 text-[12px] text-[#667085] dark:text-[#a2aec4]">
                JPEG, PNG yoki WEBP · maksimal 5 MB
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yopish"
              disabled={busyAction !== null}
              onPress={handleClose}
              className="h-8 w-8 items-center justify-center rounded-full border border-[#e4e7ec] bg-[#f9fafb] active:opacity-70 dark:border-[#2c3b55] dark:bg-[#1b263a]">
              <X color={isDark ? '#c5cfdf' : '#475467'} size={16} />
            </Pressable>
          </View>

          {error ? (
            <View className="mb-3 rounded-2xl border border-[#fda29b] bg-[#fef3f2] px-3.5 py-2.5 dark:border-[#912018] dark:bg-[#3a1618]">
              <Text className="text-[12px] font-medium text-[#b42318] dark:text-[#fda29b]">
                {error}
              </Text>
            </View>
          ) : null}

          <View className="gap-2.5">
            <Pressable
              accessibilityRole="button"
              disabled={busyAction !== null}
              onPress={handlePickImage}
              className="flex-row items-center gap-3 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] px-4 py-3.5 active:opacity-80 disabled:opacity-60 dark:border-[#2c3b55] dark:bg-[#1b263a]">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#fff1eb] dark:bg-[#31261f]">
                {busyAction === 'pick' ? (
                  <ActivityIndicator color="#ff5b28" size="small" />
                ) : (
                  <ImagePlus color="#ff5b28" size={18} />
                )}
              </View>
              <Text className="flex-1 text-[14px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                {busyAction === 'pick' ? 'Yuklanmoqda…' : 'Galereyadan rasm tanlash'}
              </Text>
            </Pressable>

            {hasGoogleAvatar ? (
              <Pressable
                accessibilityRole="button"
                disabled={busyAction !== null}
                onPress={handleGoogleAvatar}
                className="flex-row items-center gap-3 rounded-2xl border border-[#e4e7ec] bg-[#f9fafb] px-4 py-3.5 active:opacity-80 disabled:opacity-60 dark:border-[#2c3b55] dark:bg-[#1b263a]">
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#eef4ff] dark:bg-[#1e2d4d]">
                  {busyAction === 'google' ? (
                    <ActivityIndicator color="#3b82f6" size="small" />
                  ) : (
                    <Sparkles color="#3b82f6" size={18} />
                  )}
                </View>
                <Text className="flex-1 text-[14px] font-semibold text-[#101828] dark:text-[#f5f7fc]">
                  {busyAction === 'google' ? 'Yangilanmoqda…' : 'Google hisobidagi rasmni qoʻyish'}
                </Text>
              </Pressable>
            ) : null}

            {hasAvatar ? (
              <Pressable
                accessibilityRole="button"
                disabled={busyAction !== null}
                onPress={handleRemoveAvatar}
                className="flex-row items-center gap-3 rounded-2xl border border-[#fda29b] bg-[#fef3f2] px-4 py-3.5 active:opacity-80 disabled:opacity-60 dark:border-[#912018] dark:bg-[#3a1618]">
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-white/70 dark:bg-black/20">
                  {busyAction === 'remove' ? (
                    <ActivityIndicator color="#b42318" size="small" />
                  ) : (
                    <Trash2 color={isDark ? '#fda29b' : '#b42318'} size={18} />
                  )}
                </View>
                <Text className="flex-1 text-[14px] font-semibold text-[#b42318] dark:text-[#fda29b]">
                  {busyAction === 'remove' ? 'Oʻchirilmoqda…' : 'Rasmni oʻchirish'}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}
