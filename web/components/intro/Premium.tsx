'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, CheckCircle2, Crown, Gift, Send, ShieldCheck } from 'lucide-react'
import { Reveal } from './primitives'
import { useLang } from '../../lib/i18n'
import { useAuth } from '../../lib/auth-context'
import { api, type SubscriptionPlanItem } from '../../lib/api'
import {
  buildProTelegramUrl,
  PRO_TELEGRAM_BASE_URL,
  PRO_TELEGRAM_USERNAME,
} from '../../lib/subscription-contact'

// Oylik tarifning roʻyxat narxi. Sahifada 199 000 soʻm ustidan chizilib,
// 50% chegirma bilan 99 000 soʻm koʻrsatiladi.
const MONTHLY_LIST_PRICE = 199000

export default function Premium() {
  const { t, lang } = useLang()
  const { isAuthenticated, user } = useAuth()
  const [livePlans, setLivePlans] = useState<SubscriptionPlanItem[]>([])

  useEffect(() => {
    let active = true
    api
      .getSubscriptionPlans()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setLivePlans(data)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const p = t.landing.pricing
  const freeTarget = isAuthenticated ? `/${lang}/dashboard` : `/${lang}/auth/login`

  const monthlyLive = livePlans.find((item) => item.tier === 'MONTHLY')
  const annualLive = livePlans.find((item) => item.tier === 'ANNUAL')

  const formatPrice = (uzs: number) => {
    const suffix = lang === 'ru' ? ' сум' : lang === 'en' ? ' UZS' : lang === 'ja' ? ' スム' : ' soʻm'
    return `${uzs.toLocaleString('ru-RU').replace(/,/g, ' ')}${suffix}`
  }

  const monthlyName =
    lang === 'ru'
      ? monthlyLive?.nameRu || p.plans.monthly.title
      : lang === 'uz'
        ? monthlyLive?.name || p.plans.monthly.title
        : p.plans.monthly.title
  const monthlyPrice = monthlyLive ? formatPrice(monthlyLive.priceUzs) : p.plans.monthly.price
  const monthlyFeatures =
    lang === 'uz' && Array.isArray(monthlyLive?.features) && monthlyLive.features.length > 0
      ? (monthlyLive.features as string[])
      : p.plans.monthly.features

  const annualName =
    lang === 'ru'
      ? annualLive?.nameRu || p.plans.annual.title
      : lang === 'uz'
        ? annualLive?.name || p.plans.annual.title
        : p.plans.annual.title
  const annualPrice = annualLive ? formatPrice(annualLive.priceUzs) : p.plans.annual.price
  const annualFeatures =
    lang === 'uz' && Array.isArray(annualLive?.features) && annualLive.features.length > 0
      ? (annualLive.features as string[])
      : p.plans.annual.features
  const annualTag = annualLive?.tag && lang === 'uz' ? annualLive.tag : p.popularTag

  return (
    <section id="pricing" className="border-t border-border py-20 sm:py-28 scroll-mt-20">
      <div className="mx-auto max-w-[1140px] px-5">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 border border-amber-500/25 px-3.5 py-1 text-xs font-bold text-amber-600 dark:text-amber-400">
              <Crown className="h-3.5 w-3.5" />
              <span>MinnaUz Pro</span>
            </div>
            <h2 className="headline mt-3 text-[clamp(2rem,4.2vw,3rem)] font-extrabold text-foreground">
              {p.heading}
            </h2>
            <p className="mt-2.5 text-[15px] sm:text-[16.5px] text-muted-foreground">
              {p.sub}
            </p>
          </div>
        </Reveal>

        {/* 3 Pricing Cards — exact sync with Dashboard PremiumTab */}
        <div className="mt-12 grid gap-6 md:grid-cols-3 items-stretch">
          {/* 1. Bepul (Free) */}
          <Reveal delay={40}>
            <div className="flex h-full flex-col justify-between rounded-[28px] border border-border border-b-[5px] bg-card p-6 sm:p-8 shadow-xs">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-[19px] font-bold text-foreground">{p.plans.free.title}</h3>
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-secondary text-muted-foreground">
                    <BookOpen className="h-4 w-4" />
                  </span>
                </div>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="headline text-[32px] sm:text-[36px] font-black text-foreground">
                    {p.plans.free.price}
                  </span>
                  <span className="text-[13px] font-medium text-muted-foreground">
                    {p.plans.free.period}
                  </span>
                </div>

                <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
                  {p.plans.free.desc}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-border/60 pt-5">
                  {p.plans.free.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-[13px] text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-muted-foreground/70 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-5 border-t border-border/60">
                <Link
                  href={freeTarget}
                  className="btn-3d flex w-full items-center justify-center gap-2 rounded-2xl border border-border border-b-[4px] bg-secondary px-5 py-3.5 text-[14px] font-bold text-foreground hover:bg-secondary/80"
                >
                  <span>{p.plans.free.cta}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* 2. Oylik Pro */}
          <Reveal delay={90}>
            <div className="flex h-full flex-col justify-between rounded-[28px] border border-[var(--torii)]/35 border-b-[5px] bg-card p-6 sm:p-8 shadow-sm">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-[19px] font-bold text-foreground">{monthlyName}</h3>
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--torii-soft)] text-[var(--torii)]">
                    <Crown className="h-4 w-4" />
                  </span>
                </div>

                {(!monthlyLive || monthlyLive.priceUzs < MONTHLY_LIST_PRICE) && (
                  <div className="mt-5 flex items-center gap-2">
                    <span className="text-[14px] font-semibold text-muted-foreground line-through">
                      {formatPrice(MONTHLY_LIST_PRICE)}
                    </span>
                    <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">
                      -50%
                    </span>
                  </div>
                )}

                <div className={`${!monthlyLive || monthlyLive.priceUzs < MONTHLY_LIST_PRICE ? 'mt-1' : 'mt-5'} flex items-baseline gap-1.5`}>
                  <span className="headline text-[32px] sm:text-[36px] font-black text-foreground">
                    {monthlyPrice}
                  </span>
                  <span className="text-[13px] font-medium text-muted-foreground">
                    {p.plans.monthly.period}
                  </span>
                </div>

                <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
                  {p.plans.monthly.desc}
                </p>

                <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 p-2.5 text-[12px] font-semibold text-amber-700 dark:text-amber-400">
                  <Gift className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{p.giftLabel}</span>
                </div>

                <ul className="mt-5 space-y-2.5 border-t border-border/60 pt-5">
                  {monthlyFeatures.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-[13px] text-foreground">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--duo-green)] mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-5 border-t border-border/60">
                <a
                  href={buildProTelegramUrl({
                    planName: monthlyName,
                    priceText: monthlyPrice,
                    userEmail: user?.email,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-3d btn-3d-torii flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[14px] font-bold"
                >
                  <Send className="h-4 w-4" />
                  <span>{p.plans.monthly.cta}</span>
                </a>
              </div>
            </div>
          </Reveal>

          {/* 3. Ustoz bilan oʻrganish (Popular — matches Dashboard Gold/VIP styling) */}
          <Reveal delay={140}>
            <div className="relative flex h-full flex-col justify-between rounded-[28px] border-2 border-[var(--duo-gold)] border-b-[6px] bg-gradient-to-b from-card via-card to-amber-500/5 p-6 sm:p-8 shadow-lg">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[var(--duo-gold)] px-3.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#141926] shadow-xs">
                {annualTag}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-[19px] font-bold text-foreground">{annualName}</h3>
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-[var(--duo-gold)]">
                    <Crown className="h-4 w-4" />
                  </span>
                </div>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="headline text-[32px] sm:text-[36px] font-black text-foreground">
                    {annualPrice}
                  </span>
                  <span className="text-[13px] font-medium text-muted-foreground">
                    {p.plans.annual.period}
                  </span>
                </div>

                <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
                  {p.plans.annual.desc}
                </p>

                <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/12 p-2.5 text-[12px] font-semibold text-amber-700 dark:text-amber-400">
                  <Gift className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{p.giftLabel}</span>
                </div>

                <ul className="mt-5 space-y-2.5 border-t border-border/60 pt-5">
                  {annualFeatures.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-[13px] text-foreground">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--duo-green)] mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-5 border-t border-border/60">
                <a
                  href={buildProTelegramUrl({
                    planName: annualName,
                    priceText: annualPrice,
                    userEmail: user?.email,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-3d btn-3d-gold flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[14px] font-extrabold"
                >
                  <Send className="h-4 w-4" />
                  <span>{p.plans.annual.cta}</span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Comparison Table */}
        <Reveal delay={160}>
          <div className="mt-12 overflow-hidden rounded-[24px] border border-border bg-card shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left">
                <thead>
                  <tr className="border-b border-border bg-secondary/40 text-[13px] font-bold">
                    {p.tableHeaders.map((head, idx) => (
                      <th
                        key={head}
                        className={`px-6 py-4 ${
                          idx === 0
                            ? 'text-foreground'
                            : idx === 2
                              ? 'text-center text-[var(--torii)]'
                              : idx === 3
                                ? 'text-center text-amber-600 dark:text-[var(--duo-gold)]'
                                : 'text-center text-muted-foreground'
                        }`}
                      >
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {p.rows.map((row) => (
                    <tr key={row[0]} className="border-t border-border/70 text-[14px]">
                      <td className="px-6 py-3.5 font-medium text-foreground">{row[0]}</td>
                      {row.slice(1).map((cell, cIdx) => (
                        <td key={cIdx} className="px-6 py-3.5 text-center font-semibold">
                          {cell === '✓' ? (
                            <span className="text-[var(--duo-green)] font-black">✓</span>
                          ) : cell === '—' ? (
                            <span className="text-muted-foreground/50">—</span>
                          ) : (
                            <span className="text-foreground">{cell}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[12.5px] font-medium text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-[var(--duo-green)]" />
            <span>{p.payments}</span>
            <a
              href={PRO_TELEGRAM_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[var(--torii)] hover:underline"
            >
              @{PRO_TELEGRAM_USERNAME}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
