import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View, useColorScheme } from 'react-native';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react-native';
import Svg, { G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

type StrokeNumber = {
  text: string;
  x: number;
  y: number;
};

type KanjiStrokeAnimatorProps = {
  character: string;
  size?: number;
};

function parseKanjiVgSvg(svgText: string): { paths: string[]; numbers: StrokeNumber[] } {
  const strokeNumbersIdx = svgText.indexOf('kvg:StrokeNumbers');
  const pathsSection = strokeNumbersIdx > -1 ? svgText.slice(0, strokeNumbersIdx) : svgText;
  const numbersSection = strokeNumbersIdx > -1 ? svgText.slice(strokeNumbersIdx) : '';

  const paths: string[] = [];
  const pathRegex = /<path\b[^>]*\bd="([^"]+)"/g;
  let pathMatch: RegExpExecArray | null = pathRegex.exec(pathsSection);
  while (pathMatch) {
    if (pathMatch[1]) {
      paths.push(pathMatch[1]);
    }
    pathMatch = pathRegex.exec(pathsSection);
  }

  const numbers: StrokeNumber[] = [];
  const textRegex = /<text\b[^>]*transform="matrix\([^,]+,[^,]+,[^,]+,[^,]+,([^,]+),([^)]+)\)"[^>]*>([^<]+)<\/text>/g;
  let textMatch: RegExpExecArray | null = textRegex.exec(numbersSection);
  while (textMatch) {
    numbers.push({
      x: Number.parseFloat(textMatch[1]) || 0,
      y: Number.parseFloat(textMatch[2]) || 0,
      text: textMatch[3].trim(),
    });
    textMatch = textRegex.exec(numbersSection);
  }

  return { paths, numbers };
}

export function KanjiStrokeAnimator({ character, size = 240 }: KanjiStrokeAnimatorProps) {
  const isDark = useColorScheme() === 'dark';
  const [paths, setPaths] = useState<string[]>([]);
  const [numbers, setNumbers] = useState<StrokeNumber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentStroke, setCurrentStroke] = useState(0);
  const [speed, setSpeed] = useState<0.6 | 1 | 1.6>(1);
  const [showNumbers, setShowNumbers] = useState(true);

  const hexCode = useMemo(() => {
    const codePoint = character?.codePointAt(0);
    return codePoint ? codePoint.toString(16).padStart(5, '0') : '';
  }, [character]);

  useEffect(() => {
    let cancelled = false;
    if (!hexCode) return;

    const url = `https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg/kanji/${hexCode}.svg`;

    void fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.text();
      })
      .then((svgText) => {
        if (cancelled) return;
        const parsed = parseKanjiVgSvg(svgText);
        if (parsed.paths.length > 0) {
          setPaths(parsed.paths);
          setNumbers(parsed.numbers);
          setCurrentStroke(1);
          setError(false);
        } else {
          setError(true);
        }
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hexCode]);

  useEffect(() => {
    if (!isPlaying || paths.length === 0) return;

    const intervalMs = Math.round(780 / speed);
    const timer = setInterval(() => {
      setCurrentStroke((prev) => (prev >= paths.length ? 1 : prev + 1));
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, paths.length, speed]);

  const strokeColor = isDark ? '#f5f7fc' : '#101828';
  const ghostColor = isDark ? '#475467' : '#cbd5e1';

  return (
    <View className="items-center gap-3.5">
      <View
        style={{ width: size, height: size }}
        className="items-center justify-center overflow-hidden rounded-3xl border-2 border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]">
        {loading ? (
          <View className="items-center gap-2">
            <ActivityIndicator color="#FF5A1F" size="small" />
            <Text className="text-[11px] font-semibold text-[#667085] dark:text-[#a2aec4]">
              Chiziqlar yuklanmoqda...
            </Text>
          </View>
        ) : error || paths.length === 0 ? (
          <View className="items-center p-4">
            <Text className="text-[76px] font-black text-[#101828] dark:text-[#f5f7fc]">
              {character}
            </Text>
            <Text className="mt-1 text-[11px] text-[#98a2b3]">Standart koʻrinish</Text>
          </View>
        ) : (
          <Svg width={size - 16} height={size - 16} viewBox="0 0 109 109">
            {/* Traditional 4-quadrant Japanese guideline */}
            <Line
              x1="54.5"
              y1="0"
              x2="54.5"
              y2="109"
              stroke={ghostColor}
              strokeWidth="0.9"
              strokeDasharray="3,3"
            />
            <Line
              x1="0"
              y1="54.5"
              x2="109"
              y2="54.5"
              stroke={ghostColor}
              strokeWidth="0.9"
              strokeDasharray="3,3"
            />
            <Rect
              x="8"
              y="8"
              width="93"
              height="93"
              rx="10"
              fill="none"
              stroke={ghostColor}
              strokeWidth="0.7"
              strokeDasharray="3,3"
            />

            {/* Ghost template */}
            <G opacity={0.16}>
              {paths.map((d, idx) => (
                <Path
                  key={`ghost-${idx}`}
                  d={d}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </G>

            {/* Drawn strokes up to currentStroke */}
            {paths.slice(0, currentStroke).map((d, idx) => {
              const isLatest = idx === currentStroke - 1;
              return (
                <Path
                  key={`stroke-${idx}`}
                  d={d}
                  fill="none"
                  stroke={isLatest ? '#FF5A1F' : strokeColor}
                  strokeWidth={isLatest ? 4.6 : 4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}

            {/* Stroke Numbers */}
            {showNumbers &&
              numbers.slice(0, currentStroke).map((num, idx) => (
                <SvgText
                  key={`num-${idx}`}
                  x={num.x}
                  y={num.y}
                  fontSize="7"
                  fontWeight="bold"
                  fill={idx === currentStroke - 1 ? '#FF5A1F' : '#64748b'}>
                  {num.text}
                </SvgText>
              ))}
          </Svg>
        )}
      </View>

      {/* Progress & Playback Controls */}
      {paths.length > 0 ? (
        <View className="w-full items-center gap-2.5">
          <Text className="text-[11.5px] font-bold text-[#667085] dark:text-[#a2aec4]">
            Chiziq: {currentStroke} / {paths.length}
          </Text>

          <View className="flex-row items-center gap-2">
            <Pressable
              accessibilityLabel="Oldingi chiziq"
              onPress={() => {
                setIsPlaying(false);
                setCurrentStroke((prev) => Math.max(1, prev - 1));
              }}
              className="h-10 w-10 items-center justify-center rounded-xl border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
              <SkipBack color={strokeColor} size={16} />
            </Pressable>

            <Pressable
              accessibilityLabel={isPlaying ? 'Pauza' : 'Ijro'}
              onPress={() => setIsPlaying((prev) => !prev)}
              className="h-10 flex-row items-center gap-1.5 rounded-xl bg-[#FF5A1F] px-4">
              {isPlaying ? <Pause color="#ffffff" size={16} /> : <Play color="#ffffff" size={16} />}
              <Text className="text-[12.5px] font-bold text-white">
                {isPlaying ? 'Pauza' : 'Ijro'}
              </Text>
            </Pressable>

            <Pressable
              accessibilityLabel="Keyingi chiziq"
              onPress={() => {
                setIsPlaying(false);
                setCurrentStroke((prev) => Math.min(paths.length, prev + 1));
              }}
              className="h-10 w-10 items-center justify-center rounded-xl border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
              <SkipForward color={strokeColor} size={16} />
            </Pressable>

            <Pressable
              accessibilityLabel="Qayta boshlash"
              onPress={() => {
                setCurrentStroke(1);
                setIsPlaying(true);
              }}
              className="h-10 w-10 items-center justify-center rounded-xl border border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]">
              <RotateCcw color={strokeColor} size={16} />
            </Pressable>
          </View>

          <View className="flex-row items-center gap-2">
            {([0.6, 1, 1.6] as const).map((s) => (
              <Pressable
                key={s}
                onPress={() => setSpeed(s)}
                className={`rounded-full border px-2.5 py-1 ${
                  speed === s
                    ? 'border-[#FF5A1F] bg-[#FF5A1F]/15'
                    : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
                }`}>
                <Text
                  className={`text-[11px] font-bold ${
                    speed === s ? 'text-[#FF5A1F]' : 'text-[#667085] dark:text-[#a2aec4]'
                  }`}>
                  {s}x
                </Text>
              </Pressable>
            ))}

            <Pressable
              onPress={() => setShowNumbers((prev) => !prev)}
              className={`rounded-full border px-2.5 py-1 ${
                showNumbers
                  ? 'border-sky-500 bg-sky-500/15'
                  : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
              }`}>
              <Text
                className={`text-[11px] font-bold ${
                  showNumbers
                    ? 'text-sky-600 dark:text-sky-400'
                    : 'text-[#667085] dark:text-[#a2aec4]'
                }`}>
                Raqamlar
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}
