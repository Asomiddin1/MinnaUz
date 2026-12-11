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

export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export const JLPT_LEVELS: readonly JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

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
  vocabModeIntent: 'CATALOG' | 'FLASHCARDS';
  openVocabReview: () => void;
  clearVocabModeIntent: () => void;
  coinsVersion: number;
  refreshCoins: () => void;
}

const DashboardTabContext = React.createContext<DashboardTabContextType | undefined>(undefined);

function DashboardTabSync({
  setActiveTab,
}: {
  setActiveTab: React.Dispatch<React.SetStateAction<DashboardTabId>>;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'premium') {
      const match = pathname ? pathname.match(/^\/([a-z]{2})\//) : null;
      const lang = match ? match[1] : 'uz';
      router.replace(`/${lang}/dashboard/premium`);
      return;
    }
    if (tabParam && VALID_TABS.includes(tabParam as DashboardTabId)) {
      setActiveTab(tabParam as DashboardTabId);
    } else if (!tabParam && pathname && /^\/([a-z]{2}\/)?dashboard\/?$/.test(pathname)) {
      setActiveTab('home');
    }
  }, [searchParams, setActiveTab, router, pathname]);

  return null;
}

export function DashboardTabProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = React.useState<DashboardTabId>('home');
  const [activeLevel, setActiveLevel] = React.useState<JlptLevel>('N5');
  const [levelVersion, setLevelVersion] = React.useState(0);
  const [vocabModeIntent, setVocabModeIntent] = React.useState<'CATALOG' | 'FLASHCARDS'>('CATALOG');
  const [coinsVersion, setCoinsVersion] = React.useState(0);

  React.useEffect(() => {
    let cancelled = false;
    api
      .getStudyPlan()
      .then((plan) => {
        if (!cancelled && isJlptLevel(plan?.targetLevel)) {
          setActiveLevel(plan.targetLevel);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const changeLevel = React.useCallback(async (level: JlptLevel) => {
    setActiveLevel(level);
    try {
      await api.saveStudyPlan({ targetLevel: level });
    } catch {
      // ignore network error, UI still reflects selection
    }
    setLevelVersion((v) => v + 1);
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
        vocabModeIntent,
        openVocabReview,
        clearVocabModeIntent,
        coinsVersion,
        refreshCoins,
      }}
    >
      <React.Suspense fallback={null}>
        <DashboardTabSync setActiveTab={setActiveTab} />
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
