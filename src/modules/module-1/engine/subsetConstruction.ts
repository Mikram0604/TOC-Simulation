import type { Automaton, AutomatonTransition } from '../automaton';
import { getTransitionTargets } from './automaton';
import { computeEpsilonClosure } from './simulator';

export interface SubsetTransitionCell {
  symbol: string;
  moveStates: string[];
  closureStates: string[];
  targetKey: string;
  targetName: string;
}

export interface SubsetConstructionRow {
  subsetKey: string;
  subsetName: string;
  states: string[];
  isStart: boolean;
  isFinal: boolean;
  transitions: Record<string, SubsetTransitionCell>;
}

export interface SubsetConstructionResult {
  sourceAutomaton: Automaton;
  hasEpsilon: boolean;
  epsilonClosures: Record<string, string[]>;
  startKey: string;
  startName: string;
  rows: SubsetConstructionRow[];
  dfa: Automaton;
  includesDeadState: boolean;
}

function canonicalKey(states: string[], orderMap: Map<string, number>): {
  sorted: string[];
  key: string;
} {
  const unique = Array.from(new Set(states)).sort(
    (a, b) => (orderMap.get(a) ?? 9999) - (orderMap.get(b) ?? 9999) || a.localeCompare(b)
  );
  return { sorted: unique, key: unique.join('\u0000') };
}

function makeSubsetDisplayName(sorted: string[], usedNames: Map<string, string>, key: string): string {
  if (sorted.length === 0) return '∅';
  const joined = sorted.join('');
  // Avoid collision if concatenated names overlap (e.g., q1 + q0 vs q10)
  const existingKey = usedNames.get(joined);
  if (!existingKey || existingKey === key) {
    usedNames.set(joined, key);
    return joined;
  }
  const bracketed = `{${sorted.join(',')}}`;
  usedNames.set(bracketed, key);
  return bracketed;
}

export function subsetConstruction(
  nfa: Automaton,
  options: { includeDeadState?: boolean } = {}
): SubsetConstructionResult {
  const includeDeadState = options.includeDeadState ?? true;
  const orderMap = new Map(nfa.states.map((s, i) => [s, i]));
  const finalSet = new Set(nfa.finals);
  const hasEpsilon =
    nfa.kind === 'ENFA' ||
    nfa.transitions.some((t) => t.symbol === 'ε');

  // Step 1: compute ε-closure of every NFA state
  const epsilonClosures: Record<string, string[]> = {};
  for (const state of nfa.states) {
    epsilonClosures[state] = hasEpsilon
      ? computeEpsilonClosure(nfa, [state]).closure
      : [state];
  }

  const usedNames = new Map<string, string>();
  const startStates = hasEpsilon
    ? epsilonClosures[nfa.start] ?? [nfa.start]
    : [nfa.start];
  const startCanon = canonicalKey(startStates, orderMap);
  const startName = makeSubsetDisplayName(startCanon.sorted, usedNames, startCanon.key);

  const keyToName = new Map<string, string>([[startCanon.key, startName]]);
  const keyToStates = new Map<string, string[]>([[startCanon.key, startCanon.sorted]]);
  const queue: string[] = [startCanon.key];
  const visited = new Set<string>([startCanon.key]);
  const rows: SubsetConstructionRow[] = [];

  let includesDeadState = false;

  while (queue.length > 0) {
    const currentKey = queue.shift()!;
    const currentStates = keyToStates.get(currentKey) ?? [];
    const currentName = keyToName.get(currentKey) ?? '∅';

    if (currentStates.length === 0) {
      includesDeadState = true;
    }

    const rowTransitions: Record<string, SubsetTransitionCell> = {};

    for (const symbol of nfa.alphabet) {
      const moveSet = new Set<string>();
      for (const s of currentStates) {
        for (const dest of getTransitionTargets(nfa, s, symbol)) {
          moveSet.add(dest);
        }
      }

      const moveCanon = canonicalKey(Array.from(moveSet), orderMap);
      let closureStates = moveCanon.sorted;

      if (hasEpsilon) {
        const closSet = new Set<string>();
        for (const m of moveCanon.sorted) {
          for (const c of epsilonClosures[m] ?? [m]) {
            closSet.add(c);
          }
        }
        closureStates = canonicalKey(Array.from(closSet), orderMap).sorted;
      }

      const targetCanon = canonicalKey(closureStates, orderMap);
      let targetName = keyToName.get(targetCanon.key);
      if (!targetName) {
        targetName = makeSubsetDisplayName(targetCanon.sorted, usedNames, targetCanon.key);
        keyToName.set(targetCanon.key, targetName);
        keyToStates.set(targetCanon.key, targetCanon.sorted);
      }

      if (targetCanon.sorted.length === 0) {
        if (includeDeadState && !visited.has(targetCanon.key)) {
          visited.add(targetCanon.key);
          queue.push(targetCanon.key);
        }
      } else if (!visited.has(targetCanon.key)) {
        visited.add(targetCanon.key);
        queue.push(targetCanon.key);
      }

      rowTransitions[symbol] = {
        symbol,
        moveStates: moveCanon.sorted,
        closureStates: targetCanon.sorted,
        targetKey: targetCanon.key,
        targetName,
      };
    }

    rows.push({
      subsetKey: currentKey,
      subsetName: currentName,
      states: currentStates,
      isStart: currentKey === startCanon.key,
      isFinal: currentStates.some((s) => finalSet.has(s)),
      transitions: rowTransitions,
    });
  }

  const dfaStates = rows.map((r) => r.subsetName);
  const dfaFinals = rows.filter((r) => r.isFinal).map((r) => r.subsetName);
  const dfaTransitions: AutomatonTransition[] = [];

  for (const row of rows) {
    for (const symbol of nfa.alphabet) {
      const cell = row.transitions[symbol]!;
      if (cell.closureStates.length === 0 && !includeDeadState) {
        continue;
      }
      dfaTransitions.push({
        from: row.subsetName,
        symbol,
        to: [cell.targetName],
      });
    }
  }

  const dfa: Automaton = {
    id: nfa.id ? `${nfa.id}-dfa` : undefined,
    name: nfa.name ? `${nfa.name} (DFA)` : 'Converted DFA',
    kind: 'DFA',
    states: dfaStates,
    alphabet: [...nfa.alphabet],
    start: startName,
    finals: dfaFinals,
    transitions: dfaTransitions,
    trapState: includesDeadState ? '∅' : undefined,
  };

  return {
    sourceAutomaton: nfa,
    hasEpsilon,
    epsilonClosures,
    startKey: startCanon.key,
    startName,
    rows,
    dfa,
    includesDeadState,
  };
}
