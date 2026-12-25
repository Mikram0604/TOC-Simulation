import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildHashUrl, parseHashRoute } from '@/app/router';
import {
  createDefaultProgress,
  loadProgress,
  PROGRESS_SCHEMA_VERSION,
  sanitizeProgress,
  saveProgress,
  STORAGE_KEY,
} from '@/shared/utils/storage';

function mockWindowStorage(impl: Partial<Storage>) {
  const originalWindow = (globalThis as { window?: unknown }).window;
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: { localStorage: impl },
  });
  return () => {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      Object.defineProperty(globalThis, 'window', {
        configurable: true,
        writable: true,
        value: originalWindow,
      });
    }
  };
}

describe('hash router', () => {
  it('normalizes empty and root hashes to dashboard', () => {
    expect(parseHashRoute('')).toEqual({ kind: 'dashboard' });
    expect(parseHashRoute('#')).toEqual({ kind: 'dashboard' });
    expect(parseHashRoute('#/')).toEqual({ kind: 'dashboard' });
    expect(parseHashRoute('#/   ')).toEqual({ kind: 'dashboard' });
  });

  it('parses module and experiment routes with URI decoding', () => {
    expect(parseHashRoute('#/module-5')).toEqual({ kind: 'module', moduleId: 'module-5' });
    expect(parseHashRoute('#/module-5/exp-1-turing-machine')).toEqual({
      kind: 'experiment',
      moduleId: 'module-5',
      experimentId: 'exp-1-turing-machine',
    });
    expect(parseHashRoute('#/module-2/re%2Dto%2Dfa')).toEqual({
      kind: 'experiment',
      moduleId: 'module-2',
      experimentId: 're-to-fa',
    });
  });

  it('preserves module-2 deep-link lesson routes (3 segments)', () => {
    expect(parseHashRoute('#/module-2/re-to-fa/machine-1')).toEqual({
      kind: 'experiment',
      moduleId: 'module-2',
      experimentId: 're-to-fa',
    });
    expect(parseHashRoute('#/module-2/state-elimination/reverse-3')).toEqual({
      kind: 'experiment',
      moduleId: 'module-2',
      experimentId: 'state-elimination',
    });
  });

  it('falls back to dashboard on malformed percent-encoding instead of throwing', () => {
    expect(parseHashRoute('#/module-2/%E0%A4%A')).toEqual({ kind: 'dashboard' });
    expect(parseHashRoute('#/module-2/re-to-fa/%E0%A4%A')).toEqual({ kind: 'dashboard' });
  });

  it('returns not-found for unknown modules and invalid trailing segments', () => {
    expect(parseHashRoute('#/does-not-exist')).toEqual({
      kind: 'not-found',
      raw: 'does-not-exist',
    });
    expect(parseHashRoute('#/module-5/exp-1/extra')).toEqual({
      kind: 'not-found',
      raw: 'module-5/exp-1/extra',
    });
    expect(parseHashRoute('#/module-2/re-to-fa/invalid-slug')).toEqual({
      kind: 'not-found',
      raw: 'module-2/re-to-fa/invalid-slug',
    });
    expect(parseHashRoute('#/module-2/re-to-fa/machine-1/extra')).toEqual({
      kind: 'not-found',
      raw: 'module-2/re-to-fa/machine-1/extra',
    });
  });

  it('builds canonical hash URLs', () => {
    expect(buildHashUrl({ kind: 'dashboard' })).toBe('#/');
    expect(buildHashUrl({ kind: 'not-found', raw: 'bad' })).toBe('#/');
    expect(buildHashUrl({ kind: 'module', moduleId: 'module-2' })).toBe('#/module-2');
    expect(
      buildHashUrl({ kind: 'experiment', moduleId: 'module-5', experimentId: 'exp 1' }),
    ).toBe('#/module-5/exp%201');
  });
});

describe('progress storage validation', () => {
  let restore: (() => void) | undefined;

  afterEach(() => {
    restore?.();
    restore = undefined;
    vi.restoreAllMocks();
  });

  it('returns fresh default objects on each call', () => {
    const a = createDefaultProgress();
    const b = createDefaultProgress();
    a.completedExperiments['module-5:exp-1'] = true;
    expect(b.completedExperiments).toEqual({});
    expect(a.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
  });

  it('rejects null, primitives, arrays, and wrong property types safely', () => {
    expect(sanitizeProgress(null)).toEqual(createDefaultProgress());
    expect(sanitizeProgress('bad')).toEqual(createDefaultProgress());
    expect(sanitizeProgress(42)).toEqual(createDefaultProgress());
    expect(sanitizeProgress([])).toEqual(createDefaultProgress());

    const cleaned = sanitizeProgress({
      completedExperiments: 'bad',
      quizScores: 123,
      recentExperiments: [null, 'x', { moduleId: 'module-9', experimentId: 'a' }],
    });
    expect(cleaned).toEqual(createDefaultProgress());
  });

  it('filters invalid keys, non-booleans, bad scores, and duplicate/malformed recent entries', () => {
    const raw = JSON.parse(
      '{"completedExperiments":{"module-5:exp-1":true,"module-5:exp-2":"yes","module-5:exp-3":false,"__proto__":true,"constructor":true},"quizScores":{"valid":{"score":2,"total":3},"over":{"score":5,"total":3},"zeroTotal":{"score":0,"total":0},"badType":{"score":"1","total":2},"__proto__":{"score":1,"total":1}},"recentExperiments":[null,{"moduleId":"module-2","experimentId":"re-to-fa","title":"Exp 2","moduleTitle":"Module 2","visitedAt":"2026-01-01T00:00:00.000Z"},{"moduleId":"module-2","experimentId":"re-to-fa","title":"Duplicate","moduleTitle":"Module 2","visitedAt":"2026-01-02T00:00:00.000Z"},{"moduleId":"module-5","experimentId":"e1","title":"E1","moduleTitle":"M5","visitedAt":"t1"},{"moduleId":"module-5","experimentId":"e2","title":"E2","moduleTitle":"M5","visitedAt":"t2"},{"moduleId":"module-5","experimentId":"e3","title":"E3","moduleTitle":"M5","visitedAt":"t3"},{"moduleId":"module-5","experimentId":"e4","title":"E4","moduleTitle":"M5","visitedAt":"t4"},{"moduleId":"module-5","experimentId":"e5","title":"E5","moduleTitle":"M5","visitedAt":"t5"}]}',
    );

    const sanitized = sanitizeProgress(raw);
    expect(sanitized.completedExperiments).toEqual({ 'module-5:exp-1': true });
    expect(sanitized.quizScores).toEqual({ valid: { score: 2, total: 3 } });
    expect(sanitized.recentExperiments).toHaveLength(5);
    expect(sanitized.recentExperiments[0].title).toBe('Exp 2');
    expect(sanitized.recentExperiments[4].experimentId).toBe('e4');
  });

  it('handles corrupted JSON and valid round-trips via localStorage', () => {
    const store = new Map<string, string>();
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    restore = mockWindowStorage({
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => {
        store.set(k, v);
      },
    });

    store.set(STORAGE_KEY, '{not valid json');
    expect(loadProgress()).toEqual(createDefaultProgress());
    expect(warnSpy).toHaveBeenCalledTimes(1);

    const valid = createDefaultProgress();
    valid.completedExperiments['module-2:re-to-fa'] = true;
    valid.quizScores['module-2:re-to-fa:posttest'] = { score: 2, total: 2 };
    valid.recentExperiments.push({
      moduleId: 'module-2',
      experimentId: 're-to-fa',
      title: 'Exp 2: Regular expression to finite automaton',
      moduleTitle: 'Module 2',
      visitedAt: '2026-12-25T00:00:00.000Z',
    });

    expect(saveProgress(valid)).toEqual({ ok: true });
    expect(loadProgress()).toEqual(valid);
  });

  it('returns error result instead of silently swallowing quota failures', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    restore = mockWindowStorage({
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    });

    const result = saveProgress(createDefaultProgress());
    expect(result).toEqual({ ok: false, error: 'QuotaExceededError' });
    expect(warnSpy).toHaveBeenCalledTimes(1);
  });
});
