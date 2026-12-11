'use client';

import * as React from 'react';
import { useReducedMotion } from 'framer-motion';

export type QualityTier = 'high' | 'low';

export interface AdaptiveQualityState {
  tier: QualityTier;
  reducedMotion: boolean;
  enableParticles: boolean;
  enableParallax: boolean;
  enableBackdropAnimations: boolean;
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
}

export function useAdaptiveQuality(): AdaptiveQualityState {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [lowHardwareOrFps, setLowHardwareOrFps] = React.useState(false);

  React.useEffect(() => {
    if (prefersReducedMotion) return;

    const nav = typeof navigator !== 'undefined' ? (navigator as NavigatorWithHints) : null;
    const lowMem = typeof nav?.deviceMemory === 'number' && nav.deviceMemory <= 4;
    const lowCpu =
      typeof nav?.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
    const saveData = Boolean(nav?.connection?.saveData);

    if (lowMem || lowCpu || saveData) {
      const id = requestAnimationFrame(() => setLowHardwareOrFps(true));
      return () => cancelAnimationFrame(id);
    }

    // Brief 1-second FPS probe on mount to drop effects if FPS < 50
    let frames = 0;
    const start = performance.now();
    let rafId = 0;
    let stopped = false;

    const sample = (now: number) => {
      if (stopped) return;
      frames += 1;
      const elapsed = now - start;
      if (elapsed >= 1200) {
        const fps = (frames * 1000) / elapsed;
        if (fps < 50) {
          setLowHardwareOrFps(true);
        }
        return;
      }
      rafId = requestAnimationFrame(sample);
    };

    rafId = requestAnimationFrame(sample);
    return () => {
      stopped = true;
      cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  const tier: QualityTier = prefersReducedMotion || lowHardwareOrFps ? 'low' : 'high';

  return {
    tier,
    reducedMotion: prefersReducedMotion,
    enableParticles: tier === 'high',
    enableParallax: tier === 'high',
    enableBackdropAnimations: !prefersReducedMotion,
  };
}
