import type { Automaton, AutomatonTransition } from '../automaton';
import { subsetConstruction } from './subsetConstruction';

export interface ComplexityRow {
  n: number;
  nfaStates: number;
  dfaStates: number;
  expectedDfaStates: number;
}

/**
 * Builds the classic NFA accepting binary strings whose n-th symbol from the end is '1'.
 * Uses n + 1 NFA states (q0..q_n).
 */
export function buildNthFromEndOneNfa(n: number): Automaton {
  if (!Number.isInteger(n) || n < 1) {
    throw new Error(`Parameter n must be an integer >= 1 (received ${n}).`);
  }

  const states = Array.from({ length: n + 1 }, (_, i) => `q${i}`);
  const transitions: AutomatonTransition[] = [
    { from: 'q0', symbol: '0', to: ['q0'] },
    { from: 'q0', symbol: '1', to: ['q0', 'q1'] },
  ];

  for (let i = 1; i < n; i++) {
    transitions.push({ from: `q${i}`, symbol: '0', to: [`q${i + 1}`] });
    transitions.push({ from: `q${i}`, symbol: '1', to: [`q${i + 1}`] });
  }

  return {
    id: `nth-from-end-${n}`,
    name: `NFA: ${n}-th symbol from end is 1`,
    kind: 'NFA',
    states,
    alphabet: ['0', '1'],
    start: 'q0',
    finals: [`q${n}`],
    transitions,
  };
}

/**
 * Computes actual DFA state counts via real subset construction for n = 1..maxN.
 */
export function computeNthFromEndBlowup(maxN = 8): ComplexityRow[] {
  const rows: ComplexityRow[] = [];
  for (let n = 1; n <= maxN; n++) {
    const nfa = buildNthFromEndOneNfa(n);
    const result = subsetConstruction(nfa, { includeDeadState: true });
    rows.push({
      n,
      nfaStates: nfa.states.length,
      dfaStates: result.dfa.states.length,
      expectedDfaStates: Math.pow(2, n),
    });
  }
  return rows;
}
