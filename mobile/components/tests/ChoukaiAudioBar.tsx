import * as React from 'react';
import { Pressable, Text, View, type LayoutChangeEvent, useColorScheme } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { Headphones, Pause, Play, Volume2, VolumeX } from 'lucide-react-native';

type ChoukaiAudioBarProps = {
  uri: string;
  active: boolean;
  pauseSignal?: number;
};

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function setAudioMuted(instance: ReturnType<typeof useVideoPlayer>, muted: boolean) {
  try {
    instance.muted = muted;
  } catch {
    // Ignore mute error
  }
}

function setAudioRate(instance: ReturnType<typeof useVideoPlayer>, rate: number) {
  try {
    instance.playbackRate = rate;
  } catch {
    // Ignore playback rate error
  }
}

function seekAudio(instance: ReturnType<typeof useVideoPlayer>, seconds: number) {
  try {
    instance.currentTime = Math.max(0, seconds);
  } catch {
    // Ignore seek failure
  }
}

export function ChoukaiAudioBar({ uri, active, pauseSignal = 0 }: ChoukaiAudioBarProps) {
  const isDark = useColorScheme() === 'dark';

  const [isPlaying, setIsPlaying] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [isMuted, setIsMuted] = React.useState(false);
  const [playbackRate, setPlaybackRate] = React.useState<1 | 1.25 | 0.75>(1);
  const [audioError, setAudioError] = React.useState<string | null>(null);
  const [scrubPreview, setScrubPreview] = React.useState<number | null>(null);

  const scrubWidthRef = React.useRef(0);
  const durationRef = React.useRef(0);

  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = false;
    instance.timeUpdateEventInterval = 0.25;
  });

  React.useEffect(() => {
    durationRef.current = duration;
  }, [duration]);

  React.useEffect(() => {
    const subTime = player.addListener('timeUpdate', (payload) => {
      setCurrentTime(payload.currentTime || 0);
      if (player.duration > 0) {
        setDuration(player.duration);
      }
    });
    const subPlay = player.addListener('playingChange', (payload) => {
      setIsPlaying(payload.isPlaying);
    });
    const subEnd = player.addListener('playToEnd', () => {
      setIsPlaying(false);
    });
    const subStatus = player.addListener('statusChange', (payload) => {
      if (payload.status === 'readyToPlay') {
        setAudioError(null);
        if (player.duration > 0) {
          setDuration(player.duration);
        }
      } else if (payload.status === 'error') {
        setAudioError('Audio faylni yuklashda xatolik');
        setIsPlaying(false);
      }
    });
    return () => {
      subTime.remove();
      subPlay.remove();
      subEnd.remove();
      subStatus.remove();
    };
  }, [player]);

  React.useEffect(() => {
    if (!active && isPlaying) {
      try {
        player.pause();
      } catch {
        // Ignore pause failure
      }
    }
  }, [active, isPlaying, player]);

  React.useEffect(() => {
    if (pauseSignal > 0) {
      try {
        player.pause();
      } catch {
        // Ignore pause failure
      }
    }
  }, [pauseSignal, player]);

  React.useEffect(() => {
    setAudioMuted(player, isMuted);
  }, [player, isMuted]);

  React.useEffect(() => {
    setAudioRate(player, playbackRate);
  }, [player, playbackRate]);

  if (!active) {
    return (
      <View style={{ width: 0, height: 0, overflow: 'hidden' }}>
        <VideoView player={player} style={{ width: 0, height: 0 }} nativeControls={false} />
      </View>
    );
  }

  const togglePlay = () => {
    try {
      if (player.playing) {
        player.pause();
      } else {
        player.play();
      }
    } catch {
      // Ignore playback toggle failure
    }
  };

  const cycleRate = () => {
    setPlaybackRate((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 0.75 : 1));
  };

  const computeSeekTime = (locationX: number) => {
    const w = scrubWidthRef.current;
    const dur = durationRef.current;
    if (w <= 0 || dur <= 0) return 0;
    return Math.min(1, Math.max(0, locationX / w)) * dur;
  };

  const displayTime = scrubPreview !== null ? scrubPreview : currentTime;
  const progressPct = duration > 0 ? Math.min(100, (displayTime / duration) * 100) : 0;

  return (
    <View className="rounded-2xl border-2 border-blue-500/40 bg-blue-500/10 p-3.5 dark:bg-blue-950/40">
      <View style={{ width: 0, height: 0, overflow: 'hidden' }}>
        <VideoView player={player} style={{ width: 0, height: 0 }} nativeControls={false} />
      </View>

      <View className="flex-row items-center justify-between gap-2.5">
        <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPlaying ? 'Pauza' : 'Eshitishni boshlash'}
            onPress={togglePlay}
            className="h-10 w-10 items-center justify-center rounded-xl bg-blue-600 active:opacity-85">
            {isPlaying ? (
              <Pause color="#ffffff" size={18} />
            ) : (
              <Play color="#ffffff" size={18} fill="#ffffff" style={{ marginLeft: 2 }} />
            )}
          </Pressable>

          <View className="min-w-0 flex-1">
            <View className="flex-row items-center gap-1.5">
              <Headphones color="#3b82f6" size={13} />
              <Text className="text-[11px] font-extrabold uppercase tracking-wider text-blue-500">
                Choukai Audio
              </Text>
              {isPlaying ? <View className="h-2 w-2 rounded-full bg-blue-500" /> : null}
            </View>
            <Text
              numberOfLines={1}
              className="mt-0.5 text-[11.5px] text-[#667085] dark:text-[#98a2b3]">
              {audioError || 'Audioni qoʻying va pastga tushib javob bering'}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-1.5">
          <Pressable
            onPress={cycleRate}
            className="rounded-lg border border-[#e4e7ec] bg-white px-2 py-1 dark:border-[#233048] dark:bg-[#151e2e]">
            <Text className="font-mono text-[11px] font-bold text-[#475467] dark:text-[#cbd5e1]">
              {playbackRate}x
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setIsMuted((m) => !m)}
            className="h-8 w-8 items-center justify-center rounded-lg border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
            {isMuted ? (
              <VolumeX color="#ef4444" size={15} />
            ) : (
              <Volume2 color={isDark ? '#cbd5e1' : '#475467'} size={15} />
            )}
          </Pressable>
        </View>
      </View>

      {/* Scrub Bar + Clock */}
      <View className="mt-2 flex-row items-center gap-2.5">
        <View
          onLayout={(e: LayoutChangeEvent) => {
            scrubWidthRef.current = e.nativeEvent.layout.width;
          }}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={(evt) => {
            setScrubPreview(computeSeekTime(evt.nativeEvent.locationX));
          }}
          onResponderMove={(evt) => {
            setScrubPreview(computeSeekTime(evt.nativeEvent.locationX));
          }}
          onResponderRelease={(evt) => {
            const next = computeSeekTime(evt.nativeEvent.locationX);
            setScrubPreview(null);
            seekAudio(player, next);
            setCurrentTime(next);
          }}
          onResponderTerminate={() => {
            setScrubPreview(null);
          }}
          className="h-6 flex-1 justify-center">
          <View className="h-1.5 w-full overflow-hidden rounded-full bg-blue-500/20">
            <View
              style={{ width: `${progressPct}%` }}
              className="h-full rounded-full bg-blue-500"
            />
          </View>
        </View>

        <Text className="font-mono text-[11px] font-bold text-[#101828] dark:text-[#f5f7fc]">
          {formatAudioTime(displayTime)} / {formatAudioTime(duration)}
        </Text>
      </View>
    </View>
  );
}
