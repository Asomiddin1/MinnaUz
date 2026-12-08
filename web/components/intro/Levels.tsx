'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, Clock, Sparkles } from 'lucide-react'
import { Reveal } from './primitives'
import { useLang } from '../../lib/i18n'
import { useAuth } from '../../lib/auth-context'

const LEVEL_DATA = [
  { id: 'N5', kana: '初級', kanji: 103, words: 800, hours: 350, heightClass: 'h-24 sm:h-28', status: 'ready' as const },
  { id: 'N4', kana: '初中級', kanji: 300, words: 1500, hours: 550, heightClass: 'h-32 sm:h-36', status: 'ready' as const },
  { id: 'N3', kana: '中級', kanji: 650, words: 3750, hours: 900, heightClass: 'h-40 sm:h-44', status: 'ready' as const },
  { id: 'N2', kana: '中上級', kanji: 1000, words: 6000, hours: 1600, heightClass: 'h-48 sm:h-52', status: 'grammar' as const },
  { id: 'N1', kana: '上級', kanji: 2000, words: 10000, hours: 3000, heightClass: 'h-56 sm:h-64', status: 'soon' as const },
]

export default function Levels() {
  const { t, lang } = useLang()
  const { isAuthenticated } = useAuth()
  const [active, setActive] = useState(0)
  const level = LEVEL_DATA[active]
  const copy = t.levels.items[active]
  const lCopy = t.landing.levels

  const targetHref = isAuthenticated ? `/${lang}/dashboard/courses` : `/${lang}/auth/login`

  const getStatusLabel = (status: 'ready' | 'grammar' | 'soon') => {
    if (status === 'ready') return lCopy.readyLabel
    if (status === 'grammar') return lCopy.grammarLabel
    return lCopy.soonLabel
  }

  return (
    <section id="levels" className="relative border-t border-border py-20 sm:py-28">
      <div className="mx-auto max-w-[1160px] px-5">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="headline text-[clamp(2rem,4.4vw,3.1rem)] font-extrabold text-foreground">
              {lCopy.heading}
            </h2>
            <p className="mt-3 text-[15.5px] sm:text-[17px] text-muted-foreground">
              {lCopy.sub}
            </p>
          </div>
        </Reveal>

        {/* 3D Stepped Staircase Podium (matching 3D variant.pdf Page 1) */}
        <Reveal delay={100}>
          <div className="mt-14 flex items-end justify-center gap-3 sm:gap-5 px-2 pt-8">
            {LEVEL_DATA.map((item, idx) => {
              const isSelected = idx === active
              const isHighlighted = isSelected

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-pressed={isSelected}
                  className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-none"
                >
                  {/* 3D Isometric Top Cap */}
                  <div
                    className={`relative w-16 sm:w-24 md:w-28 rounded-t-xl transition-all duration-300 ${
                      item.heightClass
                    } ${
                      isHighlighted
                        ? '-translate-y-2 shadow-[0_20px_50px_-10px_color-mix(in_srgb,var(--torii)_60%,transparent)]'
                        : 'hover:-translate-y-1 shadow-lg'
                    }`}
                    style={{
                      background: isHighlighted
                        ? 'linear-gradient(155deg, #ff6c45 0%, var(--torii) 55%, var(--torii-shadow) 100%)'
                        : 'linear-gradient(155deg, #27314f 0%, #1b2238 65%, #121728 100%)',
                      boxShadow: isHighlighted
                        ? 'inset 0 2px 0 rgba(255,255,255,0.35), 8px 10px 0 rgba(0,0,0,0.22)'
                        : 'inset 0 1px 0 rgba(255,255,255,0.12), 8px 10px 0 rgba(15,23,42,0.16)',
                    }}
                  >
                    {/* Subtle Top Highlight Bevel */}
                    <div
                      className="h-3 w-full rounded-t-xl opacity-35"
                      style={{
                        background: isHighlighted
                          ? 'linear-gradient(90deg, rgba(255,255,255,0.6), transparent)'
                          : 'linear-gradient(90deg, rgba(255,255,255,0.25), transparent)',
                      }}
                    />

                    {/* Right 3D Side Facet */}
                    <div
                      aria-hidden
                      className="absolute top-1.5 -right-2 bottom-0 w-2 rounded-tr-sm opacity-80"
                      style={{
                        background: isHighlighted ? 'var(--torii-shadow)' : '#0f1424',
                        transform: 'skewY(-45deg)',
                        transformOrigin: 'top left',
                      }}
                    />

                    <div className="flex h-[calc(100%-12px)] flex-col items-center justify-start pt-3 sm:pt-4 px-1 text-center text-white">
                      <span className="headline text-[20px] sm:text-[26px] font-extrabold leading-none">
                        {item.id}
                      </span>
                      <span
                        className={`mt-1.5 text-[10px] sm:text-[11px] font-semibold leading-tight ${
                          isHighlighted ? 'text-white/95' : 'text-slate-300/80'
                        }`}
                      >
                        {getStatusLabel(item.status)}
                      </span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
          <p className="mt-6 text-center text-[12.5px] text-muted-foreground">
            {lCopy.activeNote}
          </p>
        </Reveal>

        {/* Interactive Level Detail Card */}
        <Reveal delay={140}>
          <div className="mt-10 grid gap-8 rounded-[28px] border border-border bg-card p-6 sm:p-10 shadow-sm lg:grid-cols-[1.35fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--torii-soft)] px-3 py-1 text-[12px] font-bold text-[var(--torii)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  JLPT {level.id} · {level.kana}
                </span>
                <span className="rounded-full bg-secondary px-3 py-1 text-[11.5px] font-semibold text-foreground">
                  {getStatusLabel(level.status)}
                </span>
              </div>
              <h3 className="headline mt-4 text-[clamp(1.6rem,3vw,2.3rem)] font-bold text-foreground">
                {copy.title}
              </h3>
              <p className="mt-3 max-w-[54ch] text-[15.5px] leading-relaxed text-muted-foreground">
                {copy.blurb}
              </p>
              <div className="mt-6">
                <Link
                  href={targetHref}
                  className="btn-3d btn-3d-torii inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-[14px] font-bold"
                >
                  <span>{lCopy.startBtn}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <dl className="grid content-center gap-3">
              {[
                { label: lCopy.kanjiLabel, val: level.kanji.toLocaleString(), icon: Sparkles, color: 'text-[var(--torii)] bg-[var(--torii-soft)]' },
                { label: lCopy.wordsLabel, val: level.words.toLocaleString(), icon: BookOpen, color: 'text-[#0071e3] bg-[#0071e3]/10' },
                { label: lCopy.hoursLabel, val: `≈ ${level.hours.toLocaleString()}`, icon: Clock, color: 'text-[#16a34a] bg-[#22c55e]/10' },
              ].map((stat) => {
                const Icon = stat.icon
                return (
                  <div
                    key={stat.label}
                    className="flex items-center justify-between rounded-2xl border border-border bg-secondary/40 px-5 py-4"
                  >
                    <dt className="flex items-center gap-3 text-[13px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <span className={`grid h-8 w-8 place-items-center rounded-xl ${stat.color}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      {stat.label}
                    </dt>
                    <dd className="headline text-[22px] font-extrabold text-foreground tabular-nums">
                      {stat.val}
                    </dd>
                  </div>
                )
              })}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
