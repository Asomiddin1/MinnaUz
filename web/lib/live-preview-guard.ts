/**
 * Sequence + AbortController guard preventing stale out-of-order preview responses
 * from overwriting data for the latest selected dashboard level.
 */
export interface PreviewRequestToken {
  seq: number;
  signal: AbortSignal;
  isCurrent: () => boolean;
}

export function createPreviewRequestGuard() {
  let latestSeq = 0;
  let activeController: AbortController | null = null;

  return {
    begin(): PreviewRequestToken {
      if (activeController) {
        activeController.abort();
      }
      const controller = new AbortController();
      activeController = controller;
      const seq = ++latestSeq;
      return {
        seq,
        signal: controller.signal,
        isCurrent: () => !controller.signal.aborted && seq === latestSeq,
      };
    },
    abortPending() {
      if (activeController) {
        activeController.abort();
        activeController = null;
      }
    },
  };
}
