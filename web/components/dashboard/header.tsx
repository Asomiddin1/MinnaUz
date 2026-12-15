'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  Menu,
  ChevronDown,
  Check,
  Home,
  BookA,
  Gamepad2,
  BookOpen,
  Languages,
  ShoppingBag,
  Sparkles,
  PenTool,
  MapPin,
  ArrowLeft,
} from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { LanguageSwitcher } from '@/components/shared/language-switcher';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { LogoMark } from '@/components/intro/Logo';
import { CoinIcon } from '@/components/shared/coin-icon';
import { NotificationPopover } from './notification-popover';
import {
  useDashboardTab,
  JLPT_LEVELS,
  getLevelDisplayShort,
  type DashboardTabId,
  type JlptLevel,
} from './tab-context';
import { LEVEL_HERO_META } from '@/lib/lesson-path-data';
import { api } from '@/lib/api';
import type { ComponentType } from 'react';

export function TopBar({
  onMenuClick,
  onSearchOpen,
  hideMenuButton = false,
  isLessonFocusMode = false,
}: {
  onMenuClick?: () => void;
  onSearchOpen?: () => void;
  hideMenuButton?: boolean;
  isLessonFocusMode?: boolean;
}) {
  const { lang } = useLang();
  const pathname = usePathname();
  const router = useRouter();
  const { activeTab, setActiveTab, activeLevel, changeLevel, coinsVersion } =
    useDashboardTab();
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
  }, [activeTab, coinsVersion]);

  const isDashboardHome = pathname ? /^\/([a-z]{2}\/)?dashboard\/?$/.test(pathname) : false;
  const levelMeta = LEVEL_HERO_META[activeLevel];

  return (
    <>
      {dailyRewardToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top-4 duration-300 max-w-md w-[90%] sm:w-auto">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border border-border bg-card text-foreground font-semibold text-xs shadow-2xl">
            <div className="flex items-center gap-2">
              <CoinIcon size={16} />
              <span>{dailyRewardToast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setDailyRewardToast(null)}
              aria-label="Bildirishnomani yopish"
              className="rounded-md p-1 text-muted-foreground hover:text-foreground font-bold cursor-pointer text-sm shrink-0"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className={`flex items-center gap-2.5 shrink-0 ${hideMenuButton ? '' : 'md:hidden'}`}>
          {!hideMenuButton && (
            <button
              type="button"
              onClick={onMenuClick}
              aria-label="Menyuni ochish"
              className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-secondary text-foreground hover:bg-secondary/80 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}
          <Link href={`/${lang}/dashboard`} className="flex items-center gap-2">
            <LogoMark className="h-8 w-8" />
            {isLessonFocusMode && (
              <span className="hidden sm:inline text-sm font-bold text-foreground">MinnaUz</span>
            )}
          </Link>
          {isLessonFocusMode && (
            <Link
              href={`/${lang}/dashboard`}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-border bg-secondary/70 hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kurs xaritasi</span>
            </Link>
          )}
        </div>

        {/* Search (⌘K) + Level Selector + Book/Region right after Search */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {!isLessonFocusMode && (
            <button
              type="button"
              onClick={onSearchOpen}
              className="hidden md:flex group h-10 w-full max-w-[290px] items-center justify-between rounded-full border border-border bg-card px-4 text-left transition-colors hover:border-primary/40 hover:bg-secondary/70 cursor-pointer shrink-0"
              title="Qidiruv (⌘K)"
            >
              <div className="flex items-center gap-2.5 overflow-hidden">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
                <span className="truncate text-[13px] text-muted-foreground group-hover:text-foreground">
                  Lugʻat, kanji, darslarni qidirish...
                </span>
              </div>
              <kbd className="inline-flex h-5 items-center rounded-md border border-border bg-secondary px-1.5 font-mono text-[10px] font-semibold text-muted-foreground shrink-0">
                ⌘K
              </kbd>
            </button>
          )}

          {/* JLPT Level Selector & Book / Region Info */}
          {!isLessonFocusMode && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0" ref={levelMenuRef}>
                <button
                  type="button"
                  onClick={() => setLevelMenuOpen((o) => !o)}
                  aria-expanded={levelMenuOpen}
                  aria-label="Darajani tanlash"
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-border bg-secondary hover:border-[#FF5A1F]/40 text-xs font-bold text-[#FF5A1F] transition-colors cursor-pointer"
                >
                  <span>{getLevelDisplayShort(activeLevel)}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-[#FF5A1F] transition-transform ${
                      levelMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {levelMenuOpen && (
                  <div className="absolute left-0 mt-2 w-80 rounded-[16px] border border-border bg-card p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                    <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Oʻrganish darajasi (Alifbo va JLPT)
                    </p>
                    {JLPT_LEVELS.map((lvl: JlptLevel) => {
                      const selected = activeLevel === lvl;
                      const m = LEVEL_HERO_META[lvl];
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
                              ? 'bg-[#FF5A1F]/10 text-foreground'
                              : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 text-left">
                            <span
                              className={`shrink-0 font-bold text-[#FF5A1F] ${
                                lvl === 'BEGINNER'
                                  ? 'rounded-md bg-[#FF5A1F]/10 px-1.5 py-0.5 text-[10px]'
                                  : 'w-6 text-center'
                              }`}
                            >
                              {lvl === 'BEGINNER' ? 'Kana' : lvl}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-foreground font-semibold">{m.bookTitle}</p>
                              <p className="truncate text-[11px] text-muted-foreground">{m.regionName}</p>
                            </div>
                          </div>
                          {selected && <Check className="h-3.5 w-3.5 text-[#FF5A1F] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="hidden sm:flex items-center gap-2 min-w-0">
                <span className="text-[13px] font-bold text-foreground truncate">
                  {levelMeta.bookTitle}
                </span>
                <span className="hidden xl:inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground shrink-0">
                  <MapPin className="h-3 w-3 text-[#FF5A1F]" />
                  <span>{levelMeta.regionName}</span>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right Controls: Coin balance, ThemeToggle, Language, Notifications */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('store');
              if (!isDashboardHome) {
                router.push(`/${lang}/dashboard?tab=store`);
              }
            }}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-border bg-secondary hover:border-[#FF5A1F]/40 text-[#FF5A1F] transition-colors text-xs font-bold cursor-pointer"
            title="Tangalar balansi"
          >
            <CoinIcon size={15} />
            <span>{headerCoins ?? 0}</span>
          </button>

          <ThemeToggle />

          <LanguageSwitcher />

          <NotificationPopover />
        </div>
      </div>
    </>
  );
}

export function LevelBar({
  onTabChange,
}: {
  onTabChange?: (tab: string) => void;
}) {
  const pathname = usePathname();
  const { activeTab, setActiveTab } = useDashboardTab();
  const tabsScrollRef = React.useRef<HTMLElement | null>(null);
  const [scrollEdges, setScrollEdges] = React.useState({ left: false, right: false });

  const updateScrollEdges = React.useCallback(() => {
    const el = tabsScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setScrollEdges({
      left: el.scrollLeft > 4,
      right: maxScroll > 4 && el.scrollLeft < maxScroll - 4,
    });
  }, []);

  React.useEffect(() => {
    const raf = requestAnimationFrame(updateScrollEdges);
    const el = tabsScrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') {
      return () => cancelAnimationFrame(raf);
    }
    const ro = new ResizeObserver(updateScrollEdges);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [updateScrollEdges]);

  const isDashboardHome = pathname ? /^\/([a-z]{2}\/)?dashboard\/?$/.test(pathname) : false;
  if (!isDashboardHome) return null;

  const tabs: { id: DashboardTabId; label: string; icon: ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Darslar', icon: Home },
    { id: 'vocab', label: 'Lugʻat', icon: BookA },
    { id: 'kanji', label: 'Kanji', icon: PenTool },
    { id: 'games', label: 'Oʻyinlar', icon: Gamepad2 },
    { id: 'dokkay', label: 'Dokkay', icon: BookOpen },
    { id: 'store', label: 'Doʻkon', icon: ShoppingBag },
    { id: 'translate', label: 'Tarjimon', icon: Languages },
    { id: 'ai', label: 'AI ustoz', icon: Sparkles },
  ];

  const handleTabClick = (tabId: DashboardTabId) => {
    setActiveTab(tabId);
    if (onTabChange) onTabChange(tabId);
  };

  return (
    <div className="border-t border-border bg-background/70">
      <div className="relative w-full px-4 sm:px-6 py-1.5">
        {scrollEdges.left && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-background to-transparent"
          />
        )}
        {scrollEdges.right && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-background to-transparent"
          />
        )}
        <nav
          ref={tabsScrollRef}
          onScroll={updateScrollEdges}
          aria-label="Daraja boʻlimlari"
          className="flex w-full items-center justify-between gap-2 lg:gap-3 overflow-x-auto no-scrollbar touch-pan-x"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab.id)}
                className={`relative shrink-0 md:flex-1 inline-flex items-center justify-center gap-2 h-[44px] px-4 rounded-full text-[15px] font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#FF5A1F]/12 text-foreground'
                    : 'text-muted-foreground hover:bg-secondary/80 hover:text-foreground'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive ? 'text-[#FF5A1F]' : 'text-muted-foreground'
                  }`}
                />
                <span>{tab.label}</span>
                {isActive && (
                  <span
                    aria-hidden
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] w-8 rounded-full bg-[#FF5A1F]"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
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
  return (
    <header className="sticky top-0 z-40 flex flex-col border-b border-border bg-background/88 backdrop-blur-xl w-full">
      <TopBar onMenuClick={onMenuClick} onSearchOpen={onSearchOpen} />
      <LevelBar onTabChange={onTabChange} />
    </header>
  );
}
