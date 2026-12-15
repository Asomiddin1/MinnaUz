'use client';

import * as React from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { api } from '@/lib/api';

export type DashboardTabId =
  | 'home'
  | 'vocab'
  | 'games'
  | 'dokkay'
  | 'kanji'
  | 'store'
  | 'translate'
  | 'ai';

export type JlptLevel = 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export const JLPT_LEVELS: readonly JlptLevel[] = ['BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1'];

export function getLevelDisplayShort(level: JlptLevel): string {
  return level === 'BEGINNER' ? 'Boshlangʻich' : level;
}

export function isJlptLevel(val: unknown): val is JlptLevel {
  return typeof val === 'string' && JLPT_LEVELS.includes(val as JlptLevel);
}

const VALID_TABS: DashboardTabId[] = [
  'home',
  'vocab',
  'games',
  'dokkay',
  'kanji',
  'store',
  'translate',
  'ai',
];

interface DashboardTabContextType {
  activeTab: DashboardTabId;
  setActiveTab: (tab: DashboardTabId) => void;
  activeLevel: JlptLevel;
  setActiveLevel: (level: JlptLevel) => void;
  changeLevel: (level: JlptLevel) => Promise<void>;
  levelVersion: number;
  levelError: string | null;
  clearLevelError: () => void;
  vocabModeIntent: 'CATALOG' | 'FLASHCARDS';
  openVocabReview: () => void;
  clearVocabModeIntent: () => void;
  coinsVersion: number;
  refreshCoins: () => void;
}

const DashboardTabContext = React.createContext<DashboardTabContextType | undefined>(undefined);

function DashboardTabSync({
  setActiveTab,
  onSelectLevelFromQuery,
}: {
  setActiveTab: React.Dispatch<React.SetStateAction<DashboardTabId>>;
  onSelectLevelFromQuery: (lvl: JlptLevel) => void;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    const tabParam = searchParams.get('tab');
    const levelParam = searchParams.get('level');

    if (levelParam && isJlptLevel(levelParam.toUpperCase())) {
      onSelectLevelFromQuery(levelParam.toUpperCase() as JlptLevel);
    }

    if (tabParam === 'premium') {
      const match = pathname ? pathname.match(/^\/([a-z]{2})\//) : null;
      const lang = match ? match[1] : 'uz';
      router.replace(`/${lang}/dashboard/premium`);
      return;
    }
    if (tabParam === 'kana') {
      setActiveTab('home');
      onSelectLevelFromQuery('BEGINNER');
      return;
    }
    if (tabParam && VALID_TABS.includes(tabParam as DashboardTabId)) {
      setActiveTab(tabParam as DashboardTabId);
    } else if (!tabParam && pathname && /^\/([a-z]{2}\/)?dashboard\/?$/.test(pathname)) {
      setActiveTab('home');
    }
  }, [searchParams, setActiveTab, onSelectLevelFromQuery, router, pathname]);

  return null;
}

export function DashboardTabProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = React.useState<DashboardTabId>('home');
  const [activeLevel, setActiveLevel] = React.useState<JlptLevel>('N5');
  const [levelVersion, setLevelVersion] = React.useState(0);
  const [levelError, setLevelError] = React.useState<string | null>(null);
  const [vocabModeIntent, setVocabModeIntent] = React.useState<'CATALOG' | 'FLASHCARDS'>('CATALOG');
  const [coinsVersion, setCoinsVersion] = React.useState(0);

  const activeLevelRef = React.useRef<JlptLevel>('N5');
  const levelReqSeqRef = React.useRef(0);

  React.useEffect(() => {
    activeLevelRef.current = activeLevel;
  }, [activeLevel]);

  React.useEffect(() => {
    let cancelled = false;
    api
      .getStudyPlan()
      .then((plan) => {
        // Faqat foydalanuvchi darajani qoʻlda almashtirmagan boʻlsa boshlangʻich rejani yuklaymiz
        if (!cancelled && levelReqSeqRef.current === 0 && isJlptLevel(plan?.targetLevel)) {
          activeLevelRef.current = plan.targetLevel;
          setActiveLevel(plan.targetLevel);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const clearLevelError = React.useCallback(() => {
    setLevelError(null);
  }, []);

  const changeLevel = React.useCallback(async (level: JlptLevel) => {
    const previousLevel = activeLevelRef.current;
    if (previousLevel === level) return;

    const seq = ++levelReqSeqRef.current;
    setLevelError(null);
    activeLevelRef.current = level;
    setActiveLevel(level);
    setLevelVersion((v) => v + 1);

    try {
      await api.saveStudyPlan({ targetLevel: level });
    } catch (err) {
      // Faqat eng oxirgi tanlov xato bersa rollback qilamiz, eski soʻrovlar eʼtiborsiz qoldiriladi
      if (seq === levelReqSeqRef.current) {
        activeLevelRef.current = previousLevel;
        setActiveLevel(previousLevel);
        setLevelVersion((v) => v + 1);
        setLevelError(
          err instanceof Error
            ? err.message
            : 'Darajani saqlashda xatolik yuz berdi. Oldingi darajaga qaytarildi.',
        );
      }
    }
  }, []);

  const openVocabReview = React.useCallback(() => {
    setVocabModeIntent('FLASHCARDS');
    setActiveTab('vocab');
  }, []);

  const clearVocabModeIntent = React.useCallback(() => {
    setVocabModeIntent('CATALOG');
  }, []);

  const refreshCoins = React.useCallback(() => {
    setCoinsVersion((v) => v + 1);
  }, []);

  return (
    <DashboardTabContext.Provider
      value={{
        activeTab,
        setActiveTab,
        activeLevel,
        setActiveLevel,
        changeLevel,
        levelVersion,
        levelError,
        clearLevelError,
        vocabModeIntent,
        openVocabReview,
        clearVocabModeIntent,
        coinsVersion,
        refreshCoins,
      }}
    >
      <React.Suspense fallback={null}>
        <DashboardTabSync
          setActiveTab={setActiveTab}
          onSelectLevelFromQuery={(lvl) => {
            void changeLevel(lvl);
          }}
        />
      </React.Suspense>
      {children}
    </DashboardTabContext.Provider>
  );
}

export function useDashboardTab() {
  const context = React.useContext(DashboardTabContext);
  if (!context) {
    throw new Error('useDashboardTab must be used within a DashboardTabProvider');
  }
  return context;
}
