'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Award, LayoutGrid, Shield, Sparkles } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useLang } from '@/lib/i18n';
import { useThemeCtx } from '@/lib/theme';
import {
  api,
  type CoinTransaction,
  type JlptTestStats,
  type JlptUserTestHistoryItem,
  type MySubscriptionResponse,
  type UserCoinsState,
  type UserDashboardStats,
  type UserStudyPlan,
} from '@/lib/api';
import { getNextJLPTExamDate } from '@/lib/jlpt';
import { StudyPlanModal } from '@/components/dashboard/study-plan-modal';
import { AvatarModal } from '@/components/dashboard/avatar-modal';
import { EditProfileModal } from '@/components/dashboard/profile/edit-profile-modal';
import { ProfileHeroHeader } from '@/components/dashboard/profile/profile-hero-header';
import { ProfileOverviewTab } from '@/components/dashboard/profile/profile-overview-tab';
import { ProfileTestsTab } from '@/components/dashboard/profile/profile-tests-tab';
import { ProfileRewardsTab } from '@/components/dashboard/profile/profile-rewards-tab';
import { ProfileSecurityTab } from '@/components/dashboard/profile/profile-security-tab';

type ProfileTabId = 'overview' | 'tests' | 'rewards' | 'security';

export default function ProfilePage() {
  const { user, devices, fetchDevices, revokeDevice, logout } = useAuth();
  const { lang } = useLang();
  const { theme, setTheme } = useThemeCtx();

  const [activeTab, setActiveTab] = React.useState<ProfileTabId>('overview');
  const [revokingId, setRevokingId] = React.useState<string | null>(null);
  const [refreshing, setRefreshing] = React.useState(false);
  const [initialLoading, setInitialLoading] = React.useState(true);

  // Domain state
  const [studyPlan, setStudyPlan] = React.useState<UserStudyPlan | null>(null);
  const [mySub, setMySub] = React.useState<MySubscriptionResponse | null>(null);
  const [subLoading, setSubLoading] = React.useState(true);
  const [coinsState, setCoinsState] = React.useState<UserCoinsState | null>(null);
  const [coinHistory, setCoinHistory] = React.useState<CoinTransaction[]>([]);
  const [dashboardStats, setDashboardStats] = React.useState<UserDashboardStats | null>(null);
  const [testStats, setTestStats] = React.useState<JlptTestStats | null>(null);
  const [testHistory, setTestHistory] = React.useState<JlptUserTestHistoryItem[]>([]);

  // Modals state
  const [isPlanModalOpen, setIsPlanModalOpen] = React.useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = React.useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = React.useState(false);
  const [showSuccessToast, setShowSuccessToast] = React.useState(false);

  const examInfo = React.useMemo(() => getNextJLPTExamDate(), []);

  const loadAllData = React.useCallback(async () => {
    const results = await Promise.allSettled([
      fetchDevices(),
      api.getStudyPlan(),
      api.getMySubscription(),
      api.getUserCoins(),
      api.getCoinHistory(),
      api.getUserDashboardStats(),
      api.getJlptTestStats(),
      api.getJlptTestHistory(9),
    ]);

    if (results[1].status === 'fulfilled') setStudyPlan(results[1].value);
    if (results[2].status === 'fulfilled') setMySub(results[2].value);
    if (results[3].status === 'fulfilled') setCoinsState(results[3].value);
    if (results[4].status === 'fulfilled') setCoinHistory(results[4].value);
    if (results[5].status === 'fulfilled') setDashboardStats(results[5].value);
    if (results[6].status === 'fulfilled') setTestStats(results[6].value);
    if (results[7].status === 'fulfilled') setTestHistory(results[7].value);

    setSubLoading(false);
    setInitialLoading(false);
  }, [fetchDevices]);

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadAllData();
    });
    return () => cancelAnimationFrame(frame);
  }, [loadAllData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAllData();
    setRefreshing(false);
  };

  const handleRevoke = async (deviceId: string) => {
    setRevokingId(deviceId);
    try {
      await revokeDevice(deviceId);
    } finally {
      setRevokingId(null);
    }
  };

  const handleProfileUpdated = () => {
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  const tabs: {
    id: ProfileTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'overview', label: 'Umumiy', icon: LayoutGrid },
    {
      id: 'tests',
      label: 'Testlar',
      icon: Award,
      count: testStats?.totalTestsTaken ?? 0,
    },
    { id: 'rewards', label: 'Ramkalar va Tangalar', icon: Sparkles },
    { id: 'security', label: 'Qurilmalar va Xavfsizlik', icon: Shield },
  ];

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-300">
      {/* Modals */}
      <StudyPlanModal
        isOpen={isPlanModalOpen}
        initialPlan={studyPlan}
        onClose={() => setIsPlanModalOpen(false)}
        onSaved={(newPlan) => {
          setStudyPlan(newPlan);
          loadAllData();
        }}
      />

      <AvatarModal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
      />

      <EditProfileModal
        isOpen={isEditProfileModalOpen}
        onClose={() => setIsEditProfileModalOpen(false)}
        onSuccess={handleProfileUpdated}
      />

      {/* Portfolio-style Profile Hero Header */}
      <ProfileHeroHeader
        user={user}
        lang={lang}
        theme={theme}
        onSetTheme={setTheme}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        onOpenAvatarModal={() => setIsAvatarModalOpen(true)}
        onOpenEditModal={() => setIsEditProfileModalOpen(true)}
        onOpenPlanModal={() => setIsPlanModalOpen(true)}
        showSavedToast={showSuccessToast}
        studyPlan={studyPlan}
        subscription={mySub}
        coinsState={coinsState}
        dashboardStats={dashboardStats}
        testStats={testStats}
      />

      {/* Underlined Tab Navigation */}
      <div className="border-b border-border/70 px-5 sm:px-8 lg:px-12">
        <nav
          aria-label="Profil boʻlimlari"
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex items-center gap-2 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-primary' : ''}`} />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      isActive
                        ? 'bg-primary/15 text-primary'
                        : 'bg-secondary text-muted-foreground'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
                {isActive && (
                  <motion.span
                    layoutId="profile-active-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content Area */}
      <div className="px-5 sm:px-8 lg:px-12">
        {initialLoading ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-52 rounded-2xl border border-border/60 bg-card animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div key={activeTab} className="animate-in fade-in duration-200">
            {activeTab === 'overview' && (
              <ProfileOverviewTab
                lang={lang}
                studyPlan={studyPlan}
                subscription={mySub}
                subLoading={subLoading}
                dashboardStats={dashboardStats}
                examInfo={examInfo}
                onOpenPlanModal={() => setIsPlanModalOpen(true)}
              />
            )}

            {activeTab === 'tests' && (
              <ProfileTestsTab
                lang={lang}
                testStats={testStats}
                testHistory={testHistory}
              />
            )}

            {activeTab === 'rewards' && (
              <ProfileRewardsTab
                lang={lang}
                coinsState={coinsState}
                coinHistory={coinHistory}
              />
            )}

            {activeTab === 'security' && (
              <ProfileSecurityTab
                devices={devices}
                revokingId={revokingId}
                onRevokeDevice={handleRevoke}
                onLogout={logout}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
