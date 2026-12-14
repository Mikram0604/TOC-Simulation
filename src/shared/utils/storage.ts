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
    return {
      completedExperiments: parsed.completedExperiments ?? {},
      quizScores: parsed.quizScores ?? {},
      recentExperiments: Array.isArray(parsed.recentExperiments) ? parsed.recentExperiments : [],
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
