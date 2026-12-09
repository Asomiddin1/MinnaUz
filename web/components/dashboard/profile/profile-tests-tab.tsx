'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  HelpCircle,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import type { JlptTestStats, JlptUserTestHistoryItem } from '@/lib/api';

interface ProfileTestsTabProps {
  lang: string;
  testStats: JlptTestStats | null;
  testHistory: JlptUserTestHistoryItem[];
}

export function ProfileTestsTab({
  lang,
  testStats,
  testHistory,
}: ProfileTestsTabProps) {
  const kpis = [
    {
      label: 'Yechilgan testlar',
      value: testStats?.totalTestsTaken ?? 0,
      icon: ClipboardCheck,
      tone: 'text-primary bg-primary/10',
    },
    {
      label: 'Muvaffaqiyatli',
      value: testStats?.passedCount ?? 0,
      icon: Award,
      tone: 'text-emerald-500 bg-emerald-500/10',
    },
    {
      label: 'Oʻrtacha ball',
      value: `${testStats?.avgPercentage ?? 0}%`,
      icon: TrendingUp,
      tone: 'text-amber-500 bg-amber-500/10',
    },
    {
      label: 'Jami savollar',
      value: testStats?.totalQuestionsAnswered ?? 0,
      icon: HelpCircle,
      tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/10',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-border/70 bg-card p-4 flex items-center gap-3.5 shadow-xs"
            >
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}>
                <Icon className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted-foreground truncate">
                  {item.label}
                </p>
                <p className="text-lg sm:text-xl font-bold tabular-nums text-foreground">
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Test Results Grid */}
      {testHistory.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/70 bg-card p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-foreground">
            Hali birorta ham JLPT testi yechilmagan
          </p>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Bilimingizni tekshirish va natijalarni bu yerda kuzatish uchun JLPT testlar boʻlimiga oʻting.
          </p>
          <Link
            href={`/${lang}/dashboard/tests`}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <span>Testlarni koʻrish</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">
              Oxirgi test natijalari
            </h3>
            <Link
              href={`/${lang}/dashboard/tests`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>Barcha testlar</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {testHistory.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-border/70 bg-card p-4 space-y-3 shadow-xs hover:border-border transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-[10px] font-bold text-foreground">
                      JLPT {item.level}
                    </span>
                    <h4 className="text-sm font-bold text-foreground line-clamp-1">
                      {item.testTitle}
                    </h4>
                  </div>

                  {item.isPassed ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-500 shrink-0">
                      <CheckCircle2 className="h-3 w-3" />
                      Oʻtildi
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 border border-destructive/20 px-2 py-0.5 text-[10px] font-bold text-destructive shrink-0">
                      <XCircle className="h-3 w-3" />
                      Qayta urinish
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      Ball: {item.score} / {item.totalScore}
                    </span>
                    <span className="font-bold tabular-nums text-foreground">
                      {item.percentage}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        item.isPassed ? 'bg-emerald-500' : 'bg-primary'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, item.percentage))}%` }}
                    />
                  </div>
                </div>

                <p className="text-[11px] text-muted-foreground">
                  {new Date(item.completedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
