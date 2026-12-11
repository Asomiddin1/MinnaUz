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
            'gap-1.5 cursor-pointer rounded-full text-xs font-semibold border border-white/[0.06] bg-[#151D2E] hover:bg-[#1E293B] px-3 h-9 text-[#F1F5F9] transition-colors duration-200',
        })}
      >
        <Languages className="h-3.5 w-3.5 text-[#94A3B8]" />
        <span>{activeOption.short}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-44 rounded-[16px] border border-white/[0.06] bg-[#111827] p-1.5 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.85)]"
      >
        {LANGUAGE_OPTIONS.map((item) => {
          const isSelected = activeCode === item.code;
          return (
            <DropdownMenuItem
              key={item.code}
              onClick={() => handleSelect(item.code)}
              className={`flex items-center justify-between cursor-pointer rounded-[12px] px-3 py-2 text-[13px] transition-colors duration-150 ${
                isSelected
                  ? 'bg-[#FF5A1F]/10 font-semibold text-[#F1F5F9]'
                  : 'text-[#94A3B8] hover:bg-[#151D2E] hover:text-[#F1F5F9]'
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
