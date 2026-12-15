'use client';

import * as React from 'react';
import Image from 'next/image';
import {
  Sparkles,
  Target,
  Clock,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  X,
  Flame,
  Award,
  Zap,
  Briefcase,
  GraduationCap,
  Compass,
  Heart,
  Languages,
  Film,
  MapPin,
  MessageCircle,
  Volume2,
  BookOpen,
} from 'lucide-react';
import { api, UserStudyPlan, OnboardingResult } from '@/lib/api';
import { useLang } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';

interface OnboardingWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleted?: (result: OnboardingResult) => void;
  initialPlan?: UserStudyPlan | null;
}

type TargetLevel = 'BEGINNER' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

const TARGET_LEVELS: TargetLevel[] = ['BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1'];

const JAPAN_REASONS = [
  { id: 'career', icon: Briefcase, color: 'text-blue-500 bg-blue-500/10 border-blue-500/30' },
  { id: 'culture', icon: Sparkles, color: 'text-amber-500 bg-amber-500/10 border-amber-500/30' },
  { id: 'study', icon: GraduationCap, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30' },
  { id: 'travel', icon: Compass, color: 'text-purple-500 bg-purple-500/10 border-purple-500/30' },
  { id: 'family', icon: Heart, color: 'text-rose-500 bg-rose-500/10 border-rose-500/30' },
  { id: 'language', icon: Languages, color: 'text-sky-500 bg-sky-500/10 border-sky-500/30' },
];

const JAPANESE_GOALS = [
  { id: 'jlpt', icon: Target, badge: 'N5 - N1' },
  { id: 'work', icon: Award, badge: 'Biznes' },
  { id: 'anime', icon: Film, badge: 'Anime' },
  { id: 'travel', icon: MapPin, badge: 'Sayohat' },
  { id: 'university', icon: GraduationCap, badge: 'Oʻqish' },
  { id: 'communication', icon: MessageCircle, badge: 'Muloqot' },
];

const LEVEL_OPTIONS: {
  id: string;
  levelTag: string;
  recommendedLevel: TargetLevel;
  kitsune: string;
  fallbackTitle: string;
  fallbackDesc: string;
}[] = [
  {
    id: 'beginner',
    levelTag: '0 → Alifbo',
    recommendedLevel: 'BEGINNER',
    kitsune: '/kitsune/darajalar/L01_kana.png',
    fallbackTitle: 'Noldan boshlayman',
    fallbackDesc: 'Hiragana va katakana ham yangi.',
  },
  {
    id: 'kana',
    levelTag: 'Kana → Alifbo',
    recommendedLevel: 'BEGINNER',
    kitsune: '/kitsune/darajalar/L02_N5.png',
    fallbackTitle: 'Kana bilaman',
    fallbackDesc: 'Harflarni mustahkamlab, grammatikaga oʻtaman.',
  },
  {
    id: 'n5',
    levelTag: 'N5 → N4',
    recommendedLevel: 'N4',
    kitsune: '/kitsune/darajalar/L03_N4.png',
    fallbackTitle: 'N5 darajadaman',
    fallbackDesc: 'Asosiy grammatika va 100+ kanji.',
  },
  {
    id: 'n4',
    levelTag: 'N4 → N3',
    recommendedLevel: 'N3',
    kitsune: '/kitsune/darajalar/L04_N3.png',
    fallbackTitle: 'N4 darajadaman',
    fallbackDesc: 'Kundalik suhbatni tushunaman.',
  },
  {
    id: 'n3',
    levelTag: 'N3 → N2',
    recommendedLevel: 'N2',
    kitsune: '/kitsune/darajalar/L05_N2_N1.png',
    fallbackTitle: 'N3 darajadaman',
    fallbackDesc: 'Murakkab matnlarni oʻqiyman.',
  },
  {
    id: 'n2plus',
    levelTag: 'N2+ → N1',
    recommendedLevel: 'N1',
    kitsune: '/kitsune/darajalar/L05_N2_N1.png',
    fallbackTitle: 'N2 yoki undan yuqori',
    fallbackDesc: 'Akademik va biznes yapon tiliga tayyorlanaman.',
  },
];

const PACES = [
  { id: 'light', hours: 2, minutes: 20, icon: Clock },
  { id: 'balanced', hours: 4, minutes: 40, icon: Flame, popular: true },
  { id: 'serious', hours: 7, minutes: 60, icon: Zap },
  { id: 'intense', hours: 10, minutes: 90, icon: Award },
];

const RHYTHMS = ['morning', 'afternoon', 'evening', 'night', 'flexible'];

function mapInitialCurrentLevel(plan?: UserStudyPlan | null): string {
  if (!plan?.currentLevel) {
    if (plan?.targetLevel === 'N4') return 'n5';
    if (plan?.targetLevel === 'N3') return 'n4';
    if (plan?.targetLevel === 'N2') return 'n3';
    if (plan?.targetLevel === 'N1') return 'n2plus';
    return 'beginner';
  }
  const lower = plan.currentLevel.toLowerCase();
  if (lower === 'n5' || lower === 'n4' || lower === 'n3') return lower;
  if (lower === 'n2' || lower === 'n1') return 'n2plus';
  return 'beginner';
}

interface WizardSectionDict {
  eyebrow?: string;
  title?: string;
  sub?: string;
  options?: Record<string, string>;
  beginnerDesc?: string;
  kanaDesc?: string;
  n5Desc?: string;
  n4Desc?: string;
  n3Desc?: string;
}

interface WizardPaceDict {
  eyebrow?: string;
  title?: string;
  sub?: string;
  hours?: string;
  daily?: string;
  light?: string;
  balanced?: string;
  serious?: string;
  intense?: string;
  rhythmTitle?: string;
  rhythms?: Record<string, string>;
}

interface WizardDict {
  back?: string;
  next?: string;
  step?: string;
  welcome?: Record<string, string>;
  japan?: WizardSectionDict;
  goal?: WizardSectionDict;
  level?: WizardSectionDict;
  pace?: WizardPaceDict;
  result?: Record<string, string>;
}

export function OnboardingWizard({
  isOpen,
  onClose,
  onCompleted,
  initialPlan,
}: OnboardingWizardProps) {
  const { t } = useLang();
  const { user, updateProfile } = useAuth();
  const oDict = ((t as { onboarding?: { wizard?: WizardDict } })?.onboarding?.wizard) || {};

  const [step, setStep] = React.useState<number>(0);
  const [userName, setUserName] = React.useState<string>(user?.fullName || '');
  const [japanReason, setJapanReason] = React.useState<string>(initialPlan?.japanReason || 'career');
  const [learningGoal, setLearningGoal] = React.useState<string>(initialPlan?.learningGoal || 'jlpt');
  const [currentLevel, setCurrentLevel] = React.useState<string>(() => mapInitialCurrentLevel(initialPlan));
  const [customTargetLevel, setCustomTargetLevel] = React.useState<TargetLevel | null>(() => {
    const initTarget = initialPlan?.targetLevel;
    return initTarget && TARGET_LEVELS.includes(initTarget as TargetLevel) && initialPlan?.isConfigured
      ? (initTarget as TargetLevel)
      : null;
  });
  const [weeklyHours, setWeeklyHours] = React.useState<number>(initialPlan?.weeklyGoalHours || 4);
  const [studyRhythm, setStudyRhythm] = React.useState<string>(initialPlan?.studyRhythm || 'evening');
  const [saving, setSaving] = React.useState(false);
  const [speaking, setSpeaking] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (!isOpen) return null;

  const speakGreeting = (phrase: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(phrase);
    utter.lang = 'ja-JP';
    utter.rate = 0.9;
    setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const getRecommendedLevel = (): TargetLevel => {
    const match = LEVEL_OPTIONS.find((l) => l.id === currentLevel);
    return match?.recommendedLevel || 'N5';
  };

  const getTargetLevel = (): TargetLevel => {
    return customTargetLevel || getRecommendedLevel();
  };

  const getEstimatedMonths = () => {
    const lvl = getTargetLevel();
    const hoursNeededMap: Record<TargetLevel, number> = {
      BEGINNER: 40,
      N5: 120,
      N4: 220,
      N3: 380,
      N2: 600,
      N1: 850,
    };
    const hours = hoursNeededMap[lvl] || 150;
    const weekly = Math.max(1, weeklyHours);
    return Math.max(2, Math.min(24, Math.round(hours / (weekly * 4.33))));
  };

  const handleSelectCurrentLevel = (lvlId: string) => {
    setCurrentLevel(lvlId);
    setCustomTargetLevel(null);
  };

  const handleNext = () => {
    setError(null);
    setStep((prev) => Math.min(5, prev + 1));
  };

  const handleBack = () => {
    setError(null);
    setStep((prev) => Math.max(0, prev - 1));
  };

  const handleComplete = async () => {
    setSaving(true);
    setError(null);

    try {
      if (userName.trim() && userName.trim() !== user?.fullName) {
        await updateProfile({ fullName: userName.trim() }).catch(() => {});
      }

      const targetLevel = getTargetLevel();
      const targetMonths = getEstimatedMonths();

      const res = await api.completeOnboarding({
        japanReason,
        learningGoal,
        currentLevel,
        studyRhythm,
        targetLevel,
        weeklyGoalHours: weeklyHours,
        targetMonths,
      });

      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('minna_needs_onboarding');
      }

      if (onCompleted) {
        await onCompleted(res);
      }
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : undefined;
      console.error('Failed to complete onboarding:', err);
      setError(message || oDict.result?.error || 'Xatolik yuz berdi. Qayta urinib koʻring.');
    } finally {
      setSaving(false);
    }
  };

  const renderMascot = () => {
    let image = '/kitsune/pozalar/P01_salom.png';
    let phrase = 'はじめまして！';
    let bubble = 'Salom! MinnaUz-ga xush kelibsiz!';

    if (step === 1) {
      image = '/kitsune/pozalar/P03_fikrlash.png';
      phrase = 'なぜ日本ですか？';
      bubble = 'Yaponiya sizni nimasi bilan rom etgan?';
    } else if (step === 2) {
      image = '/kitsune/pozalar/P02_oqish.png';
      phrase = '目標は何ですか？';
      bubble = 'Maqsadingiz sari birgalikda intilamiz!';
    } else if (step === 3) {
      image = '/kitsune/pozalar/P05_ragbat.png';
      phrase = 'レベルを教えてね！';
      bubble = 'Har qanday darajadan boshlash — muvaffaqiyat garovi.';
    } else if (step === 4) {
      image = '/kitsune/pozalar/P06_test.png';
      phrase = '一緒にがんばろう！';
      bubble = 'Kichik, lekin har kungi qadamlar natija beradi.';
    } else if (step === 5) {
      image = '/kitsune/pozalar/P04_tabriklash.png';
      phrase = 'おめでとうございます！';
      bubble = 'Rejangiz tayyor! Gʻalaba sari olgʻa!';
    }

    return (
      <div className="relative flex flex-col items-center justify-center rounded-3xl border border-border/70 bg-gradient-to-b from-[var(--torii-soft)]/50 via-secondary/40 to-card p-5 overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-10 h-40 w-40 rounded-full opacity-55 blur-xl"
          style={{
            background: 'radial-gradient(circle, color-mix(in srgb, var(--torii) 42%, transparent), transparent 70%)',
          }}
        />
        <div className="relative h-36 w-36 sm:h-44 sm:w-44 animate-float-slow">
          <Image src={image} alt="Minna Kitsune" fill className="object-contain drop-shadow-[0_14px_24px_rgba(20,25,38,0.22)]" priority />
        </div>
        <button
          type="button"
          onClick={() => speakGreeting(phrase)}
          className="relative z-10 mt-2 inline-flex items-center gap-2 rounded-full border border-border bg-card/95 backdrop-blur-md px-3.5 py-1.5 text-xs font-bold text-foreground shadow-sm hover:border-[var(--torii)]/50 hover:text-[var(--torii)] transition-all cursor-pointer"
        >
          <Volume2 className={`h-3.5 w-3.5 text-[var(--torii)] ${speaking ? 'animate-bounce' : ''}`} />
          <span className="font-jp">{phrase}</span>
        </button>
        <p className="relative z-10 mt-2 text-center text-xs text-muted-foreground max-w-[240px] leading-relaxed">
          {bubble}
        </p>
      </div>
    );
  };

  const canClose = Boolean(initialPlan?.isConfigured);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-3xl overflow-hidden rounded-[28px] sm:rounded-[34px] border border-border border-b-[5px] bg-card shadow-2xl flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Ambient radial glow + perspective grid matching landing Hero */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 opacity-50"
          style={{
            background:
              'radial-gradient(circle at center, color-mix(in srgb, var(--torii) 28%, transparent), transparent 65%)',
          }}
        />

        {/* Top Header bar with visual progress step indicator */}
        <div className="relative z-10 border-b border-border bg-secondary/35 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--torii)]/25 bg-[var(--torii-soft)] px-3 py-1 text-[11px] font-extrabold text-[var(--torii)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{oDict.welcome?.badge || 'Minna bilan tanishuv'}</span>
            </span>
            {step > 0 && (
              <span className="text-xs font-bold text-muted-foreground">
                {(oDict.step || '{current} / {total}')
                  .replace('{current}', String(step))
                  .replace('{total}', '5')}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === step
                      ? 'w-7 bg-[var(--torii)]'
                      : i < step
                      ? 'w-2.5 bg-[var(--torii)]/55'
                      : 'w-2 bg-secondary border border-border'
                  }`}
                />
              ))}
            </div>

            {canClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Yopish"
                className="grid h-8 w-8 place-items-center rounded-full border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="relative z-10 flex-1 overflow-y-auto p-6 sm:p-8">
          {error && (
            <div className="mb-4 rounded-2xl bg-destructive/10 p-3.5 text-center text-xs font-semibold text-destructive border border-destructive/20">
              {error}
            </div>
          )}

          {/* STEP 0: Welcome Screen */}
          {step === 0 && (
            <div className="grid gap-8 md:grid-cols-[1fr_260px] items-center">
              <div className="space-y-4">
                <span className="font-jp text-xs font-bold tracking-wider text-[var(--torii)]">
                  はじめまして · MINNAUZ
                </span>
                <h2 className="headline text-2xl sm:text-3xl md:text-[32px] font-extrabold text-foreground leading-tight">
                  {oDict.welcome?.title || 'Salom! Men Minna. Rejangizni birga tuzamiz.'}
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {oDict.welcome?.sub || 'Bir necha qisqa savol — shundan soʻng bosh sahifa, kurslar va mashqlar aynan sizga moslashadi.'}
                </p>

                <div className="pt-2 space-y-2">
                  <label htmlFor="user-name" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                    {oDict.welcome?.nameLabel || 'Ismingiz (ixtiyoriy)'}
                  </label>
                  <input
                    id="user-name"
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder={oDict.welcome?.namePlaceholder || 'Masalan, Aziza'}
                    className="w-full rounded-2xl border border-border border-b-[3px] bg-background px-4 py-3 text-sm text-foreground focus:border-[var(--torii)] focus:outline-hidden transition-all"
                  />
                </div>

                <div className="pt-2 flex flex-wrap gap-2 text-xs font-bold text-foreground">
                  <span className="rounded-full border border-border bg-secondary/70 px-3 py-1.5">✨ {oDict.welcome?.perk1 || 'Shaxsiy daraja'}</span>
                  <span className="rounded-full border border-border bg-secondary/70 px-3 py-1.5">📚 {oDict.welcome?.perk2 || 'Mos kurs'}</span>
                  <span className="rounded-full border border-border bg-secondary/70 px-3 py-1.5">⚡ {oDict.welcome?.perk3 || 'Kunlik reja'}</span>
                </div>
              </div>

              {renderMascot()}
            </div>
          )}

          {/* STEP 1: Why Japan? */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--torii)]">
                  {oDict.japan?.eyebrow || '1-savol'}
                </span>
                <h2 className="headline text-xl sm:text-2xl font-bold text-foreground mt-1">
                  {oDict.japan?.title || 'Yaponiya sizni nima uchun qiziqtiradi?'}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  {oDict.japan?.sub || 'Bu javob kundalik mashqlaringiz va tavsiyalaringizni shakllantiradi.'}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {JAPAN_REASONS.map((r) => {
                  const Icon = r.icon;
                  const isSelected = japanReason === r.id;
                  const label = (oDict.japan?.options as Record<string, string> | undefined)?.[r.id] || r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setJapanReason(r.id)}
                      className={`flex items-center gap-3.5 p-4 rounded-2xl border border-b-[3px] transition-all cursor-pointer text-left ${
                        isSelected
                          ? 'border-[var(--torii)] bg-[var(--torii-soft)] shadow-sm ring-2 ring-[var(--torii)]/25 font-bold -translate-y-0.5'
                          : 'border-border bg-card hover:bg-secondary/40'
                      }`}
                    >
                      <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${r.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-sm text-foreground">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: Main Goal with Japanese */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--torii)]">
                  {oDict.goal?.eyebrow || '2-savol'}
                </span>
                <h2 className="headline text-xl sm:text-2xl font-bold text-foreground mt-1">
                  {oDict.goal?.title || 'Yapon tilidan asosiy maqsadingiz nima?'}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  {oDict.goal?.sub || 'Maqsad sizning haftalik ritmingizni belgilaydi.'}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {JAPANESE_GOALS.map((g) => {
                  const Icon = g.icon;
                  const isSelected = learningGoal === g.id;
                  const label = (oDict.goal?.options as Record<string, string> | undefined)?.[g.id] || g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setLearningGoal(g.id)}
                      className={`p-4 rounded-2xl border border-b-[3px] transition-all cursor-pointer text-left space-y-3 ${
                        isSelected
                          ? 'border-[var(--torii)] bg-[var(--torii-soft)] shadow-sm ring-2 ring-[var(--torii)]/25 font-bold -translate-y-0.5'
                          : 'border-border bg-card hover:bg-secondary/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--torii-soft)] text-[var(--torii)]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-extrabold text-muted-foreground">
                          {g.badge}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-foreground">{label}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: Current Level Assessment */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--torii)]">
                  {oDict.level?.eyebrow || '3-savol'}
                </span>
                <h2 className="headline text-xl sm:text-2xl font-bold text-foreground mt-1">
                  {oDict.level?.title || 'Hozir qayerdasiz?'}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  {oDict.level?.sub || 'Halol javob bering — biz eng mos boshlangʻich nuqtani va bosh sahifa darajasini ochamiz.'}
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {LEVEL_OPTIONS.map((lvl) => {
                  const isSelected = currentLevel === lvl.id;
                  const title = (oDict.level?.options as Record<string, string> | undefined)?.[lvl.id] || lvl.fallbackTitle;
                  const descKey = `${lvl.id}Desc`;
                  const desc = (oDict.level as Record<string, string> | undefined)?.[descKey] || lvl.fallbackDesc;

                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => handleSelectCurrentLevel(lvl.id)}
                      className={`w-full p-4 rounded-2xl border border-b-[3px] transition-all cursor-pointer flex items-center justify-between gap-3 text-left ${
                        isSelected
                          ? 'border-[var(--torii)] bg-[var(--torii-soft)] shadow-sm ring-2 ring-[var(--torii)]/25'
                          : 'border-border bg-card hover:bg-secondary/40'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative h-12 w-12 shrink-0 rounded-xl bg-secondary/70 border border-border overflow-hidden">
                          <Image src={lvl.kitsune} alt={lvl.recommendedLevel} fill className="object-contain p-0.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-sm font-bold text-foreground">{title}</p>
                            <span className="rounded-md bg-[var(--torii)]/15 px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--torii)]">
                              {lvl.levelTag}
                            </span>
                          </div>
                          {desc && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{desc}</p>}
                        </div>
                      </div>

                      <div
                        className={`h-5 w-5 rounded-full border grid place-items-center shrink-0 ${
                          isSelected ? 'border-[var(--torii)] bg-[var(--torii)] text-white' : 'border-border'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="h-3.5 w-3.5 fill-current" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: Weekly Pace & Rhythm */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--torii)]">
                  {oDict.pace?.eyebrow || '4-savol'}
                </span>
                <h2 className="headline text-xl sm:text-2xl font-bold text-foreground mt-1">
                  {oDict.pace?.title || 'Haftada qancha vaqt ajratasiz?'}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  {oDict.pace?.sub || 'Reja sizning bandligingizga moslashadi — keyin oʻzgartirish mumkin.'}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {PACES.map((p) => {
                  const Icon = p.icon;
                  const isSelected = weeklyHours === p.hours;
                  const title = (oDict.pace as Record<string, string> | undefined)?.[p.id] || p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setWeeklyHours(p.hours)}
                      className={`p-4 rounded-2xl border border-b-[3px] transition-all cursor-pointer text-left space-y-3 ${
                        isSelected
                          ? 'border-[var(--torii)] bg-[var(--torii-soft)] shadow-sm ring-2 ring-[var(--torii)]/25'
                          : 'border-border bg-card hover:bg-secondary/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--torii-soft)] text-[var(--torii)]">
                          <Icon className="h-5 w-5" />
                        </div>
                        {p.popular && (
                          <span className="rounded-full bg-[var(--torii-soft)] px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--torii)]">
                            Tavsiya
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-foreground">{title}</p>
                        <p className="text-base font-extrabold text-[var(--torii)] mt-0.5">
                          {(oDict.pace?.hours || '{hours} soat').replace('{hours}', String(p.hours))}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {(oDict.pace?.daily || 'Kuniga ~{minutes} daqiqa').replace('{minutes}', String(p.minutes))}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Rhythm selection */}
              <div className="pt-2 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {oDict.pace?.rhythmTitle || 'Qaysi vaqt sizga qulay?'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {RHYTHMS.map((r) => {
                    const label = (oDict.pace?.rhythms as Record<string, string> | undefined)?.[r] || r;
                    const isSelected = studyRhythm === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setStudyRhythm(r)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--torii)] text-white shadow-xs'
                            : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Personalized Plan Result Reveal + Direct Level Confirmation */}
          {step === 5 && (
            <div className="space-y-5">
              <div className="text-center space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-500">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{oDict.result?.eyebrow || 'Tayyor!'}</span>
                </span>
                <h2 className="headline text-2xl sm:text-3xl font-extrabold text-foreground">
                  {oDict.result?.title || 'Sizning shaxsiy rejangiz tayyor'}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
                  {oDict.result?.sub || 'Minna bu rejani har kuni sizga moslab boradi.'}
                </p>
              </div>

              {/* Summary Cards */}
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
                <div className="rounded-2xl border border-border border-b-[3px] bg-secondary/35 p-4 text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                    {oDict.result?.levelLabel || 'Maqsad daraja'}
                  </span>
                  <span className="headline text-2xl font-black text-[var(--torii)] mt-1 block">
                    {getTargetLevel()}
                  </span>
                </div>
                <div className="rounded-2xl border border-border border-b-[3px] bg-secondary/35 p-4 text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                    {oDict.result?.weeklyLabel || 'Haftalik'}
                  </span>
                  <span className="headline text-xl font-bold text-foreground mt-1 block">
                    {weeklyHours} soat
                  </span>
                </div>
                <div className="rounded-2xl border border-border border-b-[3px] bg-secondary/35 p-4 text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                    {oDict.result?.dailyLabel || 'Kunlik'}
                  </span>
                  <span className="headline text-xl font-bold text-foreground mt-1 block">
                    ~{Math.round((weeklyHours * 60) / 6)} min
                  </span>
                </div>
                <div className="rounded-2xl border border-border border-b-[3px] bg-secondary/35 p-4 text-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                    {oDict.result?.monthsLabel || 'Muddat'}
                  </span>
                  <span className="headline text-xl font-bold text-foreground mt-1 block">
                    {(oDict.result?.months || '{count} oy').replace('{count}', String(getEstimatedMonths()))}
                  </span>
                </div>
              </div>

              {/* Direct Target Level Selector so user confirms exact opening Home level */}
              <div className="rounded-2xl border border-border bg-secondary/20 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-foreground">
                    {oDict.result?.changeLevel || 'Bosh sahifada ochiladigan darajani tanlang:'}
                  </span>
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    Tavsiya:{' '}
                    <strong className="text-[var(--torii)]">
                      {getRecommendedLevel() === 'BEGINNER'
                        ? 'Boshlangʻich (Kana)'
                        : `JLPT ${getRecommendedLevel()}`}
                    </strong>
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {TARGET_LEVELS.map((lvl) => {
                    const active = getTargetLevel() === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setCustomTargetLevel(lvl)}
                        className={`py-2 px-1 rounded-xl text-xs font-extrabold border border-b-[3px] transition-all cursor-pointer truncate ${
                          active
                            ? 'border-[var(--torii-shadow)] bg-[var(--torii)] text-white shadow-sm'
                            : 'border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary'
                        }`}
                      >
                        {lvl === 'BEGINNER' ? 'Kana' : lvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Course recommendation banner */}
              <div className="rounded-2xl border border-[var(--torii)]/30 bg-gradient-to-r from-[var(--torii-soft)] via-card to-card p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--torii)] text-white font-black text-base shadow-[0_4px_0_var(--torii-shadow)]">
                    {getTargetLevel() === 'BEGINNER' ? 'あ' : getTargetLevel()}
                  </div>
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--torii)]">
                      {oDict.result?.courseLabel || 'Asosiy kurs'}
                    </span>
                    <h3 className="text-base font-bold text-foreground mt-0.5">
                      {getTargetLevel() === 'BEGINNER'
                        ? 'Boshlangʻich · Hiragana va Katakana'
                        : `Minna no Nihongo (${getTargetLevel()})`}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {oDict.result?.summary || 'Sizning maqsadingiz va vaqtingiz asosida tanlandi. Keyinchalik kurslar boʻlimidan almashtirishingiz mumkin.'}
                    </p>
                  </div>
                </div>
                <BookOpen className="h-6 w-6 text-[var(--torii)] shrink-0 hidden sm:block" />
              </div>

              <p className="text-center text-xs text-muted-foreground">
                ℹ️ {oDict.result?.autoNote || 'Darajani keyinchalik kurslar boʻlimidan xohlagan payt almashtirishingiz mumkin.'}
              </p>
            </div>
          )}
        </div>

        {/* Footer Navigation bar */}
        <div className="relative z-10 border-t border-border bg-secondary/25 px-6 py-4 flex items-center justify-between">
          {step > 0 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={saving}
              className="btn-3d inline-flex items-center gap-1.5 rounded-2xl border border-border border-b-[3px] bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:bg-secondary cursor-pointer transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{oDict.back || 'Orqaga'}</span>
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="btn-3d btn-3d-torii inline-flex items-center gap-2 rounded-2xl px-6 py-2.5 text-xs font-extrabold cursor-pointer"
            >
              <span>{step === 0 ? (oDict.welcome?.start || 'Boshlaymiz') : (oDict.next || 'Keyingisi')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleComplete}
              disabled={saving}
              className="btn-3d btn-3d-torii inline-flex items-center gap-2 rounded-2xl px-7 py-3 text-sm font-extrabold cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>{oDict.result?.saving || 'Saqlanmoqda...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span>{oDict.result?.submit || 'Rejani boshlash'}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
