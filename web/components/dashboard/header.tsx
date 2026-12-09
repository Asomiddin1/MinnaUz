'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  Menu,
  ChevronDown,
  Check,
  Coins,
  Home,
  BookA,
  Gamepad2,
  BookOpen,
  Languages,
  ShoppingBag,
  Sparkles,
  Maximize2,
} from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';
import { LanguageSwitcher } from '@/components/shared/language-switcher';
import { LogoMark } from '@/components/intro/Logo';
import { UserAvatar } from '@/components/shared/user-avatar';
import { NotificationPopover } from './notification-popover';
import {
  useDashboardTab,
  JLPT_LEVELS,
  type DashboardTabId,
  type JlptLevel,
} from './tab-context';
import { api } from '@/lib/api';
import type { ComponentType } from 'react';

const LEVEL_META: Record<JlptLevel, string> = {
  N5: 'Boshlangʻich',
  N4: 'Oʻrta',
  N3: 'Oʻrta-yuqori',
  N2: 'Yuqori',
  N1: 'Professional',
};

function KanjiIcon({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center font-bold select-none leading-none ${className}`}
      style={{ fontFamily: '"Zen Kaku Gothic New", "Noto Sans JP", sans-serif' }}
    >
      漢
    </span>
  );
}

export function DashboardHeader({
  onTabChange,
  onMenuClick,
  onSearchOpen,
}: {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  onMenuClick?: () => void;
  onSearchOpen?: () => void;
}) {
  const { lang } = useLang();
  const { user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const { activeTab, setActiveTab, activeLevel, changeLevel } = useDashboardTab();
  const [isFocusMode, setIsFocusMode] = React.useState(false);
  const [headerCoins, setHeaderCoins] = React.useState<number | null>(null);
  const [levelMenuOpen, setLevelMenuOpen] = React.useState(false);
  const levelMenuRef = React.useRef<HTMLDivElement | null>(null);
  const [dailyRewardToast, setDailyRewardToast] = React.useState<{
    message: string;
    coins: number;
  } | null>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (levelMenuRef.current && !levelMenuRef.current.contains(e.target as Node)) {
        setLevelMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onSearchOpen?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSearchOpen]);

  React.useEffect(() => {
    api
      .getUserCoins()
      .then((res) => setHeaderCoins(res.coins))
      .catch(() => {});

    const checkedToday = sessionStorage.getItem('minna_daily_checked');
    if (!checkedToday) {
      api
        .dailyCheckin()
        .then((res) => {
          sessionStorage.setItem('minna_daily_checked', 'true');
          if (!res.alreadyClaimed && res.earnedCoins) {
            setHeaderCoins(res.coins);
            setDailyRewardToast({ message: res.message, coins: res.earnedCoins });
            setTimeout(() => setDailyRewardToast(null), 5000);
          }
        })
        .catch(() => {});
    }
  }, [activeTab]);

  const isDashboardHome = pathname ? /^\/([a-z]{2}\/)?dashboard\/?$/.test(pathname) : false;

  const tabs: { id: DashboardTabId; label: string; icon: ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Asosiy', icon: Home },
    { id: 'vocab', label: 'Lugʻat', icon: BookA },
    { id: 'games', label: 'Oʻyinlar', icon: Gamepad2 },
    { id: 'dokkay', label: 'Dokkay', icon: BookOpen },
    { id: 'kanji', label: 'Kanji', icon: KanjiIcon },
    { id: 'store', label: 'Doʻkon', icon: ShoppingBag },
    { id: 'translate', label: 'Tarjimon', icon: Languages },
    { id: 'ai', label: 'AI ustoz', icon: Sparkles },
  ];

  const handleTabClick = (tabId: DashboardTabId) => {
    setActiveTab(tabId);
    if (onTabChange) onTabChange(tabId);
  };

  const toggleFocusMode = () => {
    setIsFocusMode(!isFocusMode);
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <header className="sticky top-0 z-40 flex flex-col border-b border-border bg-background/85 backdrop-blur-xl w-full">
      {dailyRewardToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top-4 duration-300 max-w-md w-[90%] sm:w-auto">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#F5B942] text-[#0A0F1C] font-bold text-xs shadow-2xl">
            <div className="flex items-center gap-2">
              <Coins className="h-4 w-4 shrink-0" />
              <span>{dailyRewardToast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setDailyRewardToast(null)}
              aria-label="Bildirishnomani yopish"
              className="rounded-md p-1 hover:opacity-70 font-black cursor-pointer text-sm shrink-0"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5 md:hidden shrink-0">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Menyuni ochish"
            className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-card text-foreground hover:bg-secondary cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>
          <Link href={`/${lang}/dashboard`} className="flex items-center">
            <LogoMark className="h-8 w-8" />
          </Link>
        </div>

        {/* Search (⌘K) */}
        <div className="hidden md:flex items-center flex-1 min-w-0">
          <button
            type="button"
            onClick={onSearchOpen}
            className="group flex h-10 w-full max-w-sm items-center justify-between rounded-2xl border border-border bg-card px-3.5 text-left transition-colors hover:border-foreground/20 hover:bg-secondary cursor-pointer"
            title="Qidiruv (⌘K)"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
              <span className="truncate text-[13px] text-muted-foreground group-hover:text-foreground">
                Lugʻat, kanji, boʻlimlarni qidirish...
              </span>
            </div>
            <kbd className="inline-flex h-5 items-center rounded-md border border-border bg-background px-1.5 font-mono text-[10px] font-semibold text-muted-foreground shrink-0">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('store');
              if (!isDashboardHome) {
                router.push(`/${lang}/dashboard?tab=store`);
              }
            }}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-[#F5B942] transition-colors text-xs font-bold cursor-pointer"
            title="Tangalar balansi"
          >
            <Coins className="h-3.5 w-3.5" />
            <span>{headerCoins ?? 0}</span>
          </button>

          <LanguageSwitcher />

          <NotificationPopover />

          {/* Level Switcher (N5 ▾) */}
          <div className="relative" ref={levelMenuRef}>
            <button
              type="button"
              onClick={() => setLevelMenuOpen((o) => !o)}
              aria-expanded={levelMenuOpen}
              aria-label="JLPT darajasini tanlash"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] text-white text-xs font-bold shadow-[0_0_20px_-6px_rgba(255,90,31,0.6)] transition-all cursor-pointer"
            >
              <span>{activeLevel}</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${levelMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {levelMenuOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-border bg-card p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Darajani tanlang
                </p>
                {JLPT_LEVELS.map((lvl) => {
                  const selected = activeLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        changeLevel(lvl);
                        setLevelMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#FF5A1F]/15 text-[#FF5A1F]'
                          : 'text-foreground hover:bg-secondary'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-bold">{lvl}</span>
                        <span className="text-[11px] font-normal text-muted-foreground">
                          {LEVEL_META[lvl]}
                        </span>
                      </span>
                      {selected && <Check className="h-3.5 w-3.5 text-[#FF5A1F]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleFocusMode}
            aria-label="Toʻliq ekran"
            className="hidden sm:inline-flex items-center justify-center rounded-full border border-border bg-card w-9 h-9 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
            title="Kengaytirish"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <Link
            href={`/${lang}/dashboard/profile`}
            title="Profil"
            className="grid h-9 w-9 place-items-center rounded-full border border-border bg-card hover:border-[#FF5A1F]/60 transition-colors"
          >
            <UserAvatar user={user} size="xs" />
          </Link>
        </div>
      </div>

      {/* Sub Navigation Tabs (Asosiy, Lugʻat, Oʻyinlar, Dokkay, Kanji, Doʻkon, Tarjimon, AI ustoz) */}
      {isDashboardHome && (
        <div className="w-full overflow-x-auto no-scrollbar border-t border-border">
          <div className="flex w-max min-w-full items-center gap-1.5 px-4 sm:px-6 py-2 touch-pan-x">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabClick(tab.id)}
                  className={`shrink-0 md:flex-1 min-w-max inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] sm:text-[13px] font-semibold transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#FF5A1F] text-white shadow-[0_0_18px_-4px_rgba(255,90,31,0.65)]'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      tab.id === 'ai' && !isActive ? 'text-[#F5B942]' : ''
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
