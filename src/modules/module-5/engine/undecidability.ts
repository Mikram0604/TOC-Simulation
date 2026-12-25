/* --------------------------------------------------------------------------
 * Post Correspondence Problem (PCP) Engine + Presets
 * Hopcroft Sec. 9.4
 * -------------------------------------------------------------------------- */

export interface PCPDomino {
  index: number; // 1-based index matching exam notation
  top: string;   // A_i (or X_i)
  bottom: string; // B_i (or Y_i)
}

export interface PCPInstance {
  id: string;
  name: string;
  source: string;
  dominoes: PCPDomino[];
  note: string;
}

export interface PCPEvaluation {
  sequence: number[];
  topString: string;
  bottomString: string;
  commonPrefixLength: number;
  isMatch: boolean;
  isValidPrefix: boolean;
  firstMismatchIndex: number | null;
}

export interface PCPSearchResult {
  found: boolean;
  sequence: number[] | null;
  exploredNodes: number;
  maxDepthSearched: number;
  explanation: string;
}

export function evaluatePCPSequence(
  dominoes: PCPDomino[],
  sequence: number[],
): PCPEvaluation {
  const byIndex = new Map(dominoes.map((d) => [d.index, d]));
  let topString = '';
  let bottomString = '';

  for (const idx of sequence) {
    const dom = byIndex.get(idx);
    if (dom) {
      topString += dom.top;
      bottomString += dom.bottom;
    }
  }

  const minLen = Math.min(topString.length, bottomString.length);
  let commonPrefixLength = 0;
  while (
    commonPrefixLength < minLen &&
    topString[commonPrefixLength] === bottomString[commonPrefixLength]
  ) {
    commonPrefixLength += 1;
  }

  const isValidPrefix = commonPrefixLength === minLen;
  const isMatch =
    sequence.length > 0 &&
    topString.length === bottomString.length &&
    topString === bottomString;

  const firstMismatchIndex = isValidPrefix ? null : commonPrefixLength;

  return {
    sequence,
    topString,
    bottomString,
    commonPrefixLength,
    isMatch,
    isValidPrefix,
    firstMismatchIndex,
  };
}

/**
 * Bounded BFS solver for PCP.
 * Note: PCP is undecidable in general! This bounded search only explores
 * sequences up to maxDepth / maxNodes to demonstrate search & prefix pruning.
 */
export function boundedSearchPCP(
  dominoes: PCPDomino[],
  maxDepth = 10,
  maxNodes = 4000,
): PCPSearchResult {
  if (dominoes.length === 0) {
    return {
      found: false,
      sequence: null,
      exploredNodes: 0,
      maxDepthSearched: 0,
      explanation: 'No domino pairs provided.',
    };
  }

  interface QueueNode {
    seq: number[];
    top: string;
    bottom: string;
  }

  const queue: QueueNode[] = [];
  let explored = 0;

  // Seed with every valid starting domino whose top/bottom share a full prefix
  for (const d of dominoes) {
    const minL = Math.min(d.top.length, d.bottom.length);
    if (d.top.slice(0, minL) === d.bottom.slice(0, minL)) {
      queue.push({ seq: [d.index], top: d.top, bottom: d.bottom });
    }
  }

  const visited = new Set<string>();
  const queuedKeys = new Set<string>();
  for (const node of queue) {
    const minL = Math.min(node.top.length, node.bottom.length);
    const key =
      node.top.length >= node.bottom.length
        ? `T:${node.top.slice(minL)}`
        : `B:${node.bottom.slice(minL)}`;
    queuedKeys.add(key);
  }
  let deepest = 0;

  while (queue.length > 0 && explored < maxNodes) {
    const cur = queue.shift()!;
    const minL = Math.min(cur.top.length, cur.bottom.length);
    const stateKey =
      cur.top.length >= cur.bottom.length
        ? `T:${cur.top.slice(minL)}`
        : `B:${cur.bottom.slice(minL)}`;

    if (cur.top === cur.bottom && cur.seq.length > 0) {
      explored += 1;
      deepest = Math.max(deepest, cur.seq.length);
      return {
        found: true,
        sequence: cur.seq,
        exploredNodes: explored,
        maxDepthSearched: deepest,
        explanation: `Found matching sequence [${cur.seq.join(', ')}] producing "${cur.top}" (explored ${explored} prefix-valid states).`,
      };
    }

    if (visited.has(stateKey)) {
      continue;
    }
    visited.add(stateKey);
    explored += 1;
    deepest = Math.max(deepest, cur.seq.length);

    if (cur.seq.length >= maxDepth) {
      continue;
    }

    for (const d of dominoes) {
      const nextTop = cur.top + d.top;
      const nextBottom = cur.bottom + d.bottom;
      const nextMin = Math.min(nextTop.length, nextBottom.length);
      if (nextTop.slice(0, nextMin) === nextBottom.slice(0, nextMin)) {
        const nextKey =
          nextTop.length >= nextBottom.length
            ? `T:${nextTop.slice(nextMin)}`
            : `B:${nextBottom.slice(nextMin)}`;
        if (nextKey !== 'T:' && nextKey !== 'B:' && (visited.has(nextKey) || queuedKeys.has(nextKey))) {
          continue;
        }
        queuedKeys.add(nextKey);
        queue.push({
          seq: [...cur.seq, d.index],
          top: nextTop,
          bottom: nextBottom,
        });
      }
    }
  }

  const hitNodeLimit = queue.length > 0 && explored >= maxNodes;
  return {
    found: false,
    sequence: null,
    exploredNodes: explored,
    maxDepthSearched: deepest,
    explanation: hitNodeLimit
      ? `No match found before hitting node limit (${explored} states explored, maxDepthSearched: ${deepest} of requested depth ≤ ${maxDepth}). Because PCP is undecidable in general, no algorithm can always decide arbitrary instances.`
      : `No match found within bounded search (depth ≤ ${maxDepth}, maxDepthSearched: ${deepest}, ${explored} states explored). Because PCP is undecidable in general, no algorithm can always decide arbitrary instances.`,
  };
}

export const PCP_PRESETS: PCPInstance[] = [
  {
    id: 'pcp-notes-ex1',
    name: 'Example 1: A={aa, bb, abb}, B={aab, ba, b}',
    source: 'Example 1',
    dominoes: [
      { index: 1, top: 'aa', bottom: 'aab' },
      { index: 2, top: 'bb', bottom: 'ba' },
      { index: 3, top: 'abb', bottom: 'b' },
    ],
    note: 'Solution sequence: 1, 2, 1, 3 → "aabbaabb".',
  },
  {
    id: 'pcp-notes-q1',
    name: 'Problem 2: A={1, 10111, 10}, B={111, 10, 0}',
    source: 'Problem 2',
    dominoes: [
      { index: 1, top: '1', bottom: '111' },
      { index: 2, top: '10111', bottom: '10' },
      { index: 3, top: '10', bottom: '0' },
    ],
    note: 'Solution sequence: 2, 1, 1, 3 → "101111110".',
  },
  {
    id: 'pcp-notes-q2',
    name: 'Problem 3: A={abb, aa, aaa}, B={bba, aaa, aa}',
    source: 'Problem 3',
    dominoes: [
      { index: 1, top: 'abb', bottom: 'bba' },
      { index: 2, top: 'aa', bottom: 'aaa' },
      { index: 3, top: 'aaa', bottom: 'aa' },
    ],
    note: 'Solution sequence: 2, 1, 3 → "aaabbaaa".',
  },
  {
    id: 'pcp-notes-q3',
    name: 'Problem 4: A={b, a, ca, ac}, B={ca, ab, a, c}',
    source: 'Problem 4',
    dominoes: [
      { index: 1, top: 'b', bottom: 'ca' },
      { index: 2, top: 'a', bottom: 'ab' },
      { index: 3, top: 'ca', bottom: 'a' },
      { index: 4, top: 'ac', bottom: 'c' },
    ],
    note: 'Solution sequence: 2, 1, 3, 4 → "abcaac".',
  },
  {
    id: 'pcp-notes-q4',
    name: 'Problem 5: A={100, 0, 1}, B={1, 100, 00}',
    source: 'Problem 5',
    dominoes: [
      { index: 1, top: '100', bottom: '1' },
      { index: 2, top: '0', bottom: '100' },
      { index: 3, top: '1', bottom: '00' },
    ],
    note: 'Shortest solution found: 1, 3, 1, 1, 3, 2, 2.',
  },
  {
    id: 'pcp-notes-q5',
    name: 'Problem 6: X={ab, bab, bbaaa}, Y={b, ba, bab} (No Solution)',
    source: 'Problem 6',
    dominoes: [
      { index: 1, top: 'ab', bottom: 'b' },
      { index: 2, top: 'bab', bottom: 'ba' },
      { index: 3, top: 'bbaaa', bottom: 'bab' },
    ],
    note: 'No solution: every top string is longer than its bottom string, so the two sides can never have equal length.',
  },
];

/* --------------------------------------------------------------------------
 * Language Hierarchy & Diagonalization Helpers (Hopcroft 9.1–9.2)
 * -------------------------------------------------------------------------- */
export interface LanguageClassificationItem {
  id: string;
  name: string;
  notation: string;
  category: 'decidable' | 're-undecidable' | 'non-re';
  tmBehaviorOnIn: string;
  tmBehaviorOnOut: string;
  explanation: string;
}

export const LANGUAGE_CLASSIFICATIONS: LanguageClassificationItem[] = [
  {
    id: 'lang-0n1n',
    name: 'Context-Free / Decidable Language',
    notation: 'L = { 0ⁿ1ⁿ | n ≥ 1 }',
    category: 'decidable',
    tmBehaviorOnIn: 'Halts & Accepts',
    tmBehaviorOnOut: 'Halts & Rejects',
    explanation:
      'Recursive (Decidable): there exists a TM that always halts in finite steps on every input string.',
  },
  {
    id: 'lang-lba-mem',
    name: 'LBA Acceptance Problem',
    notation: 'A_LBA = { ⟨M, w⟩ | LBA M accepts w }',
    category: 'decidable',
    tmBehaviorOnIn: 'Halts & Accepts',
    tmBehaviorOnOut: 'Halts & Rejects',
    explanation:
      'Decidable because a finite tape of length n+2 permits only finitely many configurations; loops are detectable.',
  },
  {
    id: 'lang-lu',
    name: 'Universal Language (L_u)',
    notation: 'L_u = { ⟨M, w⟩ | M accepts w }',
    category: 're-undecidable',
    tmBehaviorOnIn: 'Halts & Accepts',
    tmBehaviorOnOut: 'Rejects OR Loops Forever',
    explanation:
      'Recursively Enumerable (Semi-Decidable) but Undecidable: a Universal TM can simulate M on w and accept if M accepts, but cannot always detect an infinite loop.',
  },
  {
    id: 'lang-pcp',
    name: 'Post Correspondence Problem',
    notation: 'PCP = { ⟨A, B⟩ | domino match exists }',
    category: 're-undecidable',
    tmBehaviorOnIn: 'Halts & Accepts',
    tmBehaviorOnOut: 'May Search Forever',
    explanation:
      'RE but Undecidable: breadth-first search finds a match if one exists, but may search endlessly if no match exists.',
  },
  {
    id: 'lang-ld',
    name: 'Diagonalization Language',
    notation: 'L_d = { w_i | M_i does not accept w_i }',
    category: 'non-re',
    tmBehaviorOnIn: 'No TM recognizes L_d',
    tmBehaviorOnOut: 'No TM recognizes L_d',
    explanation:
      'Not Recursively Enumerable: by Cantor diagonalization, L_d differs from every TM M_i on input w_i, so no TM can even semi-decide L_d.',
  },
  {
    id: 'lang-co-halt',
    name: 'Complement of Halting Problem',
    notation: '¬HALT = { ⟨M, w⟩ | M does NOT halt on w }',
    category: 'non-re',
    tmBehaviorOnIn: 'No TM recognizes ¬HALT',
    tmBehaviorOnOut: 'No TM recognizes ¬HALT',
    explanation:
      'Not Recursively Enumerable: if both HALT and ¬HALT were RE, HALT would be decidable (contradiction).',
  },
];
