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
  demoSequence: number[];
  hasKnownSolution: boolean;
  note: string;
}

export interface PCPWalkthroughStep {
  stepNumber: number;
  selectedDominoIndex: number | null;
  addedTop: string;
  addedBottom: string;
  sequence: number[];
  topString: string;
  bottomString: string;
  commonPrefixLength: number;
  isMatch: boolean;
  isValidPrefix: boolean;
  firstMismatchIndex: number | null;
  explanation: string;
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
    if (!dom) throw new RangeError(`Unknown domino index: ${idx}`);
    topString += dom.top;
    bottomString += dom.bottom;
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

export function buildPCPWalkthrough(
  dominoes: PCPDomino[],
  targetSequence: number[],
): PCPWalkthroughStep[] {
  const byIndex = new Map(dominoes.map((d) => [d.index, d]));
  const steps: PCPWalkthroughStep[] = [
    {
      stepNumber: 0,
      selectedDominoIndex: null,
      addedTop: '',
      addedBottom: '',
      sequence: [],
      topString: '',
      bottomString: '',
      commonPrefixLength: 0,
      isMatch: false,
      isValidPrefix: true,
      firstMismatchIndex: null,
      explanation:
        targetSequence.length > 0
          ? `Ready to step through sequence [${targetSequence.join(', ')}]. Press Play or Next Step to select Domino ${targetSequence[0]}.`
          : 'No dominoes selected yet. Click dominoes or play a worked example.',
    },
  ];

  for (let i = 0; i < targetSequence.length; i += 1) {
    const seq = targetSequence.slice(0, i + 1);
    const chosenIndex = targetSequence[i];
    const dom = byIndex.get(chosenIndex);
    const addedTop = dom?.top ?? '';
    const addedBottom = dom?.bottom ?? '';
    const evalRes = evaluatePCPSequence(dominoes, seq);
    const isLast = i === targetSequence.length - 1;

    let explanation = `Appended Domino ${chosenIndex} (top "${addedTop}", bottom "${addedBottom}"). TOP = "${evalRes.topString}", BOTTOM = "${evalRes.bottomString}". `;
    if (evalRes.isMatch) {
      explanation += `Exact match verified! Both strings equal "${evalRes.topString}" (length ${evalRes.topString.length}).`;
    } else if (!evalRes.isValidPrefix) {
      explanation += `Mismatch detected at index ${evalRes.firstMismatchIndex}: "${evalRes.topString[evalRes.firstMismatchIndex!] ?? '∅'}" ≠ "${evalRes.bottomString[evalRes.firstMismatchIndex!] ?? '∅'}".`;
    } else if (isLast) {
      explanation += `Prefixes match for ${evalRes.commonPrefixLength} characters, but lengths differ (${evalRes.topString.length} vs ${evalRes.bottomString.length}) — not a complete match.`;
    } else {
      explanation += `First ${evalRes.commonPrefixLength} characters match so far; moving to the next domino.`;
    }

    steps.push({
      stepNumber: i + 1,
      selectedDominoIndex: chosenIndex,
      addedTop,
      addedBottom,
      sequence: seq,
      topString: evalRes.topString,
      bottomString: evalRes.bottomString,
      commonPrefixLength: evalRes.commonPrefixLength,
      isMatch: evalRes.isMatch,
      isValidPrefix: evalRes.isValidPrefix,
      firstMismatchIndex: evalRes.firstMismatchIndex,
      explanation,
    });
  }

  return steps;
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

  if (maxDepth < 1 || maxNodes < 1) {
    return {
      found: false, sequence: null, exploredNodes: 0, maxDepthSearched: 0,
      explanation: 'The search budget is empty. No conclusion can be drawn.',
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
    if (queue.length >= maxNodes) break;
    const minL = Math.min(d.top.length, d.bottom.length);
    if (d.top.slice(0, minL) === d.bottom.slice(0, minL)) {
      queue.push({ seq: [d.index], top: d.top, bottom: d.bottom });
    }
  }

  const visited = new Set<string>();
  let deepest = 0;

  while (queue.length > 0 && explored < maxNodes) {
    const cur = queue.shift()!;
    explored += 1;
    deepest = Math.max(deepest, cur.seq.length);

    if (cur.top === cur.bottom && cur.seq.length > 0) {
      return {
        found: true,
        sequence: cur.seq,
        exploredNodes: explored,
        maxDepthSearched: deepest,
        explanation: `Found matching sequence [${cur.seq.join(', ')}] producing "${cur.top}" (explored ${explored} prefix-valid states).`,
      };
    }

    if (cur.seq.length >= maxDepth) {
      continue;
    }

    // Track remainder state (which side is ahead and by what suffix) to prune redundant cycles
    const minL = Math.min(cur.top.length, cur.bottom.length);
    const stateKey =
      cur.top.length >= cur.bottom.length
        ? `T:${cur.top.slice(minL)}`
        : `B:${cur.bottom.slice(minL)}`;

    if (visited.has(stateKey)) {
      continue;
    }
    visited.add(stateKey);

    for (const d of dominoes) {
      if (explored + queue.length >= maxNodes) break;
      const nextTop = cur.top + d.top;
      const nextBottom = cur.bottom + d.bottom;
      const nextMin = Math.min(nextTop.length, nextBottom.length);
      if (nextTop.slice(0, nextMin) === nextBottom.slice(0, nextMin)) {
        queue.push({
          seq: [...cur.seq, d.index],
          top: nextTop,
          bottom: nextBottom,
        });
      }
    }
  }

  return {
    found: false,
    sequence: null,
    exploredNodes: explored,
    maxDepthSearched: deepest,
    explanation: `No match found within bounded search (depth ≤ ${maxDepth}, ${explored} states explored). This search result alone does not prove that no solution exists.`,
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
    demoSequence: [1, 2, 1, 3],
    hasKnownSolution: true,
    note: 'Solution sequence: 1, 2, 1, 3 → "aabbaaabb".',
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
    demoSequence: [2, 1, 1, 3],
    hasKnownSolution: true,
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
    demoSequence: [2, 1, 3],
    hasKnownSolution: true,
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
    demoSequence: [2, 1, 3, 4],
    hasKnownSolution: true,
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
    demoSequence: [1, 3, 1, 1, 3, 2, 2],
    hasKnownSolution: true,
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
    demoSequence: [2, 1, 3, 2],
    hasKnownSolution: false,
    note: 'No solution: every top string is longer than its bottom string, so the two sides can never have equal length.',
  },
];

/* --------------------------------------------------------------------------
 * Language Classification Helpers (Hopcroft 9.1–9.2)
 * -------------------------------------------------------------------------- */
export interface LanguageClassificationItem {
  id: string;
  name: string;
  notation: string;
  category: 'decidable' | 're-undecidable';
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
];
