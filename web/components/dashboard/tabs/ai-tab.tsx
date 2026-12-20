'use client';

import * as React from 'react';
import {
  api,
  type AiLiveContextPreviewResponse,
  type AiLivePersonaId,
  type AiLiveSessionDetail,
  type AiLiveSessionHistoryItem,
} from '@/lib/api';
import { useDashboardTab, type JlptLevel } from '@/components/dashboard/tab-context';
import { createPreviewRequestGuard } from '@/lib/live-preview-guard';
import { useGeminiLive } from '@/lib/live/use-gemini-live';
import { LiveStudioLobby } from '@/components/dashboard/ai-live/live-studio-lobby';
import { LiveCallStage } from '@/components/dashboard/ai-live/live-call-stage';
import { LiveSessionScorecard } from '@/components/dashboard/ai-live/live-session-scorecard';
import { LiveHistoryDrawer } from '@/components/dashboard/ai-live/live-history-drawer';

export function AiLiveCallTab() {
  const { activeLevel, refreshCoins } = useDashboardTab();

  const [preview, setPreview] = React.useState<AiLiveContextPreviewResponse | null>(null);
  const [loadedLevel, setLoadedLevel] = React.useState<JlptLevel | null>(null);
  const [previewSettled, setPreviewSettled] = React.useState(false);
  const [previewError, setPreviewError] = React.useState<string | null>(null);
  const [selectedPersona, setSelectedPersona] = React.useState<AiLivePersonaId>('kitsune');
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [historyLoadingList, setHistoryLoadingList] = React.useState(false);
  const [historyItems, setHistoryItems] = React.useState<AiLiveSessionHistoryItem[]>([]);
  const [viewedDetail, setViewedDetail] = React.useState<AiLiveSessionDetail | null>(null);

  const previewGuard = React.useMemo(() => createPreviewRequestGuard(), []);
  const activeLevelRef = React.useRef<JlptLevel>(activeLevel);
  React.useEffect(() => {
    activeLevelRef.current = activeLevel;
  }, [activeLevel]);

  const live = useGeminiLive();

  React.useEffect(() => {
    const req = previewGuard.begin();
    const requestedLevel = activeLevel;

    api
      .getLiveContextPreview(requestedLevel, req.signal)
      .then((res) => {
        if (!req.isCurrent()) {
          return;
        }
        setPreview(res);
        setLoadedLevel(requestedLevel);
        setPreviewError(null);
        setPreviewSettled(true);
      })
      .catch((err: unknown) => {
        if (
          !req.isCurrent() ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) {
          return;
        }
        setPreview(null);
        setLoadedLevel(requestedLevel);
        setPreviewError('Daraja maʼlumotlarini yuklab boʻlmadi. Qayta urinib koʻring.');
        setPreviewSettled(true);
      });

    return () => {
      previewGuard.abortPending();
    };
  }, [activeLevel, previewGuard]);

  const handleOpenHistory = async () => {
    setHistoryOpen(true);
    setHistoryLoadingList(true);
    try {
      const list = await api.getLiveSessions();
      setHistoryItems(list);
    } catch {
      setHistoryItems([]);
    } finally {
      setHistoryLoadingList(false);
    }
  };

  const handleSelectHistorySession = async (id: string) => {
    try {
      const detail = await api.getLiveSessionDetail(id);
      setViewedDetail(detail);
      setHistoryOpen(false);
    } catch {
      // ignore
    }
  };

  const handleStartCall = () => {
    setViewedDetail(null);
    void live.startSession({
      tutorScope: 'GLOBAL_MENTOR',
      mode: 'PROGRESS_REVIEW',
      level: activeLevel,
      persona: selectedPersona,
    });
  };

  const handleEndCall = async () => {
    const completed = await live.endSession();
    if (completed) {
      if (completed.coinsAwarded > 0) {
        refreshCoins();
      }
      const requestedLevel = activeLevelRef.current;
      const req = previewGuard.begin();
      api
        .getLiveContextPreview(requestedLevel, req.signal)
        .then((res) => {
          if (req.isCurrent() && activeLevelRef.current === requestedLevel) {
            setPreview(res);
            setLoadedLevel(requestedLevel);
            setPreviewError(null);
          }
        })
        .catch(() => {});
    }
  };

  const previewLoading = !previewSettled || loadedLevel !== activeLevel;
  const levelMatchedPreview = loadedLevel === activeLevel ? preview : null;

  const isInCall =
    live.state === 'connecting' ||
    live.state === 'listening' ||
    live.state === 'thinking' ||
    live.state === 'speaking' ||
    live.state === 'reconnecting' ||
    live.state === 'completing';

  return (
    <>
      {viewedDetail && viewedDetail.assessment ? (
        <LiveSessionScorecard
          sessionId={viewedDetail.id}
          topic={viewedDetail.topic}
          level={viewedDetail.level}
          durationSeconds={viewedDetail.durationSeconds}
          coinsAwarded={viewedDetail.coinsAwarded}
          assessment={viewedDetail.assessment}
          transcript={viewedDetail.transcript || []}
          onBackToLobby={() => setViewedDetail(null)}
          onStartNewCall={() => {
            setViewedDetail(null);
            handleStartCall();
          }}
        />
      ) : live.state === 'ended' && live.completionResult ? (
        <LiveSessionScorecard
          sessionId={live.completionResult.session.id}
          topic={live.completionResult.session.topic}
          level={live.completionResult.session.level}
          durationSeconds={live.completionResult.session.durationSeconds}
          coinsAwarded={live.completionResult.coinsAwarded}
          minutesLogged={live.completionResult.minutesLogged}
          assessment={live.completionResult.assessment}
          transcript={live.completionResult.session.transcript || live.transcript}
          onBackToLobby={live.resetToLobby}
          onStartNewCall={() => {
            live.resetToLobby();
            setTimeout(handleStartCall, 50);
          }}
        />
      ) : isInCall ? (
        <LiveCallStage
          state={live.state}
          sessionMeta={live.sessionMeta}
          transcript={live.transcript}
          draftUserText={live.draftUserText}
          draftModelText={live.draftModelText}
          expression={live.expression}
          muted={live.muted}
          voiceMode={live.voiceMode}
          pttPressed={live.pttPressed}
          elapsedSeconds={live.elapsedSeconds}
          inputLevel={live.inputLevel}
          outputLevel={live.outputLevel}
          activeToolLabel={live.activeToolLabel}
          error={live.error}
          onToggleMute={live.toggleMute}
          onChangeVoiceMode={live.setVoiceMode}
          onPttStart={live.handlePttStart}
          onPttEnd={live.handlePttEnd}
          onSendText={live.sendTextMessage}
          onEndCall={() => void handleEndCall()}
        />
      ) : (
        <LiveStudioLobby
          preview={levelMatchedPreview}
          loading={previewLoading}
          activeLevel={activeLevel}
          selectedPersona={selectedPersona}
          onSelectPersona={setSelectedPersona}
          onStartCall={handleStartCall}
          onOpenHistory={handleOpenHistory}
          error={live.error || previewError}
        />
      )}

      <LiveHistoryDrawer
        open={historyOpen}
        loading={historyLoadingList}
        sessions={historyItems}
        onClose={() => setHistoryOpen(false)}
        onSelectSession={handleSelectHistorySession}
      />
    </>
  );
}
