'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Check, ChevronLeft, ChevronRight, Copy, RotateCw, Volume2 } from 'lucide-react'
import { Reveal } from './primitives'
import { useLang } from '../../lib/i18n'
import { useAuth } from '../../lib/auth-context'
import { getNextJLPTCountdown, type JLPTCountdown } from '../../lib/jlpt'

const DIGRAPH_MAP: Record<string, string> = {
  sha: 'シャ', shi: 'シ', shu: 'シュ', sho: 'ショ',
  cha: 'チャ', chi: 'チ', chu: 'チュ', cho: 'チョ',
  tsu: 'ツ',
  kya: 'キャ', kyu: 'キュ', kyo: 'キョ',
  gya: 'ギャ', gyu: 'ギュ', gyo: 'ギョ',
  nya: 'ニャ', nyu: 'ニュ', nyo: 'ニョ',
  hya: 'ヒャ', hyu: 'ヒュ', hyo: 'ヒョ',
  mya: 'ミャ', myu: 'ミュ', myo: 'ミョ',
  rya: 'リャ', ryu: 'リュ', ryo: 'リョ',
  bya: 'ビャ', byu: 'ビュ', byo: 'ビョ',
  pya: 'ピャ', pyu: 'ピュ', pyo: 'ピョ',
  ja: 'ジャ', ji: 'ジ', ju: 'ジュ', je: 'ジェ', jo: 'ジョ',
  di: 'ディ', ti: 'ティ', du: 'ドゥ', tu: 'トゥ',
  fa: 'ファ', fi: 'フィ', fe: 'フェ', fo: 'フォ',
  va: 'ヴァ', vi: 'ヴィ', ve: 'ヴェ', vo: 'ヴォ',
  ka: 'カ', ki: 'キ', ku: 'ク', ke: 'ケ', ko: 'コ',
  ga: 'ガ', gi: 'ギ', gu: 'グ', ge: 'ゲ', go: 'ゴ',
  sa: 'サ', si: 'シ', su: 'ス', se: 'セ', so: 'ソ',
  za: 'ザ', zi: 'ジ', zu: 'ズ', ze: 'ゼ', zo: 'ゾ',
  ta: 'タ', te: 'テ', to: 'ト',
  da: 'ダ', de: 'デ', do: 'ド',
  na: 'ナ', ni: 'ニ', nu: 'ヌ', ne: 'ネ', no: 'ノ',
  ha: 'ハ', hi: 'ヒ', hu: 'フ', fu: 'フ', he: 'ヘ', ho: 'ホ',
  ba: 'バ', bi: 'ビ', bu: 'ブ', be: 'ベ', bo: 'ボ',
  pa: 'パ', pi: 'ピ', pu: 'プ', pe: 'ペ', po: 'ポ',
  ma: 'マ', mi: 'ミ', mu: 'ム', me: 'メ', mo: 'モ',
  ya: 'ヤ', yu: 'ユ', ye: 'イェ', yo: 'ヨ',
  ra: 'ラ', ri: 'リ', ru: 'ル', re: 'レ', ro: 'ロ',
  la: 'ラ', li: 'リ', lu: 'ル', le: 'レ', lo: 'ロ',
  wa: 'ワ', wi: 'ウィ', we: 'ウェ', wo: 'ウォ',
}

const SINGLE_VOWELS: Record<string, string> = {
  a: 'ア', i: 'イ', u: 'ウ', e: 'エ', o: 'オ', y: 'イ',
}

const CODA_MAP: Record<string, string> = {
  n: 'ン', m: 'ム', k: 'ク', q: 'ク', g: 'グ',
  s: 'ス', z: 'ズ', t: 'ト', d: 'ド',
  p: 'プ', b: 'ブ', f: 'フ', v: 'ヴ',
  r: 'ル', l: 'ル', h: 'フ', j: 'ジ', x: 'クス', c: 'ク', w: 'ウ',
}

function toKatakanaTokens(rawInput: string): string[] {
  const cleaned = rawInput
    .toLowerCase()
    .replace(/o['‘’`ʻ]/g, 'o')
    .replace(/g['‘’`ʻ]/g, 'g')
    .replace(/[^a-z]/g, '')

  if (!cleaned) return []

  const tokens: string[] = []
  let i = 0

  while (i < cleaned.length) {
    const tri = cleaned.slice(i, i + 3)
    if (tri.length === 3 && DIGRAPH_MAP[tri]) {
      tokens.push(DIGRAPH_MAP[tri])
      i += 3
      continue
    }

    const bi = cleaned.slice(i, i + 2)
    if (bi.length === 2) {
      if (bi === 'sh') { tokens.push('シュ'); i += 2; continue }
      if (bi === 'ch') { tokens.push('チ'); i += 2; continue }
      if (bi === 'ng') { tokens.push('ング'); i += 2; continue }
      if (DIGRAPH_MAP[bi]) {
        tokens.push(DIGRAPH_MAP[bi])
        i += 2
        continue
      }
    }

    const ch = cleaned[i]
    if (SINGLE_VOWELS[ch]) {
      tokens.push(SINGLE_VOWELS[ch])
      i += 1
      continue
    }

    if (i + 1 < cleaned.length && cleaned[i + 1] === ch && ch !== 'n') {
      tokens.push('ッ')
      i += 1
      continue
    }

    if (CODA_MAP[ch]) {
      tokens.push(CODA_MAP[ch])
    }
    i += 1
  }

  return tokens
}

export default function InteractiveLab() {
  const { t, lang } = useLang()
  const { isAuthenticated } = useAuth()

  const [countdown, setCountdown] = useState<JLPTCountdown>(() => getNextJLPTCountdown())
  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getNextJLPTCountdown())
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  const cards = t.landing.flashcard.cards
  const [cardIdx, setCardIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const activeCard = cards[cardIdx % cards.length]

  const [nameInput, setNameInput] = useState('Madina')
  const [copied, setCopied] = useState(false)
  const katakanaTokens = useMemo(() => toKatakanaTokens(nameInput), [nameInput])
  const katakanaString = katakanaTokens.join('')

  const authTarget = isAuthenticated ? `/${lang}/dashboard/tests` : `/${lang}/auth/login`

  const speakJa = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'ja-JP'
    utter.rate = 0.88
    window.speechSynthesis.speak(utter)
  }

  const handleCopyKatakana = async () => {
    if (!katakanaString) return
    try {
      await navigator.clipboard.writeText(katakanaString)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore
    }
  }

  const goCard = (dir: -1 | 1) => {
    setFlipped(false)
    setCardIdx((prev) => (prev + dir + cards.length) % cards.length)
  }

  const countdownTitle = `${countdown.season.split(' ')[0]}${t.landing.countdown.headingSuffix}`

  return (
    <section className="border-t border-border py-20 sm:py-28 space-y-24">
      {/* A. Live JLPT Countdown with Encouraging Kitsune */}
      <div className="mx-auto max-w-[920px] px-5 text-center">
        <Reveal>
          <h2 className="headline text-[clamp(1.9rem,4.2vw,3rem)] font-extrabold text-foreground">
            {countdownTitle}
          </h2>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
            <div className="relative h-32 w-32 hidden sm:block animate-float-slow">
              <Image
                src="/kitsune/pozalar/P05_ragbat.png"
                alt="Kitsune cheering"
                fill
                className="object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.18)]"
              />
            </div>

            <div className="relative inline-flex flex-col items-center justify-center rounded-[26px] bg-white px-10 py-6 text-[#141926] shadow-[0_10px_0_#cbd5e1,0_25px_50px_-14px_rgba(0,0,0,0.28)] border border-slate-200">
              <div className="absolute inset-x-0 top-1/2 h-[1px] bg-slate-200/80" />
              <span className="relative z-10 headline text-[52px] sm:text-[64px] font-black leading-none tabular-nums">
                {countdown.days}
              </span>
              <span className="relative z-10 mt-2 text-[13px] font-bold text-slate-600">
                {t.landing.countdown.daysLabel}
              </span>
            </div>
          </div>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 font-mono text-[13px] font-bold text-muted-foreground shadow-xs">
            <span>{String(countdown.hours).padStart(2, '0')}s</span>
            <span>:</span>
            <span>{String(countdown.minutes).padStart(2, '0')}d</span>
            <span>:</span>
            <span className="text-[var(--torii)]">{String(countdown.seconds).padStart(2, '0')}s</span>
          </div>

          <p className="mt-4 text-[13.5px] text-muted-foreground">
            {t.landing.countdown.datePrefix}{' '}
            <span className="font-semibold text-foreground">{countdown.formattedDate}</span>
          </p>

          <div className="mt-5">
            <Link
              href={authTarget}
              className="inline-flex items-center gap-1.5 text-[15px] font-bold text-[var(--torii)] underline-offset-4 hover:underline"
            >
              <span>{t.landing.countdown.cta}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </div>

      {/* B. True 3D Flip Flashcard */}
      <div id="demo" className="mx-auto max-w-[780px] px-5 text-center scroll-mt-24">
        <Reveal>
          <h2 className="headline text-[clamp(1.9rem,4vw,2.8rem)] font-extrabold text-foreground">
            {t.landing.flashcard.heading}
          </h2>
          <p className="mt-2 text-[14.5px] text-muted-foreground">
            {t.landing.flashcard.sub}
          </p>

          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => goCard(-1)}
              aria-label="Previous word"
              className="grid h-9 w-9 place-items-center rounded-full border border-border bg-card text-foreground hover:bg-secondary cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-[13px] font-bold text-muted-foreground tabular-nums">
              {cardIdx + 1} / {cards.length} {t.landing.flashcard.wordCounter}
            </span>
            <button
              type="button"
              onClick={() => goCard(1)}
              aria-label="Next word"
              className="grid h-9 w-9 place-items-center rounded-full border border-border bg-card text-foreground hover:bg-secondary cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="perspective-1000 mx-auto mt-6 w-full max-w-[400px]">
            <div
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setFlipped((f) => !f)
                }
              }}
              className={`preserve-3d relative h-[220px] w-full cursor-pointer transition-transform duration-700 ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-[28px] border border-border bg-card p-6 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.22)]">
                <span className="font-jp text-[40px] sm:text-[44px] font-extrabold text-foreground">
                  {activeCard.jp}
                </span>
                <span className="mt-3 text-[13px] font-medium text-muted-foreground">
                  {t.landing.flashcard.guessHint}
                </span>
              </div>

              <div
                className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-[28px] p-6 text-white shadow-[0_18px_45px_-14px_color-mix(in_srgb,var(--torii)_65%,transparent)]"
                style={{
                  background: 'linear-gradient(145deg, #f2582c 0%, var(--torii) 60%, var(--torii-shadow) 100%)',
                }}
              >
                <span className="headline text-[34px] sm:text-[38px] font-extrabold leading-tight">
                  {activeCard.meaning}
                </span>
                <span className="mt-1.5 text-[15px] font-semibold text-white/90">
                  {activeCard.reading}
                </span>
                <span className="mt-3 rounded-xl bg-black/20 px-3 py-1 font-jp text-[12px] text-white/90">
                  {activeCard.example}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="btn-3d btn-3d-white inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-5 py-3 text-[14px] font-bold cursor-pointer"
            >
              <RotateCw className="h-4 w-4" />
              <span>{flipped ? t.landing.flashcard.showWord : t.landing.flashcard.showMeaning}</span>
            </button>

            <button
              type="button"
              onClick={() => speakJa(activeCard.jp)}
              className="btn-3d inline-flex items-center gap-2 rounded-2xl border border-border border-b-[4px] bg-card px-4 py-3 text-[14px] font-bold text-foreground hover:bg-secondary cursor-pointer"
            >
              <Volume2 className="h-4 w-4 text-[var(--torii)]" />
              <span>{t.landing.flashcard.listen}</span>
            </button>
          </div>
        </Reveal>
      </div>

      {/* C. Live Katakana Name Converter with Thinking Kitsune */}
      <div id="katakana" className="mx-auto max-w-[780px] px-5 text-center scroll-mt-24">
        <Reveal>
          <div className="mx-auto mb-3 relative h-24 w-24">
            <Image
              src="/kitsune/pozalar/P03_fikrlash.png"
              alt="Kitsune thinking"
              fill
              className="object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.16)]"
            />
          </div>

          <h2 className="headline text-[clamp(1.9rem,4vw,2.8rem)] font-extrabold text-foreground">
            {t.landing.katakana.heading}
          </h2>
          <p className="mt-2 text-[14px] font-medium text-muted-foreground">
            {t.landing.katakana.sub}
          </p>

          <div className="mx-auto mt-6 max-w-sm">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={24}
              placeholder={t.landing.katakana.placeholder}
              aria-label={t.landing.katakana.heading}
              className="w-full rounded-2xl border border-border bg-card px-5 py-3.5 text-center text-[17px] font-semibold text-foreground shadow-xs outline-none transition-all focus:border-[var(--torii)] focus:ring-2 focus:ring-[var(--torii)]/20"
            />
          </div>

          <div className="mt-7 flex min-h-[76px] flex-wrap items-center justify-center gap-3">
            {katakanaTokens.length > 0 ? (
              katakanaTokens.map((tok, i) => (
                <div
                  key={`${tok}-${i}`}
                  className="grid min-w-[60px] h-[64px] px-3 place-items-center rounded-2xl border border-slate-200 bg-white font-jp text-[26px] font-extrabold text-[#141926] shadow-[0_6px_0_#cbd5e1,0_14px_24px_-10px_rgba(15,23,42,0.22)] transition-transform hover:-translate-y-1"
                >
                  {tok}
                </div>
              ))
            ) : (
              <span className="text-[14px] text-muted-foreground">...</span>
            )}
          </div>

          {katakanaTokens.length > 0 && (
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyKatakana}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-[12.5px] font-bold text-foreground hover:bg-secondary cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[var(--duo-green)]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? t.landing.katakana.copied : t.landing.katakana.copy}</span>
              </button>
              <button
                type="button"
                onClick={() => speakJa(katakanaString)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-[12.5px] font-bold text-foreground hover:bg-secondary cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5 text-[var(--torii)]" />
                <span>{t.landing.katakana.listen}</span>
              </button>
            </div>
          )}

          <p className="mt-5 text-[12.5px] text-muted-foreground">
            {t.landing.katakana.footnote}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
