'use client';

import * as React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ShoppingBag,
  Shield,
  Zap,
  Percent,
  Crown,
  Sparkles,
  Bot,
  FileCheck2,
  BarChart3,
  Palette,
  RotateCcw,
  Sword,
  Check,
  Copy,
  History,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  HelpCircle,
  Lock,
  LayoutGrid,
  Frame,
  Backpack,
} from 'lucide-react';
import { SiTelegram, SiYoutube, SiInstagram } from 'react-icons/si';
import {
  api,
  StoreItem,
  UserInventoryItem,
  UserCoinsState,
  CoinTransaction,
  StoreCategory,
  StoreDiagnosticsResponse,
} from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useLang } from '@/lib/i18n';
import { useDashboardTab } from '@/components/dashboard/tab-context';
import { UserAvatar } from '@/components/shared/user-avatar';
import { CoinIcon } from '@/components/shared/coin-icon';

const LazyStoreIllustration = React.lazy(() =>
  import('@/components/dashboard/store-illustrations').then((m) => ({
    default: m.StoreProductIllustration,
  })),
);

const DEFAULT_DAILY_LADDER = [2, 3, 4, 5, 6, 8, 12];
const DEFAULT_SOCIAL_REWARD = 5;

const SHORT_CARD_COPY: Record<string, { title: string; subtitle: string }> = {
  PRO_DISCOUNT_10: { title: 'Pro −10%', subtitle: '1 oylik Pro obunaga' },
  PRO_DISCOUNT_25: { title: 'Pro −25%', subtitle: 'Oylik Pro obuna chegirmasi' },
  PRO_DISCOUNT_50: { title: 'Super −50%', subtitle: 'Pro obunaga yarim narx' },
  PRO_TRIAL_3D: { title: '3 kunlik Pro', subtitle: 'Barcha kurslar 3 kun ochiq' },
  PRO_TRIAL_7D: { title: '7 kunlik Pro', subtitle: '1 hafta cheksiz imkoniyat' },
  STREAK_FREEZE: { title: 'Streak Muzlatgich', subtitle: '1 kunlik streak himoyasi' },
  DOUBLE_COINS_24H: { title: '2x Tanga Booster', subtitle: '24 soat ikki barobar tanga' },
  STREAK_REPAIR: { title: 'Streak Tiklagich', subtitle: 'Uzilgan streakni qayta tiklaydi' },
  AI_ERROR_REPORT: { title: 'Xatolar Tahlili', subtitle: 'JLPT test xatolaringiz hisoboti' },
  VIP_MOCK_TICKET: { title: 'VIP Imtihon Chiptasi', subtitle: '1 ta yopiq JLPT test' },
  AI_KAIWA_WEEK: { title: 'AI Sensei 7 kun', subtitle: '1 hafta AI suhbat paketi' },
  FRAME_SAKURA: { title: 'Sakura Ramkasi', subtitle: 'Bahor gulbarglari avatar ramkasi' },
  FRAME_SAMURAI: { title: 'Samuray Ramkasi', subtitle: 'Oltin katana avatar ramkasi' },
  FRAME_SHOGUN: { title: 'Shogun Toji', subtitle: 'Afsonaviy imperator profil toji' },
};

function getShortCardText(item: StoreItem) {
  const mapped = item.actionKey ? SHORT_CARD_COPY[item.actionKey] : undefined;
  if (mapped) return mapped;
  const titleWords = item.title.trim().split(/\s+/).slice(0, 3).join(' ');
  const descWords = item.description.trim().split(/\s+/).slice(0, 6).join(' ');
  return {
    title: titleWords || item.title,
    subtitle: descWords || item.description,
  };
}

function Day7ChestSvg() {
  const uid = React.useId().replace(/:/g, '');
  const lidGrad = `day7-lid-${uid}`;
  const goldGrad = `day7-gold-${uid}`;

  return (
    <div className="relative flex items-center justify-center">
      <div className="pointer-events-none absolute inset-0 rounded-full bg-[#F5B942]/20 blur-md" />
      <svg
        width={30}
        height={30}
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="relative shrink-0"
      >
        <defs>
          <linearGradient id={lidGrad} x1="6" y1="8" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
          <linearGradient id={goldGrad} x1="10" y1="6" x2="30" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#F5B942" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <rect
          x="6"
          y="18"
          width="28"
          height="15"
          rx="3.5"
          fill={`url(#${lidGrad})`}
          stroke={`url(#${goldGrad})`}
          strokeWidth="1.6"
        />
        <path
          d="M6 18C6 12.2 10.5 9 20 9C29.5 9 34 12.2 34 18H6Z"
          fill="#92400E"
          stroke={`url(#${goldGrad})`}
          strokeWidth="1.6"
        />
        <rect x="11" y="9.5" width="2.5" height="23" rx="1" fill={`url(#${goldGrad})`} />
        <rect x="26.5" y="9.5" width="2.5" height="23" rx="1" fill={`url(#${goldGrad})`} />
        <rect x="17" y="15.5" width="6" height="7" rx="1.5" fill={`url(#${goldGrad})`} />
        <circle cx="20" cy="18.6" r="1.1" fill="#78350F" />
      </svg>
    </div>
  );
}

interface FlyingCoinBurst {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

const SOCIAL_CHANNELS: {
  id: 'telegram' | 'youtube' | 'instagram';
  name: string;
  href: string;
  circleClass: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'telegram',
    name: 'Telegram',
    href: 'https://t.me/MinaUzBot',
    circleClass: 'bg-[#26A5E4] text-white',
    Icon: SiTelegram,
  },
  {
    id: 'youtube',
    name: 'YouTube',
    href: 'https://youtube.com/@MinnaUz',
    circleClass: 'bg-[#FF0000] text-white',
    Icon: SiYoutube,
  },
  {
    id: 'instagram',
    name: 'Instagram',
    href: 'https://instagram.com/minnauz',
    circleClass: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white',
    Icon: SiInstagram,
  },
];

export function StoreTab() {
  const { user, updateUser, equipFrame } = useAuth();
  const router = useRouter();
  const { lang } = useLang();
  const { refreshCoins } = useDashboardTab();
  const reducedMotion = useReducedMotion();

  const [items, setItems] = React.useState<StoreItem[]>([]);
  const [inventory, setInventory] = React.useState<UserInventoryItem[]>([]);
  const [userCoins, setUserCoins] = React.useState<UserCoinsState | null>(null);
  const [loading, setLoading] = React.useState(true);

  const [selectedTab, setSelectedTab] = React.useState<string>('ALL');
  const [claimingSocial, setClaimingSocial] = React.useState<string | null>(null);
  const [claimingDaily, setClaimingDaily] = React.useState(false);
  const [burstCoins, setBurstCoins] = React.useState<FlyingCoinBurst[]>([]);
  const balanceCardRef = React.useRef<HTMLDivElement | null>(null);

  const [toastMessage, setToastMessage] = React.useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [selectedItem, setSelectedItem] = React.useState<StoreItem | null>(null);
  const [isPurchasing, setIsPurchasing] = React.useState(false);
  const [purchaseSuccessMessage, setPurchaseSuccessMessage] = React.useState<string | null>(null);
  const [purchaseErrorMessage, setPurchaseErrorMessage] = React.useState<string | null>(null);

  const [showEarnGuide, setShowEarnGuide] = React.useState(false);
  const [showHistoryModal, setShowHistoryModal] = React.useState(false);
  const [historyList, setHistoryList] = React.useState<CoinTransaction[]>([]);
  const [historyLoading, setHistoryLoading] = React.useState(false);
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  const [showDiagnosticsModal, setShowDiagnosticsModal] = React.useState(false);
  const [diagnosticsLoading, setDiagnosticsLoading] = React.useState(false);
  const [diagnosticsData, setDiagnosticsData] = React.useState<StoreDiagnosticsResponse | null>(null);
  const [diagnosticsError, setDiagnosticsError] = React.useState<string | null>(null);

  const showToast = React.useCallback((type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    async function loadStoreData() {
      try {
        const [itemsData, coinsData, inventoryData] = await Promise.allSettled([
          api.getStoreItems(),
          api.getUserCoins(),
          api.getUserInventory(),
        ]);

        if (cancelled) return;
        if (itemsData.status === 'fulfilled') setItems(itemsData.value);
        if (coinsData.status === 'fulfilled') setUserCoins(coinsData.value);
        if (inventoryData.status === 'fulfilled') setInventory(inventoryData.value);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadStoreData();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadHistory = async () => {
    setShowHistoryModal(true);
    setHistoryLoading(true);
    try {
      const data = await api.getCoinHistory();
      setHistoryList(data);
    } catch {
      // ignore
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleOpenDiagnostics = async () => {
    setShowDiagnosticsModal(true);
    setDiagnosticsLoading(true);
    setDiagnosticsError(null);
    try {
      const data = await api.getStoreDiagnostics();
      setDiagnosticsData(data);
    } catch (err: unknown) {
      setDiagnosticsError(err instanceof Error ? err.message : 'Hisobotni yuklashda xatolik');
    } finally {
      setDiagnosticsLoading(false);
    }
  };

  const triggerCoinBurst = (originEl: HTMLElement | null) => {
    if (reducedMotion || !originEl || !balanceCardRef.current) return;
    const startRect = originEl.getBoundingClientRect();
    const endRect = balanceCardRef.current.getBoundingClientRect();
    const baseId = Date.now();
    const bursts: FlyingCoinBurst[] = Array.from({ length: 6 }, (_, idx) => ({
      id: baseId + idx,
      startX: startRect.left + startRect.width / 2 + (idx - 2.5) * 6,
      startY: startRect.top + startRect.height / 2,
      endX: endRect.left + 28,
      endY: endRect.top + endRect.height / 2,
    }));
    setBurstCoins(bursts);
    setTimeout(() => setBurstCoins([]), 900);
  };

  const handleClaimDailyBonus = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (claimingDaily || userCoins?.todayBonusClaimed) return;
    const targetEl = e.currentTarget;
    setClaimingDaily(true);
    try {
      const res = await api.dailyCheckin();
      if (!res.alreadyClaimed) {
        triggerCoinBurst(targetEl);
        showToast('success', res.message);
      }
      const fresh = await api.getUserCoins().catch(() => null);
      if (fresh) {
        setUserCoins(fresh);
      } else {
        setUserCoins((prev) =>
          prev
            ? {
                ...prev,
                coins: res.coins,
                streakDays: res.streakDays,
                todayBonusClaimed: true,
              }
            : prev,
        );
      }
      refreshCoins();
    } catch {
      showToast('error', 'Kunlik bonusni olishda xatolik yuz berdi');
    } finally {
      setClaimingDaily(false);
    }
  };

  const handleClaimSocial = async (ch: (typeof SOCIAL_CHANNELS)[number]) => {
    const alreadyClaimed = userCoins?.claimedSocials?.includes(ch.id);
    if (alreadyClaimed || claimingSocial) return;

    setClaimingSocial(ch.id);
    try {
      const res = await api.claimSocialReward(ch.id);
      setUserCoins((prev) =>
        prev
          ? {
              ...prev,
              coins: res.coins,
              claimedSocials: Array.from(new Set([...(prev.claimedSocials || []), ch.id])),
            }
          : prev,
      );
      refreshCoins();
      showToast('success', res.message);
    } catch {
      // ignore
    } finally {
      setClaimingSocial(null);
    }
  };

  const handlePurchase = async () => {
    if (!selectedItem) return;
    setIsPurchasing(true);
    setPurchaseErrorMessage(null);
    try {
      const res = await api.purchaseStoreItem(selectedItem.id);
      setPurchaseSuccessMessage(res.message);
      setInventory((prev) => [res.inventoryItem, ...prev]);

      const freshCoins = await api.getUserCoins().catch(() => null);
      if (freshCoins) {
        setUserCoins(freshCoins);
      } else {
        setUserCoins((prev) =>
          prev
            ? {
                ...prev,
                coins: res.remainingCoins,
                streakDays: res.streakDays ?? prev.streakDays,
                streakFrozen: res.streakFrozen ?? prev.streakFrozen,
                avatarFrame:
                  res.avatarFrame !== undefined ? res.avatarFrame : prev.avatarFrame,
              }
            : null,
        );
      }

      if (selectedItem.category === 'COSMETIC' && selectedItem.actionKey) {
        updateUser({ avatarFrame: selectedItem.actionKey });
      }
      refreshCoins();

      setTimeout(() => {
        setSelectedItem(null);
        setPurchaseSuccessMessage(null);
      }, 1400);
    } catch (err: unknown) {
      setPurchaseErrorMessage(err instanceof Error ? err.message : 'Xarid qilishda xatolik');
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleEquipFrame = async (frameKey: string | null) => {
    try {
      await equipFrame(frameKey);
      setUserCoins((prev) => (prev ? { ...prev, avatarFrame: frameKey } : null));
      showToast(
        'success',
        frameKey ? 'Profil ramkasi taqildi!' : 'Profil ramkasi yechildi.',
      );
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Xatolik yuz berdi');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {
      ALL: items.length,
      DISCOUNT: 0,
      POWERUP: 0,
      AI_PERK: 0,
      COSMETIC: 0,
      INVENTORY: inventory.length,
    };
    for (const item of items) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [items, inventory.length]);

  const filteredItems = React.useMemo(() => {
    if (selectedTab === 'ALL') return items;
    return items.filter((i) => i.category === selectedTab);
  }, [items, selectedTab]);

  const getItemIcon = (icon: string) => {
    switch (icon) {
      case 'Percent':
        return <Percent className="h-5 w-5" />;
      case 'Crown':
        return <Crown className="h-5 w-5" />;
      case 'Shield':
        return <Shield className="h-5 w-5" />;
      case 'Zap':
        return <Zap className="h-5 w-5" />;
      case 'Bot':
        return <Bot className="h-5 w-5" />;
      case 'FileCheck2':
        return <FileCheck2 className="h-5 w-5" />;
      case 'BarChart3':
        return <BarChart3 className="h-5 w-5" />;
      case 'Palette':
        return <Palette className="h-5 w-5" />;
      case 'RotateCcw':
        return <RotateCcw className="h-5 w-5" />;
      case 'Sword':
        return <Sword className="h-5 w-5" />;
      default:
        return <Sparkles className="h-5 w-5" />;
    }
  };

  const getCategoryAccent = (cat: StoreCategory) => {
    switch (cat) {
      case 'DISCOUNT':
        return 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20';
      case 'POWERUP':
        return 'bg-[#FF5A1F]/10 text-[#FF5A1F] border-[#FF5A1F]/20';
      case 'AI_PERK':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'COSMETIC':
        return 'bg-[#F5B942]/10 text-[#F5B942] border-[#F5B942]/20';
      default:
        return 'bg-secondary text-foreground border-border';
    }
  };

  const economy = userCoins?.economy;
  const dailyLadder = economy?.dailyLadder ?? DEFAULT_DAILY_LADDER;
  const socialReward = economy?.socialReward ?? DEFAULT_SOCIAL_REWARD;
  const streakDays = userCoins?.streakDays ?? 0;
  const todayClaimed = Boolean(userCoins?.todayBonusClaimed);
  const currentCycleDay = streakDays > 0 ? ((streakDays - 1) % 7) + 1 : 0;
  const todayTileDay = todayClaimed
    ? currentCycleDay
    : currentCycleDay === 7
      ? 1
      : currentCycleDay + 1;
  const claimedSocials = userCoins?.claimedSocials || [];
  const userBalance = userCoins?.coins ?? 0;

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Coin-burst flying animation to balance */}
      <AnimatePresence>
        {burstCoins.map((c, idx) => (
          <motion.div
            key={c.id}
            initial={{
              position: 'fixed',
              left: c.startX,
              top: c.startY,
              x: 0,
              y: 0,
              opacity: 1,
              scale: 0.75,
              zIndex: 60,
              pointerEvents: 'none',
            }}
            animate={{
              x: c.endX - c.startX,
              y: c.endY - c.startY,
              opacity: [1, 1, 0],
              scale: [1, 1.15, 0.65],
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.68,
              delay: idx * 0.045,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <CoinIcon size={22} />
          </motion.div>
        ))}
      </AnimatePresence>

      {toastMessage && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-bold flex items-center gap-2 ${
            toastMessage.type === 'success'
              ? 'border-[#22C55E]/30 bg-[#22C55E]/10 text-emerald-700 dark:text-[#22C55E]'
              : 'border-[#C8372D]/30 bg-[#C8372D]/10 text-foreground'
          }`}
        >
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-[#C8372D]" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* 1. HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Doʻkon
        </h1>

        <div
          ref={balanceCardRef}
          className="flex items-center gap-3.5 rounded-[16px] border border-border bg-card px-4 py-2.5 shadow-xs"
        >
          <CoinIcon size={36} />
          <span className="text-2xl sm:text-3xl font-black text-foreground leading-none tabular-nums">
            {userBalance}
          </span>

          <div className="h-7 w-px bg-border mx-0.5" />

          <div className="flex items-center gap-1.5">
            <div className="relative group">
              <button
                type="button"
                onClick={() => setShowEarnGuide(true)}
                aria-label="Qanday yigʻiladi?"
                className="grid h-8 w-8 place-items-center rounded-full border border-border bg-secondary text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors cursor-pointer"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
              <span className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-card px-2 py-1 text-[10px] font-semibold text-foreground opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-md">
                Qanday yigʻiladi?
              </span>
            </div>

            <div className="relative group">
              <button
                type="button"
                onClick={loadHistory}
                aria-label="Tarix"
                className="grid h-8 w-8 place-items-center rounded-full border border-border bg-secondary text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors cursor-pointer"
              >
                <History className="h-4 w-4" />
              </button>
              <span className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-card px-2 py-1 text-[10px] font-semibold text-foreground opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-md">
                Tarix
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. DAILY LOGIN BONUS + 3. SOCIAL CHANNELS */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Kunlik bonus */}
        <section className="lg:col-span-7 rounded-[16px] border border-border bg-card p-4 sm:p-5 space-y-3.5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-bold text-foreground">Kunlik bonus</h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-extrabold text-foreground tabular-nums">
              <span aria-hidden="true">🔥</span>
              <span>{streakDays}</span>
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {dailyLadder.map((amt, idx) => {
              const day = idx + 1;
              const isDay7 = day === 7;
              const isClaimed = todayClaimed ? day <= currentCycleDay : day < todayTileDay;
              const isToday = !todayClaimed && day === todayTileDay;
              const isFuture = !isClaimed && !isToday;

              return (
                <motion.div
                  key={day}
                  animate={
                    isToday && !reducedMotion
                      ? { y: [0, -3, 0] }
                      : { y: 0 }
                  }
                  transition={
                    isToday && !reducedMotion
                      ? { repeat: Infinity, duration: 1.8, ease: 'easeInOut' }
                      : undefined
                  }
                  className={`relative flex flex-col items-center justify-between rounded-xl p-2 sm:p-2.5 min-h-[100px] transition-colors ${
                    isClaimed
                      ? 'border border-[#22C55E]/25 bg-[#22C55E]/10'
                      : isToday
                        ? 'border-2 border-[#FF5A1F] bg-[#FF5A1F]/10 shadow-[0_0_20px_rgba(255,90,31,0.22)]'
                        : isDay7
                          ? 'border border-amber-500/30 bg-secondary'
                          : 'border border-border/60 bg-secondary/65'
                  }`}
                >
                  {/* Day number at top */}
                  <span
                    className={`text-[10px] font-bold tabular-nums ${
                      isClaimed
                        ? 'text-emerald-600 dark:text-[#22C55E]'
                        : isToday
                          ? 'text-[#FF5A1F]'
                          : 'text-muted-foreground'
                    }`}
                  >
                    {day}
                  </span>

                  {/* Check badge for claimed days */}
                  {isClaimed && (
                    <span className="absolute top-1.5 right-1.5 grid h-4 w-4 place-items-center rounded-full bg-[#22C55E] text-white">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  )}

                  {/* Center coin or Day 7 chest */}
                  <div className="my-1 flex items-center justify-center">
                    {isDay7 ? (
                      <div className={isFuture ? 'opacity-70' : ''}>
                        <Day7ChestSvg />
                      </div>
                    ) : (
                      <CoinIcon size={26} dimmed={isClaimed || isFuture} />
                    )}
                  </div>

                  {/* Amount or Olish button */}
                  {isToday ? (
                    <button
                      type="button"
                      onClick={handleClaimDailyBonus}
                      disabled={claimingDaily}
                      className="w-full rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] py-1 text-[10px] font-extrabold text-white transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {claimingDaily ? '...' : 'Olish'}
                    </button>
                  ) : (
                    <span
                      className={`text-xs font-black tabular-nums ${
                        isClaimed
                          ? 'text-emerald-600/80 dark:text-[#22C55E]/80'
                          : isDay7
                            ? 'text-amber-600 dark:text-[#F5B942]'
                            : 'text-muted-foreground'
                      }`}
                    >
                      +{amt}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Bizga qoʻshiling */}
        <section className="lg:col-span-5 rounded-[16px] border border-border bg-card p-4 sm:p-5 space-y-3.5 shadow-xs">
          <h2 className="text-sm font-bold text-foreground">Bizga qoʻshiling</h2>

          <div className="grid grid-cols-3 gap-2.5">
            {SOCIAL_CHANNELS.map((ch) => {
              const isClaimed = claimedSocials.includes(ch.id);
              const isBusy = claimingSocial === ch.id;
              const LogoIcon = ch.Icon;

              return (
                <a
                  key={ch.id}
                  href={ch.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    void handleClaimSocial(ch);
                  }}
                  className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border p-3 min-h-[100px] text-center transition-transform duration-200 ${
                    isClaimed
                      ? 'border-border/60 bg-secondary/50 opacity-60'
                      : 'border-border bg-secondary hover:-translate-y-0.5 hover:border-primary/40'
                  }`}
                >
                  {isClaimed && (
                    <span className="absolute top-2 right-2 grid h-4 w-4 place-items-center rounded-full bg-[#22C55E] text-white">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  )}

                  <span
                    className={`grid h-10 w-10 place-items-center rounded-full shadow-sm ${ch.circleClass}`}
                  >
                    <LogoIcon className="h-5 w-5" />
                  </span>

                  <span className="text-[11px] font-bold text-foreground">{ch.name}</span>

                  <span className="inline-flex items-center gap-1 text-xs font-black text-amber-600 dark:text-[#F5B942] tabular-nums">
                    {isBusy ? (
                      <span className="text-muted-foreground">...</span>
                    ) : isClaimed ? (
                      <span className="text-emerald-600 dark:text-[#22C55E] text-[11px]">Olindi</span>
                    ) : (
                      <>
                        <span>+{socialReward}</span>
                        <CoinIcon size={13} />
                      </>
                    )}
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      </div>

      {/* 4. FILTER CHIPS WITH ICONS + COUNT BADGES */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'ALL', label: 'Barchasi', Icon: LayoutGrid },
          { id: 'DISCOUNT', label: 'Chegirmalar', Icon: Percent },
          { id: 'POWERUP', label: 'Kuchaytirgichlar', Icon: Zap },
          { id: 'AI_PERK', label: 'AI & Test', Icon: Sparkles },
          { id: 'COSMETIC', label: 'Ramkalar', Icon: Frame },
          { id: 'INVENTORY', label: 'Menda bor', Icon: Backpack },
        ].map((chip) => {
          const isActive = selectedTab === chip.id;
          const ChipIcon = chip.Icon;
          const count = categoryCounts[chip.id] ?? 0;

          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setSelectedTab(chip.id)}
              className={`inline-flex items-center gap-2 h-10 px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
                isActive
                  ? 'text-foreground bg-[#FF5A1F]/10 border-[#FF5A1F]/50 border-b-2 border-b-[#FF5A1F]'
                  : 'text-muted-foreground bg-card border-border hover:text-foreground hover:bg-secondary/60'
              }`}
            >
              <ChipIcon
                className={`h-3.5 w-3.5 ${isActive ? 'text-[#FF5A1F]' : 'text-muted-foreground'}`}
              />
              <span>{chip.label}</span>
              <span
                className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                  isActive
                    ? 'bg-[#FF5A1F]/20 text-[#FF5A1F]'
                    : 'bg-secondary text-muted-foreground'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 5. INVENTORY OR PRODUCT CARDS */}
      {selectedTab === 'INVENTORY' ? (
        inventory.length === 0 ? (
          <div className="p-10 text-center rounded-[16px] border border-dashed border-border bg-card space-y-3">
            <ShoppingBag className="h-9 w-9 text-muted-foreground mx-auto" />
            <p className="text-sm font-bold text-foreground">Hali xaridlar yoʻq</p>
            <button
              type="button"
              onClick={() => setSelectedTab('ALL')}
              className="rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] text-white px-5 py-2.5 text-xs font-bold cursor-pointer transition-colors"
            >
              Doʻkonni ochish
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {inventory.map((inv) => {
              const isFrame = inv.item.category === 'COSMETIC';
              const isEquipped = isFrame && user?.avatarFrame === inv.item.actionKey;
              const isDiagnostics = inv.item.actionKey === 'AI_ERROR_REPORT';

              return (
                <div
                  key={inv.id}
                  className="rounded-[16px] border border-border bg-card p-5 space-y-3 flex flex-col justify-between shadow-xs"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      {isFrame && inv.item.actionKey ? (
                        <div className="flex items-center gap-2">
                          <UserAvatar user={user} size="sm" frame={inv.item.actionKey} showFrame={true} />
                          {isEquipped && (
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-[#22C55E] bg-[#22C55E]/10 px-2.5 py-0.5 rounded-full">
                              Faol
                            </span>
                          )}
                        </div>
                      ) : (
                        <div
                          className={`h-10 w-10 rounded-xl flex items-center justify-center border ${getCategoryAccent(
                            inv.item.category,
                          )}`}
                        >
                          {getItemIcon(inv.item.icon)}
                        </div>
                      )}
                      {inv.expiresAt && (
                        <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground">
                          {new Date(inv.expiresAt).toLocaleDateString('uz-UZ')} gacha
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-foreground">
                      {getShortCardText(inv.item).title}
                    </h3>

                    {inv.code && (
                      <div className="p-2.5 rounded-xl border border-border bg-secondary flex items-center justify-between gap-2">
                        <p className="text-xs font-mono font-bold text-[#FF5A1F] truncate">{inv.code}</p>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(inv.code!)}
                          className="h-7 px-2.5 rounded-lg bg-background border border-border text-[11px] font-semibold text-foreground flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          {copiedCode === inv.code ? (
                            <Check className="h-3.5 w-3.5 text-[#22C55E]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>{copiedCode === inv.code ? 'Nusxalandi' : 'Nusxa'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-border">
                    {isFrame ? (
                      <button
                        type="button"
                        onClick={() => handleEquipFrame(isEquipped ? null : inv.item.actionKey ?? null)}
                        className={`w-full py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                          isEquipped
                            ? 'border border-border bg-secondary text-muted-foreground hover:text-foreground'
                            : 'bg-[#FF5A1F] hover:bg-[#FF7A45] text-white'
                        }`}
                      >
                        {isEquipped ? 'Yechish' : 'Taqish'}
                      </button>
                    ) : inv.item.category === 'DISCOUNT' ? (
                      inv.isUsed ? (
                        <span className="text-[11px] text-muted-foreground font-medium">Ishlatilgan</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (inv.code) sessionStorage.setItem('minna_apply_promo', inv.code);
                            router.push(`/${lang}/dashboard/premium`);
                          }}
                          className="w-full py-2 rounded-full text-xs font-bold bg-[#22C55E] hover:bg-[#16A34A] text-white cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Crown className="h-3.5 w-3.5" />
                          <span>Obunada qoʻllash</span>
                        </button>
                      )
                    ) : isDiagnostics ? (
                      <button
                        type="button"
                        onClick={handleOpenDiagnostics}
                        className="w-full py-2 rounded-full text-xs font-bold bg-[#FF5A1F] hover:bg-[#FF7A45] text-white cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <BarChart3 className="h-3.5 w-3.5" />
                        <span>Hisobotni ochish</span>
                      </button>
                    ) : inv.item.actionKey === 'VIP_MOCK_TICKET' ? (
                      inv.isUsed ? (
                        <span className="text-[11px] text-muted-foreground font-medium">Ishlatilgan</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => router.push(`/${lang}/dashboard/jlpt`)}
                          className="w-full py-2 rounded-full text-xs font-bold border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 cursor-pointer transition-colors"
                        >
                          JLPT testga oʻtish
                        </button>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-[#22C55E] font-bold">
                        <Check className="h-3.5 w-3.5" />
                        <span>Faol</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div>
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center space-y-3">
              <Loader2 className="h-7 w-7 animate-spin text-[#FF5A1F]" />
              <p className="text-xs font-semibold text-muted-foreground">Yuklanmoqda...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-10 text-center rounded-[16px] border border-dashed border-border bg-card">
              <p className="text-sm font-bold text-foreground">Mahsulotlar topilmadi</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => {
                const canAfford = userBalance >= item.costCoins;
                const neededCoins = Math.max(0, item.costCoins - userBalance);
                const progressPct = Math.min(
                  100,
                  Math.round((userBalance / Math.max(1, item.costCoins)) * 100),
                );
                const isFrame = item.category === 'COSMETIC';
                const isFrameOwned =
                  isFrame &&
                  inventory.some(
                    (inv) =>
                      inv.itemId === item.id ||
                      (item.actionKey && inv.item?.actionKey === item.actionKey),
                  );
                const isAlreadyActivePerk =
                  (item.actionKey === 'STREAK_FREEZE' && Boolean(userCoins?.streakFrozen)) ||
                  (item.actionKey === 'DOUBLE_COINS_24H' && Boolean(userCoins?.activeBoost?.active));
                const isOwnedState = isFrameOwned || isAlreadyActivePerk;
                const copy = getShortCardText(item);

                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedItem(item);
                      setPurchaseErrorMessage(null);
                      setPurchaseSuccessMessage(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedItem(item);
                        setPurchaseErrorMessage(null);
                        setPurchaseSuccessMessage(null);
                      }
                    }}
                    className="group rounded-[16px] border border-border bg-card hover:border-primary/40 hover:-translate-y-1 transition-transform duration-200 p-4 flex flex-col justify-between space-y-3.5 cursor-pointer text-left shadow-xs"
                  >
                    {/* Top half: 120px lazy-loaded SVG illustration */}
                    <div className="space-y-3">
                      <React.Suspense
                        fallback={
                          <div className="h-[120px] w-full rounded-xl bg-secondary animate-pulse" />
                        }
                      >
                        <LazyStoreIllustration item={item} user={user} />
                      </React.Suspense>

                      <div>
                        <h3 className="text-sm font-bold text-foreground truncate">
                          {copy.title}
                        </h3>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {copy.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Progress bar when balance < price */}
                    <div className="space-y-3">
                      {!isOwnedState && !canAfford && (
                        <div className="h-1 w-full overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-[#FF5A1F]/70 transition-all"
                            style={{ width: `${Math.max(4, progressPct)}%` }}
                          />
                        </div>
                      )}

                      {/* Bottom row: price on left, action on right */}
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
                        <div className="inline-flex items-center gap-1.5">
                          <CoinIcon size={17} />
                          <span className="text-sm font-black text-foreground tabular-nums">
                            {item.costCoins}
                          </span>
                        </div>

                        {isOwnedState ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#22C55E]/10 text-emerald-600 dark:text-[#22C55E]">
                            <Check className="h-3.5 w-3.5" />
                            <span>Sizda bor</span>
                          </span>
                        ) : canAfford ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedItem(item);
                              setPurchaseErrorMessage(null);
                              setPurchaseSuccessMessage(null);
                            }}
                            className="px-4 py-1.5 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] text-white text-xs font-bold transition-colors cursor-pointer"
                          >
                            Olish
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-border bg-secondary text-xs font-bold text-muted-foreground cursor-not-allowed tabular-nums"
                          >
                            <Lock className="h-3 w-3 shrink-0" />
                            <span>Yana {neededCoins}</span>
                            <CoinIcon size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 6. PRODUCT DETAILS & PURCHASE MODAL */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-[16px] border border-border bg-card p-6 shadow-2xl space-y-4 text-center">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Yopish"
                className="h-7 w-7 rounded-full border border-border bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div
              className={`h-12 w-12 rounded-xl mx-auto flex items-center justify-center border ${getCategoryAccent(
                selectedItem.category,
              )}`}
            >
              {getItemIcon(selectedItem.icon)}
            </div>

            <div>
              <h3 className="text-base font-bold text-foreground">{selectedItem.title}</h3>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                {selectedItem.description}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-secondary border border-border space-y-1.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Narxi:</span>
                <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-[#F5B942]">
                  <CoinIcon size={14} />
                  <span>{selectedItem.costCoins}</span>
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Sizning balansingiz:</span>
                <span className="inline-flex items-center gap-1 font-bold text-foreground">
                  <CoinIcon size={14} />
                  <span>{userBalance}</span>
                </span>
              </div>
              {userBalance >= selectedItem.costCoins && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Qoldiq:</span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-[#22C55E]">
                    <CoinIcon size={14} />
                    <span>{userBalance - selectedItem.costCoins}</span>
                  </span>
                </div>
              )}
            </div>

            {purchaseErrorMessage && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl border border-[#C8372D]/30 bg-[#C8372D]/10 text-xs font-semibold text-foreground text-left">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#C8372D]" />
                <span>{purchaseErrorMessage}</span>
              </div>
            )}

            {purchaseSuccessMessage && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 text-xs font-bold text-emerald-600 dark:text-[#22C55E] text-left">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{purchaseSuccessMessage}</span>
              </div>
            )}

            {(() => {
              const isFrame = selectedItem.category === 'COSMETIC';
              const isFrameOwned =
                isFrame &&
                inventory.some(
                  (inv) =>
                    inv.itemId === selectedItem.id ||
                    (selectedItem.actionKey && inv.item?.actionKey === selectedItem.actionKey),
                );
              const isFrameEquipped = isFrame && user?.avatarFrame === selectedItem.actionKey;
              const isActivePerk =
                (selectedItem.actionKey === 'STREAK_FREEZE' && Boolean(userCoins?.streakFrozen)) ||
                (selectedItem.actionKey === 'DOUBLE_COINS_24H' && Boolean(userCoins?.activeBoost?.active));
              const canAfford = userBalance >= selectedItem.costCoins;

              if (isFrameOwned) {
                return (
                  <button
                    type="button"
                    onClick={() =>
                      handleEquipFrame(isFrameEquipped ? null : selectedItem.actionKey ?? null)
                    }
                    className="w-full py-2.5 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] text-white text-xs font-bold cursor-pointer"
                  >
                    {isFrameEquipped ? 'Ramkani yechish' : 'Ramkani taqish'}
                  </button>
                );
              }

              if (isActivePerk) {
                return (
                  <div className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-[#22C55E]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Sizda faol holatda bor</span>
                  </div>
                );
              }

              return (
                <div className="flex items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    disabled={isPurchasing}
                    className="px-4 py-2 rounded-full border border-border bg-secondary text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Yopish
                  </button>
                  {canAfford ? (
                    <button
                      type="button"
                      onClick={handlePurchase}
                      disabled={isPurchasing || !!purchaseSuccessMessage}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {isPurchasing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>Olish</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-border bg-secondary text-xs font-bold text-muted-foreground">
                      <Lock className="h-3.5 w-3.5" />
                      <span>Yana {selectedItem.costCoins - userBalance}</span>
                      <CoinIcon size={13} />
                    </span>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* 7. HOW TO EARN COINS MODAL */}
      {showEarnGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-[16px] border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <CoinIcon size={20} />
                <h3 className="text-base font-bold text-foreground">Tanga yigʻish</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEarnGuide(false)}
                className="h-8 w-8 rounded-xl border border-border bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                <span className="font-semibold text-foreground">Kunlik bonus (1→7 kun)</span>
                <span className="font-black text-amber-600 dark:text-[#F5B942]">+2 → +12</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                <span className="font-semibold text-foreground">Kunlik vazifalar (3 ta)</span>
                <span className="font-black text-amber-600 dark:text-[#F5B942]">+3 / +4 / +5</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                <span className="font-semibold text-foreground">Darsni yakunlash</span>
                <span className="font-black text-amber-600 dark:text-[#F5B942]">+8 (+12 aʼlo)</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                <span className="font-semibold text-foreground">JLPT Mock Test (oʻtish)</span>
                <span className="font-black text-amber-600 dark:text-[#F5B942]">+20 (+30 aʼlo)</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                <span className="font-semibold text-foreground">AI Sensei suhbat</span>
                <span className="font-black text-amber-600 dark:text-[#F5B942]">+8</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                <span className="font-semibold text-foreground">30 kunlik streak</span>
                <span className="font-black text-emerald-600 dark:text-[#22C55E]">+60 bonus</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowEarnGuide(false)}
              className="w-full py-2.5 rounded-full bg-[#FF5A1F] hover:bg-[#FF7A45] text-white text-xs font-bold cursor-pointer transition-colors"
            >
              Tushunarli
            </button>
          </div>
        </div>
      )}

      {/* 8. COIN TRANSACTION HISTORY MODAL */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-[16px] border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-bold text-foreground">Tangalar tarixi</h3>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="h-8 w-8 rounded-xl border border-border bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {historyLoading ? (
              <div className="py-10 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-[#FF5A1F]" />
              </div>
            ) : historyList.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">Hali tranzaksiyalar yoʻq</p>
            ) : (
              <div className="space-y-2 max-h-[55vh] overflow-y-auto pr-1">
                {historyList.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-border bg-secondary text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-semibold text-foreground truncate">{tx.description}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {new Date(tx.createdAt).toLocaleDateString('uz-UZ', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 font-black shrink-0 tabular-nums ${
                        tx.amount > 0 ? 'text-emerald-600 dark:text-[#22C55E]' : 'text-[#FF5A1F]'
                      }`}
                    >
                      <span>{tx.amount > 0 ? `+${tx.amount}` : tx.amount}</span>
                      <CoinIcon size={13} />
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 9. AI ERROR DIAGNOSTICS MODAL */}
      {showDiagnosticsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-[16px] border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-sky-500 dark:text-sky-400" />
                <h3 className="text-base font-bold text-foreground">Xatolar Chuqur Tahlili</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDiagnosticsModal(false)}
                className="h-8 w-8 rounded-xl border border-border bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {diagnosticsLoading ? (
              <div className="py-10 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-[#FF5A1F]" />
              </div>
            ) : diagnosticsError ? (
              <div className="p-4 rounded-xl border border-[#C8372D]/30 bg-[#C8372D]/10 text-xs text-foreground">
                {diagnosticsError}
              </div>
            ) : diagnosticsData ? (
              <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border bg-secondary p-3">
                    <p className="text-[11px] text-muted-foreground">Tahlil qilingan testlar</p>
                    <p className="text-lg font-black text-foreground mt-0.5">
                      {diagnosticsData.totalTestsAnalyzed} ta
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-secondary p-3">
                    <p className="text-[11px] text-muted-foreground">Oʻrtacha natija</p>
                    <p className="text-lg font-black text-emerald-600 dark:text-[#22C55E] mt-0.5">
                      {diagnosticsData.avgPercentage}%
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-sky-500/20 bg-sky-500/10 p-3.5 text-foreground leading-relaxed">
                  {diagnosticsData.recommendation}
                </div>

                {diagnosticsData.breakdown.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-bold text-foreground">Boʻlimlar kesimida aniqlik:</p>
                    {diagnosticsData.breakdown.map((b) => (
                      <div
                        key={b.section}
                        className="rounded-xl border border-border bg-secondary p-3 space-y-1.5"
                      >
                        <div className="flex justify-between font-semibold">
                          <span className="text-foreground">{b.section}</span>
                          <span className="text-muted-foreground">
                            {b.correct}/{b.total} ({b.accuracy}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-background overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              b.accuracy >= 70 ? 'bg-[#22C55E]' : 'bg-[#FF5A1F]'
                            }`}
                            style={{ width: `${b.accuracy}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {diagnosticsData.recentMistakes.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-bold text-foreground">Soʻnggi xatolar:</p>
                    {diagnosticsData.recentMistakes.slice(0, 5).map((m, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-border bg-secondary p-3 space-y-1"
                      >
                        <p className="text-[10px] text-muted-foreground">
                          {m.testTitle} · {m.section}
                        </p>
                        <p className="font-semibold text-foreground">{m.questionText}</p>
                        <p className="text-[11px] text-[#C8372D]">
                          Sizning javobingiz: {m.selectedAnswer || 'Tanlanmagan'}
                        </p>
                        <p className="text-[11px] text-emerald-600 dark:text-[#22C55E]">
                          Toʻgʻri javob: {m.correctAnswer}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
