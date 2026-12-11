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
} from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { LanguageSwitcher } from '@/components/shared/language-switcher';
import { LogoMark } from '@/components/intro/Logo';
import { CoinIcon } from '@/components/shared/coin-icon';
import { NotificationPopover } from './notification-popover';
import {
  useDashboardTab,
  JLPT_LEVELS,
  type DashboardTabId,
  type JlptLevel,
} from './tab-context';
import { LEVEL_HERO_META } from '@/lib/lesson-path-data';
import { api } from '@/lib/api';
import type { ComponentType } from 'react';

export function TopBar({
  onMenuClick,
  onSearchOpen,
}: {
  onMenuClick?: () => void;
  onSearchOpen?: () => void;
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
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border border-white/[0.08] bg-[#151D2E] text-[#F1F5F9] font-semibold text-xs shadow-2xl">
            <div className="flex items-center gap-2">
              <CoinIcon size={16} />
              <span>{dailyRewardToast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setDailyRewardToast(null)}
              aria-label="Bildirishnomani yopish"
              className="rounded-md p-1 text-[#94A3B8] hover:text-[#F1F5F9] font-bold cursor-pointer text-sm shrink-0"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5 md:hidden shrink-0">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Menyuni ochish"
            className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.06] bg-[#151D2E] text-[#F1F5F9] hover:bg-[#1E293B] cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>
          <Link href={`/${lang}/dashboard`} className="flex items-center">
            <LogoMark className="h-8 w-8" />
          </Link>
        </div>

        {/* Search (⌘K) + Level Selector + Book/Region right after Search */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            type="button"
            onClick={onSearchOpen}
            className="hidden md:flex group h-10 w-full max-w-[290px] items-center justify-between rounded-full border border-white/[0.06] bg-[#111827] px-4 text-left transition-colors hover:border-white/[0.12] hover:bg-[#151D2E] cursor-pointer shrink-0"
            title="Qidiruv (⌘K)"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <Search className="h-4 w-4 shrink-0 text-[#94A3B8] group-hover:text-[#F1F5F9]" />
              <span className="truncate text-[13px] text-[#94A3B8] group-hover:text-[#F1F5F9]">
                Lugʻat, kanji, darslarni qidirish...
              </span>
            </div>
            <kbd className="inline-flex h-5 items-center rounded-md border border-white/[0.06] bg-[#0A0F1C] px-1.5 font-mono text-[10px] font-semibold text-[#94A3B8] shrink-0">
              ⌘K
            </kbd>
          </button>

          {/* JLPT Level Selector & Book / Region Info */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative shrink-0" ref={levelMenuRef}>
              <button
                type="button"
                onClick={() => setLevelMenuOpen((o) => !o)}
                aria-expanded={levelMenuOpen}
                aria-label="JLPT darajasini tanlash"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-white/[0.08] bg-[#151D2E] hover:border-[#FF5A1F]/40 text-xs font-bold text-[#FF5A1F] transition-colors cursor-pointer"
              >
                <span>{activeLevel}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#FF5A1F] transition-transform ${
                    levelMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {levelMenuOpen && (
                <div className="absolute left-0 mt-2 w-72 rounded-[16px] border border-white/[0.08] bg-[#111827] p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                  <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    Yaponiya boʻylab sayohat (JLPT)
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
                            ? 'bg-[#FF5A1F]/10 text-[#F1F5F9]'
                            : 'text-[#94A3B8] hover:bg-[#151D2E] hover:text-[#F1F5F9]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 text-left">
                          <span className="font-bold text-[#FF5A1F] w-6 shrink-0">{lvl}</span>
                          <div className="min-w-0">
                            <p className="truncate text-[#F1F5F9] font-semibold">{m.bookTitle}</p>
                            <p className="truncate text-[11px] text-[#94A3B8]">{m.regionName}</p>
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
              <span className="text-[13px] font-bold text-[#F1F5F9] truncate">
                {levelMeta.bookTitle}
              </span>
              <span className="hidden xl:inline-flex items-center gap-1 rounded-full border border-white/[0.06] bg-[#151D2E] px-2.5 py-0.5 text-[11px] font-medium text-[#94A3B8] shrink-0">
                <MapPin className="h-3 w-3 text-[#FF5A1F]" />
                <span>{levelMeta.regionName}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right Controls: Coin balance (neutral bg + orange icon/text), Language, Notifications */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('store');
              if (!isDashboardHome) {
                router.push(`/${lang}/dashboard?tab=store`);
              }
            }}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-white/[0.06] bg-[#151D2E] hover:border-white/[0.14] text-[#FF5A1F] transition-colors text-xs font-bold cursor-pointer"
            title="Tangalar balansi"
          >
            <CoinIcon size={15} />
            <span>{headerCoins ?? 0}</span>
          </button>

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
    <div className="border-t border-white/[0.06] bg-[#0A0F1C]/60">
      <div className="relative w-full px-4 sm:px-6 py-1.5">
        {scrollEdges.left && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#0A0F1C] to-transparent"
          />
        )}
        {scrollEdges.right && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#0A0F1C] to-transparent"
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
                    ? 'bg-[#FF5A1F]/10 text-white'
                    : 'text-[#CBD5E1] hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive ? 'text-[#FF5A1F]' : 'text-[#CBD5E1]'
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
    <header className="sticky top-0 z-40 flex flex-col border-b border-white/[0.06] bg-[#0A0F1C]/88 backdrop-blur-xl w-full">
      <TopBar onMenuClick={onMenuClick} onSearchOpen={onSearchOpen} />
      <LevelBar onTabChange={onTabChange} />
    </header>
  );
}
