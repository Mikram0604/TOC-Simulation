import type { Automaton, AutomatonTransition } from '../automaton';

export interface DivisibilityDerivationRow {
  currentState: string;
  currentRemainder: number;
  bit: '0' | '1';
  nextRemainder: number;
  nextState: string;
  formula: string;
}

export interface DivisibilityDfaResult {
  k: number;
  automaton: Automaton;
  derivationRows: DivisibilityDerivationRow[];
}

export function generateDivisibilityDfa(k: number): DivisibilityDfaResult {
  if (!Number.isInteger(k) || k < 2) {
    throw new Error(`Modulus k must be an integer >= 2 (received ${k}).`);
  }

  const states = Array.from({ length: k }, (_, i) => `q${i}`);
  const transitions: AutomatonTransition[] = [];
  const derivationRows: DivisibilityDerivationRow[] = [];

  for (let i = 0; i < k; i++) {
    for (const bit of ['0', '1'] as const) {
      const d = bit === '0' ? 0 : 1;
      const j = (2 * i + d) % k;
      transitions.push({
        from: `q${i}`,
        symbol: bit,
        to: [`q${j}`],
      });
      derivationRows.push({
        currentState: `q${i}`,
        currentRemainder: i,
        bit,
        nextRemainder: j,
        nextState: `q${j}`,
        formula: `(2×${i} + ${d}) mod ${k} = ${j}`,
      });
    }
  }

  const automaton: Automaton = {
    id: `div-by-${k}`,
    name: `Binary Divisible by ${k}`,
    kind: 'DFA',
    states,
    alphabet: ['0', '1'],
    start: 'q0',
    finals: ['q0'],
    transitions,
  };

  return {
    k,
    automaton,
    derivationRows,
  };
}
