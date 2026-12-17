'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  PlayCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { api, getMediaUrl, type BannerItem, type NotificationItem } from '@/lib/api';
import { NotificationModal } from '@/components/dashboard/notification-modal';

const DISMISSED_STORAGE_KEY = 'minna_dismissed_banners';
const DEFAULT_BANNER_IMAGE = '/new-default-banner.jpg';

function readDismissedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DISMISSED_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function AnnouncementBanner({ lang }: { lang: string }) {
  const [banners, setBanners] = React.useState<BannerItem[]>([]);
  const [dismissedIds, setDismissedIds] = React.useState<string[]>([]);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [modalNotification, setModalNotification] = React.useState<NotificationItem | null>(null);

  React.useEffect(() => {
    let active = true;
    api
      .getPublicBanners()
      .then((list) => {
        if (!active) return;
        setDismissedIds(readDismissedIds());
        if (Array.isArray(list)) {
          setBanners(list);
        }
      })
      .catch(() => {
        // Non-critical dashboard announcement
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleBanners = React.useMemo(
    () =>
      banners.filter(
        (b) => b.isActive && !(b.isDismissible && dismissedIds.includes(b.id)),
      ),
    [banners, dismissedIds],
  );

  if (visibleBanners.length === 0) {
    return null;
  }

  const safeIndex = activeIndex % visibleBanners.length;
  const current = visibleBanners[safeIndex];

  const handleDismiss = (id: string) => {
    const next = Array.from(new Set([...dismissedIds, id]));
    setDismissedIds(next);
    try {
      localStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setActiveIndex(0);
  };

  const resolveLinkHref = (rawUrl?: string | null) => {
    const url = (rawUrl || '/dashboard').trim();
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return { href: url, external: true };
    }
    const normalized = url.startsWith('/') ? url : `/${url}`;
    if (/^\/(uz|ru|en|ja|jp)(\/|$)/.test(normalized)) {
      return { href: normalized, external: false };
    }
    return { href: `/${lang}${normalized}`, external: false };
  };

  const renderAction = (banner: BannerItem) => {
    if (banner.actionType === 'NOTIFICATION_DETAIL' && banner.notification) {
      return (
        <button
          type="button"
          onClick={() => setModalNotification(banner.notification || null)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF5A1F] hover:bg-[#FF7A45] px-4 py-2 text-xs font-bold text-white transition-colors cursor-pointer shrink-0"
        >
          {banner.btnIcon === 'PlayCircle' ? (
            <PlayCircle className="h-3.5 w-3.5" />
          ) : (
            <ArrowRight className="h-3.5 w-3.5" />
          )}
          <span>{banner.btnText || 'Batafsil'}</span>
        </button>
      );
    }

    if (banner.actionType === 'PLAN_MODAL') {
      return (
        <Link
          href={`/${lang}/dashboard/premium`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2 text-xs font-bold text-black transition-colors shrink-0"
        >
          <Crown className="h-3.5 w-3.5" />
          <span>{banner.btnText || 'Pro tariflar'}</span>
        </Link>
      );
    }

    const { href, external } = resolveLinkHref(banner.btnUrl);
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary hover:bg-primary/90 px-4 py-2 text-xs font-bold text-primary-foreground transition-colors shrink-0"
        >
          <span>{banner.btnText || 'Batafsil'}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      );
    }

    return (
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 rounded-xl bg-primary hover:bg-primary/90 px-4 py-2 text-xs font-bold text-primary-foreground transition-colors shrink-0"
      >
        <span>{banner.btnText || 'Batafsil'}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    );
  };

  return (
    <>
      <div className="relative overflow-hidden rounded-[20px] border border-border bg-card shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch justify-between gap-4 p-4 sm:p-5">
          <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
            <div className="relative hidden xs:block h-16 w-24 sm:h-18 sm:w-28 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getMediaUrl(current.image) || DEFAULT_BANNER_IMAGE}
                alt={current.title}
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_BANNER_IMAGE;
                }}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FF5A1F]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#FF5A1F]">
                  <Sparkles className="h-3 w-3" />
                  <span>{current.tag || 'Yangilik'}</span>
                </span>
                {visibleBanners.length > 1 && (
                  <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                    {safeIndex + 1} / {visibleBanners.length}
                  </span>
                )}
              </div>

              <h3 className="text-sm sm:text-base font-bold text-foreground truncate">
                {current.title}
              </h3>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {current.desc}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
            {visibleBanners.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      (prev - 1 + visibleBanners.length) % visibleBanners.length,
                    )
                  }
                  aria-label="Oldingi banner"
                  className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-secondary/60 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev + 1) % visibleBanners.length)
                  }
                  aria-label="Keyingi banner"
                  className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-secondary/60 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {renderAction(current)}

            {current.isDismissible && (
              <button
                type="button"
                onClick={() => handleDismiss(current.id)}
                aria-label="Bannerni yopish"
                className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <NotificationModal
        isOpen={Boolean(modalNotification)}
        notification={modalNotification}
        onClose={() => setModalNotification(null)}
      />
    </>
  );
}
