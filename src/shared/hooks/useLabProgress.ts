import { useCallback, useEffect, useRef, useState } from 'react';
import type { LabProgressState, ModuleId, RecentExperimentEntry } from '@/shared/types';
import {
  createDefaultProgress,
  experimentKey,
  loadProgress,
  MAX_RECENT_EXPERIMENTS,
  saveProgress,
  STORAGE_KEY,
} from '@/shared/utils/storage';

export function useLabProgress() {
  const [progress, setProgress] = useState<LabProgressState>(() => loadProgress());
  const [storageError, setStorageError] = useState<string | null>(null);
  const dirtyRef = useRef(false);

  // Persist only after actual local mutations (skip initial mount write in Strict Mode).
  useEffect(() => {
    if (!dirtyRef.current) return;
    dirtyRef.current = false;
    const result = saveProgress(progress);
    setStorageError(result.ok ? null : result.error ?? 'Storage unavailable');
  }, [progress]);

  // Sync progress changes from other tabs without triggering a write-back loop.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      dirtyRef.current = false;
      setProgress(loadProgress());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const markExperimentCompleted = useCallback((moduleId: ModuleId, experimentId: string) => {
    const key = experimentKey(moduleId, experimentId);
    setProgress((prev) => {
      if (prev.completedExperiments[key]) return prev;
      dirtyRef.current = true;
      return {
        ...prev,
        completedExperiments: { ...prev.completedExperiments, [key]: true },
      };
    });
  }, []);

  const toggleExperimentCompleted = useCallback((moduleId: ModuleId, experimentId: string) => {
    const key = experimentKey(moduleId, experimentId);
    setProgress((prev) => {
      dirtyRef.current = true;
      const next = { ...prev.completedExperiments };
      if (next[key]) {
        delete next[key];
      } else {
        next[key] = true;
      }
      return {
        ...prev,
        completedExperiments: next,
      };
    });
  }, []);

  const recordQuizScore = useCallback((quizKey: string, score: number, total: number) => {
    if (total <= 0) return;
    setProgress((prev) => {
      const existing = prev.quizScores[quizKey];
      // Keep the student's best percentage score.
      if (existing && score / total <= existing.score / existing.total) {
        return prev;
      }
      dirtyRef.current = true;
      return {
        ...prev,
        quizScores: {
          ...prev.quizScores,
          [quizKey]: { score, total },
        },
      };
    });
  }, []);

  const recordRecentExperiment = useCallback((entry: Omit<RecentExperimentEntry, 'visitedAt'>) => {
    setProgress((prev) => {
      const top = prev.recentExperiments[0];
      if (
        top &&
        top.moduleId === entry.moduleId &&
        top.experimentId === entry.experimentId &&
        top.title === entry.title &&
        top.moduleTitle === entry.moduleTitle
      ) {
        return prev;
      }
      dirtyRef.current = true;
      const filtered = prev.recentExperiments.filter(
        (item) => !(item.moduleId === entry.moduleId && item.experimentId === entry.experimentId),
      );
      const updated: RecentExperimentEntry[] = [
        { ...entry, visitedAt: new Date().toISOString() },
        ...filtered,
      ].slice(0, MAX_RECENT_EXPERIMENTS);
      return {
        ...prev,
        recentExperiments: updated,
      };
    });
  }, []);

  const isCompleted = useCallback(
    (moduleId: ModuleId, experimentId: string) =>
      Boolean(progress.completedExperiments[experimentKey(moduleId, experimentId)]),
    [progress.completedExperiments],
  );

  const resetProgress = useCallback(() => {
    dirtyRef.current = true;
    setProgress(createDefaultProgress());
  }, []);

  return {
    progress,
    storageError,
    markExperimentCompleted,
    toggleExperimentCompleted,
    recordQuizScore,
    recordRecentExperiment,
    isCompleted,
    resetProgress,
  };
}
