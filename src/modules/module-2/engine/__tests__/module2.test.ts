import { describe, expect, it } from 'vitest';
import { questions, alphabet, accepts, formulas, branches, inspectWord, reading, partsFor, citations } from '../languages';
import { labs, machine, compileRE, traceFrames, simulate, subsetRows } from '../automata';
import { conversionProblems, buildAutomaton, eliminateStates, kleeneTables, verifyEquivalence, traceConversion, unionOf, kleeneStar } from '../conversions';
import { applications, pumpWord, nextPrime, isPrime, PRIME_MAX_P, pumpingTheorem, kleeneTheorems, proofFrames, witnessArguments } from '../pumping';
import { runBounded, StepLimit } from '../limits';
import { currentLesson, ids, lessonUrl } from '../../data/topics';

function words(alphabet: string[], depth: number) {
  const all = [''];
  for (const w of all) if (w.length < depth) for (const c of alphabet) all.push(w + c);
  return all;
}

// Independent linear-time NFA matcher (avoids dynamic RegExp construction).
function reference(re: string) {
  const tokens = [...re.replaceAll('|', '')];
  let idx = 0;
  const edges: { to: number; c: string }[][] = [];
  const addState = () => edges.push([]) - 1;
  const link = (from: number, to: number, c = '') => edges[from].push({ to, c });
  function atom(): [number, number] {
    const t = tokens[idx++];
    if (t === '(') {
      const pair = union();
      if (tokens[idx++] !== ')') throw Error('Unmatched (');
      return pair;
    }
    const s = addState(),
      e = addState();
    if (t === 'ε') link(s, e, '');
    else if (t !== '∅') link(s, e, t);
    return [s, e];
  }
  function repeat(): [number, number] {
    let [s, e] = atom();
    while (tokens[idx] === '*') {
      idx++;
      const ns = addState(),
        ne = addState();
      link(ns, s); link(ns, ne); link(e, s); link(e, ne);
      s = ns; e = ne;
    }
    return [s, e];
  }
  function seq(): [number, number] {
    let [s, e] = repeat();
    while (idx < tokens.length && tokens[idx] !== '+' && tokens[idx] !== ')') {
      const [ns, ne] = repeat();
      link(e, ns);
      e = ne;
    }
    return [s, e];
  }
  function union(): [number, number] {
    let [s, e] = seq();
    while (idx < tokens.length && tokens[idx] === '+') {
      idx++;
      const [ns, ne] = seq();
      const hs = addState(),
        he = addState();
      link(hs, s); link(hs, ns); link(e, he); link(ne, he);
      s = hs; e = he;
    }
    return [s, e];
  }
  const [start, end] = union();
  if (idx !== tokens.length) throw Error('Trailing token in ' + re);
  const close = (states: number[]) => {
    const seen = new Set(states);
    for (const q of seen) for (const edge of edges[q]) if (edge.c === '') seen.add(edge.to);
    return seen;
  };
  return {
    test(word: string) {
      let live = close([start]);
      for (const ch of word) {
        const next: number[] = [];
        for (const q of live) for (const edge of edges[q]) {
          if (edge.c === ch || (edge.c === 'Σ' && ch >= 'a' && ch <= 'z')) next.push(edge.to);
        }
        if (!next.length) return false;
        live = close(next);
      }
      return live.has(end);
    }
  };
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
    for (const [re,,, positive, contrast] of labs) {
      const expected = reference(re);
      const chars = [...new Set([...re].filter(c => /[a-z0-9]/.test(c)))];
      const samples = new Set([...words(chars.length ? chars : ['a', 'b'], 5), positive.replace('ε', ''), contrast.replace('ε', '')]);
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
  it('rejects out-of-alphabet symbols, clamps reading, guards indices, and splits i=20', () => {
    expect(accepts(0, 'cc')).toBe(false);
    expect(accepts(5, 'ac')).toBe(false);
    expect(accepts(24, 'a1e2i3o4u')).toBe(false);
    expect(inspectWord(5, 'ac')).toMatchObject({ match: false, bad: [1] });
    expect(inspectWord(4, '2003')).toMatchObject({ match: false, bad: [0, 3] });
    expect(inspectWord(10, 'ac').why).toContain('not in the alphabet');
    expect(() => accepts(-1, 'a')).toThrow(RangeError);
    expect(() => accepts(33, 'a')).toThrow(RangeError);
    expect(reading(1, 'ab', 5)).toContain('2 read so far');
    expect(reading(0, 'ab', -1)).toBe('Ready to read the first letter.');
    expect(reading(8, 'ab', 2)).not.toContain('middle');
    expect(citations('99:Q1')).toEqual(['Past paper · p. 99 · Q1']);
    expect(partsFor(20, 'abbaab')).toEqual([['ab', 'ab'], ['(a+b)*', 'ba'], ['ab', 'ab']]);
    expect(() => partsFor(0, 'a'.repeat(257))).toThrow(StepLimit);
  });
  it('keeps DFA/reference alphabets aligned for ε and ∅ and enforces StepLimit', () => {
    for (const [re, mode] of [['∅', 'N'], ['∅', 'E'], ['ε', 'N'], ['ε', 'E']] as const) {
      const m = machine(re, mode);
      expect(m.alphabet).toEqual(['a', 'b']);
      expect(m.dfa.alphabet).toEqual(['a', 'b']);
      expect(m.reference?.alphabet).toEqual(['a', 'b']);
      for (const q of m.dfa.states) for (const c of m.alphabet) expect(m.dfa.delta[q][c]).toBeDefined();
      const acceptA = m.dfa.accept.includes(m.dfa.delta[m.dfa.start]['a']);
      expect(acceptA).toBe(false);
      expect(m.dfa.accept.includes(m.dfa.start)).toBe(re === 'ε');
    }
    expect(() => machine('$', 'E')).toThrow(/∅/);
    expect(() => compileRE('('.repeat(300) + 'a' + ')'.repeat(300), undefined, 1000, 256)).toThrow(StepLimit);
    expect(() => compileRE('(a+b)*a(a+b)(a+b)(a+b)(a+b)', undefined, 100, 4)).toThrow(StepLimit);
    const epsInN = { ...machine('a', 'E'), mode: 'N' as const, edges: [{ from: 0, to: 1, c: 'ε' }] };
    expect(simulate(epsInN, '').at(-1)?.ok).toBe(true);
    const blowup = { s: 0, nodes: Array(10).fill(0), edges: [{ from: 0, to: 0, c: 'a' }, { from: 0, to: 0, c: 'b' }, { from: 0, to: 1, c: 'a' }, ...[...Array(8)].flatMap((_, i) => [{ from: i + 1, to: i + 2, c: 'a' }, { from: i + 1, to: i + 2, c: 'b' }])], final: [9], alphabet: ['a', 'b'] };
    expect(() => subsetRows(blowup)).toThrow(StepLimit);
  });
});
describe('Automata to regular expressions', () => {
  it('handles algebraic edge cases and 5+ state Kleene labels', () => {
    expect(kleeneStar('ε+ε')).toBe('ε');
    expect(kleeneStar('∅+ε')).toBe('ε');
    expect(unionOf('a*', 'ab**')).toBe('a*+ab**');
    expect(unionOf('a', 'ab**')).toBe('ab**');
    expect(() => compileRE(kleeneStar('ε+ε'))).not.toThrow();
    expect(buildAutomaton({ title: 'empty', ref: '', names: 'q0', links: '', ends: '0', order: '0', words: [], hint: '' }).edges).toEqual([]);
    const five = buildAutomaton({ title: 'five', ref: '', names: 'q0 q1 q2 q3 q4', links: '01a 12a 23a 34a', ends: '4', order: '01234', words: [], hint: '', kleene: true });
    const last = kleeneTables(five, 'aaaa').frames.at(-1)!;
    expect(last.gridLabel).toBe('R⁽⁵⁾');
    expect(last.title).toBe('Read R⁽⁵⁾₁₅.');
  });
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
  it('guards pumping helpers and documents prime StepLimit boundary', () => {
    expect(isPrime(2.5)).toBe(false);
    expect(isPrime(2)).toBe(true);
    expect(applications[2].accept('cc')).toBe(false);
    expect(applications[2].accept('abba')).toBe(true);
    expect(witnessArguments.prime[3]).not.toContain('<sup>');
    const prime = applications[6];
    expect(pumpWord(prime, PRIME_MAX_P, 0, PRIME_MAX_P, nextPrime(PRIME_MAX_P) + 1).ok).toBe(false);
    expect(() => pumpWord(prime, PRIME_MAX_P + 1, 0, PRIME_MAX_P + 1, nextPrime(PRIME_MAX_P + 1) + 1)).toThrow(StepLimit);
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
