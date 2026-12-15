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
  const isLessonFocusMode = Boolean(
    pathname?.includes('/dashboard/courses/') && pathname?.includes('/lessons/'),
  );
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
      <div className="flex min-h-screen bg-background text-foreground">
        {!isLessonFocusMode && (
          <Sidebar
            mobileOpen={mobileSidebarOpen}
            onMobileClose={() => setMobileSidebarOpen(false)}
            onSearchOpen={() => setIsSearchModalOpen(true)}
          />
        )}

        <div className="flex flex-1 flex-col min-w-0">
          <header className="sticky top-0 z-40 flex flex-col border-b border-border bg-background/88 backdrop-blur-xl w-full">
            <TopBar
              hideMenuButton={isLessonFocusMode}
              isLessonFocusMode={isLessonFocusMode}
              onMenuClick={() => setMobileSidebarOpen(true)}
              onSearchOpen={() => setIsSearchModalOpen(true)}
            />
            {!isLessonFocusMode && <LevelBar />}
          </header>

          <main
            className={
              isFullBleedProfile
                ? 'flex-1 pb-24 md:pb-10'
                : isLessonFocusMode
                  ? 'flex-1 p-3 pb-16 sm:p-5 lg:p-8'
                  : 'flex-1 p-4 pb-24 sm:p-6 md:pb-10 lg:p-8'
            }
          >
            <div
              className={
                isFullBleedProfile || isLessonFocusMode
                  ? 'w-full max-w-[1440px] mx-auto'
                  : 'mx-auto max-w-[1240px]'
              }
            >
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
