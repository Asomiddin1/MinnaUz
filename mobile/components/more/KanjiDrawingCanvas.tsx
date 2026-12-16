import { useRef, useState } from 'react';
import { Pressable, Text, View, useColorScheme, type GestureResponderEvent } from 'react-native';
import { CheckCircle2, Eye, EyeOff, RotateCcw, Undo2 } from 'lucide-react-native';
import Svg, { Line, Path, Rect } from 'react-native-svg';

type Point = { x: number; y: number };
type DrawnStroke = { points: Point[]; color: string; width: number };

type KanjiDrawingCanvasProps = {
  character: string;
  size?: number;
  onDrawingChange?: (drawing: boolean) => void;
};

function pointsToSvgPath(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${(p.x + 0.1).toFixed(1)} ${(p.y + 0.1).toFixed(1)}`;
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev.x + curr.x) / 2;
    const midY = (prev.y + curr.y) / 2;
    d += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

export function KanjiDrawingCanvas({
  character,
  size = 240,
  onDrawingChange,
}: KanjiDrawingCanvasProps) {
  const isDark = useColorScheme() === 'dark';
  const defaultBrush = isDark ? '#f5f7fc' : '#0f172a';

  const [strokes, setStrokes] = useState<DrawnStroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<DrawnStroke | null>(null);
  const [strokeColor, setStrokeColor] = useState<string>(defaultBrush);
  const [strokeWidth, setStrokeWidth] = useState<6 | 10 | 14>(10);
  const [showOutline, setShowOutline] = useState(true);
  const [completed, setCompleted] = useState(false);

  const activeColorRef = useRef(strokeColor);
  const activeWidthRef = useRef(strokeWidth);
  const activePointsRef = useRef<Point[]>([]);

  const updateBrushColor = (color: string) => {
    setStrokeColor(color);
    activeColorRef.current = color;
  };

  const updateBrushWidth = (width: 6 | 10 | 14) => {
    setStrokeWidth(width);
    activeWidthRef.current = width;
  };

  const clampPoint = (evt: GestureResponderEvent): Point => {
    const { locationX, locationY } = evt.nativeEvent;
    return {
      x: Math.max(0, Math.min(size, locationX)),
      y: Math.max(0, Math.min(size, locationY)),
    };
  };

  const handleGrant = (evt: GestureResponderEvent) => {
    onDrawingChange?.(true);
    setCompleted(false);
    const pt = clampPoint(evt);
    activePointsRef.current = [pt];
    setActiveStroke({
      points: [pt],
      color: activeColorRef.current,
      width: activeWidthRef.current,
    });
  };

  const handleMove = (evt: GestureResponderEvent) => {
    const pt = clampPoint(evt);
    const prev = activePointsRef.current;
    const last = prev[prev.length - 1];
    if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 2) {
      return;
    }
    const next = [...prev, pt];
    activePointsRef.current = next;
    setActiveStroke({
      points: next,
      color: activeColorRef.current,
      width: activeWidthRef.current,
    });
  };

  const handleFinishStroke = () => {
    const finishedPoints = activePointsRef.current;
    if (finishedPoints.length > 0) {
      setStrokes((prev) => [
        ...prev,
        {
          points: finishedPoints,
          color: activeColorRef.current,
          width: activeWidthRef.current,
        },
      ]);
    }
    activePointsRef.current = [];
    setActiveStroke(null);
    onDrawingChange?.(false);
  };

  const handleTerminateStroke = () => {
    activePointsRef.current = [];
    setActiveStroke(null);
    onDrawingChange?.(false);
  };

  const gridStroke = isDark ? '#334155' : '#cbd5e1';
  const renderedStrokes = activeStroke ? [...strokes, activeStroke] : strokes;

  return (
    <View className="items-center gap-3.5">
      <View
        style={{ width: size, height: size }}
        className="relative items-center justify-center overflow-hidden rounded-3xl border-2 border-[#e4e7ec] bg-[#f9fafb] dark:border-[#2c3b55] dark:bg-[#1b263a]"
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={handleGrant}
        onResponderMove={handleMove}
        onResponderRelease={handleFinishStroke}
        onResponderTerminate={handleTerminateStroke}>
        {/* Faint Character Hint */}
        {showOutline ? (
          <View className="pointer-events-none absolute inset-0 items-center justify-center">
            <Text
              style={{ fontSize: size * 0.66 }}
              className="font-black text-[#101828]/10 dark:text-[#f5f7fc]/10">
              {character}
            </Text>
          </View>
        ) : null}

        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Line
            x1={size / 2}
            y1={0}
            x2={size / 2}
            y2={size}
            stroke={gridStroke}
            strokeWidth={1}
            strokeDasharray="4,4"
          />
          <Line
            x1={0}
            y1={size / 2}
            x2={size}
            y2={size / 2}
            stroke={gridStroke}
            strokeWidth={1}
            strokeDasharray="4,4"
          />
          <Rect
            x={14}
            y={14}
            width={size - 28}
            height={size - 28}
            rx={16}
            fill="none"
            stroke={gridStroke}
            strokeWidth={1}
            strokeDasharray="4,4"
          />

          {renderedStrokes.map((s, idx) => (
            <Path
              key={idx}
              d={pointsToSvgPath(s.points)}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </Svg>

        {strokes.length === 0 && !activeStroke ? (
          <View className="pointer-events-none absolute bottom-2.5">
            <Text className="text-[11px] font-semibold text-[#98a2b3]">
              Barmogʻingiz bilan ustidan chizing
            </Text>
          </View>
        ) : null}
      </View>

      {/* Canvas Toolbar */}
      <View className="w-full flex-row flex-wrap items-center justify-center gap-2">
        <Pressable
          onPress={() => setStrokes((prev) => prev.slice(0, -1))}
          disabled={strokes.length === 0}
          className="flex-row items-center gap-1 rounded-xl border border-[#e4e7ec] bg-white px-3 py-2 dark:border-[#233048] dark:bg-[#151e2e]">
          <Undo2 color={defaultBrush} size={14} />
          <Text className="text-[11.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            Orqaga
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            setStrokes([]);
            setCompleted(false);
          }}
          className="flex-row items-center gap-1 rounded-xl border border-[#e4e7ec] bg-white px-3 py-2 dark:border-[#233048] dark:bg-[#151e2e]">
          <RotateCcw color={defaultBrush} size={14} />
          <Text className="text-[11.5px] font-bold text-[#101828] dark:text-[#f5f7fc]">
            Tozalash
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setShowOutline((prev) => !prev)}
          className={`flex-row items-center gap-1 rounded-xl border px-3 py-2 ${
            showOutline
              ? 'border-sky-500 bg-sky-500/15'
              : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
          }`}>
          {showOutline ? <Eye color="#0284c7" size={14} /> : <EyeOff color="#98a2b3" size={14} />}
          <Text
            className={`text-[11.5px] font-bold ${
              showOutline
                ? 'text-sky-600 dark:text-sky-400'
                : 'text-[#667085] dark:text-[#a2aec4]'
            }`}>
            Shablon
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setCompleted(true)}
          disabled={strokes.length === 0}
          className={`flex-row items-center gap-1 rounded-xl px-3 py-2 ${
            completed ? 'bg-emerald-500' : 'bg-[#FF5A1F]'
          }`}>
          <CheckCircle2 color="#ffffff" size={14} />
          <Text className="text-[11.5px] font-bold text-white">
            {completed ? 'Yozildi!' : 'Tayyor'}
          </Text>
        </Pressable>
      </View>

      {/* Brush Colors & Sizes */}
      <View className="flex-row items-center gap-4">
        <View className="flex-row items-center gap-2">
          {[defaultBrush, '#FF5A1F', '#2563EB'].map((c) => (
            <Pressable
              key={c}
              onPress={() => updateBrushColor(c)}
              style={{
                backgroundColor: c,
                borderWidth: strokeColor === c ? 2.5 : 1,
                borderColor: strokeColor === c ? '#FF5A1F' : '#cbd5e1',
              }}
              className="h-6 w-6 rounded-full"
            />
          ))}
        </View>

        <View className="flex-row items-center gap-1.5">
          {([6, 10, 14] as const).map((w) => (
            <Pressable
              key={w}
              onPress={() => updateBrushWidth(w)}
              className={`rounded-lg border px-2 py-1 ${
                strokeWidth === w
                  ? 'border-[#FF5A1F] bg-[#FF5A1F]/15'
                  : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
              }`}>
              <Text
                className={`text-[10.5px] font-bold ${
                  strokeWidth === w ? 'text-[#FF5A1F]' : 'text-[#667085] dark:text-[#a2aec4]'
                }`}>
                {w === 6 ? 'Ingichka' : w === 10 ? 'Oʻrta' : 'Qalin'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}
