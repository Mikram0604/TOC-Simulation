import type { LabProgressState, ModuleId, RecentExperimentEntry } from '@/shared/types';

export const STORAGE_KEY = 'toc_virtual_lab_progress_v1';
export const PROGRESS_SCHEMA_VERSION = 1;
export const MAX_RECENT_EXPERIMENTS = 5;

const VALID_MODULE_IDS = new Set<ModuleId>([
  'module-1',
  'module-2',
  'module-3',
  'module-4',
  'module-5',
]);

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function createDefaultProgress(): LabProgressState {
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    completedExperiments: {},
    quizScores: {},
    recentExperiments: [],
  };
}

export function sanitizeProgress(raw: unknown): LabProgressState {
  const result = createDefaultProgress();
  if (!isPlainObject(raw)) return result;

  if (isPlainObject(raw.completedExperiments)) {
    for (const [key, value] of Object.entries(raw.completedExperiments)) {
      if (!FORBIDDEN_KEYS.has(key) && value === true && isNonEmptyString(key)) {
        result.completedExperiments[key] = true;
      }
    }
  }

  if (isPlainObject(raw.quizScores)) {
    for (const [key, value] of Object.entries(raw.quizScores)) {
      if (FORBIDDEN_KEYS.has(key) || !isNonEmptyString(key) || !isPlainObject(value)) {
        continue;
      }
      const { score, total } = value;
      if (
        typeof score === 'number' &&
        typeof total === 'number' &&
        Number.isFinite(score) &&
        Number.isFinite(total) &&
        total > 0 &&
        score >= 0 &&
        score <= total
      ) {
        result.quizScores[key] = { score, total };
      }
    }
  }

  if (Array.isArray(raw.recentExperiments)) {
    const seen = new Set<string>();
    for (const item of raw.recentExperiments) {
      if (!isPlainObject(item)) continue;
      const { moduleId, experimentId, title, moduleTitle, visitedAt } = item;
      if (
        typeof moduleId !== 'string' ||
        !VALID_MODULE_IDS.has(moduleId as ModuleId) ||
        !isNonEmptyString(experimentId) ||
        !isNonEmptyString(title) ||
        !isNonEmptyString(moduleTitle) ||
        !isNonEmptyString(visitedAt)
      ) {
        continue;
      }
      const key = experimentKey(moduleId, experimentId);
      if (seen.has(key)) continue;
      seen.add(key);
      result.recentExperiments.push({
        moduleId: moduleId as ModuleId,
        experimentId,
        title,
        moduleTitle,
        visitedAt,
      } satisfies RecentExperimentEntry);
      if (result.recentExperiments.length >= MAX_RECENT_EXPERIMENTS) break;
    }
  }

  return result;
}

export function loadProgress(): LabProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const clean = sanitizeProgress(JSON.parse(raw));
    // Retire the removed Module 5 lab key while preserving all valid progress.
    const retired = experimentKey('module-5', 'exp-2-programming-techniques');
    delete clean.completedExperiments[retired];
    delete clean.quizScores[`${retired}:pretest`];
    delete clean.quizScores[`${retired}:posttest`];
    clean.recentExperiments = clean.recentExperiments.filter(
      (entry) => experimentKey(entry.moduleId, entry.experimentId) !== retired,
    );
    return clean;
  } catch (err) {
    console.warn('Failed to load lab progress from localStorage; resetting to defaults.', err);
    return createDefaultProgress();
  }
}

export interface SaveProgressResult {
  ok: boolean;
  error?: string;
}

export function saveProgress(state: LabProgressState): SaveProgressResult {
  try {
    const payload: LabProgressState = {
      ...state,
      schemaVersion: PROGRESS_SCHEMA_VERSION,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to persist lab progress.';
    console.warn('Failed to save lab progress to localStorage:', message);
    return { ok: false, error: message };
  }
}

export function experimentKey(moduleId: string, experimentId: string): string {
  return `${moduleId}:${experimentId}`;
}
