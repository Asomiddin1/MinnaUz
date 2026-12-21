'use client';

import * as React from 'react';
import { Clock, History, Loader2, Sparkles, X } from 'lucide-react';
import type { AiLiveSessionHistoryItem } from '@/lib/api';

interface LiveHistoryDrawerProps {
  open: boolean;
  loading: boolean;
  sessions: AiLiveSessionHistoryItem[];
  onClose: () => void;
  onSelectSession: (id: string) => void;
}

export function LiveHistoryDrawer({
  open,
  loading,
  sessions,
  onClose,
  onSelectSession,
}: LiveHistoryDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-card border-l border-border h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#FF5A1F]" />
            <h2 className="text-sm font-bold text-foreground">Qoʻngʻiroqlar tarixi</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full border border-border hover:bg-secondary cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-12 gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-[#FF5A1F]" />
              <span>Yuklanmoqda...</span>
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-12 space-y-2 text-xs text-muted-foreground">
              <Sparkles className="h-6 w-6 mx-auto text-[#FF5A1F]/70" />
              <p>Hali yakunlangan jonli suhbatlar yoʻq.</p>
            </div>
          ) : (
            sessions.map((s) => {
              const score = s.assessment?.overallScore;
              const mins = Math.floor((s.durationSeconds || 0) / 60);
              const secs = (s.durationSeconds || 0) % 60;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectSession(s.id)}
                  className="w-full text-left rounded-2xl border border-border bg-secondary/40 hover:border-[#FF5A1F]/40 p-4 space-y-2 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#FF5A1F]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#FF5A1F]">
                      {s.level} · {s.persona}
                    </span>
                    {typeof score === 'number' && score > 0 && (
                      <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                        {score}/100
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-sm text-foreground line-clamp-2">{s.topic}</p>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {mins}d {secs}s
                    </span>
                    <span>{new Date(s.startedAt).toLocaleDateString()}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
