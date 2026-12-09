'use client'

import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { Reveal } from './primitives'
import { useLang } from '../../lib/i18n'

export default function FaqSection() {
  const { t } = useLang()
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const faq = t.landing.faq

  return (
    <section id="faq" className="border-t border-border py-20 sm:py-24 scroll-mt-20">
      <div className="mx-auto max-w-[780px] px-5">
        <Reveal>
          <h2 className="headline text-center text-[clamp(1.9rem,4vw,2.9rem)] font-extrabold text-foreground">
            {faq.heading}
          </h2>
        </Reveal>

        <div className="mt-10 space-y-3">
          {faq.items.map((item, idx) => {
            const isOpen = openIndex === idx
            return (
              <Reveal key={item.q} delay={idx * 40}>
                <div className="overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-[var(--torii)]/35">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center gap-3 px-5 py-4 text-left cursor-pointer"
                  >
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 text-[var(--torii)] transition-transform duration-200 ${
                        isOpen ? 'rotate-90' : ''
                      }`}
                    />
                    <span className="text-[15px] font-bold text-foreground">{item.q}</span>
                  </button>
                  {isOpen && (
                    <div className="border-t border-border/60 bg-secondary/25 px-5 py-4 pl-12 text-[14.5px] leading-relaxed text-muted-foreground animate-in fade-in duration-200">
                      {item.a}
                    </div>
                  )}
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
