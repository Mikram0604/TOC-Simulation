import { useCallback, useEffect, useState } from 'react';

export type PlaybackSpeed = 0.5 | 1 | 2 | 4;

interface UseStepPlayerOptions {
  totalSteps: number;
  baseIntervalMs?: number;
  onReachEnd?: () => void;
}

export function useStepPlayer({
  totalSteps,
  baseIntervalMs = 650,
  onReachEnd,
}: UseStepPlayerOptions) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  const maxIndex = Math.max(0, totalSteps - 1);

  // Clamp stepIndex when totalSteps changes
  useEffect(() => {
    setStepIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= maxIndex) {
      setIsPlaying(false);
      onReachEnd?.();
      return;
    }

    const delay = Math.max(80, Math.round(baseIntervalMs / speed));
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => {
        const next = Math.min(prev + 1, maxIndex);
        if (next >= maxIndex) {
          setIsPlaying(false);
          onReachEnd?.();
        }
        return next;
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, maxIndex, speed, baseIntervalMs, onReachEnd]);

  const play = useCallback(() => {
    if (maxIndex === 0) return;
    setStepIndex((prev) => (prev >= maxIndex ? 0 : prev));
    setIsPlaying(true);
  }, [maxIndex]);

  const pause = useCallback(() => setIsPlaying(false), []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const next = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => {
      const target = Math.min(prev + 1, maxIndex);
      if (target >= maxIndex && prev < maxIndex) {
        onReachEnd?.();
      }
      return target;
    });
  }, [maxIndex, onReachEnd]);

  const prev = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((current) => Math.max(0, current - 1));
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, []);

  const jumpTo = useCallback(
    (index: number) => {
      setIsPlaying(false);
      const clamped = Math.max(0, Math.min(index, maxIndex));
      setStepIndex(clamped);
      if (clamped >= maxIndex && maxIndex > 0) {
        onReachEnd?.();
      }
    },
    [maxIndex, onReachEnd],
  );

  return {
    stepIndex,
    maxIndex,
    isPlaying,
    speed,
    setSpeed,
    play,
    pause,
    togglePlay,
    next,
    prev,
    reset,
    jumpTo,
  };
}
