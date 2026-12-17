'use client';

import Link from 'next/link';
import { ArrowLeft, FileText, ShieldCheck, Scale } from 'lucide-react';
import Nav from '@/components/intro/Nav';
import Footer from '@/components/intro/Footer';
import { useLang } from '@/lib/i18n';
import { getLegalDocument, type LegalDocKey } from '@/lib/legal-content';

export function LegalPageShell({ docKey }: { docKey: LegalDocKey }) {
  const { lang, t } = useLang();
  const doc = getLegalDocument(lang, docKey);

  const navItems: { key: LegalDocKey; href: string; label: string }[] = [
    {
      key: 'terms',
      href: `/${lang}/terms`,
      label: t.landing.footer.legalLinks[0]?.label || 'Foydalanish qoidalari',
    },
    {
      key: 'offer',
      href: `/${lang}/offer`,
      label: t.landing.footer.legalLinks[1]?.label || 'Ommaviy oferta',
    },
    {
      key: 'privacy',
      href: `/${lang}/privacy`,
      label: t.landing.footer.legalLinks[2]?.label || 'Maxfiylik siyosati',
    },
  ];

  const Icon =
    docKey === 'privacy' ? ShieldCheck : docKey === 'offer' ? Scale : FileText;

  return (
    <div id="top" className="min-h-screen bg-background text-foreground">
      <Nav />
      <main className="pt-28 pb-16 sm:pt-32 sm:pb-24">
        <div className="mx-auto max-w-[820px] px-5 space-y-8">
          <Link
            href={`/${lang}`}
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.notFound.home}</span>
          </Link>

          <header className="space-y-4 rounded-[28px] border border-border bg-card p-6 sm:p-8 shadow-xs">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--torii-soft)] px-3 py-1 text-xs font-bold text-[var(--torii)]">
              <Icon className="h-3.5 w-3.5" />
              <span>{doc.eyebrow}</span>
            </div>
            <h1 className="headline text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              {doc.title}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {doc.summary}
            </p>
            <p className="text-xs font-medium text-muted-foreground/80">
              {doc.updatedAt}
            </p>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-border/60">
              {navItems.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    item.key === docKey
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-border bg-secondary/50 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </header>

          <div className="space-y-5">
            {doc.sections.map((section) => (
              <section
                key={section.heading}
                id={section.id}
                className="scroll-mt-24 rounded-[24px] border border-border bg-card p-6 sm:p-7 space-y-3 shadow-2xs"
              >
                <h2 className="text-lg sm:text-xl font-bold text-foreground">
                  {section.heading}
                </h2>
                <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-muted-foreground">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
