import { useCallback, useEffect, useRef, useState } from 'react';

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
  const onReachEndRef = useRef(onReachEnd);

  useEffect(() => {
    onReachEndRef.current = onReachEnd;
  }, [onReachEnd]);

  // Clamp stepIndex when totalSteps changes
  useEffect(() => {
    setStepIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= maxIndex) {
      setIsPlaying(false);
      onReachEndRef.current?.();
      return;
    }

    const delay = Math.max(80, Math.round(baseIntervalMs / speed));
    const timer = window.setTimeout(() => {
      if (stepIndex + 1 >= maxIndex) {
        setStepIndex(maxIndex);
        setIsPlaying(false);
        onReachEndRef.current?.();
      } else {
        setStepIndex((prev) => Math.min(prev + 1, maxIndex));
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, maxIndex, speed, baseIntervalMs]);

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
    const target = Math.min(stepIndex + 1, maxIndex);
    setStepIndex(target);
    if (target >= maxIndex && stepIndex < maxIndex) {
      onReachEndRef.current?.();
    }
  }, [stepIndex, maxIndex]);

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
        onReachEndRef.current?.();
      }
    },
    [maxIndex],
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
