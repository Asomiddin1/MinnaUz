'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Bot,
  Check,
  Mail,
  MonitorSmartphone,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Volume2,
} from 'lucide-react'
import { LanguageSwitcher } from '@/components/shared/language-switcher'
import Logo from '@/components/intro/Logo'
import { useLang } from '@/lib/i18n'
import { useAnimatedTheme } from '@/lib/theme'
import { useAuth } from '@/lib/auth-context'

type Step = 'email' | 'code' | 'done'
type Busy = null | 'email' | 'code' | 'google' | 'resend'

const CODE_LENGTH = 6
const RESEND_SECONDS = 45

const PERK_ICONS = [BookOpenCheck, Bot, MonitorSmartphone]

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.94-2.91l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.28a7.2 7.2 0 0 1 0-4.56V6.61H1.28a12 12 0 0 0 0 10.78l4.01-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.18 15.23 0 12 0A12 12 0 0 0 1.28 6.61l4.01 3.11C6.23 6.86 8.88 4.75 12 4.75Z"
      />
    </svg>
  )
}

function MinnaScene({ line }: { line: string }) {
  const [speaking, setSpeaking] = useState(false)

  const speak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance('いっしょに がんばろう！')
    utterance.lang = 'ja-JP'
    utterance.rate = 0.92
    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utterance)
  }

  return (
    <div className="relative mt-8 h-[340px] w-full max-w-[520px]">
      {/* Sun */}
      <div
        aria-hidden
        className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle at 38% 35%, #ff824d 0%, var(--torii) 48%, color-mix(in srgb, var(--torii) 8%, transparent) 78%)',
          boxShadow: '0 0 90px -14px color-mix(in srgb, var(--torii) 55%, transparent)',
        }}
      />

      {/* Orbit ring */}
      <div
        aria-hidden
        className="absolute left-1/2 top-1/2 h-40 w-[430px] -translate-x-1/2 -translate-y-1/2 rounded-[100%] border border-foreground/10 dark:border-white/20"
        style={{ transform: 'translate(-50%, -50%) rotateX(72deg) rotateZ(-8deg)' }}
      />

      {/* Floating JLPT chip */}
      <div className="animate-float-delayed absolute left-0 top-3 z-20 flex items-center gap-2 rounded-2xl border border-border bg-card/95 px-3.5 py-2.5 shadow-lg backdrop-blur-md">
        <span className="grid h-7 w-7 place-items-center rounded-xl bg-[var(--torii-soft)] text-[var(--torii)]">
          <BookOpenCheck className="h-4 w-4" />
        </span>
        <span className="text-[12.5px] font-extrabold tracking-wide text-foreground">JLPT N5 → N1</span>
      </div>

      {/* Floating AI chip */}
      <div className="animate-float-slow absolute bottom-16 right-0 z-20 flex items-center gap-2 rounded-2xl border border-border bg-card/95 px-3.5 py-2.5 shadow-lg backdrop-blur-md">
        <span className="grid h-7 w-7 place-items-center rounded-xl bg-[var(--duo-sky)]/15 text-[var(--duo-sky)]">
          <Bot className="h-4 w-4" />
        </span>
        <span className="text-[12.5px] font-extrabold tracking-wide text-foreground">AI Sensei</span>
        <span className="h-2 w-2 rounded-full bg-[var(--duo-green)]" />
      </div>

      {/* Speech bubble */}
      <button
        type="button"
        onClick={speak}
        className="absolute right-1 top-10 z-30 flex items-center gap-2.5 rounded-2xl rounded-bl-md border border-border bg-card/95 px-3.5 py-2.5 text-left shadow-xl backdrop-blur-md transition-transform hover:scale-105"
        title="日本語で聞く"
      >
        <div>
          <p className="text-[12.5px] font-bold leading-tight text-foreground">{line}</p>
          <p className="font-jp text-[11px] text-muted-foreground">いっしょに がんばろう！</p>
        </div>
        <span
          className={`grid h-7 w-7 place-items-center rounded-xl transition-colors ${
            speaking ? 'bg-[var(--torii)] text-white' : 'bg-secondary text-foreground'
          }`}
        >
          <Volume2 className="h-3.5 w-3.5" />
        </span>
      </button>

      {/* Minna */}
      <div className="absolute bottom-0 left-1/2 z-10 -translate-x-1/2">
        <div
          aria-hidden
          className="absolute inset-x-8 bottom-1 h-6 rounded-[100%] bg-black/25 blur-xl"
        />
        <Image
          src="/kitsune/pozalar/P04_tabriklash.png"
          alt="Minna — MinnaUz tulki personaji"
          width={320}
          height={320}
          priority
          sizes="(max-width: 1024px) 160px, 310px"
          className="relative h-auto w-[240px] drop-shadow-[0_26px_44px_rgba(20,25,38,0.32)] xl:w-[300px]"
        />
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-[var(--torii)] px-3.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-lg">
          Minna
        </div>
      </div>

      <Sparkles className="absolute left-8 top-24 h-4 w-4 animate-pulse text-[var(--duo-gold)]" aria-hidden />
      <Sparkles className="absolute right-16 top-2 h-3.5 w-3.5 animate-pulse text-[var(--torii)]" aria-hidden />
    </div>
  )
}

function LoginForm() {
  const { t, lang } = useLang()
  const { theme, ref: themeBtnRef, toggleSwitchTheme } = useAnimatedTheme()
  const { isAuthenticated, user, sendOtp, loginWithOtp, loginWithGoogle } = useAuth()
  const router = useRouter()

  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<Busy>(null)
  const [cooldown, setCooldown] = useState(0)
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null)

  const [mounted, setMounted] = useState(false)

  const boxes = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    setMounted(true)
  }, [])

  const getSafeRedirect = (): string | null => {
    if (typeof window === 'undefined') return null
    const params = new URLSearchParams(window.location.search)
    const raw = params.get('redirect')
    if (raw && raw.startsWith('/') && !raw.startsWith('//')) {
      return raw
    }
    return null
  }

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const safeRedirect = getSafeRedirect()
      if (params.get('revoked') === 'true') {
        setError('Sessiyangiz admin tomonidan yoki boshqa qurilmadan bekor qilingan. Iltimos, qaytadan kiring.')
      } else if (isAuthenticated) {
        if (safeRedirect) {
          router.replace(safeRedirect)
          return
        }
        router.replace(
          user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'
            ? `/${lang}/admin`
            : `/${lang}/dashboard`
        )
      }
    }
  }, [isAuthenticated, user, lang, router])

  useEffect(() => {
    if (cooldown <= 0) return
    const id = window.setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => window.clearTimeout(id)
  }, [cooldown])

  useEffect(() => {
    if (step === 'code') boxes.current[0]?.focus()
    if (step === 'done') {
      const target = getSafeRedirect() || `/${lang}/dashboard`
      const id = window.setTimeout(() => router.push(target), 1200)
      return () => window.clearTimeout(id)
    }
  }, [step, router, lang])

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError(t.auth.emailInvalid)
      return
    }
    setError(null)
    setBusy('email')

    try {
      const res = await sendOtp(email.trim())
      setBusy(null)
      setStep('code')
      setCooldown(RESEND_SECONDS)
      if (res.devCode) {
        setDevCodeHint(res.devCode)
      }
    } catch (err: any) {
      setBusy(null)
      setError(err.message || 'Xatolik yuz berdi. Qayta urinib koʻring.')
    }
  }

  const setDigit = (index: number, value: string) => {
    const digits = value.replace(/\D/g, '')
    if (!digits) {
      setCode((c) => c.map((d, i) => (i === index ? '' : d)))
      return
    }
    setCode((c) => {
      const next = [...c]
      digits.split('').forEach((d, offset) => {
        if (index + offset < CODE_LENGTH) next[index + offset] = d
      })
      return next
    })
    const landed = Math.min(index + digits.length, CODE_LENGTH - 1)
    boxes.current[landed]?.focus()
    setError(null)
  }

  const onDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      e.preventDefault()
      boxes.current[index - 1]?.focus()
      setCode((c) => c.map((d, i) => (i === index - 1 ? '' : d)))
    }
    if (e.key === 'ArrowLeft' && index > 0) boxes.current[index - 1]?.focus()
    if (e.key === 'ArrowRight' && index < CODE_LENGTH - 1) boxes.current[index + 1]?.focus()
  }

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault()
    const enteredCode = code.join('')
    if (code.some((d) => !d) || enteredCode.length < CODE_LENGTH) {
      setError(t.auth.codeIncomplete)
      return
    }
    setError(null)
    setBusy('code')

    try {
      await loginWithOtp(email.trim(), enteredCode)
      setBusy(null)
      setStep('done')
    } catch (err: any) {
      setBusy(null)
      setError(err.message || "Tasdiqlash kodi noto'g'ri")
    }
  }

  const resendCode = async () => {
    if (cooldown > 0 || busy !== null) return
    setBusy('resend')
    setError(null)
    try {
      const res = await sendOtp(email.trim())
      setCode(Array(CODE_LENGTH).fill(''))
      setCooldown(RESEND_SECONDS)
      if (res.devCode) setDevCodeHint(res.devCode)
      boxes.current[0]?.focus()
    } catch (err: any) {
      setError(err.message || 'Xatolik yuz berdi. Qayta urinib koʻring.')
    } finally {
      setBusy(null)
    }
  }

  const google = () => {
    setBusy('google')
    setError(null)

    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID

    if (clientId && typeof window !== 'undefined') {
      const safeRedirect = getSafeRedirect()
      if (safeRedirect) {
        sessionStorage.setItem('minna_post_login_redirect', safeRedirect)
      } else {
        sessionStorage.removeItem('minna_post_login_redirect')
      }
      const redirectUri = `${window.location.origin}/auth/google/callback`
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(
        redirectUri,
      )}&response_type=id_token%20token&scope=openid%20email%20profile&nonce=${Date.now()}&prompt=select_account`

      window.location.href = authUrl
      return
    }

    loginWithGoogle('google-mock-token')
      .then(() => {
        setBusy(null)
        setStep('done')
      })
      .catch((err: any) => {
        setBusy(null)
        setError(err.message || 'Google orqali kirishda xatolik yuz berdi')
      })
  }

  const progress = step === 'email' ? 1 : 2

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -right-40 -top-40 h-[620px] w-[760px] opacity-70 dark:opacity-45"
          style={{
            background:
              'radial-gradient(circle at 58% 42%, color-mix(in srgb, var(--torii) 20%, transparent), transparent 62%)',
          }}
        />
        <div
          className="absolute -left-48 top-1/3 h-[460px] w-[560px] opacity-60 dark:opacity-35"
          style={{
            background:
              'radial-gradient(circle at center, color-mix(in srgb, var(--duo-sky) 15%, transparent), transparent 65%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-56 opacity-60"
          style={{
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 55%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 55%, transparent 100%)',
          }}
        >
          <div className="hero-perspective-grid mx-auto h-80 w-[140%] -ml-[20%]" />
        </div>
      </div>

      {/* Header */}
      <header className="relative z-30 mx-auto flex h-20 w-full max-w-[1240px] shrink-0 items-center justify-between px-5 sm:px-6">
        <Link href={`/${lang}`} aria-label="MinnaUz" className="shrink-0">
          <Logo />
        </Link>

        <div className="flex items-center gap-2.5">
          <LanguageSwitcher />

          <button
            ref={themeBtnRef}
            type="button"
            onClick={() => void toggleSwitchTheme()}
            aria-label={!mounted ? 'Toggle theme' : theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="grid h-9 w-9 place-items-center rounded-full border border-border bg-card/70 text-foreground transition-colors duration-300 hover:bg-secondary cursor-pointer"
          >
            {!mounted ? (
              <span className="h-[18px] w-[18px]" />
            ) : theme === 'dark' ? (
              <Moon className="h-[18px] w-[18px]" strokeWidth={2} />
            ) : (
              <Sun className="h-[18px] w-[18px]" strokeWidth={2} />
            )}
          </button>

          <Link
            href={`/${lang}`}
            className="hidden items-center gap-1.5 rounded-full border border-border bg-card/70 px-4 py-2 text-[13px] font-semibold text-muted-foreground transition-colors duration-300 hover:bg-secondary hover:text-foreground sm:inline-flex"
          >
            <ArrowLeft className="h-4 w-4" /> {t.auth.back}
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-[1180px] flex-1 grid-cols-1 items-center gap-8 px-5 pb-14 sm:px-6 lg:grid-cols-[1.04fr_minmax(0,440px)] lg:gap-16 lg:pb-20">
        {/* Brand story (desktop) */}
        <section className="relative hidden lg:block">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--torii)]/25 bg-[var(--torii-soft)] px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[var(--torii)]">
            <Sparkles className="h-3.5 w-3.5" />
            {t.auth.badge}
          </div>

          <h1 className="headline mt-6 text-[clamp(2.7rem,4.6vw,4rem)] font-extrabold leading-[1.02] tracking-tight text-foreground">
            {t.auth.brandLine1}
            <br />
            <span className="text-[var(--torii)]">{t.auth.brandLine2}</span>
          </h1>

          <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-muted-foreground">
            {t.auth.brandSub}
          </p>

          <ul className="mt-6 flex flex-wrap gap-2.5">
            {t.auth.perks.map((perk, i) => {
              const Icon = PERK_ICONS[i % PERK_ICONS.length]
              return (
                <li
                  key={perk}
                  className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card/70 px-3.5 py-2 text-[12.5px] font-semibold text-foreground shadow-xs backdrop-blur"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[var(--torii)]" />
                  {perk}
                </li>
              )
            })}
          </ul>

          <MinnaScene line={t.auth.foxLine} />
        </section>

        {/* Auth card */}
        <section className="mx-auto w-full max-w-[440px]">
          {/* Mobile mini hero */}
          <div className="mb-5 flex items-center gap-4 lg:hidden">
            <div className="relative grid h-[104px] w-[104px] shrink-0 place-items-center">
              <div
                aria-hidden
                className="absolute inset-1.5 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 38% 35%, #ff824d 0%, var(--torii) 48%, color-mix(in srgb, var(--torii) 10%, transparent) 78%)',
                  boxShadow: '0 12px 34px -12px color-mix(in srgb, var(--torii) 60%, transparent)',
                }}
              />
              <Image
                src="/kitsune/pozalar/P04_tabriklash.png"
                alt="Minna — MinnaUz tulki personaji"
                width={140}
                height={140}
                priority
                sizes="104px"
                className="relative h-auto w-[104px] drop-shadow-[0_12px_20px_rgba(20,25,38,0.28)]"
              />
            </div>
            <div className="min-w-0">
              <p className="headline text-[21px] font-extrabold leading-tight text-foreground">
                {t.auth.brandLine1}
                <span className="block text-[var(--torii)]">{t.auth.brandLine2}</span>
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[30px] border border-border bg-card/85 p-6 shadow-[0_36px_90px_-38px_rgba(20,25,38,0.5)] backdrop-blur-2xl sm:p-8">
            <div
              aria-hidden
              className="absolute inset-x-10 top-0 h-[3px] rounded-b-full bg-gradient-to-r from-transparent via-[var(--torii)] to-transparent"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-20 h-44 w-44 rounded-full bg-[var(--torii-soft)] blur-2xl"
            />

            <div className="relative">
              {/* Step progress */}
              <div className="mb-6 flex items-center gap-2">
                <span
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                    progress >= 1 ? 'bg-[var(--torii)]' : 'bg-border'
                  }`}
                />
                <span
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                    progress >= 2 ? 'bg-[var(--torii)]' : 'bg-border'
                  }`}
                />
                <span className="ml-1 w-7 text-right text-[11px] font-bold tabular-nums text-muted-foreground">
                  {step === 'done' ? '✓' : `${progress}/2`}
                </span>
              </div>

              {step === 'done' ? (
                <div className="py-4 text-center">
                  <div className="relative mx-auto h-36 w-36">
                    <div
                      aria-hidden
                      className="absolute inset-4 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle at 38% 35%, #ff824d 0%, var(--torii) 50%, color-mix(in srgb, var(--torii) 10%, transparent) 80%)',
                      }}
                    />
                    <Image
                      src="/kitsune/pozalar/P04_tabriklash.png"
                      alt=""
                      width={160}
                      height={160}
                      className="relative h-auto w-36"
                    />
                    <span className="absolute -right-1 top-0 grid h-9 w-9 place-items-center rounded-full bg-[var(--duo-green)] text-white shadow-lg">
                      <Check className="h-5 w-5" strokeWidth={3} />
                    </span>
                  </div>
                  <h2 className="headline mt-5 text-[26px] font-extrabold">{t.auth.successTitle}</h2>
                  <p className="mt-2 text-[13.5px] text-muted-foreground">{t.auth.successSub}</p>
                </div>
              ) : step === 'email' ? (
                <>
                  <h2 className="headline text-[clamp(1.8rem,3vw,2.2rem)] font-extrabold tracking-tight">
                    {t.auth.title}
                  </h2>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                    {t.auth.sub}
                  </p>

                  <button
                    type="button"
                    onClick={google}
                    disabled={busy !== null}
                    className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl border border-border bg-card px-5 py-3.5 text-[14.5px] font-semibold shadow-xs transition-all duration-200 hover:bg-secondary active:translate-y-px disabled:opacity-60"
                  >
                    <GoogleIcon />
                    {t.auth.google}
                  </button>

                  <div className="my-6 flex items-center gap-3">
                    <span className="h-px flex-1 bg-border" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                      {t.auth.or}
                    </span>
                    <span className="h-px flex-1 bg-border" />
                  </div>

                  <form onSubmit={submitEmail} noValidate>
                    <label
                      htmlFor="email"
                      className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground"
                    >
                      {t.auth.emailLabel}
                    </label>
                    <div className="relative mt-2">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value)
                          setError(null)
                        }}
                        placeholder={t.auth.emailPlaceholder}
                        aria-invalid={Boolean(error)}
                        className="h-12 w-full rounded-2xl border border-border bg-background/80 pl-11 pr-4 text-[15px] outline-none transition-all duration-200 placeholder:text-muted-foreground/60 focus:border-[var(--torii)]/60 focus:ring-4 focus:ring-[var(--torii)]/10"
                      />
                    </div>
                    {error && <p className="mt-2 text-[13px] font-medium text-destructive">{error}</p>}

                    <button
                      type="submit"
                      disabled={busy !== null}
                      className="btn-3d btn-3d-torii mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-[15px] font-bold disabled:opacity-70"
                    >
                      {busy === 'email' ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          {t.auth.sending}
                        </>
                      ) : (
                        <>
                          {t.auth.sendCode}
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>

                  <p className="mt-4 text-center text-[12px] font-medium leading-relaxed text-muted-foreground">
                    <ShieldCheck className="mr-1 inline-block h-3.5 w-3.5 align-[-2px] text-[var(--duo-green)]" />
                    {t.auth.freeNote}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="headline text-[clamp(1.8rem,3vw,2.2rem)] font-extrabold tracking-tight">
                    {t.auth.codeTitle}
                  </h2>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                    {t.auth.codeSub}{' '}
                    <span className="font-semibold break-all text-foreground">{email}</span>
                  </p>

                  {devCodeHint && (
                    <p className="mt-3 inline-flex items-center gap-2 rounded-xl border border-dashed border-[var(--torii)]/40 bg-[var(--torii-soft)] px-3 py-2 text-[12px] font-semibold text-[var(--torii)]">
                      {t.auth.devCode}
                      <span className="font-mono tracking-[0.35em]">{devCodeHint}</span>
                    </p>
                  )}

                  <form onSubmit={submitCode}>
                    <div className="mt-6 flex gap-2">
                      {code.map((digit, i) => (
                        <input
                          key={i}
                          ref={(el) => {
                            boxes.current[i] = el
                          }}
                          value={digit}
                          onChange={(e) => setDigit(i, e.target.value)}
                          onKeyDown={(e) => onDigitKeyDown(i, e)}
                          inputMode="numeric"
                          autoComplete={i === 0 ? 'one-time-code' : 'off'}
                          maxLength={CODE_LENGTH}
                          aria-label={`${i + 1}`}
                          className="headline h-[52px] w-full min-w-0 rounded-2xl border border-border bg-background/80 text-center text-[22px] tabular-nums outline-none transition-all duration-200 focus:border-[var(--torii)]/60 focus:ring-4 focus:ring-[var(--torii)]/10"
                        />
                      ))}
                    </div>
                    {error && <p className="mt-3 text-[13px] font-medium text-destructive">{error}</p>}

                    <button
                      type="submit"
                      disabled={busy !== null}
                      className="btn-3d btn-3d-torii mt-5 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-[15px] font-bold disabled:opacity-70"
                    >
                      {busy === 'code' ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          {t.auth.verifying}
                        </>
                      ) : (
                        t.auth.verify
                      )}
                    </button>
                  </form>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[12.5px] text-muted-foreground">
                    {cooldown > 0 ? (
                      <span className="tabular-nums">
                        {t.auth.resendIn} {cooldown} {t.auth.seconds}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={resendCode}
                        disabled={busy !== null}
                        className="font-semibold text-[var(--torii)] underline underline-offset-4 transition-opacity hover:opacity-80 disabled:opacity-50"
                      >
                        {busy === 'resend' ? t.auth.sending : t.auth.resend}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setStep('email')
                        setCode(Array(CODE_LENGTH).fill(''))
                        setError(null)
                      }}
                      className="inline-flex items-center gap-1 font-medium transition-colors duration-200 hover:text-foreground"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      {t.auth.changeEmail}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <p className="mt-4 px-2 text-center text-[11.5px] leading-relaxed text-muted-foreground">
            {t.auth.terms}
          </p>
        </section>
      </main>
    </div>
  )
}

export default function LoginPage() {
  return <LoginForm />
}
