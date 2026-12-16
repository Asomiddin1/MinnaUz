import { Pressable, ScrollView, Text } from 'react-native';

export type MoreJlptLevel = 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export type MoreFilterLevel = 'ALL' | MoreJlptLevel;

export const LEVEL_LABELS: Record<MoreFilterLevel, { title: string; region: string }> = {
  ALL: { title: 'Barchasi', region: 'Hamma daraja' },
  BEGINNER: { title: 'Boshlangʻich', region: 'Kana asoslari' },
  N5: { title: 'N5', region: 'Tokio (Asakusa)' },
  N4: { title: 'N4', region: 'Kioto' },
  N3: { title: 'N3', region: 'Fuji togʻi' },
  N2: { title: 'N2', region: 'Osaka' },
  N1: { title: 'N1', region: 'Hokkaydo' },
};

export const STUDY_LEVELS: MoreJlptLevel[] = ['BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1'];
export const FILTER_LEVELS: MoreFilterLevel[] = ['ALL', 'BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1'];

type MoreLevelSelectorProps = {
  value: MoreFilterLevel;
  onChange: (level: MoreFilterLevel) => void;
  includeAll?: boolean;
  excludeBeginner?: boolean;
};

export function MoreLevelSelector({
  value,
  onChange,
  includeAll = false,
  excludeBeginner = false,
}: MoreLevelSelectorProps) {
  const levels = (includeAll ? FILTER_LEVELS : STUDY_LEVELS).filter(
    (lvl) => !(excludeBeginner && lvl === 'BEGINNER')
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
      {levels.map((level) => {
        const isActive = value === level;
        const meta = LEVEL_LABELS[level];

        return (
          <Pressable
            key={level}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(level)}
            className={`rounded-full border px-3.5 py-1.5 ${
              isActive
                ? 'border-[#FF5A1F] bg-[#FF5A1F]'
                : 'border-[#e4e7ec] bg-white dark:border-[#233048] dark:bg-[#151e2e]'
            }`}>
            <Text
              className={`text-[12px] font-bold ${
                isActive ? 'text-white' : 'text-[#475467] dark:text-[#c5cfdf]'
              }`}>
              {meta.title}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
