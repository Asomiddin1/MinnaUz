'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Send } from 'lucide-react'
import { Reveal } from './primitives'
import { useLang } from '../../lib/i18n'
import { useAuth } from '../../lib/auth-context'
import Logo from './Logo'

export default function Footer() {
  const { t, lang } = useLang()
  const { isAuthenticated, user } = useAuth()
  const bottom = t.landing.bottomCta
  const f = t.landing.footer

  const authTarget = isAuthenticated
    ? user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'
      ? `/${lang}/admin`
      : `/${lang}/dashboard`
    : `/${lang}/auth/login`

  return (
    <footer className="border-t border-border">
      {/* Bottom Conversion Banner */}
      <div className="mx-auto max-w-[820px] px-5 py-20 sm:py-24 text-center">
        <Reveal>
          <div className="mx-auto mb-5 relative h-28 w-28 animate-float-slow">
            <Image
              src="/kitsune/pozalar/P07_dam_olish.png"
              alt="Kitsune enjoying tea"
              fill
              className="object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.16)]"
            />
          </div>
          <h2 className="headline mx-auto max-w-[16ch] text-[clamp(2.1rem,5.2vw,3.8rem)] font-extrabold text-foreground">
            {bottom.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-[44ch] text-[15.5px] text-muted-foreground">
            {bottom.sub}
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href={authTarget}
              className="btn-3d btn-3d-torii inline-flex items-center gap-2 rounded-2xl px-7 py-4 text-[15.5px] font-extrabold"
            >
              <span>{bottom.cta}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </div>

      {/* 4-Column Footer */}
      <div className="border-t border-border bg-card/40">
        <div className="mx-auto grid max-w-[1120px] gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-3 max-w-[26ch] text-[13.5px] leading-relaxed text-muted-foreground">
              {f.tagline}
            </p>
            <p className="mt-3 font-jp text-[13px] font-semibold text-[var(--torii)]">
              日本語を、みんなで
            </p>
          </div>

          <div>
            <p className="text-[12.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              {f.platformTitle}
            </p>
            <ul className="mt-4 space-y-2.5">
              {f.platformLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={`/${lang}${link.href}`}
                    className="text-[14px] text-foreground/80 transition-colors hover:text-[var(--torii)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[12.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              {f.contactTitle}
            </p>
            <ul className="mt-4 space-y-2.5 text-[14px] text-foreground/80">
              <li>
                <a href={`mailto:${f.contactItems.email}`} className="hover:text-[var(--torii)]">
                  {f.contactItems.email}
                </a>
              </li>
              <li>
                <a
                  href={f.contactItems.telegramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--torii)]"
                >
                  {f.contactItems.telegramLabel}
                </a>
              </li>
              <li>
                <a
                  href={f.contactItems.channelHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--torii)]"
                >
                  {f.contactItems.channelLabel}
                </a>
              </li>
              <li className="text-muted-foreground">{f.contactItems.city}</li>
            </ul>
          </div>

          <div>
            <p className="text-[12.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              {f.legalTitle}
            </p>
            <ul className="mt-4 space-y-2.5">
              {f.legalLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={`/${lang}${link.href}`}
                    className="text-[14px] text-foreground/80 transition-colors hover:text-[var(--torii)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-6 text-[12.5px] text-muted-foreground">
          <p>{f.rights}</p>
          <p>{f.contactItems.city}</p>
        </div>
      </div>

      {/* Floating Telegram Pill (Page 5 of 3D variant.pdf) */}
      <a
        href={f.contactItems.telegramHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={f.telegramFloating}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-2xl bg-[#229ED9] px-4 py-2.5 text-[13.5px] font-bold text-white shadow-[0_4px_0_#1779a8,0_14px_28px_-8px_rgba(34,158,217,0.65)] transition-all hover:brightness-105 active:translate-y-[2px]"
      >
        <Send className="h-4 w-4" />
        <span>{f.telegramFloating}</span>
      </a>
    </footer>
  )
}
