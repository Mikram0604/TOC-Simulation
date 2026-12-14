import { useCallback, useEffect, useState } from 'react';
import type { LabProgressState, ModuleId, RecentExperimentEntry } from '@/shared/types';
import { experimentKey, loadProgress, saveProgress } from '@/shared/utils/storage';

export function useLabProgress() {
  const [progress, setProgress] = useState<LabProgressState>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const markExperimentCompleted = useCallback((moduleId: ModuleId, experimentId: string) => {
    const key = experimentKey(moduleId, experimentId);
    setProgress((prev) => {
      if (prev.completedExperiments[key]) return prev;
      return {
        ...prev,
        completedExperiments: { ...prev.completedExperiments, [key]: true },
      };
    });
  }, []);

  const recordQuizScore = useCallback((quizKey: string, score: number, total: number) => {
    setProgress((prev) => ({
      ...prev,
      quizScores: {
        ...prev.quizScores,
        [quizKey]: { score, total },
      },
    }));
  }, []);

  const recordRecentExperiment = useCallback((entry: Omit<RecentExperimentEntry, 'visitedAt'>) => {
    setProgress((prev) => {
      const filtered = prev.recentExperiments.filter(
        (item) => !(item.moduleId === entry.moduleId && item.experimentId === entry.experimentId),
      );
      const updated: RecentExperimentEntry[] = [
        { ...entry, visitedAt: new Date().toISOString() },
        ...filtered,
      ].slice(0, 5);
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
    setProgress({
      completedExperiments: {},
      quizScores: {},
      recentExperiments: [],
    });
  }, []);

  return {
    progress,
    markExperimentCompleted,
    recordQuizScore,
    recordRecentExperiment,
    isCompleted,
    resetProgress,
  };
}
