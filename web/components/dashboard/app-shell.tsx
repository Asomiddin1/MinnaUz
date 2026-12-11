'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from '@/components/dashboard/sidebar';
import { TopBar, LevelBar } from '@/components/dashboard/header';
import { GlobalSearchModal } from '@/components/dashboard/global-search-modal';
import { DashboardTabProvider } from '@/components/dashboard/tab-context';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFullBleedProfile = pathname?.includes('/dashboard/profile');
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = React.useState(false);

  React.useEffect(() => {
    if (!mobileSidebarOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileSidebarOpen]);

  return (
    <DashboardTabProvider>
      <div className="flex min-h-screen bg-[#0A0F1C]">
        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onMobileClose={() => setMobileSidebarOpen(false)}
          onSearchOpen={() => setIsSearchModalOpen(true)}
        />

        <div className="flex flex-1 flex-col min-w-0">
          <header className="sticky top-0 z-40 flex flex-col border-b border-white/[0.06] bg-[#0A0F1C]/88 backdrop-blur-xl w-full">
            <TopBar
              onMenuClick={() => setMobileSidebarOpen(true)}
              onSearchOpen={() => setIsSearchModalOpen(true)}
            />
            <LevelBar />
          </header>

          <main
            className={
              isFullBleedProfile
                ? 'flex-1 pb-24 md:pb-10'
                : 'flex-1 p-4 pb-24 sm:p-6 md:pb-10 lg:p-8'
            }
          >
            <div className={isFullBleedProfile ? 'w-full' : 'mx-auto max-w-[1240px]'}>
              {children}
            </div>
          </main>
        </div>
      </div>

      <GlobalSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
      />
    </DashboardTabProvider>
  );
}
