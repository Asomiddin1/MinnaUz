'use client';

import * as React from 'react';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Database,
  DollarSign,
  Gauge,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { api, type AdminAiMonitoringResponse } from '@/lib/api';

export default function AdminAiMonitoringPage() {
  const [days, setDays] = React.useState(30);
  const [data, setData] = React.useState<AdminAiMonitoringResponse | null>(null);
  const [loading, setLoading] = React.useState(true);

  const loadMonitoring = React.useCallback((period: number) => {
    setLoading(true);
    api
      .getAdminAiMonitoring(period)
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    let active = true;
    api
      .getAdminAiMonitoring(days)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [days]);

  const overall = data?.overall;
  const globalMentor = data?.byTutorScope.GLOBAL_MENTOR;
  const lessonTutor = data?.byTutorScope.LESSON_STRICT;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="headline text-2xl sm:text-3xl font-bold text-foreground">
            AI Live Monitoring & Token Xarajati
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Modality boʻyicha tokenlar, retrieval hajmi, kesh koʻrsatkichlari va ustozlar xarajati.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-border bg-card p-1 text-xs font-semibold">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`rounded-lg px-3 py-1.5 cursor-pointer ${
                  days === d ? 'bg-[#0071e3] text-white' : 'text-muted-foreground'
                }`}
              >
                {d} kun
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => loadMonitoring(days)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-secondary cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Yangilash</span>
          </button>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Jami xarajat (USD)</span>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold text-foreground">
            ${overall?.totalCostUsd || '0.000000'}
          </p>
          <p className="text-xs text-muted-foreground">
            Oʻrtacha sessiya: ${overall?.avgCostPerSessionUsd || '0.000000'} ({overall?.sessionsCount ?? 0} ta)
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Tokenlar (Input / Output)</span>
            <Cpu className="h-4 w-4 text-[#FF5A1F]" />
          </div>
          <p className="text-2xl font-extrabold text-foreground">
            {((overall?.totalInputTokens ?? 0) + (overall?.totalOutputTokens ?? 0)).toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">
            Audio in: {(overall?.audioInputTokens ?? 0).toLocaleString()} · Audio out:{' '}
            {(overall?.audioOutputTokens ?? 0).toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Retrieval & Prompt Tejamkorligi</span>
            <Database className="h-4 w-4 text-sky-500" />
          </div>
          <p className="text-2xl font-extrabold text-foreground">
            -{overall?.tokenSavingsVsBaselinePercent ?? 0}% prompt
          </p>
          <p className="text-xs text-muted-foreground">
            Oʻrtacha prompt: {overall?.avgPromptTokensEstimate ?? 0} tok · Retrieval:{' '}
            {overall?.avgRetrievalTokens ?? 0} tok/sessiya
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Latensiya & Cache / Xatolar</span>
            <Gauge className="h-4 w-4 text-violet-500" />
          </div>
          <p className="text-2xl font-extrabold text-foreground">
            {overall?.avgResponseLatencyMs ?? 0} ms
          </p>
          <p className="text-xs text-muted-foreground">
            Cache hit: {overall?.cacheHitRatePercent ?? 0}% · Xatolar: {overall?.totalErrors ?? 0}
          </p>
        </div>
      </div>

      {/* Per-Tutor Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { title: '1-Ustoz: Global Mentor', stats: globalMentor, badge: 'GLOBAL_MENTOR' },
          { title: '2-Ustoz: Dars Ichidagi Ustoz', stats: lessonTutor, badge: 'LESSON_STRICT' },
        ].map((item) => (
          <div key={item.badge} className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-foreground">{item.title}</h2>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                {item.stats?.sessionsCount ?? 0} sessiya
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-secondary/50 p-3">
                <p className="text-muted-foreground">Oʻrtacha xarajat</p>
                <p className="mt-1 font-bold text-foreground">${item.stats?.avgCostPerSessionUsd || '0.000000'}</p>
              </div>
              <div className="rounded-xl bg-secondary/50 p-3">
                <p className="text-muted-foreground">Oʻrtacha prompt / retrieval</p>
                <p className="mt-1 font-bold text-foreground">
                  {item.stats?.avgPromptTokensEstimate ?? 0} / {item.stats?.avgRetrievalTokens ?? 0} tok
                </p>
              </div>
              <div className="rounded-xl bg-secondary/50 p-3">
                <p className="text-muted-foreground">Audio In / Out</p>
                <p className="mt-1 font-bold text-foreground">
                  {(item.stats?.audioInputTokens ?? 0).toLocaleString()} / {(item.stats?.audioOutputTokens ?? 0).toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl bg-secondary/50 p-3">
                <p className="text-muted-foreground">Cached / Latensiya</p>
                <p className="mt-1 font-bold text-foreground">
                  {(item.stats?.totalCachedTokens ?? 0).toLocaleString()} tok · {item.stats?.avgResponseLatencyMs ?? 0} ms
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Memory Stats */}
      {data && data.memoryStats.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Sparkles className="h-4 w-4 text-[#FF5A1F]" />
            <span>Student Memory holati</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.memoryStats.map((m, i) => (
              <span
                key={i}
                className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-semibold text-foreground"
              >
                {m.scope} · {m.status}: {m.count} ta
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recent Sessions Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#0071e3]" />
          <h2 className="text-sm font-bold text-foreground">Oxirgi Live Sessiyalar Telemetriyasi</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-secondary/60 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Talaba</th>
                <th className="px-4 py-3 font-semibold">Ustoz / Mavzu</th>
                <th className="px-4 py-3 font-semibold">Model</th>
                <th className="px-4 py-3 font-semibold">In / Out / Cached</th>
                <th className="px-4 py-3 font-semibold">Retrieval</th>
                <th className="px-4 py-3 font-semibold">Latensiya</th>
                <th className="px-4 py-3 font-semibold">Xarajat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(data?.recentSessions || []).length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                    Hali Live sessiyalar qayd etilmagan.
                  </td>
                </tr>
              ) : (
                data?.recentSessions.map((s) => (
                  <tr key={s.id} className="hover:bg-secondary/30">
                    <td className="px-4 py-3 font-medium text-foreground">{s.userName}</td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-[#FF5A1F]">{s.tutorScope}</span>
                      <p className="text-muted-foreground truncate max-w-[220px]">{s.topic}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{s.modelName}</td>
                    <td className="px-4 py-3 font-mono">
                      {s.inputTokens} / {s.outputTokens} / {s.cachedTokens}
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {s.retrievalTokens} tok ({s.retrievalCallsCount}x)
                    </td>
                    <td className="px-4 py-3 font-mono">
                      {s.avgResponseLatencyMs} ms
                      {s.errorCount > 0 && (
                        <span className="ml-1.5 inline-flex items-center text-red-500">
                          <AlertTriangle className="h-3 w-3 mr-0.5" />
                          {s.errorCount}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      ${s.estimatedCostUsd}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
