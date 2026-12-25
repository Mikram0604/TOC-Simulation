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

  // Track previous step/max to fire onReachEnd only on genuine user/playback arrival at maxIndex.
  const prevStepRef = useRef(stepIndex);
  const prevMaxRef = useRef(maxIndex);

  // Clamp stepIndex when totalSteps shrinks, and pause if there are no steps left to advance.
  useEffect(() => {
    setStepIndex((prev) => (prev > maxIndex ? maxIndex : prev));
    if (maxIndex === 0) {
      setIsPlaying(false);
    }
  }, [maxIndex]);

  // Fire onReachEnd outside state updaters (safe under React 19 Strict Mode).
  useEffect(() => {
    const prevStep = prevStepRef.current;
    const prevMax = prevMaxRef.current;
    prevStepRef.current = stepIndex;
    prevMaxRef.current = maxIndex;

    const maxShrank = maxIndex < prevMax;
    if (maxIndex > 0 && !maxShrank && prevStep < maxIndex && stepIndex === maxIndex) {
      setIsPlaying(false);
      onReachEndRef.current?.();
    }
  }, [stepIndex, maxIndex]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= maxIndex) {
      setIsPlaying(false);
      return;
    }

    const delay = Math.max(80, Math.round(baseIntervalMs / speed));
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, maxIndex));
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
    if (maxIndex === 0) return;
    setIsPlaying((playing) => {
      if (playing) return false;
      setStepIndex((prev) => (prev >= maxIndex ? 0 : prev));
      return true;
    });
  }, [maxIndex]);

  const next = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(prev + 1, maxIndex));
  }, [maxIndex]);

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
