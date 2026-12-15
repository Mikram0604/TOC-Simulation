import { describe, expect, it } from 'vitest';
import { questions, alphabet, accepts, formulas, branches, inspectWord, partsFor } from '../languages';
import { labs, machine, traceFrames, simulate } from '../automata';
import { conversionProblems, buildAutomaton, eliminateStates, kleeneTables, verifyEquivalence, traceConversion } from '../conversions';
import { applications, pumpWord, nextPrime, pumpingTheorem, kleeneTheorems, proofFrames } from '../pumping';
import { runBounded, StepLimit } from '../limits';
import { currentLesson, ids, lessonUrl } from '../../data/topics';

function words(alphabet: string[], depth: number) {
  const all = [''];
  for (const w of all) if (w.length < depth) for (const c of alphabet) all.push(w + c);
  return all;
}

function reference(re: string) {
  return new RegExp('^(?:' + re.replaceAll('|', '').replaceAll('+', '|').replaceAll('ε', '(?:)').replaceAll('∅', '(?!)').replaceAll('Σ', '[a-z]') + ')$');
}
describe('Language and expression workbook', () => {
  it('retains all 81 entries, including the four repeated table exercises', () => {
    expect([questions.length, labs.length, conversionProblems.length, conversionProblems.filter(q => q.kleene).length + kleeneTheorems.length, applications.length + 1]).toEqual([33, 23, 11, 6, 8]);
    expect(proofFrames(pumpingTheorem).length).toBeGreaterThan(8);
    for (const q of [...applications, ...kleeneTheorems]) expect(proofFrames(q).length).toBeGreaterThan(0);
  });
  it('agrees with independent regular expressions for every language exercise', () => {
    for (const [i, q] of questions.entries()) {
      const re = reference(formulas[i]);
      const samples = new Set([...words([...alphabet(i)].slice(0, 3), 5), q[4], q[5], ...branches[i]]);
      for (const word of samples) {
        const expected = re.test(word);
        if (accepts(i, word) !== expected || inspectWord(i, word).match !== expected) throw Error('Mismatch in ' + q[0] + ' for ' + word);
        if (expected && partsFor(i, word)?.map(p => p[1]).join('') !== word) throw Error('Missing decomposition for ' + q[0] + ' and ' + word);
      }
    }
  });
  it('checks single-path, all-path and active-set acceptance for both NFA modes', () => {
    let comparisons = 0;
    for (const [re,,, positive, negative] of labs) {
      const expected = reference(re);
      const chars = [...new Set([...re].filter(c => /[a-z0-9]/.test(c)))];
      const samples = new Set([...words(chars.length ? chars : ['a', 'b'], 5), positive.replace('ε', ''), negative.replace('ε', '')]);
      for (const mode of ['N', 'E'] as const) {
        const m = machine(re, mode);
        for (const w of samples) {
          const verdict = expected.test(w);
          const results = [traceFrames(m, w), traceFrames(m, w, true), simulate(m, w)];
          if (results.some(path => !path.at(-1)?.done || path.at(-1)?.ok !== verdict)) throw Error('Acceptance mismatch for ' + re + ' on ' + w + ' in mode ' + mode);
          comparisons++;
        }
      }
    }
    expect(comparisons).toBe(3158);
  });
  it('distinguishes a rejected word from invalid syntax or an interrupted run', () => {
    const m = machine('(a+b)*abb', 'N');
    expect(runBounded(() => traceFrames(m, 'abb'), f => !!f.ok).status).toBe('accepted');
    expect(runBounded(() => traceFrames(m, 'abba'), f => !!f.ok).status).toBe('rejected');
    expect(runBounded(() => traceFrames(machine('a+', 'E'), ''), f => !!f.ok).status).toBe('error');
    expect(runBounded(() => traceFrames(m, 'abb'), f => !!f.ok, 2).status).toBe('step_limit');
    expect(() => traceFrames(m, 'a'.repeat(2200))).toThrow(StepLimit);
  });
});
describe('Automata to regular expressions', () => {
  it('preserves entry/exit arrows and checks every pair of reachable DFA states', () => {
    for (const q of conversionProblems) for (let choice = 0; choice < (q.choices?.length ?? 1); choice++) {
      const m = buildAutomaton(q, choice);
      const solved = eliminateStates(m);
      const first = solved.frames[0],
        last = solved.frames.at(-1)!;
      expect(first.names[first.start]).toBe('S');
      expect(first.ends.map(i => first.names[i])).toEqual(['F']);
      for (const end of m.final) expect(first.a[[end, first.ends[0]].join(',')]).toBe('ε');
      expect(last.ids).toHaveLength(2);
      expect(last.a[[last.start, last.ends[0]].join(',')]).toBe(solved.raw);
      verifyEquivalence(m, solved.raw);
      for (const conversion of q.kleene ? [solved, kleeneTables(m, solved.answer)] : [solved]) {
        const checked = verifyEquivalence(m, conversion.answer);
        expect(checked.count).toBeGreaterThan(0);
        const accept = reference(conversion.answer);
        for (const w of words(m.alphabet, 8)) {
          const frames = traceConversion(m, w, checked);
          if (frames.at(-1)?.ok !== accept.test(w)) throw Error(q.title + ' failed on ' + w);
        }
      }
    }
  });
  it('checks each completed Kleene cell using paths with restricted middle states', () => {
    for (const q of conversionProblems.filter(q => q.kleene)) {
      const m = buildAutomaton(q);
      const tables = kleeneTables(m, eliminateStates(m).answer).frames.filter(f => f.summary);
      expect(tables.length).toBe(q.partial ? 2 : m.nodes.length + 1);
      for (const [k, frame] of tables.entries()) {
        const cell = frame.grid!.map(row => row.map(reference));
        for (const start of m.nodes) for (const w of words(m.alphabet, 7)) {
          let live = new Set([start]);
          for (const [j, c] of [...w].entries()) {
            live = new Set(m.edges.filter(e => live.has(e.from) && e.c === c && (!j || e.from < k)).map(e => e.to));
          }
          for (const end of m.nodes) if (live.has(end) !== cell[start][end].test(w)) throw Error([q.title, k, start, end, w].join(' '));
        }
      }
    }
  });
});
describe('Pumping lemma and navigation', () => {
  it('breaks every legal split for seven witness families at p = 1 through 32', () => {
    let splits = 0;
    for (const q of applications) for (let p = 1; p <= 32; p++) {
      const i = q.i === 'q+1' ? nextPrime(p) + 1 : q.i;
      for (let x = 0; x < p; x++) for (let t = 1; x + t <= p; t++) {
        const e = pumpWord(q, p, x, t, i);
        if (!q.accept(e.w) || e.ok || !pumpWord(q, p, x, t, 1).ok) throw Error([q.id, p, x, t].join(' '));
        splits++;
      }
    }
    expect(splits).toBe(41888);
    expect(() => pumpWord(applications[0], 3, 1, 0, 1)).toThrow();
  });
  it('keeps every question under the correct module hash', () => {
    for (const [i, name] of ['lesson', 'machine', 'reverse', 'closure', 'proof'].entries()) {
      const key = name + '-1';
      const url = lessonUrl(key);
      expect(url).toBe('#/module-2/' + ids[i] + '/' + key);
      expect(currentLesson(i, url)).toBe('#' + key);
      expect(currentLesson(i, '#/module-5')).toBeNull();
    }
  });
});
