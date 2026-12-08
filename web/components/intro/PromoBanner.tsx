'use client'

import { useState } from 'react'
import { ArrowRight, Award, CheckCircle2, Send, X } from 'lucide-react'
import { Reveal } from './primitives'
import { useLang } from '../../lib/i18n'

export default function PromoBanner() {
  const { t } = useLang()
  const [modalOpen, setModalOpen] = useState(false)
  const promo = t.landing.promo

  return (
    <section id="promo" className="py-10 sm:py-14">
      <div className="mx-auto max-w-[1160px] px-5">
        <Reveal>
          <div
            className="relative overflow-hidden rounded-[32px] p-7 sm:p-11 text-white shadow-[0_28px_70px_-20px_color-mix(in_srgb,var(--torii)_65%,transparent)]"
            style={{
              background:
                'radial-gradient(120% 140% at 85% 20%, rgba(255, 195, 113, 0.25), transparent 55%), linear-gradient(135deg, #f2582c 0%, var(--torii) 55%, #cf320e 100%)',
            }}
          >
            <div className="relative z-10 grid items-center gap-8 md:grid-cols-[240px_1fr]">
              {/* Tilted 3D Certificate Card */}
              <div className="mx-auto w-56 sm:w-60 -rotate-3 transition-transform duration-500 hover:rotate-0">
                <div className="rounded-3xl bg-white p-5 text-[#141926] shadow-[0_24px_40px_-14px_rgba(0,0,0,0.45)] border-b-[6px] border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--torii-soft)] text-[var(--torii)] font-extrabold text-xl">
                      2
                    </span>
                    <Award className="h-6 w-6 text-amber-500" />
                  </div>
                  <p className="mt-4 text-[19px] font-extrabold leading-tight text-[#141926]">
                    {promo.cardTop}
                  </p>
                  <p className="mt-1.5 font-jp text-[13px] font-bold text-[var(--torii)]">
                    {promo.cardJp}
                  </p>
                </div>
              </div>

              {/* Copy & Tactile White CTA */}
              <div className="text-center md:text-left">
                <h2 className="headline text-[clamp(1.75rem,3.6vw,2.7rem)] font-extrabold leading-tight text-white">
                  {promo.heading}
                </h2>
                <p className="mt-3.5 max-w-[54ch] text-[15.5px] sm:text-[17px] leading-relaxed text-white/90 mx-auto md:mx-0">
                  {promo.body}
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="btn-3d btn-3d-white inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-[14.5px] font-extrabold cursor-pointer"
                  >
                    <span>{promo.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Certificate Submission Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm animate-in fade-in"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--torii-soft)] text-[var(--torii)]">
                  <Award className="h-5 w-5" />
                </span>
                <h3 className="headline text-[19px] font-bold text-foreground">{promo.modalTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={promo.modalClose}
                className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-[14.5px] leading-relaxed text-muted-foreground">
              {promo.modalBody}
            </p>

            <ul className="mt-5 space-y-2.5">
              {promo.modalSteps.map((step) => (
                <li key={step} className="flex items-start gap-2.5 text-[13.5px] text-foreground">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--duo-green)] mt-0.5" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href="https://t.me/Mira1_08"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d btn-3d-torii flex-1 inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-[14px] font-bold"
              >
                <Send className="h-4 w-4" />
                <span>{promo.telegramBtn}</span>
              </a>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-2xl border border-border bg-secondary px-4 py-3 text-[14px] font-semibold text-foreground hover:bg-secondary/80 cursor-pointer"
              >
                {promo.modalClose}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
