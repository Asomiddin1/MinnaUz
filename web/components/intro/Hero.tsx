'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Flame, Play, Sparkles, Volume2 } from 'lucide-react'
import { Reveal } from './primitives'
import { useLang } from '../../lib/i18n'
import { useAuth } from '../../lib/auth-context'

const CUBE_FACES = [
  { char: '語', label: 'Til' },
  { char: '夢', label: 'Orzu' },
  { char: '本', label: 'Kitob' },
  { char: '学', label: 'Ilm' },
]

export default function Hero() {
  const { t, lang } = useLang()
  const { isAuthenticated, user } = useAuth()
  const [paused, setPaused] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const hero = t.landing.hero

  const authTarget = isAuthenticated
    ? user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'
      ? `/${lang}/admin`
      : `/${lang}/dashboard`
    : `/${lang}/auth/login`

  const speakGreeting = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance('ありがとう')
    utter.lang = 'ja-JP'
    utter.rate = 0.9
    setSpeaking(true)
    utter.onend = () => setSpeaking(false)
    utter.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utter)
  }

  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28">
      {/* Ambient Radial Light */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-0 h-[560px] w-[720px] opacity-65 dark:opacity-80"
        style={{
          background:
            'radial-gradient(circle at 60% 40%, color-mix(in srgb, var(--torii) 22%, transparent), transparent 62%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 -left-32 h-[420px] w-[420px] opacity-55"
        style={{
          background:
            'radial-gradient(circle at center, color-mix(in srgb, var(--duo-sky) 16%, transparent), transparent 65%)',
        }}
      />

      {/* Perspective 3D Grid Floor (inspired by 3D variant.pdf Page 1) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-52 overflow-hidden opacity-75"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 60%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 60%, transparent 100%)',
        }}
      >
        <div className="hero-perspective-grid mx-auto h-80 w-[140%] -ml-[20%]" />
      </div>

      <div className="relative mx-auto max-w-[1160px] px-5">
        <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
          {/* Left Column — Headline & Tactile CTAs */}
          <div>
            <Reveal>
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-jp text-[13px] font-semibold tracking-wide text-[var(--torii)]">
                  {hero.eyebrow}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--torii)]/25 bg-[var(--torii-soft)] px-3 py-1 text-[11.5px] font-bold text-[var(--torii)]">
                  <Sparkles className="h-3 w-3" />
                  {hero.badge}
                </span>
              </div>
            </Reveal>

            <Reveal delay={70}>
              <h1 className="headline mt-5 text-[clamp(2.6rem,5.4vw,4.35rem)] font-extrabold tracking-tight text-foreground">
                {hero.titleStart}
                <span className="text-[var(--torii)]">{hero.titleHighlight}</span>
                {hero.titleEnd}
              </h1>
            </Reveal>

            <Reveal delay={140}>
              <p className="mt-5 max-w-[46ch] text-[16.5px] sm:text-[18px] leading-relaxed text-muted-foreground">
                {hero.sub}
              </p>
            </Reveal>

            <Reveal delay={200}>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href={authTarget}
                  className="btn-3d btn-3d-torii inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-[15px] font-bold"
                >
                  <span>{hero.ctaPrimary}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href="#demo"
                  className="btn-3d inline-flex items-center gap-2 rounded-2xl border border-border border-b-[4px] bg-card px-6 py-3.5 text-[15px] font-bold text-foreground transition-colors hover:bg-secondary active:translate-y-[2px]"
                >
                  <Play className="h-4 w-4 fill-[var(--duo-sky)] text-[var(--duo-sky)]" />
                  <span>{hero.ctaSecondary}</span>
                </a>
              </div>
            </Reveal>

            {/* Englify + Duolingo style Trust Strip */}
            <Reveal delay={260}>
              <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-border/80 pt-6">
                {hero.trustItems.map((item, idx) => (
                  <div key={item} className="flex items-center gap-2 text-[12.5px] font-semibold text-muted-foreground">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor:
                          idx === 0
                            ? 'var(--duo-green)'
                            : idx === 1
                              ? 'var(--torii)'
                              : idx === 2
                                ? 'var(--duo-sky)'
                                : 'var(--duo-gold)',
                      }}
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Right Column — Interactive 3D Cube + Minna the Kitsune */}
          <Reveal delay={120}>
            <div className="relative mx-auto flex h-[420px] w-full max-w-[480px] items-center justify-center sm:h-[470px]">
              {/* Glowing Vermilion Sun / Orb */}
              <div
                aria-hidden
                className="absolute h-60 w-60 rounded-full blur-[2px] sm:h-72 sm:w-72"
                style={{
                  background:
                    'radial-gradient(circle at 38% 35%, #ff824d 0%, var(--torii) 45%, color-mix(in srgb, var(--torii) 12%, transparent) 78%)',
                  boxShadow: '0 0 90px -10px color-mix(in srgb, var(--torii) 55%, transparent)',
                }}
              />

              {/* Orbital Ring */}
              <div
                aria-hidden
                className="pointer-events-none absolute h-44 w-[320px] rounded-[100%] border border-foreground/15 dark:border-white/20 sm:w-[400px]"
                style={{ transform: 'rotateX(72deg) rotateZ(-8deg)' }}
              />

              {/* Main stage: 3D cube + Minna the kitsune */}
              <div className="relative z-10 flex items-end justify-center gap-0 sm:gap-3">
                {/* 3D Cube + Level Badge */}
                <div className="flex origin-bottom scale-[0.9] flex-col items-center gap-3 sm:scale-100">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    title="3D kubni to'xtatish / aylantirish"
                    className="perspective-1000 relative h-[136px] w-[136px] cursor-pointer focus-visible:outline-none"
                  >
                    <div
                      className={`preserve-3d relative h-full w-full transition-transform duration-700 ${
                        paused ? '' : 'animate-cube-spin'
                      }`}
                      style={paused ? { transform: 'rotateX(-16deg) rotateY(32deg)' } : undefined}
                    >
                      {/* Front */}
                      <div
                        className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-white/80 bg-white/95 text-[#141926] shadow-2xl dark:bg-[#f4f7ff]"
                        style={{ transform: 'translateZ(68px)' }}
                      >
                        <span className="font-jp text-[54px] font-extrabold leading-none">{CUBE_FACES[0].char}</span>
                        <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-[var(--torii)]">
                          日本語
                        </span>
                      </div>
                      {/* Right */}
                      <div
                        className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-white/60 bg-[#eef2ff] text-[#141926] shadow-xl"
                        style={{ transform: 'rotateY(90deg) translateZ(68px)' }}
                      >
                        <span className="font-jp text-[52px] font-extrabold leading-none">{CUBE_FACES[1].char}</span>
                        <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-[#0071e3]">
                          {CUBE_FACES[1].label}
                        </span>
                      </div>
                      {/* Back */}
                      <div
                        className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-white/60 bg-[#fff3ef] text-[#141926] shadow-xl"
                        style={{ transform: 'rotateY(180deg) translateZ(68px)' }}
                      >
                        <span className="font-jp text-[52px] font-extrabold leading-none">{CUBE_FACES[2].char}</span>
                        <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-[var(--torii)]">
                          {CUBE_FACES[2].label}
                        </span>
                      </div>
                      {/* Left */}
                      <div
                        className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-white/60 bg-[#f0fdf4] text-[#141926] shadow-xl"
                        style={{ transform: 'rotateY(-90deg) translateZ(68px)' }}
                      >
                        <span className="font-jp text-[52px] font-extrabold leading-none">{CUBE_FACES[3].char}</span>
                        <span className="mt-1 text-[10px] font-bold uppercase tracking-widest text-[#16a34a]">
                          {CUBE_FACES[3].label}
                        </span>
                      </div>
                      {/* Top */}
                      <div
                        className="absolute inset-0 rounded-2xl border border-white/40 bg-gradient-to-br from-white to-slate-200"
                        style={{ transform: 'rotateX(90deg) translateZ(68px)' }}
                      />
                      {/* Bottom */}
                      <div
                        className="absolute inset-0 rounded-2xl bg-slate-300/90"
                        style={{ transform: 'rotateX(-90deg) translateZ(68px)' }}
                      />
                    </div>
                  </button>

                  <div className="rounded-full border border-border bg-card/90 px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-foreground shadow-lg backdrop-blur-md">
                    {hero.levelRange}
                  </div>
                </div>

                {/* Minna — waving kitsune mascot */}
                <div className="animate-float-slow relative -mb-1 select-none">
                  {/* Speech bubble + audio (fox greeting) */}
                  <button
                    type="button"
                    onClick={speakGreeting}
                    className="absolute -top-8 right-0 z-30 flex cursor-pointer items-center gap-2 rounded-2xl rounded-bl-md border border-border bg-card/95 px-3 py-2 text-left shadow-xl backdrop-blur-md transition-transform hover:scale-105 sm:-right-4"
                  >
                    <div>
                      <p className="font-jp text-[15px] font-bold leading-tight text-foreground">ありがとう</p>
                      <p className="text-[10px] font-medium text-muted-foreground">{hero.wordMeaning}</p>
                    </div>
                    <span
                      className={`grid h-7 w-7 place-items-center rounded-xl transition-colors ${
                        speaking ? 'bg-[var(--torii)] text-white' : 'bg-secondary text-foreground'
                      }`}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </span>
                    <span className="absolute -bottom-1.5 left-6 h-3 w-3 rotate-45 border-b border-r border-border bg-card" />
                  </button>

                  {/* Grounding shadow */}
                  <div
                    aria-hidden
                    className="absolute inset-x-5 bottom-0 h-5 rounded-[100%] bg-black/25 blur-lg"
                  />

                  <Image
                    src="/kitsune/pozalar/P01_salom.png"
                    alt="Minna — MinnaUz tulki personaji"
                    width={240}
                    height={240}
                    sizes="(max-width: 640px) 160px, 205px"
                    loading="eager"
                    className="relative h-auto w-[160px] drop-shadow-[0_22px_38px_rgba(20,25,38,0.3)] sm:w-[205px]"
                  />

                  <Sparkles className="absolute left-0 top-10 h-4 w-4 animate-pulse text-[var(--duo-gold)]" />

                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-[var(--torii)] px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-white shadow-lg">
                    Minna
                  </div>
                </div>
              </div>

              {/* Floating Card: Top-Left Duolingo-style Streak Pill */}
              <div className="animate-float-delayed absolute left-0 top-14 z-20 flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-card/95 px-3.5 py-2 shadow-lg backdrop-blur-md sm:left-2">
                <span className="grid h-7 w-7 place-items-center rounded-xl bg-amber-500/15 text-amber-500">
                  <Flame className="h-4 w-4 fill-amber-500" />
                </span>
                <span className="text-[12px] font-bold text-foreground">{hero.streakBadge}</span>
              </div>

              {/* Floating Card: Bottom-Left Daily Goal */}
              <div className="animate-float-delayed absolute bottom-6 left-1 z-20 w-48 rounded-2xl border border-border bg-card/95 p-3.5 shadow-xl backdrop-blur-md sm:left-3">
                <p className="text-[11px] font-semibold text-muted-foreground">{hero.goalLabel}</p>
                <p className="mt-0.5 text-[18px] font-extrabold text-foreground">{hero.goalValue}</p>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full w-2/3 rounded-full"
                    style={{
                      background: 'linear-gradient(90deg, var(--torii), var(--duo-gold))',
                    }}
                  />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
