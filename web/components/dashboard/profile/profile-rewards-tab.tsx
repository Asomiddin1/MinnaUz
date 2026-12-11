'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowDownLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { CoinIcon } from '@/components/shared/coin-icon';
import { ProfileFramesCard } from './profile-frames-card';
import type { CoinTransaction, UserCoinsState } from '@/lib/api';

interface ProfileRewardsTabProps {
  lang: string;
  coinsState: UserCoinsState | null;
  coinHistory: CoinTransaction[];
}

export function ProfileRewardsTab({
  lang,
  coinsState,
  coinHistory,
}: ProfileRewardsTabProps) {
  const recentHistory = coinHistory.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Avatar Frames Card */}
      <ProfileFramesCard />

      {/* Coins Balance & Recent History */}
      <div className="rounded-3xl border border-border/70 bg-card p-6 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
              <CoinIcon size={22} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-foreground">
                Tangalar tarixi
              </h3>
              <p className="text-xs text-muted-foreground">
                Joriy balans: <span className="font-bold text-foreground tabular-nums">{coinsState?.coins ?? 0}</span> tanga · Streak: {coinsState?.streakDays ?? 0} kun
              </p>
            </div>
          </div>

          <Link
            href={`/${lang}/dashboard?tab=store`}
            className="inline-flex items-center gap-2 rounded-xl bg-secondary/60 hover:bg-secondary border border-border/70 px-4 py-2 text-xs font-semibold text-foreground transition-colors self-start sm:self-auto"
          >
            <span>Doʻkonga oʻtish</span>
            <ArrowRight className="h-3.5 w-3.5 text-primary" />
          </Link>
        </div>

        {recentHistory.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/70 bg-secondary/20 p-6 text-center text-xs text-muted-foreground">
            Hali tanga amallari mavjud emas. Darslarni yakunlab yoki kunlik bonus olib tanga yigʻing!
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {recentHistory.map((tx) => {
              const isPositive = tx.amount >= 0;
              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border/50 bg-secondary/25 px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isPositive
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : 'bg-primary/10 text-primary'
                      }`}
                    >
                      {isPositive ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">
                        {tx.description}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold tabular-nums shrink-0 ${
                      isPositive ? 'text-emerald-500' : 'text-primary'
                    }`}
                  >
                    {isPositive ? `+${tx.amount}` : tx.amount}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
