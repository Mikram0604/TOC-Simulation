import type { Automaton, AutomatonTransition } from '../automaton';
import { getTransitionTargets } from './automaton';

export type ProductAcceptanceRule =
  | 'intersection'
  | 'union'
  | 'difference'
  | 'sym-diff'
  | ((s1: string, s2: string, f1: Set<string>, f2: Set<string>) => boolean);

export interface ProductStateInfo {
  name: string;
  s1: string;
  s2: string;
}

export interface ProductDfaResult {
  dfa: Automaton;
  statePairs: ProductStateInfo[];
}

export function buildProductDfa(
  m1: Automaton,
  m2: Automaton,
  rule: ProductAcceptanceRule,
  options: {
    name?: string;
    pairFormatter?: (s1: string, s2: string) => string;
    reachableOnly?: boolean;
  } = {}
): ProductDfaResult {
  const pairFormatter = options.pairFormatter ?? ((s1, s2) => `${s1},${s2}`);
  const reachableOnly = options.reachableOnly ?? true;
  const f1 = new Set(m1.finals);
  const f2 = new Set(m2.finals);
  const alphabet = m1.alphabet.filter((a) => m2.alphabet.includes(a));

  const isAccepting = (s1: string, s2: string): boolean => {
    if (typeof rule === 'function') return rule(s1, s2, f1, f2);
    const in1 = f1.has(s1);
    const in2 = f2.has(s2);
    switch (rule) {
      case 'intersection':
        return in1 && in2;
      case 'union':
        return in1 || in2;
      case 'difference':
        return in1 && !in2;
      case 'sym-diff':
        return in1 !== in2;
    }
  };

  const pairs: Array<{ s1: string; s2: string; name: string }> = [];
  const seen = new Set<string>();

  if (reachableOnly) {
    const startKey = `${m1.start}\u0000${m2.start}`;
    seen.add(startKey);
    const queue: Array<[string, string]> = [[m1.start, m2.start]];
    while (queue.length > 0) {
      const [s1, s2] = queue.shift()!;
      pairs.push({ s1, s2, name: pairFormatter(s1, s2) });
      for (const sym of alphabet) {
        const n1 = getTransitionTargets(m1, s1, sym)[0];
        const n2 = getTransitionTargets(m2, s2, sym)[0];
        if (!n1 || !n2) continue;
        const k = `${n1}\u0000${n2}`;
        if (!seen.has(k)) {
          seen.add(k);
          queue.push([n1, n2]);
        }
      }
    }
  } else {
    for (const s1 of m1.states) {
      for (const s2 of m2.states) {
        pairs.push({ s1, s2, name: pairFormatter(s1, s2) });
      }
    }
  }

  const transitions: AutomatonTransition[] = [];
  for (const { s1, s2, name } of pairs) {
    for (const sym of alphabet) {
      const n1 = getTransitionTargets(m1, s1, sym)[0];
      const n2 = getTransitionTargets(m2, s2, sym)[0];
      if (n1 && n2) {
        transitions.push({
          from: name,
          symbol: sym,
          to: [pairFormatter(n1, n2)],
        });
      }
    }
  }

  const finals = pairs
    .filter(({ s1, s2 }) => isAccepting(s1, s2))
    .map((p) => p.name);

  const dfa: Automaton = {
    name: options.name ?? 'Product DFA',
    kind: 'DFA',
    states: pairs.map((p) => p.name),
    alphabet,
    start: pairFormatter(m1.start, m2.start),
    finals,
    transitions,
  };

  return {
    dfa,
    statePairs: pairs,
  };
}
