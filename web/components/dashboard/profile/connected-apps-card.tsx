'use client';

import * as React from 'react';
import { Bot, ShieldCheck, Trash2, RefreshCw } from 'lucide-react';
import { api, OAuthGrantItem } from '@/lib/api';

export function ConnectedAppsCard() {
  const [grants, setGrants] = React.useState<OAuthGrantItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [revokingId, setRevokingId] = React.useState<string | null>(null);

  const loadGrants = React.useCallback(async () => {
    try {
      setLoading(true);
      const list = await api.getOAuthGrants();
      setGrants(list);
    } catch {
      // ignore if endpoint unavailable
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadGrants();
  }, [loadGrants]);

  const handleRevoke = async (grantId: string) => {
    setRevokingId(grantId);
    try {
      await api.revokeOAuthGrant(grantId);
      setGrants((prev) => prev.filter((g) => g.id !== grantId));
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-border/60 bg-card p-6 sm:p-8 shadow-xs space-y-5">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-border/50">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <h3 className="text-lg sm:text-xl font-bold text-foreground">
              Ulangan AI Ilovalar (MCP)
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Claude Desktop, ChatGPT yoki boshqa MCP mijozlari orqali ulangan OAuth sessiyalar (3 ta qurilma limitiga kirmaydi).
          </p>
        </div>

        <button
          type="button"
          onClick={loadGrants}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary/50 px-3 py-2 text-xs font-semibold text-foreground hover:bg-secondary transition-colors cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Yangilash</span>
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Yuklanmoqda...</p>
      ) : grants.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/70 p-5 text-center text-sm text-muted-foreground">
          Hozircha ulangan AI ilovalar yoʻq.
        </div>
      ) : (
        <div className="space-y-3">
          {grants.map((grant) => (
            <div
              key={grant.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-border/50 bg-secondary/20 p-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-foreground">
                    {grant.clientName}
                  </span>
                  {grant.installationName && (
                    <span className="text-xs text-muted-foreground">
                      ({grant.installationName})
                    </span>
                  )}
                  {grant.isFirstParty && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="h-3 w-3" />
                      Rasmiy
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {grant.scopes.map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-mono text-muted-foreground"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <p className="text-[11px] text-muted-foreground">
                  Ulangan: {new Date(grant.createdAt).toLocaleDateString()}
                  {grant.lastUsedAt
                    ? ` · Oxirgi faollik: ${new Date(grant.lastUsedAt).toLocaleString()}`
                    : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleRevoke(grant.id)}
                disabled={revokingId === grant.id}
                className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive hover:bg-destructive/20 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{revokingId === grant.id ? 'Uzilmoqda...' : 'Ruxsatni uzish'}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
