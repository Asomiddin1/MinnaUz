'use client'

import { useState } from 'react'
import Link from 'next/link'
import { GraduationCap, Send, X } from 'lucide-react'
import { Reveal } from './primitives'
import { useLang } from '../../lib/i18n'
import { useAuth } from '../../lib/auth-context'

export default function Premium() {
  const { t, lang } = useLang()
  const { isAuthenticated } = useAuth()
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly')
  const [mentorOpen, setMentorOpen] = useState(false)

  const p = t.landing.pricing
  const freeTarget = isAuthenticated ? `/${lang}/dashboard` : `/${lang}/auth/login`
  const premiumTarget = isAuthenticated
    ? `/${lang}/dashboard/premium?plan=${billing}`
    : `/${lang}/auth/login`

  return (
    <section id="pricing" className="border-t border-border py-20 sm:py-28 scroll-mt-20">
      <div className="mx-auto max-w-[1120px] px-5">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="headline text-[clamp(2rem,4.4vw,3.1rem)] font-extrabold text-foreground">
              {p.heading}
            </h2>
            <p className="mt-3 text-[15px] sm:text-[16.5px] text-muted-foreground">
              {p.sub}
            </p>

            {/* Billing Cycle Switcher */}
            <div className="mt-6 inline-flex items-center rounded-2xl border border-border bg-card p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`rounded-xl px-4 py-2 text-[13px] font-bold transition-all cursor-pointer ${
                  billing === 'monthly'
                    ? 'bg-[var(--torii)] text-white shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {p.monthly}
              </button>
              <button
                type="button"
                onClick={() => setBilling('yearly')}
                className={`rounded-xl px-4 py-2 text-[13px] font-bold transition-all cursor-pointer ${
                  billing === 'yearly'
                    ? 'bg-[var(--torii)] text-white shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {p.yearly}
              </button>
            </div>
          </div>
        </Reveal>

        {/* 3 Pricing Cards (from 3D variant.pdf Page 4) */}
        <div className="mt-12 grid gap-6 md:grid-cols-3 items-stretch">
          {/* 1. Bepul */}
          <Reveal delay={40}>
            <div className="flex h-full flex-col justify-between rounded-[28px] border border-border border-b-[5px] bg-card p-7 shadow-sm">
              <div>
                <p className="text-[14px] font-bold text-muted-foreground">{p.plans.free.title}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="headline text-[34px] font-black text-foreground">
                    {p.plans.free.price}
                  </span>
                </div>
                <p className="mt-4 text-[14.5px] leading-relaxed text-muted-foreground">
                  {p.plans.free.desc}
                </p>
              </div>

              <div className="mt-8">
                <Link
                  href={freeTarget}
                  className="btn-3d flex w-full items-center justify-center rounded-2xl border border-border border-b-[4px] bg-secondary px-5 py-3.5 text-[14px] font-bold text-foreground hover:bg-secondary/80"
                >
                  {p.plans.free.cta}
                </Link>
              </div>
            </div>
          </Reveal>

          {/* 2. Premium (Highlighted Torii Vermilion Card) */}
          <Reveal delay={90}>
            <div
              className="flex h-full flex-col justify-between rounded-[28px] border-b-[6px] border-[var(--torii-shadow)] p-7 text-white shadow-[0_24px_60px_-18px_color-mix(in_srgb,var(--torii)_65%,transparent)] md:-translate-y-2"
              style={{
                background: 'linear-gradient(155deg, #f56338 0%, var(--torii) 60%, #d43712 100%)',
              }}
            >
              <div>
                <p className="text-[14px] font-bold text-white/90">{p.plans.premium.title}</p>
                <div className="mt-4 flex flex-wrap items-baseline gap-1.5">
                  <span className="headline text-[34px] font-black text-white">
                    {billing === 'monthly' ? p.plans.premium.monthlyPrice : p.plans.premium.yearlyPrice}
                  </span>
                  <span className="text-[13px] font-semibold text-white/85">
                    {billing === 'monthly' ? p.plans.premium.monthlyPeriod : p.plans.premium.yearlyPeriod}
                  </span>
                </div>
                <p className="mt-4 text-[14.5px] leading-relaxed text-white/90">
                  {p.plans.premium.desc}
                </p>
              </div>

              <div className="mt-8">
                <Link
                  href={premiumTarget}
                  className="btn-3d btn-3d-white flex w-full items-center justify-center rounded-2xl px-5 py-3.5 text-[14.5px] font-extrabold"
                >
                  {p.plans.premium.cta}
                </Link>
              </div>
            </div>
          </Reveal>

          {/* 3. Ustoz bilan (Gold Accent Card) */}
          <Reveal delay={140}>
            <div className="flex h-full flex-col justify-between rounded-[28px] border-2 border-[var(--duo-gold)] border-b-[6px] bg-card p-7 shadow-sm">
              <div>
                <p className="text-[14px] font-bold text-amber-600 dark:text-[var(--duo-gold)]">
                  {p.plans.mentor.title}
                </p>
                <div className="mt-4 flex flex-wrap items-baseline gap-1.5">
                  <span className="headline text-[32px] sm:text-[34px] font-black text-foreground">
                    {p.plans.mentor.price}
                  </span>
                  <span className="text-[13px] font-semibold text-muted-foreground">
                    {p.plans.mentor.period}
                  </span>
                </div>
                <p className="mt-4 text-[14.5px] leading-relaxed text-muted-foreground">
                  {p.plans.mentor.desc}
                </p>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setMentorOpen(true)}
                  className="btn-3d btn-3d-gold flex w-full items-center justify-center rounded-2xl px-5 py-3.5 text-[14.5px] font-extrabold cursor-pointer"
                >
                  {p.plans.mentor.cta}
                </button>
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
          <p className="mt-5 text-center text-[12.5px] font-medium text-muted-foreground">
            {p.payments}
          </p>
        </Reveal>
      </div>

      {/* Mentor Enrollment Modal */}
      {mentorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm animate-in fade-in"
          onClick={() => setMentorOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-[var(--duo-gold)]">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <h3 className="headline text-[19px] font-bold text-foreground">
                  {p.mentorModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMentorOpen(false)}
                aria-label={p.mentorModalClose}
                className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-[14.5px] leading-relaxed text-muted-foreground">
              {p.mentorModalBody}
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href="https://t.me/Mira1_08"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d btn-3d-gold flex-1 inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-[14px] font-extrabold"
              >
                <Send className="h-4 w-4" />
                <span>{p.mentorModalBtn}</span>
              </a>
              <button
                type="button"
                onClick={() => setMentorOpen(false)}
                className="rounded-2xl border border-border bg-secondary px-4 py-3 text-[14px] font-semibold text-foreground hover:bg-secondary/80 cursor-pointer"
              >
                {p.mentorModalClose}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
