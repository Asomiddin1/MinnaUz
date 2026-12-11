'use client';

import * as React from 'react';
import {
  Shield,
  Zap,
  RotateCcw,
  Crown,
  Sparkles,
  Bot,
  FileCheck2,
  BarChart3,
  Ticket,
} from 'lucide-react';
import type { StoreItem } from '@/lib/api';
import { UserAvatar, type UserAvatarProps } from '@/components/shared/user-avatar';

/**
 * 120px visual-first product illustration area (lazy-loaded).
 */
export function StoreProductIllustration({
  item,
  user,
}: {
  item: StoreItem;
  user: UserAvatarProps['user'];
}) {
  const actionKey = item.actionKey || '';

  if (item.category === 'COSMETIC' && actionKey) {
    return (
      <div className="relative h-[120px] w-full overflow-hidden rounded-xl border border-white/[0.06] bg-gradient-to-br from-[#F5B942]/12 via-[#151D2E] to-[#FF5A1F]/10 flex items-center justify-center">
        <div className="transition-transform duration-300 group-hover:scale-105">
          <UserAvatar user={user} size="lg" frame={actionKey} showFrame={true} />
        </div>
      </div>
    );
  }

  if (item.category === 'DISCOUNT') {
    const pct = item.discountPercent ?? 10;
    const isSuper = pct >= 50;
    return (
      <div
        className={`relative h-[120px] w-full overflow-hidden rounded-xl border border-white/[0.06] flex items-center justify-center ${
          isSuper
            ? 'bg-gradient-to-br from-[#F5B942]/18 via-[#151D2E] to-[#FF5A1F]/16'
            : 'bg-gradient-to-br from-[#22C55E]/15 via-[#151D2E] to-emerald-900/20'
        }`}
      >
        <div className="relative flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
          {isSuper ? (
            <Crown className="h-16 w-16 text-[#F5B942]/25 stroke-[1.5]" />
          ) : (
            <Ticket className="h-16 w-16 text-[#22C55E]/25 stroke-[1.5]" />
          )}
          <span
            className={`absolute inset-0 flex items-center justify-center text-3xl font-black tracking-tight tabular-nums ${
              isSuper ? 'text-[#F5B942]' : 'text-[#22C55E]'
            }`}
          >
            −{pct}%
          </span>
        </div>
      </div>
    );
  }

  // POWERUP & AI_PERK visual emblems
  let tintBg = 'from-[#FF5A1F]/16 via-[#151D2E] to-amber-500/10';
  let emblem: React.ReactNode = <Sparkles className="h-12 w-12 text-[#FF5A1F]" />;
  let overlayLabel: string | null = null;

  if (actionKey === 'STREAK_FREEZE') {
    tintBg = 'from-sky-500/18 via-[#151D2E] to-cyan-500/10';
    emblem = <Shield className="h-12 w-12 text-sky-400" />;
  } else if (actionKey === 'DOUBLE_COINS_24H') {
    tintBg = 'from-[#F5B942]/20 via-[#151D2E] to-[#FF5A1F]/12';
    emblem = <Zap className="h-12 w-12 text-[#F5B942]" />;
    overlayLabel = '2×';
  } else if (actionKey === 'STREAK_REPAIR') {
    tintBg = 'from-rose-500/16 via-[#151D2E] to-[#FF5A1F]/10';
    emblem = <RotateCcw className="h-12 w-12 text-rose-400" />;
  } else if (actionKey === 'PRO_TRIAL_3D' || actionKey === 'PRO_TRIAL_7D') {
    tintBg = 'from-[#F5B942]/18 via-[#151D2E] to-[#FF5A1F]/15';
    emblem = <Crown className="h-12 w-12 text-[#F5B942]" />;
    overlayLabel = item.durationDays ? `${item.durationDays}d` : 'PRO';
  } else if (actionKey === 'AI_ERROR_REPORT') {
    tintBg = 'from-indigo-500/18 via-[#151D2E] to-sky-500/10';
    emblem = <BarChart3 className="h-12 w-12 text-indigo-400" />;
  } else if (actionKey === 'VIP_MOCK_TICKET') {
    tintBg = 'from-sky-500/18 via-[#151D2E] to-indigo-500/12';
    emblem = <FileCheck2 className="h-12 w-12 text-sky-400" />;
  } else if (actionKey === 'AI_KAIWA_WEEK') {
    tintBg = 'from-purple-500/18 via-[#151D2E] to-sky-500/10';
    emblem = <Bot className="h-12 w-12 text-purple-400" />;
  }

  return (
    <div
      className={`relative h-[120px] w-full overflow-hidden rounded-xl border border-white/[0.06] bg-gradient-to-br ${tintBg} flex items-center justify-center`}
    >
      <div className="relative flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
        {emblem}
        {overlayLabel && (
          <span className="ml-1.5 text-xl font-black text-[#F1F5F9] tracking-tight">
            {overlayLabel}
          </span>
        )}
      </div>
    </div>
  );
}
