'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Video,
  FileCheck2,
  Sparkles,
  User,
  LogOut,
  X,
  PanelLeftClose,
  PanelLeft,
  Shield,
  Crown,
  GraduationCap,
  Search,
} from 'lucide-react';

import { useLang } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';
import { LogoMark } from '@/components/intro/Logo';
import { UserAvatar } from '@/components/shared/user-avatar';

interface NavItem {
  label: string;
  shortLabel?: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const Sidebar = DashboardSidebar;

export function DashboardSidebar({
  mobileOpen = false,
  onMobileClose,
  onSearchOpen,
}: {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  onSearchOpen?: () => void;
}) {
  const { lang } = useLang();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        if (localStorage.getItem('minna-sidebar-collapsed') === 'true') {
          setIsCollapsed(true);
        }
      } catch {
        // ignore
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('minna-sidebar-collapsed', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Global navigation items (never changes with JLPT level)
  const navItems: NavItem[] = [
    {
      label: 'Bosh sahifa',
      shortLabel: 'Bosh sahifa',
      href: `/${lang}/dashboard`,
      icon: LayoutDashboard,
    },
    {
      label: 'Videolar',
      shortLabel: 'Videolar',
      href: `/${lang}/dashboard/videos`,
      icon: Video,
    },
    {
      label: 'JLPT',
      shortLabel: 'JLPT',
      href: `/${lang}/dashboard/tests`,
      icon: FileCheck2,
    },
    {
      label: 'Premium',
      shortLabel: 'Premium',
      href: `/${lang}/dashboard/premium`,
      icon: Sparkles,
    },
    {
      label: 'Profil',
      shortLabel: 'Profil',
      href: `/${lang}/dashboard/profile`,
      icon: User,
    },
  ];

  const isActive = (href: string) => {
    if (href === `/${lang}/dashboard`) {
      return pathname === `/${lang}/dashboard`;
    }
    return pathname.startsWith(href);
  };

  const canAccessAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  const canAccessTeacher =
    user?.role === 'TEACHER' || user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  const renderNavContent = (isMobileDrawer = false) => (
    <div
      className={`flex h-full flex-col justify-between bg-card border-r border-border transition-all duration-300 ease-in-out ${
        !isMobileDrawer && isCollapsed ? 'p-2.5 items-center' : 'p-4'
      }`}
    >
      <div className="w-full space-y-5">
        {/* Top: Brand Logo & Collapse / Close Toggle */}
        <div
          className={`flex items-center pt-1 pb-1 ${
            !isMobileDrawer && isCollapsed ? 'justify-center' : 'justify-between px-2'
          }`}
        >
          {isMobileDrawer || !isCollapsed ? (
            <>
              <Link
                href={`/${lang}/dashboard`}
                onClick={onMobileClose}
                className="flex items-center gap-2.5"
              >
                <LogoMark className="h-9 w-9" />
                <span className="text-[18px] font-bold tracking-tight text-foreground">
                  MinnaUz
                </span>
              </Link>
              <div className="flex items-center gap-1">
                {!isMobileDrawer ? (
                  <button
                    type="button"
                    onClick={toggleCollapse}
                    title="Panelni yigʻish"
                    aria-label="Panelni yigʻish"
                    className="hidden md:grid h-8 w-8 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
                  >
                    <PanelLeftClose className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onMobileClose}
                    className="grid h-8 w-8 place-items-center rounded-full border border-border text-foreground hover:bg-secondary cursor-pointer"
                    aria-label="Menyuni yopish"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <Link href={`/${lang}/dashboard`} title="MinnaUz" className="grid place-items-center">
                <LogoMark className="h-9 w-9" />
              </Link>
              <button
                type="button"
                onClick={toggleCollapse}
                title="Panelni kengaytirish"
                aria-label="Panelni kengaytirish"
                className="hidden md:grid h-8 w-8 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <PanelLeft className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {isMobileDrawer && (
          <button
            type="button"
            onClick={() => {
              onMobileClose?.();
              onSearchOpen?.();
            }}
            className="flex h-10 w-full items-center gap-2 rounded-xl border border-border bg-secondary px-3 text-left text-xs text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span>Qidirish...</span>
          </button>
        )}

        {/* 5 Global Navigation items */}
        <nav className="space-y-1 pt-1" aria-label="Asosiy navigatsiya">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={!isMobileDrawer && isCollapsed ? item.label : undefined}
                onClick={onMobileClose}
                className={`relative group flex items-center rounded-[14px] text-[14px] font-semibold transition-all duration-200 ${
                  !isMobileDrawer && isCollapsed
                    ? 'h-11 w-11 justify-center mx-auto'
                    : 'justify-start gap-3 px-3.5 py-2.5'
                } ${
                  active
                    ? 'bg-[#FF5A1F]/12 text-foreground'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[2px] rounded-full bg-[#FF5A1F]"
                  />
                )}
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    active ? 'text-[#FF5A1F]' : 'text-muted-foreground group-hover:text-foreground'
                  }`}
                />
                {(isMobileDrawer || !isCollapsed) && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Role Panels + User Card + Chiqish */}
      <div className="w-full pt-4 border-t border-border space-y-2 shrink-0">
        {canAccessAdmin && (
          <Link
            href={`/${lang}/admin`}
            onClick={onMobileClose}
            title={!isMobileDrawer && isCollapsed ? 'Admin paneli' : undefined}
            className={`flex items-center rounded-xl text-[13px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-500/10 hover:bg-purple-500/20 transition-colors ${
              !isMobileDrawer && isCollapsed ? 'h-10 w-10 justify-center mx-auto' : 'gap-2.5 px-3 py-2'
            }`}
          >
            <Shield className="h-4 w-4 shrink-0" />
            {(isMobileDrawer || !isCollapsed) && <span>Admin paneli</span>}
          </Link>
        )}

        {canAccessTeacher && (
          <Link
            href={`/${lang}/teacher`}
            onClick={onMobileClose}
            title={!isMobileDrawer && isCollapsed ? 'Oʻqituvchi paneli' : undefined}
            className={`flex items-center rounded-xl text-[13px] font-semibold text-emerald-600 dark:text-[#22C55E] bg-emerald-500/10 hover:bg-emerald-500/20 transition-colors ${
              !isMobileDrawer && isCollapsed ? 'h-10 w-10 justify-center mx-auto' : 'gap-2.5 px-3 py-2'
            }`}
          >
            <GraduationCap className="h-4 w-4 shrink-0" />
            {(isMobileDrawer || !isCollapsed) && <span>Oʻqituvchi paneli</span>}
          </Link>
        )}

        {isMobileDrawer || !isCollapsed ? (
          <>
            <Link
              href={`/${lang}/dashboard/profile`}
              onClick={onMobileClose}
              className="flex items-center gap-3 p-2 rounded-xl transition-colors hover:bg-secondary group"
            >
              <UserAvatar user={user} size="md" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-[13px] font-semibold text-foreground group-hover:text-[#FF5A1F] transition-colors">
                    {user?.fullName || user?.email?.split('@')[0] || 'Foydalanuvchi'}
                  </p>
                  {user?.isPro ? (
                    <span className="shrink-0 inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-600 dark:text-[#F5B942]">
                      <Crown className="h-3 w-3" />
                      <span>PRO</span>
                    </span>
                  ) : (
                    <span className="shrink-0 inline-flex items-center rounded-md bg-secondary px-1.5 py-0.5 text-[9px] font-semibold text-muted-foreground">
                      FREE
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] text-muted-foreground">
                  {user?.email || 'user@example.com'}
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-semibold text-rose-500 dark:text-rose-400 transition-colors hover:bg-rose-500/10 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Chiqish</span>
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Link
              href={`/${lang}/dashboard/profile`}
              title={user?.fullName || user?.email || 'Profil'}
              className="grid place-items-center transition-transform hover:scale-105"
            >
              <UserAvatar user={user} size="md" />
            </Link>
            <button
              type="button"
              onClick={logout}
              title="Chiqish"
              className="grid h-8 w-8 place-items-center rounded-lg text-rose-500 dark:text-rose-400 transition-colors hover:bg-rose-500/10 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onMobileClose}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs md:hidden animate-in fade-in"
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-300 ease-in-out md:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderNavContent(true)}
      </div>

      <aside
        className={`hidden h-screen shrink-0 md:sticky md:top-0 md:block transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-[72px]' : 'w-60'
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Bottom Tab Bar (5 global items) */}
      <nav
        aria-label="Mobil navigatsiya"
        className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-border bg-background/95 backdrop-blur-xl px-2 py-1.5 safe-area-bottom"
      >
        <div className="grid grid-cols-5 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors ${
                  active ? 'bg-[#FF5A1F]/12 text-foreground' : 'text-muted-foreground'
                }`}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-7 rounded-full bg-[#FF5A1F]"
                  />
                )}
                <Icon className={`h-4 w-4 ${active ? 'text-[#FF5A1F]' : ''}`} />
                <span className="truncate max-w-full">{item.shortLabel || item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
