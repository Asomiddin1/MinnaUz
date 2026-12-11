'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ShieldCheck, ShieldAlert, Check, X, Bot, Lock } from 'lucide-react';
import { LogoMark } from '@/components/intro/Logo';
import { useAuth } from '@/lib/auth-context';
import { api, OAuthConsentInfoResponse } from '@/lib/api';

const SCOPE_LABELS: Record<string, { title: string; desc: string }> = {
  'read:profile': {
    title: 'Profil va obuna holati',
    desc: 'Ism, email, tanga balansi, streak va Pro obuna holatini oʻqish',
  },
  'read:courses': {
    title: 'Kurslar va Pro darslar',
    desc: 'Sizga ochiq boʻlgan kurslar, lugʻat va kanji materiallarini koʻrish',
  },
  'read:progress': {
    title: 'Oʻrganish statistikasi',
    desc: 'Tugatilgan darslar, flashcard statistikasi va oʻqish rejasini koʻrish',
  },
  'read:tests': {
    title: 'JLPT test natijalari',
    desc: 'Topshirilgan testlar tarixi, ballar va xatolar tahlilini koʻrish',
  },
  'write:progress': {
    title: 'Progress va flashcardlarni yangilash',
    desc: 'Dars progressi, oʻqish vaqti va flashcard holatlarini saqlash',
  },
  'write:tests': {
    title: 'Test javoblarini yuborish',
    desc: 'Amaliy JLPT mashq va test javoblarini topshirish',
  },
  'teacher:read': {
    title: 'Oʻqituvchi maʼlumotlari (oʻqish)',
    desc: 'Sizga biriktirilgan kurslar va talabalar progressini koʻrish',
  },
  'teacher:write': {
    title: 'Oʻqituvchi boshqaruvi',
    desc: 'Sizga biriktirilgan kurslar, testlar va feedbacklarni boshqarish',
  },
  'admin:read': {
    title: 'Admin analitika (oʻqish)',
    desc: 'Platforma umumiy statistikasi va audit loglarini koʻrish',
  },
  'admin:users': {
    title: 'Foydalanuvchilarni boshqarish',
    desc: 'Admin darajasida foydalanuvchilarni boshqarish (yangi admin yaratish faqat Super Admin)',
  },
  'admin:courses': {
    title: 'Kurslarni boshqarish',
    desc: 'Admin va Super Admin darajasida kurs va kontentlarni boshqarish',
  },
  'admin:tests': {
    title: 'JLPT testlarni boshqarish',
    desc: 'Admin va Super Admin darajasida JLPT testlar hamda savollarni yaratish, tahrirlash va oʻchirish',
  },
  'admin:teachers': {
    title: 'Oʻqituvchilarni boshqarish',
    desc: 'Admin va Super Admin darajasida oʻqituvchi rollari va ruxsatlarini boshqarish',
  },
  'admin:shop': {
    title: 'Doʻkonni boshqarish',
    desc: 'Admin va Super Admin darajasida raqamli doʻkon mahsulotlarini boshqarish',
  },
  'admin:finance': {
    title: 'Vaucher, coin va obunalar',
    desc: 'Admin va Super Admin darajasida coin, vaucher va obunalarni boshqarish',
  },
  'admin:system': {
    title: 'Tizim boshqaruvi',
    desc: 'Admin va Super Admin tizim sozlamalari va audit amallari',
  },
};

export default function OAuthConsentPage() {
  const params = useParams();
  const router = useRouter();
  const locale = (params?.locale as string) || 'uz';
  const { isAuthenticated, isLoading } = useAuth();

  const [info, setInfo] = React.useState<OAuthConsentInfoResponse | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState<'approve' | 'deny' | null>(null);
  const [oauthParams, setOauthParams] = React.useState<{
    clientId: string;
    redirectUri: string;
    codeChallenge: string;
    codeChallengeMethod: string;
    state?: string;
    resource?: string;
    installationName?: string;
  } | null>(null);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isLoading) return;

    if (!isAuthenticated) {
      const target = `${window.location.pathname}${window.location.search}`;
      router.replace(`/${locale}/auth/login?redirect=${encodeURIComponent(target)}`);
      return;
    }

    const sp = new URLSearchParams(window.location.search);
    const clientId = sp.get('client_id') || '';
    const redirectUri = sp.get('redirect_uri') || '';
    const codeChallenge = sp.get('code_challenge') || '';
    const codeChallengeMethod = sp.get('code_challenge_method') || 'S256';
    const state = sp.get('state') || undefined;
    const resource = sp.get('resource') || undefined;
    const installationName = sp.get('installation_name') || undefined;

    if (!clientId || !redirectUri || !codeChallenge) {
      setError('OAuth soʻrov parametrlari toʻliq emas.');
      return;
    }

    setOauthParams({
      clientId,
      redirectUri,
      codeChallenge,
      codeChallengeMethod,
      state,
      resource,
      installationName,
    });

    api
      .getOAuthConsentInfo(sp.toString())
      .then((res) => {
        setInfo(res);
      })
      .catch((err: any) => {
        setError(err.message || 'OAuth soʻrovini tekshirib boʻlmadi.');
      });
  }, [isAuthenticated, isLoading, locale, router]);

  const handleApprove = async () => {
    if (!info || !oauthParams) return;
    setBusy('approve');
    setError(null);
    try {
      const res = await api.approveOAuthConsent({
        clientId: oauthParams.clientId,
        redirectUri: oauthParams.redirectUri,
        codeChallenge: oauthParams.codeChallenge,
        codeChallengeMethod: oauthParams.codeChallengeMethod,
        scopes: info.grantedScopes,
        state: oauthParams.state,
        resource: oauthParams.resource,
        installationName: oauthParams.installationName,
      });
      window.location.href = res.redirectTo;
    } catch (err: any) {
      setBusy(null);
      setError(err.message || 'Ruxsat berishda xatolik yuz berdi.');
    }
  };

  const handleDeny = async () => {
    if (!oauthParams) return;
    setBusy('deny');
    try {
      const res = await api.denyOAuthConsent({
        clientId: oauthParams.clientId,
        redirectUri: oauthParams.redirectUri,
        state: oauthParams.state,
      });
      window.location.href = res.redirectTo;
    } catch (err: any) {
      setBusy(null);
      setError(err.message || 'Rad etishda xatolik yuz berdi.');
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-[28px] border border-border bg-card p-6 sm:p-8 shadow-lg space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-7 w-7" />
            <span className="headline text-lg font-semibold tracking-tight text-foreground">
              MinnaUz OAuth
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
            <Lock className="h-3 w-3" /> PKCE S256
          </span>
        </div>

        {error ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive space-y-2">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Ulanish xatoligi</span>
            </div>
            <p>{error}</p>
          </div>
        ) : !info ? (
          <div className="py-10 text-center space-y-3">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground">
              Soʻrov va ruxsatlar tekshirilmoqda...
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-border/60 bg-secondary/20 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Bot className="h-5 w-5" />
                  </div>
                  <div>
                    <h1 className="text-base font-bold text-foreground">
                      {info.client.name}
                    </h1>
                    {info.installationName && (
                      <p className="text-xs text-muted-foreground">
                        {info.installationName}
                      </p>
                    )}
                  </div>
                </div>
                {info.client.isFirstParty && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" /> Rasmiy
                  </span>
                )}
              </div>

              <p className="text-xs text-muted-foreground pt-1">
                Akkaunt: <span className="font-semibold text-foreground">{info.user.email}</span> ({info.user.role})
              </p>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Beriladigan ruxsatlar
              </h2>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {info.grantedScopes.map((scope) => {
                  const meta = SCOPE_LABELS[scope] || {
                    title: scope,
                    desc: `${scope} ruxsati`,
                  };
                  return (
                    <div
                      key={scope}
                      className="flex items-start gap-2.5 rounded-xl border border-border/50 bg-background/60 p-3"
                    >
                      <Check className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-foreground">
                          {meta.title}{' '}
                          <span className="font-mono text-[10px] text-muted-foreground">
                            ({scope})
                          </span>
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {meta.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {info.rejectedScopes.length > 0 && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400">
                  Rolingiz yoki mijoz siyosati boʻyicha cheklangan ruxsatlar berilmaydi:{' '}
                  <span className="font-mono">{info.rejectedScopes.join(', ')}</span>
                </p>
              )}
            </div>

            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Bu ulanish mavjud 3 ta qurilma limitiga taʼsir qilmaydi va istalgan vaqtda{' '}
              <span className="font-medium text-foreground">Profil → Ulangan AI Ilovalar</span>{' '}
              boʻlimidan bekor qilinishi mumkin.
            </p>

            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={handleDeny}
                disabled={busy !== null}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-secondary/50 px-4 py-3 text-sm font-semibold text-foreground hover:bg-secondary transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="h-4 w-4" />
                <span>Rad etish</span>
              </button>
              <button
                type="button"
                onClick={handleApprove}
                disabled={busy !== null || info.grantedScopes.length === 0}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0071e3] px-4 py-3 text-sm font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
              >
                <Check className="h-4 w-4" />
                <span>{busy === 'approve' ? 'Ulanmoqda...' : 'Ruxsat berish'}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
