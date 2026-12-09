'use client';

import * as React from 'react';
import { Globe } from 'lucide-react';
import { useLang } from '@/lib/i18n';

export function SocialLinks() {
  const { t } = useLang();
  const sDict = ((t as { onboarding?: { hero?: { socialLinks?: Record<string, string> } } })?.onboarding?.hero?.socialLinks) || {};

  // Channel data with available lucide icons
  const channels = [
    {
      name: 'Telegram',
      Icon: Globe,
      href: 'https://t.me/MinaUzBot',
      description: sDict?.telegramDesc || 'Obuna boʻling va kunlik soʻz oling',
      color: 'text-blue-500',
    },
    {
      name: 'YouTube',
      Icon: Globe,
      href: 'https://youtube.com/@MinnaUz',
      description: sDict?.youtubeDesc || 'Video darslar va JLPT sinovlari',
      color: 'text-red-500',
    },
    {
      name: 'Instagram',
      Icon: Globe,
      href: 'https://instagram.com/minnauz',
      description: sDict?.instagramDesc || 'Yangiliklar va foydali maslahatlar',
      color: 'text-pink-500',
    },
  ];

  return (
    <div className="rounded-[20px] border border-border bg-card p-6 space-y-4">
      <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--torii)] mb-4">
        {sDict?.title || 'Kanallar'}
      </span>

      <div className="grid grid-cols-2 gap-3">
        {channels.map((channel) => (
          <div
            key={channel.name}
            className="group rounded-[12px] border border-transparent hover:border-[var(--torii)]/30 bg-secondary/50 p-4 transition-all cursor-pointer hover:bg-secondary/80"
            onClick={() => window.open(channel.href, '_blank')}
          >
            <div className="flex items-center gap-3 mb-2">
              <channel.Icon
                className={`h-5 w-5 ${channel.color}`}
              />
              <span className="font-medium text-foreground">
                {channel.name}
              </span>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {channel.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}