import { Platform, Pressable, Text, View } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { WebView } from 'react-native-webview';
import { CheckCircle2, Video } from 'lucide-react-native';

import { getResolvedVideoUrl, getYouTubeEmbedUrl } from '../../lib/video';

type LessonVideoPlayerProps = {
  videoUrl?: string | null;
  isCompleted: boolean;
  onCompleteVideo: () => void;
};

function DirectVideoPlayer({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = false;
  });

  return (
    <VideoView
      player={player}
      style={{ width: '100%', height: '100%' }}
      contentFit="contain"
      nativeControls
      fullscreenOptions={{ enable: true }}
    />
  );
}

export function LessonVideoPlayer({
  videoUrl,
  isCompleted,
  onCompleteVideo,
}: LessonVideoPlayerProps) {
  const ytEmbed = getYouTubeEmbedUrl(videoUrl);
  const resolvedSrc = getResolvedVideoUrl(videoUrl);

  return (
    <View className="overflow-hidden rounded-[24px] border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
      <View className="flex-row items-center justify-between border-b border-[#e4e7ec] bg-[#f9fafb] px-4 py-3 dark:border-[#233048] dark:bg-[#1b263a]">
        <View className="flex-row items-center gap-2">
          <View className="h-7 w-7 items-center justify-center rounded-lg bg-[#FF5A1F]/15">
            <Video color="#FF5A1F" size={15} />
          </View>
          <Text className="text-[13px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            1. Video dars
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={onCompleteVideo}
          className={`flex-row items-center gap-1.5 rounded-xl px-3 py-1.5 active:opacity-85 ${
            isCompleted ? 'border border-[#22C55E]/35 bg-[#22C55E]/15' : 'bg-[#FF5A1F]'
          }`}>
          <CheckCircle2 color={isCompleted ? '#22C55E' : '#ffffff'} size={14} />
          <Text
            className={`text-[11px] font-bold ${
              isCompleted ? 'text-[#15803d] dark:text-[#22C55E]' : 'text-white'
            }`}>
            {isCompleted ? 'Koʻrildi' : 'Videoni tugatish →'}
          </Text>
        </Pressable>
      </View>

      <View className="aspect-video w-full bg-black">
        {ytEmbed ? (
          Platform.OS === 'web' ? (
            <View className="h-full w-full items-center justify-center p-4">
              <Text className="text-center text-[12px] text-white/80">YouTube: {ytEmbed}</Text>
            </View>
          ) : (
            <WebView
              source={{ uri: ytEmbed }}
              style={{ flex: 1, backgroundColor: '#000' }}
              allowsInlineMediaPlayback
              allowsFullscreenVideo
              mediaPlaybackRequiresUserAction={false}
              javaScriptEnabled
              domStorageEnabled
            />
          )
        ) : resolvedSrc ? (
          <DirectVideoPlayer uri={resolvedSrc} />
        ) : (
          <View className="flex-1 items-center justify-center gap-2 p-4">
            <Video color="#94A3B8" size={28} />
            <Text className="text-center text-[12px] text-white/70">
              Ushbu dars uchun video mavjud emas.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
