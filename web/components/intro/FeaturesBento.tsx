'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Flame, Play, Sparkles, Trophy, Zap } from 'lucide-react'
import { Reveal } from './primitives'
import { useLang } from '../../lib/i18n'

const SUBTITLE_SAMPLES = {
  UZ: 'Keling, birga boramiz',
  RU: 'Пойдёмте вместе',
  EN: "Let's go together",
} as const

export default function FeaturesBento() {
  const { t } = useLang()
  const [subLang, setSubLang] = useState<'UZ' | 'RU' | 'EN'>('UZ')
  const [mockOption, setMockOption] = useState(1)
  const [activeTile, setActiveTile] = useState(1)

  const bento = t.landing.bento
  const why = t.landing.why
  const tiles = [
    { char: 'ね', romaji: 'ne' },
    { char: '猫', romaji: 'neko' },
    { char: 'こ', romaji: 'ko' },
  ]

  const speakJa = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'ja-JP'
    utter.rate = 0.9
    window.speechSynthesis.speak(utter)
  }

  return (
    <section id="features" className="border-t border-border py-20 sm:py-28">
      <div className="mx-auto max-w-[1160px] px-5">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="headline text-[clamp(2rem,4.4vw,3.1rem)] font-extrabold text-foreground">
              {bento.heading}
            </h2>
            <p className="mt-3 text-[15.5px] sm:text-[17px] text-muted-foreground">
              {bento.sub}
            </p>
          </div>
        </Reveal>

        {/* 6 Interactive 3D Bento Cards */}
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* 1. O'yinlar orqali o'rganing */}
          <Reveal delay={40}>
            <div className="group flex h-full flex-col justify-between rounded-[28px] border border-border bg-card p-6 sm:p-7 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-44 items-center justify-center gap-3 rounded-2xl bg-secondary/45 p-4">
                {tiles.map((tile, idx) => {
                  const isActive = activeTile === idx
                  return (
                    <button
                      key={tile.char}
                      type="button"
                      onClick={() => {
                        setActiveTile(idx)
                        speakJa(tile.char)
                      }}
                      className={`grid h-16 w-16 place-items-center rounded-2xl font-jp text-[26px] font-bold transition-all duration-300 cursor-pointer ${
                        idx === 0 ? '-rotate-6' : idx === 2 ? 'rotate-6' : 'scale-110'
                      } ${
                        isActive
                          ? 'bg-[var(--torii)] text-white shadow-[0_6px_0_var(--torii-shadow),0_16px_26px_-8px_color-mix(in_srgb,var(--torii)_55%,transparent)]'
                          : 'bg-white text-[#141926] shadow-[0_5px_0_#cbd5e1] hover:-translate-y-1'
                      }`}
                    >
                      {tile.char}
                    </button>
                  )
                })}
              </div>
              <div className="mt-6">
                <h3 className="headline text-[20px] font-bold text-foreground">
                  {bento.cards.games.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                  {bento.cards.games.body}
                </p>
              </div>
            </div>
          </Reveal>

          {/* 2. JLPT mock testlari (with P06_test stopwatch Kitsune) */}
          <Reveal delay={90}>
            <div className="group flex h-full flex-col justify-between rounded-[28px] border border-border bg-card p-6 sm:p-7 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="relative flex h-44 items-center justify-between gap-3 rounded-2xl bg-secondary/45 px-4 py-3 overflow-hidden">
                <div className="w-[175px] rounded-2xl border border-border bg-white p-3.5 text-[#141926] shadow-[0_14px_30px_-10px_rgba(15,23,42,0.2)] transition-transform duration-300 group-hover:scale-[1.02]">
                  <p className="text-[11px] font-extrabold text-[#141926]">JLPT N5 Mock</p>
                  <div className="mt-2.5 space-y-1.5">
                    <div className="h-2 w-4/5 rounded-full bg-slate-200" />
                    <div className="h-2 w-3/5 rounded-full bg-slate-100" />
                  </div>
                  <div className="mt-3.5 flex items-center gap-2">
                    {[0, 1, 2].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setMockOption(opt)}
                        aria-label={`Option ${opt + 1}`}
                        className={`h-5 w-5 rounded-full border-2 transition-all cursor-pointer ${
                          mockOption === opt
                            ? 'border-[var(--torii)] bg-[var(--torii)] scale-110 shadow-sm'
                            : 'border-slate-300 bg-white hover:border-slate-400'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="relative h-36 w-32 shrink-0 transition-transform duration-300 group-hover:scale-105">
                  <Image
                    src="/kitsune/pozalar/P06_test.png"
                    alt="Kitsune JLPT Mock Test"
                    fill
                    className="object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.18)]"
                  />
                </div>
              </div>
              <div className="mt-6">
                <h3 className="headline text-[20px] font-bold text-foreground">
                  {bento.cards.mock.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                  {bento.cards.mock.body}
                </p>
              </div>
            </div>
          </Reveal>

          {/* 3. Video + 3 tilda subtitr */}
          <Reveal delay={140}>
            <div className="group flex h-full flex-col justify-between rounded-[28px] border border-border bg-card p-6 sm:p-7 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div
                className="relative flex h-44 flex-col justify-between overflow-hidden rounded-2xl p-4 text-white"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--torii) 45%, #191118), #0d101b 78%)',
                }}
              >
                <div className="flex justify-end gap-1.5">
                  {(['UZ', 'RU', 'EN'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setSubLang(code)}
                      className={`rounded-lg px-2 py-1 text-[10px] font-extrabold transition-all cursor-pointer ${
                        subLang === code
                          ? 'bg-white text-[#141926] shadow-sm'
                          : 'bg-white/10 text-white/80 hover:bg-white/20'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => speakJa('一緒に行きましょう')}
                    aria-label="Play Japanese phrase"
                    className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-transform hover:scale-110 cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-white ml-0.5" />
                  </button>
                </div>
                <div className="rounded-xl bg-black/55 px-3 py-1.5 text-center backdrop-blur-xs">
                  <p className="font-jp text-[12px] font-bold text-white">一緒に行きましょう</p>
                  <p className="text-[11px] text-white/80">{SUBTITLE_SAMPLES[subLang]}</p>
                </div>
              </div>
              <div className="mt-6">
                <h3 className="headline text-[20px] font-bold text-foreground">
                  {bento.cards.video.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                  {bento.cards.video.body}
                </p>
              </div>
            </div>
          </Reveal>

          {/* 4. Kitsune Sensei bilan gaplashing (Real M01_xursand mascot) */}
          <Reveal delay={60}>
            <div className="group flex h-full flex-col justify-between rounded-[28px] border-2 border-[var(--torii)]/60 bg-card p-6 sm:p-7 shadow-[0_20px_50px_-24px_color-mix(in_srgb,var(--torii)_45%,transparent)] transition-all duration-300 hover:-translate-y-1">
              <div className="flex h-44 items-center justify-between gap-2 rounded-2xl bg-secondary/45 px-3 py-3 overflow-hidden">
                <div className="relative h-36 w-32 shrink-0 transition-transform duration-300 group-hover:scale-105">
                  <Image
                    src="/kitsune/mimikalar/M01_xursand.png"
                    alt="Kitsune Sensei"
                    fill
                    className="object-contain drop-shadow-[0_10px_18px_rgba(240,78,35,0.28)]"
                  />
                </div>
                <div className="flex flex-col gap-2 text-[11.5px] font-bold">
                  <div className="rounded-xl bg-white px-3 py-1.5 text-[#141926] shadow-xs font-jp">
                    {bento.cards.kitsune.q1}
                  </div>
                  <div className="self-end rounded-xl bg-[var(--torii)] px-3 py-1.5 text-white shadow-xs font-jp">
                    {bento.cards.kitsune.a1}
                  </div>
                  <div className="rounded-xl bg-white px-3 py-1.5 text-[#141926] shadow-xs font-jp">
                    {bento.cards.kitsune.q2}
                  </div>
                </div>
              </div>
              <div className="mt-6">
                <h3 className="headline text-[20px] font-bold text-foreground">
                  {bento.cards.kitsune.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                  {bento.cards.kitsune.body}
                </p>
              </div>
            </div>
          </Reveal>

          {/* 5. Tanga yig'ing, do'kondan xarid qiling */}
          <Reveal delay={110}>
            <div className="group flex h-full flex-col justify-between rounded-[28px] border border-border bg-card p-6 sm:p-7 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-44 items-center justify-center gap-4 rounded-2xl bg-secondary/45 p-4">
                <div
                  className="grid h-24 w-24 shrink-0 place-items-center rounded-full text-[#4a3200] shadow-[0_14px_30px_-8px_rgba(255,184,0,0.6)] transition-transform duration-300 group-hover:rotate-6"
                  style={{
                    background: 'radial-gradient(circle at 35% 30%, #ffe680 0%, #ffb800 58%, #cc8800 100%)',
                  }}
                >
                  <span className="font-jp text-[34px] font-black">円</span>
                </div>
                <div className="flex flex-col gap-2.5">
                  <span className="rounded-xl bg-white px-4 py-2 text-center text-[12px] font-bold text-[#141926] shadow-[0_4px_0_#cbd5e1]">
                    {bento.cards.coins.shopBtn}
                  </span>
                  <span className="rounded-xl bg-[var(--torii)] px-4 py-2 text-center text-[12px] font-bold text-white shadow-[0_4px_0_var(--torii-shadow)]">
                    {bento.cards.coins.buyBtn}
                  </span>
                </div>
              </div>
              <div className="mt-6">
                <h3 className="headline text-[20px] font-bold text-foreground">
                  {bento.cards.coins.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                  {bento.cards.coins.body}
                </p>
              </div>
            </div>
          </Reveal>

          {/* 6. Lug'atni tez va puxta yodlang (with P02_oqish reading Kitsune) */}
          <Reveal delay={160}>
            <div className="group flex h-full flex-col justify-between rounded-[28px] border border-border bg-card p-6 sm:p-7 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="relative flex h-44 items-center justify-between gap-2 rounded-2xl bg-secondary/45 px-4 py-3 overflow-hidden">
                <div className="relative flex items-center justify-center">
                  <div className="absolute h-24 w-36 translate-x-1.5 -rotate-6 rounded-2xl bg-[var(--torii)]/85 shadow-md" />
                  <button
                    type="button"
                    onClick={() => speakJa('学ぶ')}
                    className="relative z-10 flex h-24 w-36 flex-col items-center justify-center rounded-2xl bg-white p-3 text-center text-[#141926] shadow-xl transition-transform duration-300 group-hover:scale-105 cursor-pointer"
                  >
                    <span className="font-jp text-[28px] font-extrabold leading-none">学ぶ</span>
                    <span className="mt-1.5 text-[10.5px] font-semibold text-slate-500">
                      {bento.cards.vocab.meaning}
                    </span>
                  </button>
                </div>
                <div className="relative h-36 w-32 shrink-0 transition-transform duration-300 group-hover:scale-105">
                  <Image
                    src="/kitsune/pozalar/P02_oqish.png"
                    alt="Kitsune studying vocabulary"
                    fill
                    className="object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.18)]"
                  />
                </div>
              </div>
              <div className="mt-6">
                <h3 className="headline text-[20px] font-bold text-foreground">
                  {bento.cards.vocab.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                  {bento.cards.vocab.body}
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* 3-Pillar Strip with Kitsune Mood Avatars */}
        <Reveal delay={120}>
          <div className="mt-14 rounded-[32px] border border-border bg-card p-7 sm:p-10 shadow-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-border pb-7">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-[0.18em] text-[var(--duo-green)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {why.eyebrow}
                </span>
                <h3 className="headline mt-2 text-[clamp(1.6rem,3.2vw,2.35rem)] font-extrabold text-foreground">
                  {why.heading}
                </h3>
              </div>
              <p className="max-w-[44ch] text-[14.5px] text-muted-foreground">{why.sub}</p>
            </div>

            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {why.items.map((item, idx) => {
                const Icon = idx === 0 ? Flame : idx === 1 ? Zap : Trophy
                const avatar =
                  idx === 0
                    ? '/kitsune/mimikalar/M06_ragbat.png'
                    : idx === 1
                      ? '/kitsune/mimikalar/M04_fikr.png'
                      : '/kitsune/mimikalar/M05_gurur.png'
                const badgeStyle =
                  idx === 0
                    ? 'bg-[var(--torii-soft)] text-[var(--torii)]'
                    : idx === 1
                      ? 'bg-[#1cb0f6]/15 text-[#0284c7] dark:text-[#38bdf8]'
                      : 'bg-[#58cc02]/15 text-[#16a34a] dark:text-[#4ade80]'
                return (
                  <div key={item.title} className="rounded-2xl border border-border/70 bg-secondary/35 p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold ${badgeStyle}`}>
                        <Icon className="h-3.5 w-3.5" />
                        {item.badge}
                      </span>
                      <Image
                        src={avatar}
                        alt={item.title}
                        width={40}
                        height={40}
                        className="h-10 w-10 object-contain"
                      />
                    </div>
                    <h4 className="mt-3 text-[17px] font-bold text-foreground">{item.title}</h4>
                    <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
