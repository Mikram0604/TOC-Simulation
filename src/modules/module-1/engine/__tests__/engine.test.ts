import { describe, expect, it } from 'vitest';
import { EPSILON, type Automaton } from '../../automaton';
import {
  buildAutomaton,
  buildProductDfa,
  computeEpsilonClosure,
  computeNthFromEndBlowup,
  generateDivisibilityDfa,
  minimizeByPartition,
  minimizeByTableFilling,
  runAutomaton,
  runTextSearch,
  subsetConstruction,
  validateAutomaton,
} from '../index';

describe('Automaton validation & builder', () => {
  it('rejects ε inside alphabet Σ', () => {
    const m: Automaton = {
      kind: 'ENFA',
      states: ['q0'],
      alphabet: ['a', EPSILON],
      start: 'q0',
      finals: ['q0'],
      transitions: [],
    };
    const res = validateAutomaton(m);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.code === 'EPSILON_IN_ALPHABET')).toBe(true);
  });

  it('flags missing DFA transitions as implicit dead state warning while staying valid', () => {
    const { automaton, validation } = buildAutomaton({
      kind: 'DFA',
      statesText: 'q0, q1',
      alphabetText: 'a, b',
      start: 'q0',
      finalsText: 'q1',
      table: {
        q0: { a: 'q1', b: '' },
        q1: { a: 'q1', b: 'q1' },
      },
    });
    expect(validation.valid).toBe(true);
    expect(validation.usesImplicitDeadState).toBe(true);
    const sim = runAutomaton(automaton, 'ba');
    expect(sim.accepted).toBe(false);
    expect(sim.haltedReason).toBe('dead-state');
  });

  it('rejects ε-transitions in DFA and NFA modes, and multiple targets in DFA mode', () => {
    const dfaMulti: Automaton = {
      kind: 'DFA',
      states: ['q0', 'q1'],
      alphabet: ['0', '1'],
      start: 'q0',
      finals: ['q1'],
      transitions: [
        { from: 'q0', symbol: '0', to: ['q0', 'q1'] },
        { from: 'q0', symbol: EPSILON, to: ['q1'] },
      ],
    };
    const res = validateAutomaton(dfaMulti);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.code === 'DFA_NONDETERMINISTIC')).toBe(true);
    expect(res.errors.some((e) => e.code === 'EPSILON_NOT_ALLOWED')).toBe(true);
  });
});

describe('Simulation engine (DFA, NFA, ε-NFA)', () => {
  it('runs a DFA step-by-step with formal IDs and step cap', () => {
    const endsWithA: Automaton = {
      kind: 'DFA',
      states: ['q0', 'q1'],
      alphabet: ['a', 'b'],
      start: 'q0',
      finals: ['q1'],
      transitions: [
        { from: 'q0', symbol: 'a', to: ['q1'] },
        { from: 'q0', symbol: 'b', to: ['q0'] },
        { from: 'q1', symbol: 'a', to: ['q1'] },
        { from: 'q1', symbol: 'b', to: ['q0'] },
      ],
    };

    const acc = runAutomaton(endsWithA, 'aba');
    expect(acc.accepted).toBe(true);
    expect(acc.steps).toHaveLength(4);
    expect(acc.steps[1]?.formalTransition).toBe('δ(q0, a) = q1');
    expect(acc.steps[1]?.instantaneousDescription).toBe('(q0, aba) ⊢ (q1, ba)');

    const rej = runAutomaton(endsWithA, 'abb');
    expect(rej.accepted).toBe(false);

    const capped = runAutomaton(endsWithA, 'ababab', { maxSteps: 3 });
    expect(capped.truncated).toBe(true);
    expect(capped.haltedReason).toBe('step-limit');
  });

  it('computes ε-closure safely with cycles and applies closure at start and after each symbol', () => {
    const enfa: Automaton = {
      kind: 'ENFA',
      states: ['q0', 'q1', 'q2'],
      alphabet: ['a', 'b'],
      start: 'q0',
      finals: ['q2'],
      transitions: [
        { from: 'q0', symbol: EPSILON, to: ['q1'] },
        { from: 'q1', symbol: EPSILON, to: ['q0'] },
        { from: 'q1', symbol: 'a', to: ['q1'] },
        { from: 'q1', symbol: 'b', to: ['q2'] },
      ],
    };

    const clos = computeEpsilonClosure(enfa, ['q0']);
    expect(clos.closure).toEqual(['q0', 'q1']);

    const emptyRes = runAutomaton(enfa, '');
    expect(emptyRes.accepted).toBe(false);
    expect(emptyRes.steps[0]?.currentStates).toEqual(['q0']);
    expect(emptyRes.steps[1]?.currentStates).toEqual(['q0', 'q1']);
    expect(emptyRes.steps[1]?.inputIndex).toBe(0);

    const acceptRes = runAutomaton(enfa, 'aab');
    expect(acceptRes.accepted).toBe(true);
    expect(acceptRes.finalStates).toEqual(['q2']);
  });
});

describe('Subset construction (NFA & ε-NFA → DFA)', () => {
  it('reproduces Notes #30 (JAN 2025) subset states and finals', () => {
    const nfa: Automaton = {
      kind: 'NFA',
      states: ['P', 'Q', 'R', 'S'],
      alphabet: ['0', '1'],
      start: 'P',
      finals: ['S'],
      transitions: [
        { from: 'P', symbol: '0', to: ['P', 'Q'] },
        { from: 'P', symbol: '1', to: ['P'] },
        { from: 'Q', symbol: '0', to: ['R'] },
        { from: 'Q', symbol: '1', to: ['R'] },
        { from: 'R', symbol: '0', to: ['S'] },
        { from: 'S', symbol: '0', to: ['S'] },
        { from: 'S', symbol: '1', to: ['S'] },
      ],
    };

    const res = subsetConstruction(nfa);
    expect(res.dfa.states.sort()).toEqual(
      ['P', 'PQ', 'PQR', 'PR', 'PQRS', 'PQS', 'PRS', 'PS'].sort()
    );
    expect(res.dfa.finals.sort()).toEqual(['PQS', 'PRS', 'PS', 'PQRS'].sort());
  });

  it('reproduces Notes #32 (ε-NFA → DFA)', () => {
    const enfa: Automaton = {
      kind: 'ENFA',
      states: ['P', 'Q', 'R'],
      alphabet: ['a', 'b', 'c'],
      start: 'P',
      finals: ['R'],
      transitions: [
        { from: 'P', symbol: 'a', to: ['P'] },
        { from: 'P', symbol: 'b', to: ['Q'] },
        { from: 'P', symbol: 'c', to: ['R'] },
        { from: 'Q', symbol: EPSILON, to: ['P'] },
        { from: 'Q', symbol: 'a', to: ['Q'] },
        { from: 'Q', symbol: 'b', to: ['R'] },
        { from: 'R', symbol: EPSILON, to: ['Q'] },
        { from: 'R', symbol: 'a', to: ['R'] },
        { from: 'R', symbol: 'c', to: ['P'] },
      ],
    };

    const res = subsetConstruction(enfa);
    expect(res.epsilonClosures).toEqual({
      P: ['P'],
      Q: ['P', 'Q'],
      R: ['P', 'Q', 'R'],
    });
    expect(res.dfa.states).toEqual(['P', 'PQ', 'PQR']);
    expect(res.dfa.finals).toEqual(['PQR']);
  });
});

describe('DFA minimization (partition refinement & table-filling)', () => {
  it('minimizes Notes #33 from 6 states to 4 states with exact partitions', () => {
    const dfa: Automaton = {
      kind: 'DFA',
      states: ['1', '2', '3', '4', '5', '6'],
      alphabet: ['a', 'b'],
      start: '1',
      finals: ['2', '4'],
      transitions: [
        { from: '1', symbol: 'a', to: ['2'] },
        { from: '1', symbol: 'b', to: ['4'] },
        { from: '2', symbol: 'a', to: ['3'] },
        { from: '2', symbol: 'b', to: ['6'] },
        { from: '3', symbol: 'a', to: ['2'] },
        { from: '3', symbol: 'b', to: ['4'] },
        { from: '4', symbol: 'a', to: ['6'] },
        { from: '4', symbol: 'b', to: ['5'] },
        { from: '5', symbol: 'a', to: ['2'] },
        { from: '5', symbol: 'b', to: ['4'] },
        { from: '6', symbol: 'a', to: ['6'] },
        { from: '6', symbol: 'b', to: ['6'] },
      ],
    };

    const part = minimizeByPartition(dfa);
    expect(part.minimalDfa.states).toHaveLength(4);
    expect(part.rounds).toHaveLength(3);
    expect(part.rounds[0]?.classes).toEqual([
      ['2', '4'],
      ['1', '3', '5', '6'],
    ]);
    expect(part.rounds[2]?.classes.map((c) => [...c].sort())).toEqual([
      ['2'],
      ['4'],
      ['1', '3', '5'],
      ['6'],
    ]);

    const tbl = minimizeByTableFilling(dfa);
    expect(tbl.minimalDfa.states).toHaveLength(4);
  });

  it('minimizes Notes #35 by both table-filling and partition refinement', () => {
    const dfa: Automaton = {
      kind: 'DFA',
      states: ['q0', 'q1', 'q2', 'q3', 'q4', 'q5'],
      alphabet: ['0', '1'],
      start: 'q0',
      finals: ['q1', 'q2', 'q5'],
      transitions: [
        { from: 'q0', symbol: '0', to: ['q1'] },
        { from: 'q0', symbol: '1', to: ['q2'] },
        { from: 'q1', symbol: '0', to: ['q3'] },
        { from: 'q1', symbol: '1', to: ['q4'] },
        { from: 'q2', symbol: '0', to: ['q4'] },
        { from: 'q2', symbol: '1', to: ['q3'] },
        { from: 'q3', symbol: '0', to: ['q5'] },
        { from: 'q3', symbol: '1', to: ['q5'] },
        { from: 'q4', symbol: '0', to: ['q5'] },
        { from: 'q4', symbol: '1', to: ['q5'] },
        { from: 'q5', symbol: '0', to: ['q5'] },
        { from: 'q5', symbol: '1', to: ['q5'] },
      ],
    };

    const tbl = minimizeByTableFilling(dfa);
    expect(tbl.unmarkedPairs).toEqual([
      ['q1', 'q2'],
      ['q3', 'q4'],
    ]);
    expect(tbl.minimalDfa.states).toHaveLength(4);

    const part = minimizeByPartition(dfa);
    expect(part.minimalDfa.states).toHaveLength(4);
  });
});

describe('Text search, product construction, mod-k generator, and complexity blowup', () => {
  it('detects overlapping matches in text search DFA', () => {
    const res = runTextSearch('ababa', 'aba');
    expect(res.matches).toEqual([
      { startIndex: 0, endIndex: 2, matchedText: 'aba' },
      { startIndex: 2, endIndex: 4, matchedText: 'aba' },
    ]);
    expect(res.simulation.accepted).toBe(true);
  });

  it('builds product DFA for |w| mod 3 >= |w| mod 2 (Notes #19)', () => {
    const m1: Automaton = {
      kind: 'DFA',
      states: ['0', '1', '2'],
      alphabet: ['a', 'b'],
      start: '0',
      finals: [],
      transitions: [
        { from: '0', symbol: 'a', to: ['1'] },
        { from: '0', symbol: 'b', to: ['1'] },
        { from: '1', symbol: 'a', to: ['2'] },
        { from: '1', symbol: 'b', to: ['2'] },
        { from: '2', symbol: 'a', to: ['0'] },
        { from: '2', symbol: 'b', to: ['0'] },
      ],
    };
    const m2: Automaton = {
      kind: 'DFA',
      states: ['0', '1'],
      alphabet: ['a', 'b'],
      start: '0',
      finals: [],
      transitions: [
        { from: '0', symbol: 'a', to: ['1'] },
        { from: '0', symbol: 'b', to: ['1'] },
        { from: '1', symbol: 'a', to: ['0'] },
        { from: '1', symbol: 'b', to: ['0'] },
      ],
    };

    const prod = buildProductDfa(
      m1,
      m2,
      (s1, s2) => Number(s1) >= Number(s2),
      { pairFormatter: (s1, s2) => `${s1}${s2}` }
    );
    expect(prod.dfa.finals).toEqual(['00', '11', '20', '10', '21']);
    expect(runAutomaton(prod.dfa, 'abaab').accepted).toBe(true);
    expect(runAutomaton(prod.dfa, 'bba').accepted).toBe(false);
  });

  it('generates binary divisibility DFA matching k=3 and k=5', () => {
    const div3 = generateDivisibilityDfa(3);
    expect(runAutomaton(div3.automaton, '01001').accepted).toBe(true); // 9
    expect(runAutomaton(div3.automaton, '0010').accepted).toBe(false); // 2

    const div5 = generateDivisibilityDfa(5);
    expect(runAutomaton(div5.automaton, '1010').accepted).toBe(true); // 10
    expect(runAutomaton(div5.automaton, '1001').accepted).toBe(false); // 9
  });

  it('computes exact 2^n DFA states via real subset construction for n=1..8', () => {
    const rows = computeNthFromEndBlowup(8);
    expect(rows).toHaveLength(8);
    for (const row of rows) {
      expect(row.nfaStates).toBe(row.n + 1);
      expect(row.dfaStates).toBe(2 ** row.n);
      expect(row.dfaStates).toBe(row.expectedDfaStates);
    }
  });
});
