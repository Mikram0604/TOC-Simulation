import type { LabProgressState } from '@/shared/types';

const STORAGE_KEY = 'toc_virtual_lab_progress_v1';

const DEFAULT_PROGRESS: LabProgressState = {
  completedExperiments: {},
  quizScores: {},
  recentExperiments: [],
};

export function loadProgress(): LabProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LabProgressState>;
    // Retain the stable IDs of the two renumbered labs and retire only the deleted lab.
    const retired = experimentKey('module-5', 'exp-2-programming-techniques');
    const completedExperiments = parsed.completedExperiments ?? {};
    const quizScores = parsed.quizScores ?? {};
    delete completedExperiments[retired];
    delete quizScores[`${retired}:pretest`];
    delete quizScores[`${retired}:posttest`];
    return {
      completedExperiments,
      quizScores,
      recentExperiments: Array.isArray(parsed.recentExperiments)
        ? parsed.recentExperiments.filter((entry) => experimentKey(entry.moduleId, entry.experimentId) !== retired)
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(state: LabProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function experimentKey(moduleId: string, experimentId: string): string {
  return `${moduleId}:${experimentId}`;
}
