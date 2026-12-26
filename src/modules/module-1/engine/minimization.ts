import type { Automaton, AutomatonTransition } from '../automaton';
import { getTransitionTargets } from './automaton';

export interface PartitionSplitDetail {
  originalGroup: string[];
  resultingSubgroups: string[][];
  reason: string;
}

export interface PartitionRound {
  round: number;
  equivalenceLabel: string;
  classes: string[][];
  splits: PartitionSplitDetail[];
}

export interface PartitionMinimizationResult {
  reachableStates: string[];
  unreachableStates: string[];
  rounds: PartitionRound[];
  minimalDfa: Automaton;
  stateMapping: Record<string, string>;
}

export interface TablePairMark {
  pair: [string, string];
  round: number;
  symbol: string | null;
  witnessPair: [string, string] | null;
  reason: string;
}

export interface TableFillingResult {
  reachableStates: string[];
  unreachableStates: string[];
  marks: TablePairMark[];
  maxRound: number;
  unmarkedPairs: Array<[string, string]>;
  equivalenceClasses: string[][];
  minimalDfa: Automaton;
  stateMapping: Record<string, string>;
}

function findReachableStates(dfa: Automaton): {
  reachable: string[];
  unreachable: string[];
} {
  const visited = new Set<string>();
  const queue: string[] = [];
  if (dfa.states.includes(dfa.start)) {
    visited.add(dfa.start);
    queue.push(dfa.start);
  }
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const sym of dfa.alphabet) {
      for (const dest of getTransitionTargets(dfa, cur, sym)) {
        if (!visited.has(dest)) {
          visited.add(dest);
          queue.push(dest);
        }
      }
    }
  }
  const reachable = dfa.states.filter((s) => visited.has(s));
  const unreachable = dfa.states.filter((s) => !visited.has(s));
  return { reachable, unreachable };
}

function buildCompleteTransitionLookup(
  dfa: Automaton,
  states: string[]
): {
  allStates: string[];
  delta: Record<string, Record<string, string>>;
  addedDead: boolean;
} {
  const delta: Record<string, Record<string, string>> = {};
  let needsDead = false;
  for (const s of states) {
    delta[s] = {};
    for (const sym of dfa.alphabet) {
      const target = getTransitionTargets(dfa, s, sym)[0];
      if (!target) {
        needsDead = true;
        delta[s][sym] = '∅';
      } else {
        delta[s][sym] = target;
      }
    }
  }
  const allStates = needsDead ? [...states, '∅'] : [...states];
  if (needsDead) {
    delta['∅'] = {};
    for (const sym of dfa.alphabet) {
      delta['∅'][sym] = '∅';
    }
  }
  return { allStates, delta, addedDead: needsDead };
}

function formatMergedName(group: string[]): string {
  if (group.length === 1) return group[0]!;
  return `[${group.join(',')}]`;
}

function buildMinimalDfaFromClasses(
  source: Automaton,
  classes: string[][],
  delta: Record<string, Record<string, string>>
): { minimalDfa: Automaton; stateMapping: Record<string, string> } {
  const stateMapping: Record<string, string> = {};
  const classNames = classes.map((c) => formatMergedName(c));

  classes.forEach((group, idx) => {
    const name = classNames[idx]!;
    for (const s of group) {
      stateMapping[s] = name;
    }
  });

  const finalSet = new Set(source.finals);
  const startName = stateMapping[source.start] ?? classNames[0] ?? source.start;
  const finals = classes
    .filter((group) => group.some((s) => finalSet.has(s)))
    .map((group) => stateMapping[group[0]!]!);

  const transitions: AutomatonTransition[] = [];
  classes.forEach((group, idx) => {
    const fromName = classNames[idx]!;
    const rep = group[0]!;
    for (const sym of source.alphabet) {
      const targetRaw = delta[rep]?.[sym] ?? rep;
      const toName = stateMapping[targetRaw] ?? targetRaw;
      transitions.push({
        from: fromName,
        symbol: sym,
        to: [toName],
      });
    }
  });

  const minimalDfa: Automaton = {
    id: source.id ? `${source.id}-min` : undefined,
    name: source.name ? `${source.name} (Minimal)` : 'Minimal DFA',
    kind: 'DFA',
    states: classNames,
    alphabet: [...source.alphabet],
    start: startName,
    finals,
    transitions,
  };

  return { minimalDfa, stateMapping };
}

export function minimizeByPartition(dfa: Automaton): PartitionMinimizationResult {
  const { reachable, unreachable } = findReachableStates(dfa);
  const { allStates, delta } = buildCompleteTransitionLookup(dfa, reachable);
  const finalSet = new Set(dfa.finals);

  const finalsGroup = allStates.filter((s) => finalSet.has(s));
  const nonFinalsGroup = allStates.filter((s) => !finalSet.has(s));

  const initialClasses: string[][] = [];
  if (finalsGroup.length > 0) initialClasses.push(finalsGroup);
  if (nonFinalsGroup.length > 0) initialClasses.push(nonFinalsGroup);

  const rounds: PartitionRound[] = [
    {
      round: 0,
      equivalenceLabel: '0-equivalence (Π₀)',
      classes: initialClasses,
      splits: [
        {
          originalGroup: allStates,
          resultingSubgroups: initialClasses,
          reason: 'Separate accepting states F from non-accepting states Q \\ F.',
        },
      ],
    },
  ];

  let currentClasses = initialClasses;
  let roundNum = 1;

  while (true) {
    const classIndexOf = new Map<string, number>();
    currentClasses.forEach((group, idx) => {
      for (const s of group) classIndexOf.set(s, idx);
    });

    const nextClasses: string[][] = [];
    const splits: PartitionSplitDetail[] = [];

    for (const group of currentClasses) {
      if (group.length <= 1) {
        nextClasses.push(group);
        continue;
      }

      const buckets = new Map<string, string[]>();
      for (const s of group) {
        const sig = dfa.alphabet
          .map((sym) => `${sym}:${classIndexOf.get(delta[s]![sym]!) ?? -1}`)
          .join('|');
        const list = buckets.get(sig) ?? [];
        list.push(s);
        buckets.set(sig, list);
      }

      const subgroups = Array.from(buckets.values());
      for (const sg of subgroups) {
        nextClasses.push(sg);
      }

      if (subgroups.length > 1) {
        // Identify distinguishing symbol(s)
        const diffSymbols = dfa.alphabet.filter((sym) => {
          const destClasses = new Set(
            group.map((s) => classIndexOf.get(delta[s]![sym]!) ?? -1)
          );
          return destClasses.size > 1;
        });

        splits.push({
          originalGroup: group,
          resultingSubgroups: subgroups,
          reason: `Split {${group.join(', ')}} on symbol(s) ${diffSymbols.join(', ')} because states transition to different Π_${roundNum - 1} classes.`,
        });
      }
    }

    if (splits.length === 0) {
      break;
    }

    rounds.push({
      round: roundNum,
      equivalenceLabel: `${roundNum}-equivalence (Π_${roundNum})`,
      classes: nextClasses,
      splits,
    });

    currentClasses = nextClasses;
    roundNum++;
  }

  const { minimalDfa, stateMapping } = buildMinimalDfaFromClasses(
    dfa,
    currentClasses,
    delta
  );

  return {
    reachableStates: reachable,
    unreachableStates: unreachable,
    rounds,
    minimalDfa,
    stateMapping,
  };
}

function pairKey(a: string, b: string): string {
  return a < b ? `${a}\u0000${b}` : `${b}\u0000${a}`;
}

export function minimizeByTableFilling(dfa: Automaton): TableFillingResult {
  const { reachable, unreachable } = findReachableStates(dfa);
  const { allStates, delta } = buildCompleteTransitionLookup(dfa, reachable);
  const finalSet = new Set(dfa.finals);

  const markedMap = new Map<string, TablePairMark>();
  const marks: TablePairMark[] = [];

  // Round 0: base distinguishable pairs (final vs non-final)
  for (let i = 0; i < allStates.length; i++) {
    for (let j = i + 1; j < allStates.length; j++) {
      const p = allStates[i]!;
      const q = allStates[j]!;
      if (finalSet.has(p) !== finalSet.has(q)) {
        const mark: TablePairMark = {
          pair: [p, q],
          round: 0,
          symbol: null,
          witnessPair: null,
          reason: `One of {${p}, ${q}} is accepting and the other is non-accepting.`,
        };
        markedMap.set(pairKey(p, q), mark);
        marks.push(mark);
      }
    }
  }

  let round = 1;
  let maxRound = 0;

  while (true) {
    let addedInRound = false;

    for (let i = 0; i < allStates.length; i++) {
      for (let j = i + 1; j < allStates.length; j++) {
        const p = allStates[i]!;
        const q = allStates[j]!;
        const key = pairKey(p, q);
        if (markedMap.has(key)) continue;

        for (const sym of dfa.alphabet) {
          const dp = delta[p]![sym]!;
          const dq = delta[q]![sym]!;
          if (dp === dq) continue;
          const destMark = markedMap.get(pairKey(dp, dq));
          if (destMark && destMark.round < round) {
            const mark: TablePairMark = {
              pair: [p, q],
              round,
              symbol: sym,
              witnessPair: [dp, dq],
              reason: `On "${sym}", (δ(${p}, ${sym}), δ(${q}, ${sym})) = (${dp}, ${dq}) was marked in round ${destMark.round}.`,
            };
            markedMap.set(key, mark);
            marks.push(mark);
            addedInRound = true;
            maxRound = round;
            break;
          }
        }
      }
    }

    if (!addedInRound) break;
    round++;
  }

  const unmarkedPairs: Array<[string, string]> = [];
  // Union-Find to build equivalence classes
  const parent = new Map<string, string>(allStates.map((s) => [s, s]));
  const find = (x: string): string => {
    let cur = x;
    while (parent.get(cur) !== cur) {
      cur = parent.get(cur)!;
    }
    return cur;
  };
  const union = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(rb, ra);
  };

  for (let i = 0; i < allStates.length; i++) {
    for (let j = i + 1; j < allStates.length; j++) {
      const p = allStates[i]!;
      const q = allStates[j]!;
      if (!markedMap.has(pairKey(p, q))) {
        unmarkedPairs.push([p, q]);
        union(p, q);
      }
    }
  }

  const classMap = new Map<string, string[]>();
  for (const s of allStates) {
    const root = find(s);
    const list = classMap.get(root) ?? [];
    list.push(s);
    classMap.set(root, list);
  }
  const equivalenceClasses = Array.from(classMap.values());

  const { minimalDfa, stateMapping } = buildMinimalDfaFromClasses(
    dfa,
    equivalenceClasses,
    delta
  );

  return {
    reachableStates: reachable,
    unreachableStates: unreachable,
    marks,
    maxRound,
    unmarkedPairs,
    equivalenceClasses,
    minimalDfa,
    stateMapping,
  };
}
