import { describe, expect, it } from 'vitest';
import { buildHashUrl, parseHashRoute } from '@/app/router';
import { module5 } from '../../index';
import { matchesProblem, problemsFor } from '../../data/problems';

describe('Module 5 question library', () => {
  it('provides one distinct, explained check for each problem and keeps its deep link', () => {
    const prompts = new Set<string>();
    for (const lab of module5.experiments) {
      expect(lab.pretest).toEqual([]);
      expect(lab.posttest).toEqual([]);
      expect(lab.procedure?.length ?? 0).toBeGreaterThan(0);
      for (const problem of problemsFor(lab)) {
        const { item, formula, check, pyq } = problem;
        expect(formula).toBeTruthy();
        expect(check.prompt).toBeTruthy();
        expect(new Set(check.choices).size).toBe(3);
        expect(check.choices[check.correct]).toBeTruthy();
        expect(check.why).toBeTruthy();
        expect(pyq).toBe(!!item.examSessions?.length);
        prompts.add(check.prompt);
        const route = { kind: 'experiment', moduleId: module5.id, experimentId: lab.id, problemId: item.id } as const;
        expect(parseHashRoute(buildHashUrl(route))).toEqual(route);
      }
    }
    expect(prompts.size).toBe(20);
  });

  it('matches formal notation, typed exponents, sample inputs, dates and domino pairs', () => {
    const [tm, , pcp] = module5.experiments.map(problemsFor);
    for (const term of ['0^n1^n', '0ⁿ1ⁿ', 'n >= 1', '0011', 'June/July 2026']) {
      expect(matchesProblem(tm[0], term)).toBe(true);
    }
    expect(matchesProblem(tm[0], 'palindrome')).toBe(false);
    expect(pcp.filter(p => matchesProblem(p, '10111 / 10')).map(p => p.item.id)).toEqual(['qb-pcp-q1']);
  });
});
