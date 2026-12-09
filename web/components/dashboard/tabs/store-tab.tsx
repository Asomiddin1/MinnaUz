'use client';

import * as React from 'react';
import {
  ShoppingBag,
  Coins,
  Flame,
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
  Check,
  Copy,
  History,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import {
  api,
  StoreItem,
  UserInventoryItem,
  UserCoinsState,
  CoinTransaction,
  StoreCategory,
} from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useLang } from '@/lib/i18n';
import { UserAvatar } from '@/components/shared/user-avatar';

const DAILY_LADDER = [5, 8, 10, 12, 15, 20, 35];

const SOCIAL_CHANNELS: {
  id: 'telegram' | 'youtube' | 'instagram';
  name: string;
  href: string;
  reward: number;
  badgeBg: string;
}[] = [
  {
    id: 'telegram',
    name: 'Telegram',
    href: 'https://t.me/MinaUzBot',
    reward: 20,
    badgeBg: 'bg-sky-500/10 text-sky-500 border-sky-500/25',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    href: 'https://youtube.com/@MinnaUz',
    reward: 20,
    badgeBg: 'bg-rose-500/10 text-rose-500 border-rose-500/25',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    href: 'https://instagram.com/minnauz',
    reward: 20,
    badgeBg: 'bg-pink-500/10 text-pink-500 border-pink-500/25',
  },
];

export function StoreTab() {
  const { user, updateUser, equipFrame } = useAuth();
  const router = useRouter();
  const { lang } = useLang();

  const [items, setItems] = React.useState<StoreItem[]>([]);
  const [inventory, setInventory] = React.useState<UserInventoryItem[]>([]);
  const [userCoins, setUserCoins] = React.useState<UserCoinsState | null>(null);
  const [loading, setLoading] = React.useState(true);

  const [selectedTab, setSelectedTab] = React.useState<string>('ALL');
  const [claimingSocial, setClaimingSocial] = React.useState<string | null>(null);
  const [socialToast, setSocialToast] = React.useState<string | null>(null);

  const [purchasingItem, setPurchasingItem] = React.useState<StoreItem | null>(null);
  const [isPurchasing, setIsPurchasing] = React.useState(false);
  const [purchaseSuccessMessage, setPurchaseSuccessMessage] = React.useState<string | null>(null);
  const [purchaseErrorMessage, setPurchaseErrorMessage] = React.useState<string | null>(null);

  const [showEarnGuide, setShowEarnGuide] = React.useState(false);
  const [showHistoryModal, setShowHistoryModal] = React.useState(false);
  const [historyList, setHistoryList] = React.useState<CoinTransaction[]>([]);
  const [historyLoading, setHistoryLoading] = React.useState(false);
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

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

  const handleClaimSocial = async (ch: (typeof SOCIAL_CHANNELS)[number]) => {
    if (typeof window !== 'undefined') {
      window.open(ch.href, '_blank', 'noopener,noreferrer');
    }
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
          : prev
      );
      setSocialToast(res.message);
      setTimeout(() => setSocialToast(null), 3500);
    } catch {
      // ignore
    } finally {
      setClaimingSocial(null);
    }
  };

  const handlePurchase = async () => {
    if (!purchasingItem) return;
    setIsPurchasing(true);
    setPurchaseErrorMessage(null);
    try {
      const res = await api.purchaseStoreItem(purchasingItem.id);
      setPurchaseSuccessMessage(res.message);
      setUserCoins((prev) => (prev ? { ...prev, coins: res.remainingCoins } : null));
      setInventory((prev) => [res.inventoryItem, ...prev]);

      if (purchasingItem.category === 'COSMETIC' && purchasingItem.actionKey) {
        setUserCoins((prev) =>
          prev ? { ...prev, avatarFrame: purchasingItem.actionKey || null } : null
        );
        updateUser({ avatarFrame: purchasingItem.actionKey });
      }

      setTimeout(() => {
        setPurchasingItem(null);
        setPurchaseSuccessMessage(null);
      }, 1500);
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
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Xatolik');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2000);
  };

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
      default:
        return <Sparkles className="h-5 w-5" />;
    }
  };

  const getCategoryColor = (cat: StoreCategory) => {
    switch (cat) {
      case 'DISCOUNT':
        return 'from-emerald-500/20 to-teal-500/20 text-emerald-500 border-emerald-500/30';
      case 'POWERUP':
        return 'from-amber-500/20 to-orange-500/20 text-amber-500 border-amber-500/30';
      case 'AI_PERK':
        return 'from-blue-500/20 to-indigo-500/20 text-blue-500 border-blue-500/30';
      case 'COSMETIC':
        return 'from-purple-500/20 to-pink-500/20 text-purple-500 border-purple-500/30';
      default:
        return 'from-primary/20 to-primary/10 text-primary border-primary/30';
    }
  };

  const streakDays = userCoins?.streakDays ?? 0;
  const currentCycleDay = streakDays > 0 ? ((streakDays - 1) % 7) + 1 : 0;
  const claimedSocials = userCoins?.claimedSocials || [];

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      {socialToast && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{socialToast}</span>
        </div>
      )}

      {/* 1. COMPACT WALLET + DAILY LADDER + SOCIAL COINS */}
      <div className="relative overflow-hidden rounded-[28px] border border-border border-b-[4px] bg-card p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--torii-soft)] px-3 py-1 text-[11px] font-extrabold text-[var(--torii)]">
              <Coins className="h-3.5 w-3.5" />
              <span>Minna Coin</span>
            </span>
            <h1 className="headline text-2xl sm:text-3xl font-extrabold text-foreground">
              Tangalar & Doʻkon
            </h1>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🪙</span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Balans</p>
                <p className="headline text-2xl font-black text-amber-500 leading-none">
                  {userCoins?.coins ?? 0}
                </p>
              </div>
            </div>
            <div className="h-8 w-px bg-border" />
            <div className="flex flex-col gap-1 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setShowEarnGuide(true)}
                className="text-[var(--torii)] hover:underline cursor-pointer flex items-center gap-1"
              >
                <HelpCircle className="h-3 w-3" />
                <span>Qanday yigʻiladi?</span>
              </button>
              <button
                type="button"
                onClick={loadHistory}
                className="text-muted-foreground hover:text-foreground cursor-pointer flex items-center gap-1"
              >
                <History className="h-3 w-3" />
                <span>Tarix</span>
              </button>
            </div>
          </div>
        </div>

        {/* Daily Login Ladder + Social Rewards */}
        <div className="grid gap-4 lg:grid-cols-2 pt-3 border-t border-border/60">
          {/* Daily 7-day escalating ladder */}
          <div className="rounded-2xl border border-border/70 bg-secondary/30 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-foreground flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-[var(--torii)]" />
                Kunlik kirish bonusi
              </span>
              <span className="text-[11px] font-bold text-muted-foreground">
                Streak: <strong className="text-foreground">{streakDays} kun</strong>
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {DAILY_LADDER.map((amt, idx) => {
                const day = idx + 1;
                const done = day <= currentCycleDay;
                const isNext = day === currentCycleDay + 1 || (currentCycleDay === 0 && day === 1);
                return (
                  <div
                    key={day}
                    className={`rounded-xl py-2 px-1 text-center border transition-all ${
                      done
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : isNext
                        ? 'border-[var(--torii)] bg-[var(--torii-soft)] text-[var(--torii)]'
                        : 'border-border/60 bg-card text-muted-foreground'
                    }`}
                  >
                    <p className="text-[9px] font-bold">{day}-kun</p>
                    <p className="text-xs font-black mt-0.5">+{amt}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Social channels (+20 coin each) */}
          <div className="rounded-2xl border border-border/70 bg-secondary/30 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-foreground">
                Kanallarga qoʻshiling
              </span>
              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-500">
                +20 🪙 har biri
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {SOCIAL_CHANNELS.map((ch) => {
                const isClaimed = claimedSocials.includes(ch.id);
                const isBusy = claimingSocial === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleClaimSocial(ch)}
                    className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      isClaimed
                        ? 'border-emerald-500/30 bg-emerald-500/10'
                        : 'border-border bg-card hover:border-[var(--torii)]/50 hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded-md border ${ch.badgeBg}`}>
                        {ch.name}
                      </span>
                      <ExternalLink className="h-3 w-3 text-muted-foreground shrink-0" />
                    </div>
                    <p className="mt-2 text-[11px] font-extrabold">
                      {isBusy ? (
                        <span className="text-muted-foreground">...</span>
                      ) : isClaimed ? (
                        <span className="text-emerald-500">Olindi ✓</span>
                      ) : (
                        <span className="text-amber-500">+{ch.reward} 🪙</span>
                      )}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 2. CATEGORY TABS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'ALL', label: 'Barchasi' },
          { id: 'DISCOUNT', label: 'Chegirmalar' },
          { id: 'POWERUP', label: 'Kuchaytirgichlar' },
          { id: 'AI_PERK', label: 'AI & Test' },
          { id: 'COSMETIC', label: 'Ramkalar' },
          { id: 'INVENTORY', label: `Menda bor (${inventory.length})` },
        ].map((tab) => {
          const isActive = selectedTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedTab(tab.id)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[var(--torii)] text-white shadow-sm'
                  : 'border border-border bg-card hover:bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3. INVENTORY VIEW */}
      {selectedTab === 'INVENTORY' ? (
        inventory.length === 0 ? (
          <div className="p-10 text-center rounded-[28px] border border-dashed border-border bg-secondary/10 space-y-3">
            <ShoppingBag className="h-9 w-9 text-muted-foreground mx-auto" />
            <p className="text-sm font-bold text-foreground">Hali xaridlar yoʻq</p>
            <button
              type="button"
              onClick={() => setSelectedTab('ALL')}
              className="btn-3d btn-3d-torii px-5 py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              Doʻkonni ochish
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {inventory.map((inv) => {
              const isFrame = inv.item.category === 'COSMETIC';
              const isEquipped = isFrame && user?.avatarFrame === inv.item.actionKey;

              return (
                <div
                  key={inv.id}
                  className="rounded-[24px] border border-border border-b-[4px] bg-card p-5 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      {isFrame && inv.item.actionKey ? (
                        <div className="flex items-center gap-2">
                          <UserAvatar user={user} size="sm" frame={inv.item.actionKey} showFrame={true} />
                          {isEquipped && (
                            <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                              Faol
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className={`h-10 w-10 rounded-2xl bg-gradient-to-br flex items-center justify-center border ${getCategoryColor(inv.item.category)}`}>
                          {getItemIcon(inv.item.icon)}
                        </div>
                      )}
                      {inv.item.badge && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-secondary text-foreground">
                          {inv.item.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-foreground">{inv.item.title}</h3>

                    {inv.code && (
                      <div className="p-2.5 rounded-xl border border-border bg-secondary/30 flex items-center justify-between gap-2">
                        <p className="text-xs font-mono font-bold text-primary truncate">{inv.code}</p>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(inv.code!)}
                          className="h-7 px-2 rounded-lg bg-card border border-border text-[11px] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          {copiedCode === inv.code ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                          <span>{copiedCode === inv.code ? 'Nusxalandi' : 'Nusxa'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-border/50">
                    {isFrame ? (
                      <button
                        type="button"
                        onClick={() => handleEquipFrame(isEquipped ? null : inv.item.actionKey ?? null)}
                        className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer ${
                          isEquipped ? 'bg-secondary text-muted-foreground' : 'bg-[var(--torii)] text-white'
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
                          className="w-full py-2 rounded-xl text-xs font-bold bg-emerald-500 text-white cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Crown className="h-3.5 w-3.5" />
                          <span>Obunada qoʻllash</span>
                        </button>
                      )
                    ) : (
                      <span className="text-[11px] text-emerald-500 font-bold">Faol ✓</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* 4. STORE ITEMS GRID */
        <div>
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center space-y-3">
              <Loader2 className="h-7 w-7 animate-spin text-[var(--torii)]" />
              <p className="text-xs font-semibold text-muted-foreground">Yuklanmoqda...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-10 text-center rounded-[28px] border border-dashed border-border bg-secondary/10">
              <p className="text-sm font-bold text-foreground">Mahsulotlar topilmadi</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => {
                const userBalance = userCoins?.coins ?? 0;
                const canAfford = userBalance >= item.costCoins;
                const isOwned = inventory.some((inv) => inv.itemId === item.id);
                const isFrame = item.category === 'COSMETIC';

                return (
                  <div
                    key={item.id}
                    className="group rounded-[24px] border border-border border-b-[4px] bg-card p-5 shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        {isFrame && item.actionKey ? (
                          <UserAvatar user={user} size="md" frame={item.actionKey} showFrame={true} />
                        ) : (
                          <div className={`h-10 w-10 rounded-2xl bg-gradient-to-br flex items-center justify-center border ${getCategoryColor(item.category)}`}>
                            {getItemIcon(item.icon)}
                          </div>
                        )}
                        {item.badge && (
                          <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-[var(--torii-soft)] text-[var(--torii)]">
                            {item.badge}
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-foreground">{item.title}</h3>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-border/50 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">🪙</span>
                        <span className="text-base font-black text-amber-500">{item.costCoins}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setPurchasingItem(item);
                          setPurchaseErrorMessage(null);
                        }}
                        disabled={!canAfford && !isOwned}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          isOwned && isFrame
                            ? 'bg-secondary text-foreground'
                            : canAfford
                            ? 'btn-3d btn-3d-torii'
                            : 'bg-secondary/50 text-muted-foreground cursor-not-allowed opacity-60'
                        }`}
                      >
                        {isOwned && isFrame ? 'Olingan' : canAfford ? 'Olish' : 'Yetarli emas'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 5. PURCHASE MODAL */}
      {purchasingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-[28px] border border-border bg-card p-6 shadow-2xl space-y-4 text-center">
            <div className={`h-12 w-12 rounded-2xl mx-auto flex items-center justify-center border ${getCategoryColor(purchasingItem.category)}`}>
              {getItemIcon(purchasingItem.icon)}
            </div>

            <h3 className="text-base font-bold text-foreground">{purchasingItem.title}</h3>

            <div className="p-3 rounded-2xl bg-secondary/35 border border-border/50 space-y-1 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Narxi:</span>
                <span className="font-bold text-amber-500">{purchasingItem.costCoins} 🪙</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Qoldiq:</span>
                <span className="font-bold text-foreground">{(userCoins?.coins ?? 0) - purchasingItem.costCoins} 🪙</span>
              </div>
            </div>

            {purchaseErrorMessage && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-destructive/10 text-xs font-semibold text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{purchaseErrorMessage}</span>
              </div>
            )}

            {purchaseSuccessMessage && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-500/10 text-xs font-bold text-emerald-500">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{purchaseSuccessMessage}</span>
              </div>
            )}

            <div className="flex items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPurchasingItem(null)}
                disabled={isPurchasing}
                className="px-4 py-2 rounded-xl border border-border bg-card text-xs font-semibold cursor-pointer"
              >
                Bekor
              </button>
              <button
                type="button"
                onClick={handlePurchase}
                disabled={isPurchasing || !!purchaseSuccessMessage}
                className="btn-3d btn-3d-torii inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {isPurchasing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Tasdiqlash</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. HOW TO EARN COINS MODAL */}
      {showEarnGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-[28px] border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border/50">
              <h3 className="text-base font-bold text-foreground">🪙 Tanga yigʻish</h3>
              <button
                type="button"
                onClick={() => setShowEarnGuide(false)}
                className="h-8 w-8 rounded-xl border border-border bg-secondary/40 flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-secondary/30">
                <span className="font-bold text-foreground">🔥 Kunlik kirish (1→7 kun)</span>
                <span className="font-black text-amber-500">+5 → +35 🪙</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-secondary/30">
                <span className="font-bold text-foreground">📢 Telegram / YouTube / Instagram</span>
                <span className="font-black text-amber-500">+20 🪙 har biri</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-secondary/30">
                <span className="font-bold text-foreground">📖 Darsni yakunlash</span>
                <span className="font-black text-amber-500">+10 🪙</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-secondary/30">
                <span className="font-bold text-foreground">🎯 JLPT Mock Test</span>
                <span className="font-black text-amber-500">+50 / +80 🪙</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-secondary/30">
                <span className="font-bold text-foreground">🎁 30 kunlik streak bonusi</span>
                <span className="font-black text-amber-500">+150 🪙</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowEarnGuide(false)}
              className="btn-3d btn-3d-torii w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
            >
              Tushunarli
            </button>
          </div>
        </div>
      )}

      {/* 7. COIN TRANSACTION HISTORY MODAL */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-[28px] border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border/50">
              <h3 className="text-base font-bold text-foreground">Tangalar tarixi</h3>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="h-8 w-8 rounded-xl border border-border bg-secondary/40 flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {historyLoading ? (
              <div className="py-10 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--torii)]" />
              </div>
            ) : historyList.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">Hali tranzaksiyalar yoʻq</p>
            ) : (
              <div className="space-y-2 max-h-[55vh] overflow-y-auto pr-1">
                {historyList.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 rounded-2xl bg-secondary/25 text-xs">
                    <div className="min-w-0 pr-2">
                      <p className="font-semibold text-foreground truncate">{tx.description}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {new Date(tx.createdAt).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                    <span className={`font-black shrink-0 ${tx.amount > 0 ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {tx.amount > 0 ? `+${tx.amount}` : tx.amount} 🪙
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
