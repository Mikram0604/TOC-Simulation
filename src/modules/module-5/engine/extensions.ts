import type { ExecutionOutcome } from '@/shared/types';
import { runTuringMachine, TM_PRESETS, type HeadDirection } from './turingMachine';

/* --------------------------------------------------------------------------
 * 1. Multi-Tape Turing Machine (2-Tape Engine)
 * -------------------------------------------------------------------------- */
export interface MultiTapeStep {
  stepNumber: number;
  state: string;
  tape1: string[];
  tape2: string[];
  head1: number;
  head2: number;
  ruleLabel: string;
  explanation: string;
  outcome: ExecutionOutcome;
}

export interface MultiTapeResult {
  outcome: ExecutionOutcome;
  steps: MultiTapeStep[];
  singleTapeStepsCount: number;
  errorMessage?: string;
}

interface MultiTapeRule {
  from: string;
  read1: string;
  read2: string;
  to: string;
  write1: string;
  move1: HeadDirection;
  write2: string;
  move2: HeadDirection;
}

/**
 * 2-Tape TM for L = { 0^n 1^n | n >= 1 } in O(n) time:
 * - Tape 1 scans input left-to-right once.
 * - Tape 2 copies 0s while reading 0s on Tape 1, then matches them backwards while reading 1s.
 */
const TWO_TAPE_0N1N_RULES: MultiTapeRule[] = [
  // First symbol must be 0
  { from: 'q0', read1: '0', read2: 'B', to: 'q1', write1: '0', move1: 'R', write2: '0', move2: 'R' },
  // Copy remaining 0s to Tape 2
  { from: 'q1', read1: '0', read2: 'B', to: 'q1', write1: '0', move1: 'R', write2: '0', move2: 'R' },
  // On first 1 on Tape 1, step Tape 2 left onto last copied 0
  { from: 'q1', read1: '1', read2: 'B', to: 'q2', write1: '1', move1: 'S', write2: 'B', move2: 'L' },
  // Match each 1 on Tape 1 with a 0 on Tape 2 moving left
  { from: 'q2', read1: '1', read2: '0', to: 'q2', write1: '1', move1: 'R', write2: '0', move2: 'L' },
  // Both reach blank simultaneously -> Accept!
  { from: 'q2', read1: 'B', read2: 'B', to: 'qf', write1: 'B', move1: 'S', write2: 'B', move2: 'S' },
];

export function runTwoTape0n1n(rawInput: string, maxSteps = 500): MultiTapeResult {
  const input = rawInput.trim();
  if (input.length > 30) {
    return {
      outcome: 'error',
      steps: [],
      singleTapeStepsCount: 0,
      errorMessage: 'Input exceeds maximum length of 30 characters.',
    };
  }
  for (let i = 0; i < input.length; i += 1) {
    if (input[i] !== '0' && input[i] !== '1') {
      return {
        outcome: 'error',
        steps: [],
        singleTapeStepsCount: 0,
        errorMessage: `Invalid symbol "${input[i]}". Only {0, 1} are allowed.`,
      };
    }
  }

  // Also run the standard 1-tape 0^n1^n TM on the same input for step-count comparison!
  const singleTapePreset = TM_PRESETS.find((m) => m.id === 'tm-0n1n');
  const singleTapeRun = singleTapePreset
    ? runTuringMachine(singleTapePreset, input)
    : { steps: [] };
  const singleTapeStepsCount = Math.max(0, singleTapeRun.steps.length - 1);

  const tape1 = input.length > 0 ? ['B', ...input.split(''), 'B'] : ['B', 'B', 'B'];
  const tape2 = ['B', 'B', 'B'];
  let head1 = 1;
  let head2 = 1;
  let state = 'q0';

  const steps: MultiTapeStep[] = [
    {
      stepNumber: 0,
      state,
      tape1: [...tape1],
      tape2: [...tape2],
      head1,
      head2,
      ruleLabel: 'Start',
      explanation: `Initialized Tape 1 with "${input || 'ε'}" and empty Tape 2 in state q0.`,
      outcome: 'running',
    },
  ];

  for (let step = 1; step <= maxSteps; step += 1) {
    const r1 = tape1[head1];
    const r2 = tape2[head2];
    const rule = TWO_TAPE_0N1N_RULES.find(
      (x) => x.from === state && x.read1 === r1 && x.read2 === r2,
    );

    if (!rule) {
      steps[steps.length - 1] = {
        ...steps[steps.length - 1],
        outcome: 'rejected',
        explanation: `${steps[steps.length - 1].explanation} Halted & rejected: no transition for δ(${state}, (${r1}, ${r2})).`,
      };
      return { outcome: 'rejected', steps, singleTapeStepsCount };
    }

    tape1[head1] = rule.write1;
    tape2[head2] = rule.write2;
    state = rule.to;

    if (rule.move1 === 'L') {
      if (head1 === 0) tape1.unshift('B');
      else head1 -= 1;
    } else if (rule.move1 === 'R') {
      head1 += 1;
      if (head1 >= tape1.length) tape1.push('B');
    }

    if (rule.move2 === 'L') {
      if (head2 === 0) tape2.unshift('B');
      else head2 -= 1;
    } else if (rule.move2 === 'R') {
      head2 += 1;
      if (head2 >= tape2.length) tape2.push('B');
    }

    const accepted = state === 'qf';
    steps.push({
      stepNumber: step,
      state,
      tape1: [...tape1],
      tape2: [...tape2],
      head1,
      head2,
      ruleLabel: `δ(${rule.from}, (${r1}, ${r2})) = (${rule.to}, (${rule.write1},${rule.move1}), (${rule.write2},${rule.move2}))`,
      explanation: accepted
        ? `Both tapes exhausted blanks simultaneously → entered accepting state qf!`
        : `Read (${r1}, ${r2}) in ${rule.from} → wrote (${rule.write1}, ${rule.write2}), moved (${rule.move1}, ${rule.move2}) to ${state}.`,
      outcome: accepted ? 'accepted' : 'running',
    });

    if (accepted) {
      return { outcome: 'accepted', steps, singleTapeStepsCount };
    }
  }

  steps[steps.length - 1] = {
    ...steps[steps.length - 1],
    outcome: 'step_limit',
    explanation: `${steps[steps.length - 1].explanation} Stopped at safety step limit (${maxSteps} steps) to prevent an infinite loop.`,
  };
  return { outcome: 'step_limit', steps, singleTapeStepsCount };
}

/* --------------------------------------------------------------------------
 * 2. Non-Deterministic Turing Machine (NTM) Computation Tree Explorer
 *    Language: L = { w ∈ {a, b}* | w contains "aba" }
 * -------------------------------------------------------------------------- */
export interface NTMNode {
  id: string;
  parentId: string | null;
  depth: number;
  state: string;
  tape: string[];
  headIndex: number;
  transitionNote: string;
  status: 'active' | 'accepted' | 'rejected';
}

export interface NTMResult {
  outcome: 'accepted' | 'rejected' | 'step_limit' | 'error';
  nodes: NTMNode[];
  maxDepth: number;
  errorMessage?: string;
}

export function runNTMContainsAba(rawInput: string, maxNodes = 120): NTMResult {
  const input = rawInput.trim();
  if (input.length > 30) {
    return {
      outcome: 'error',
      nodes: [],
      maxDepth: 0,
      errorMessage: 'Input exceeds maximum length of 30 characters.',
    };
  }
  for (let i = 0; i < input.length; i += 1) {
    if (input[i] !== 'a' && input[i] !== 'b') {
      return {
        outcome: 'error',
        nodes: [],
        maxDepth: 0,
        errorMessage: `Invalid symbol "${input[i]}". Only {a, b} are allowed.`,
      };
    }
  }

  if (input.length === 0) {
    return {
      outcome: 'rejected',
      maxDepth: 0,
      nodes: [
        {
          id: 'n0',
          parentId: null,
          depth: 0,
          state: 'q0',
          tape: ['B', 'B', 'B'],
          headIndex: 1,
          transitionNote: 'Empty string rejected (does not contain "aba").',
          status: 'rejected',
        },
      ],
    };
  }

  interface InternalNode {
    id: string;
    parentId: string | null;
    depth: number;
    state: string;
    tape: string[];
    headIndex: number;
    transitionNote: string;
  }

  const tape0 = ['B', ...input.split(''), 'B'];
  const queue: InternalNode[] = [
    {
      id: 'n0',
      parentId: null,
      depth: 0,
      state: 'q0',
      tape: tape0,
      headIndex: 1,
      transitionNote: 'Start at index 1 in q0 (scanning for pattern "aba")',
    },
  ];

  const nodes: NTMNode[] = [];
  let idCounter = 1;
  let anyAccepted = false;
  let truncated = false;
  let maxDepth = 0;

  while (queue.length > 0 && nodes.length < maxNodes) {
    const cur = queue.shift()!;
    maxDepth = Math.max(maxDepth, cur.depth);
    const sym = cur.tape[cur.headIndex] ?? 'B';

    if (cur.state === 'qf') {
      anyAccepted = true;
      nodes.push({ ...cur, status: 'accepted' });
      continue;
    }

    const nextConfigs: Omit<InternalNode, 'id' | 'parentId' | 'depth'>[] = [];

    if (cur.state === 'q0') {
      if (sym === 'a') {
        nextConfigs.push({
          state: 'q0',
          tape: [...cur.tape],
          headIndex: cur.headIndex + 1,
          transitionNote: `Choice A: ignore 'a' at pos ${cur.headIndex}, keep scanning in q0`,
        });
        nextConfigs.push({
          state: 'q1',
          tape: [...cur.tape],
          headIndex: cur.headIndex + 1,
          transitionNote: `Choice B (Guess): 'a' at pos ${cur.headIndex} starts "aba" → q1`,
        });
      } else if (sym === 'b') {
        nextConfigs.push({
          state: 'q0',
          tape: [...cur.tape],
          headIndex: cur.headIndex + 1,
          transitionNote: `Scan past 'b' at pos ${cur.headIndex} in q0`,
        });
      }
    } else if (cur.state === 'q1') {
      if (sym === 'b') {
        nextConfigs.push({
          state: 'q2',
          tape: [...cur.tape],
          headIndex: cur.headIndex + 1,
          transitionNote: `Matched 'b' → transition to q2 (expecting final 'a')`,
        });
      }
    } else if (cur.state === 'q2') {
      if (sym === 'a') {
        nextConfigs.push({
          state: 'qf',
          tape: [...cur.tape],
          headIndex: cur.headIndex,
          transitionNote: `Matched 'a' → Accept in qf!`,
        });
      }
    }

    if (nextConfigs.length === 0) {
      nodes.push({ ...cur, status: 'rejected' });
    } else {
      nodes.push({ ...cur, status: 'active' });
      for (const nxt of nextConfigs) {
        if (nodes.length + queue.length >= maxNodes) {
          truncated = true;
          break;
        }
        queue.push({
          id: `n${idCounter++}`,
          parentId: cur.id,
          depth: cur.depth + 1,
          ...nxt,
        });
      }
    }
  }

  if (queue.length > 0) {
    truncated = true;
  }

  return {
    outcome: anyAccepted ? 'accepted' : truncated ? 'step_limit' : 'rejected',
    nodes,
    maxDepth,
  };
}

/* --------------------------------------------------------------------------
 * 3. Linear Bounded Automaton (LBA) Engine
 *    Bounded Tape [¢, ...input, $] — head cannot cross ¢ or $!
 *    Language: L = { a^n b^n c^n | n >= 1 } (Context-Sensitive Language)
 * -------------------------------------------------------------------------- */
export interface LBAStep {
  stepNumber: number;
  state: string;
  tape: string[];
  headIndex: number;
  explanation: string;
  outcome: ExecutionOutcome;
}

export interface LBAResult {
  outcome: ExecutionOutcome;
  steps: LBAStep[];
  tapeLength: number;
  configBoundFormula: string;
  errorMessage?: string;
}

export function runLBAanbncn(rawInput: string, maxSteps = 1000): LBAResult {
  const input = rawInput.trim();
  if (input.length > 30) {
    return {
      outcome: 'error',
      steps: [],
      tapeLength: 0,
      configBoundFormula: '',
      errorMessage: 'Input exceeds maximum length of 30 characters.',
    };
  }
  for (let i = 0; i < input.length; i += 1) {
    if (input[i] !== 'a' && input[i] !== 'b' && input[i] !== 'c') {
      return {
        outcome: 'error',
        steps: [],
        tapeLength: 0,
        configBoundFormula: '',
        errorMessage: `Invalid symbol "${input[i]}". Only {a, b, c} are allowed.`,
      };
    }
  }

  // Reuse exact a^n b^n c^n transitions inside bounded markers ¢ and $
  const lbaTape = ['¢', ...input.split(''), '$'];
  const tapeLength = lbaTape.length;
  const configBoundFormula = `|Q| × |Γ_inner|^${input.length} × ${tapeLength} = 6 × 6^${input.length} × ${tapeLength} finite configurations (fixed ¢/$ end-markers; Γ_inner = {a, b, c, X, Y, Z})`;

  const rules: Record<string, { next: string; write: string; move: HeadDirection }> = {
    'q0:::a': { next: 'q1', write: 'X', move: 'R' },
    'q0:::Y': { next: 'q4', write: 'Y', move: 'R' },
    'q1:::a': { next: 'q1', write: 'a', move: 'R' },
    'q1:::Y': { next: 'q1', write: 'Y', move: 'R' },
    'q1:::b': { next: 'q2', write: 'Y', move: 'R' },
    'q2:::b': { next: 'q2', write: 'b', move: 'R' },
    'q2:::Z': { next: 'q2', write: 'Z', move: 'R' },
    'q2:::c': { next: 'q3', write: 'Z', move: 'L' },
    'q3:::Z': { next: 'q3', write: 'Z', move: 'L' },
    'q3:::b': { next: 'q3', write: 'b', move: 'L' },
    'q3:::Y': { next: 'q3', write: 'Y', move: 'L' },
    'q3:::a': { next: 'q3', write: 'a', move: 'L' },
    'q3:::X': { next: 'q0', write: 'X', move: 'R' },
    'q4:::Y': { next: 'q4', write: 'Y', move: 'R' },
    'q4:::Z': { next: 'q4', write: 'Z', move: 'R' },
    'q4:::$': { next: 'qf', write: '$', move: 'S' },
  };

  let head = 1;
  let state = 'q0';
  const steps: LBAStep[] = [
    {
      stepNumber: 0,
      state,
      tape: [...lbaTape],
      headIndex: head,
      explanation: `Bounded tape initialized: [¢, ${input || 'ε'}, $] (${tapeLength} cells total; tape never grows).`,
      outcome: 'running',
    },
  ];

  for (let step = 1; step <= maxSteps; step += 1) {
    const read = lbaTape[head];
    const rule = rules[`${state}:::${read}`];

    if (!rule) {
      steps[steps.length - 1] = {
        ...steps[steps.length - 1],
        outcome: 'rejected',
        explanation: `${steps[steps.length - 1].explanation} Halted & rejected at (${state}, ${read}).`,
      };
      return { outcome: 'rejected', steps, tapeLength, configBoundFormula };
    }

    const prevState = state;
    lbaTape[head] = rule.write;
    state = rule.next;
    if (rule.move === 'L') {
      head = Math.max(0, head - 1);
    } else if (rule.move === 'R') {
      head = Math.min(lbaTape.length - 1, head + 1);
    }

    const accepted = state === 'qf';
    steps.push({
      stepNumber: step,
      state,
      tape: [...lbaTape],
      headIndex: head,
      explanation: accepted
        ? `Reached right end-marker '$' with all symbols matched → Accepted within bounded ${tapeLength} cells!`
        : `δ(${prevState}, ${read}) → wrote "${rule.write}", moved ${rule.move} within [¢ ... $].`,
      outcome: accepted ? 'accepted' : 'running',
    });

    if (accepted) {
      return { outcome: 'accepted', steps, tapeLength, configBoundFormula };
    }
  }

  steps[steps.length - 1] = {
    ...steps[steps.length - 1],
    outcome: 'step_limit',
    explanation: `${steps[steps.length - 1].explanation} Stopped at safety step limit (${maxSteps} steps) to prevent an infinite loop.`,
  };
  return { outcome: 'step_limit', steps, tapeLength, configBoundFormula };
}
