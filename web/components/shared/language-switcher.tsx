'use client';

import * as React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Check, Languages } from 'lucide-react';
import { useLang, type Lang } from '@/lib/i18n';

import { buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const LANGUAGE_OPTIONS: { code: Lang; label: string; short: string }[] = [
  { code: 'uz', label: 'Oʻzbekcha', short: 'UZ' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ru', label: 'Русский', short: 'RU' },
  { code: 'ja', label: '日本語', short: 'JP' },
];

export function LanguageSwitcher() {
  const { lang, setLang } = useLang();
  const router = useRouter();
  const pathname = usePathname();

  const handleSelect = (newLang: Lang) => {
    const canonicalLang = newLang === 'jp' ? 'ja' : newLang;
    setLang(canonicalLang);
    if (!pathname) return;

    const segments = pathname.split('/');
    if (['uz', 'ru', 'en', 'ja', 'jp'].includes(segments[1])) {
      segments[1] = canonicalLang;
    } else {
      segments.splice(1, 0, canonicalLang);
    }
    const newPath = segments.join('/') || `/${canonicalLang}`;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    router.push(`${newPath}${search}${hash}`);
  };

  const activeCode = lang === 'jp' ? 'ja' : lang;
  const activeOption =
    LANGUAGE_OPTIONS.find((item) => item.code === activeCode) || LANGUAGE_OPTIONS[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={buttonVariants({
          variant: 'ghost',
          size: 'sm',
          className:
            'gap-1.5 cursor-pointer rounded-full text-xs font-semibold border border-border bg-secondary hover:bg-secondary/80 px-3 h-9 text-foreground transition-colors duration-200',
        })}
      >
        <Languages className="h-3.5 w-3.5 text-muted-foreground" />
        <span>{activeOption.short}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-44 rounded-[16px] border border-border bg-card p-1.5 shadow-xl"
      >
        {LANGUAGE_OPTIONS.map((item) => {
          const isSelected = activeCode === item.code;
          return (
            <DropdownMenuItem
              key={item.code}
              onClick={() => handleSelect(item.code)}
              className={`flex items-center justify-between cursor-pointer rounded-[12px] px-3 py-2 text-[13px] transition-colors duration-150 ${
                isSelected
                  ? 'bg-[#FF5A1F]/12 font-semibold text-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#FF5A1F] w-5">
                  {item.short}
                </span>
                <span>{item.label}</span>
              </span>
              {isSelected && <Check className="h-3.5 w-3.5 text-[#FF5A1F]" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
