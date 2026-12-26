import type { ExecutionOutcome } from '@/shared/types';

export type HeadDirection = 'L' | 'R' | 'S';

export interface TMTransition {
  fromState: string;
  readSymbol: string;
  nextState: string;
  writeSymbol: string;
  move: HeadDirection;
}

export interface TMDefinition {
  id: string;
  name: string;
  languageLabel: string;
  description: string;
  syllabusSource: string;
  states: string[];
  inputAlphabet: string[];
  tapeAlphabet: string[];
  blankSymbol: string;
  startState: string;
  acceptStates: string[];
  transitions: TMTransition[];
  defaultInput: string;
  sampleInputs: { label: string; value: string; expected: 'accepted' | 'rejected' }[];
}

export interface TMStepSnapshot {
  stepNumber: number;
  state: string;
  tape: string[];
  headIndex: number;
  appliedTransition: TMTransition | null;
  explanation: string;
  instantaneousDescription: string;
  outcome: ExecutionOutcome;
}

export interface TMRunResult {
  outcome: ExecutionOutcome;
  steps: TMStepSnapshot[];
  errorMessage?: string;
}

export function formatInstantaneousDescription(
  tape: string[],
  headIndex: number,
  state: string,
  blankSymbol: string,
): string {
  // Trim outer redundant blanks while keeping the head cell visible
  let first = tape.findIndex((c) => c !== blankSymbol);
  let last = tape.length - 1;
  while (last >= 0 && tape[last] === blankSymbol) {
    last -= 1;
  }

  if (first === -1) {
    first = headIndex;
    last = headIndex;
  } else {
    first = Math.min(first, headIndex);
    last = Math.max(last, headIndex);
  }

  const left = tape.slice(first, headIndex).join('');
  const right = tape.slice(headIndex, last + 1).join('');
  return `${left}[${state}]${right}`;
}

// Each recorded move snapshots the tape for scrubbing and the ID history.
export const MAX_INPUT_LENGTH = 256;

export function runTuringMachine(
  machine: TMDefinition,
  rawInput: string,
  maxSteps = 2000,
): TMRunResult {
  const input = rawInput;
  if (input.length > MAX_INPUT_LENGTH) {
    return {
      outcome: 'error', steps: [],
      errorMessage: `Use at most ${MAX_INPUT_LENGTH} symbols to keep the trace responsive.`,
    };
  }
  const alphabetSet = new Set(machine.inputAlphabet);

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (!alphabetSet.has(ch)) {
      return {
        outcome: 'error',
        steps: [],
        errorMessage: `Invalid symbol "${ch}" at position ${i + 1}. Allowed input alphabet Σ = {${machine.inputAlphabet.join(', ')}}.`,
      };
    }
  }

  const transitionMap = new Map<string, TMTransition>();
  for (const t of machine.transitions) {
    transitionMap.set(`${t.fromState}\u0000${t.readSymbol}`, t);
  }

  const acceptSet = new Set(machine.acceptStates);
  const blank = machine.blankSymbol;

  // Pad tape with 1 blank cell on each end
  const tape: string[] =
    input.length > 0 ? [blank, ...input.split(''), blank] : [blank, blank, blank];
  let headIndex = 1;
  let currentState = machine.startState;

  const initialOutcome: ExecutionOutcome = acceptSet.has(currentState) ? 'accepted' : 'running';
  const steps: TMStepSnapshot[] = [
    {
      stepNumber: 0,
      state: currentState,
      tape: [...tape],
      headIndex,
      appliedTransition: null,
      explanation: `Initial configuration in start state ${currentState}. Head points to "${tape[headIndex]}".`,
      instantaneousDescription: formatInstantaneousDescription(tape, headIndex, currentState, blank),
      outcome: initialOutcome,
    },
  ];

  if (initialOutcome === 'accepted') {
    return { outcome: 'accepted', steps };
  }

  for (let step = 1; step <= maxSteps; step += 1) {
    const readSymbol = tape[headIndex];
    const transition = transitionMap.get(`${currentState}\u0000${readSymbol}`);

    if (!transition) {
      const rejectExplanation = `Halted in non-accepting state ${currentState}: no transition defined for δ(${currentState}, ${readSymbol}). Input is rejected.`;
      steps[steps.length - 1] = {
        ...steps[steps.length - 1],
        explanation:
          steps.length === 1
            ? `${steps[0].explanation} ${rejectExplanation}`
            : `${steps[steps.length - 1].explanation} → ${rejectExplanation}`,
        outcome: 'rejected',
      };
      return { outcome: 'rejected', steps };
    }

    const prevState = currentState;
    tape[headIndex] = transition.writeSymbol;
    currentState = transition.nextState;

    if (transition.move === 'L') {
      if (headIndex === 0) {
        tape.unshift(blank);
      } else {
        headIndex -= 1;
      }
    } else if (transition.move === 'R') {
      headIndex += 1;
      if (headIndex >= tape.length) {
        tape.push(blank);
      }
    }

    const moveWord =
      transition.move === 'L' ? 'left' : transition.move === 'R' ? 'right' : 'stay';
    const isAccepted = acceptSet.has(currentState);
    const outcome: ExecutionOutcome = isAccepted ? 'accepted' : 'running';

    steps.push({
      stepNumber: step,
      state: currentState,
      tape: [...tape],
      headIndex,
      appliedTransition: transition,
      explanation: isAccepted
        ? `δ(${prevState}, ${readSymbol}) = (${currentState}, ${transition.writeSymbol}, ${transition.move}): wrote "${transition.writeSymbol}", moved ${moveWord}, entered accepting state ${currentState}. Input is accepted.`
        : `δ(${prevState}, ${readSymbol}) = (${currentState}, ${transition.writeSymbol}, ${transition.move}): wrote "${transition.writeSymbol}", moved ${moveWord} to "${tape[headIndex]}", transitioned to ${currentState}.`,
      instantaneousDescription: formatInstantaneousDescription(tape, headIndex, currentState, blank),
      outcome,
    });

    if (isAccepted) {
      return { outcome: 'accepted', steps };
    }
  }

  steps[steps.length - 1] = {
    ...steps[steps.length - 1],
    outcome: 'step_limit',
    explanation: `${steps[steps.length - 1].explanation} Stopped at safety step limit (${maxSteps} steps) with the result still unknown.`,
  };
  return { outcome: 'step_limit', steps };
}

export const TM_PRESETS: TMDefinition[] = [
  {
    id: 'tm-0n1n',
    name: 'L = { 0ⁿ1ⁿ | n ≥ 1 }',
    languageLabel: '0ⁿ1ⁿ (n ≥ 1)',
    description:
      'Marks one 0 as X and scans right to mark a matching 1 as Y in each pass until all symbols are paired.',
    syllabusSource: 'Hopcroft Sec. 8.2 · June/July 2026',
    states: ['q0', 'q1', 'q2', 'q3', 'qf'],
    inputAlphabet: ['0', '1'],
    tapeAlphabet: ['0', '1', 'X', 'Y', 'B'],
    blankSymbol: 'B',
    startState: 'q0',
    acceptStates: ['qf'],
    defaultInput: '0011',
    sampleInputs: [
      { label: '0011 (valid)', value: '0011', expected: 'accepted' },
      { label: '00001111 (valid)', value: '00001111', expected: 'accepted' },
      { label: '01 (valid)', value: '01', expected: 'accepted' },
      { label: '00111 (unbalanced)', value: '00111', expected: 'rejected' },
      { label: '001 (unbalanced)', value: '001', expected: 'rejected' },
      { label: '10 (wrong order)', value: '10', expected: 'rejected' },
      { label: 'ε (empty, n=0)', value: '', expected: 'rejected' },
    ],
    transitions: [
      { fromState: 'q0', readSymbol: '0', nextState: 'q1', writeSymbol: 'X', move: 'R' },
      { fromState: 'q0', readSymbol: 'Y', nextState: 'q3', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q1', readSymbol: '0', nextState: 'q1', writeSymbol: '0', move: 'R' },
      { fromState: 'q1', readSymbol: 'Y', nextState: 'q1', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q1', readSymbol: '1', nextState: 'q2', writeSymbol: 'Y', move: 'L' },
      { fromState: 'q2', readSymbol: '0', nextState: 'q2', writeSymbol: '0', move: 'L' },
      { fromState: 'q2', readSymbol: 'Y', nextState: 'q2', writeSymbol: 'Y', move: 'L' },
      { fromState: 'q2', readSymbol: 'X', nextState: 'q0', writeSymbol: 'X', move: 'R' },
      { fromState: 'q3', readSymbol: 'Y', nextState: 'q3', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q3', readSymbol: 'B', nextState: 'qf', writeSymbol: 'B', move: 'S' },
    ],
  },
  {
    id: 'tm-anbn',
    name: 'L = { aⁿbⁿ | n ≥ 1 }',
    languageLabel: 'aⁿbⁿ (n ≥ 1)',
    description:
      'Matches each a with a corresponding b using tape markers X and Y, returning left after each pair.',
    syllabusSource: 'Module 5 notes · Q-3(a)',
    states: ['q0', 'q1', 'q2', 'q3', 'qf'],
    inputAlphabet: ['a', 'b'],
    tapeAlphabet: ['a', 'b', 'X', 'Y', 'B'],
    blankSymbol: 'B',
    startState: 'q0',
    acceptStates: ['qf'],
    defaultInput: 'aabb',
    sampleInputs: [
      { label: 'aabb (valid)', value: 'aabb', expected: 'accepted' },
      { label: 'ab (valid)', value: 'ab', expected: 'accepted' },
      { label: 'aab (invalid)', value: 'aab', expected: 'rejected' },
      { label: 'abab (interleaved)', value: 'abab', expected: 'rejected' },
    ],
    transitions: [
      { fromState: 'q0', readSymbol: 'a', nextState: 'q1', writeSymbol: 'X', move: 'R' },
      { fromState: 'q0', readSymbol: 'Y', nextState: 'q3', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q1', readSymbol: 'a', nextState: 'q1', writeSymbol: 'a', move: 'R' },
      { fromState: 'q1', readSymbol: 'Y', nextState: 'q1', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q1', readSymbol: 'b', nextState: 'q2', writeSymbol: 'Y', move: 'L' },
      { fromState: 'q2', readSymbol: 'a', nextState: 'q2', writeSymbol: 'a', move: 'L' },
      { fromState: 'q2', readSymbol: 'Y', nextState: 'q2', writeSymbol: 'Y', move: 'L' },
      { fromState: 'q2', readSymbol: 'X', nextState: 'q0', writeSymbol: 'X', move: 'R' },
      { fromState: 'q3', readSymbol: 'Y', nextState: 'q3', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q3', readSymbol: 'B', nextState: 'qf', writeSymbol: 'B', move: 'S' },
    ],
  },
  {
    id: 'tm-0n1n2n',
    name: 'L = { 0ⁿ1ⁿ2ⁿ | n ≥ 1 }',
    languageLabel: '0ⁿ1ⁿ2ⁿ (n ≥ 1)',
    description:
      'Context-sensitive language recognizer: marks one 0→X, one 1→Y, and one 2→Z per pass.',
    syllabusSource: 'Hopcroft Sec. 8.2 · June/July 2026',
    states: ['q0', 'q1', 'q2', 'q3', 'q4', 'qf'],
    inputAlphabet: ['0', '1', '2'],
    tapeAlphabet: ['0', '1', '2', 'X', 'Y', 'Z', 'B'],
    blankSymbol: 'B',
    startState: 'q0',
    acceptStates: ['qf'],
    defaultInput: '000111222',
    sampleInputs: [
      { label: '000111222 (valid)', value: '000111222', expected: 'accepted' },
      { label: '001122 (valid)', value: '001122', expected: 'accepted' },
      { label: '012 (valid)', value: '012', expected: 'accepted' },
      { label: '00112 (missing 2)', value: '00112', expected: 'rejected' },
      { label: '0122 (extra 2)', value: '0122', expected: 'rejected' },
    ],
    transitions: [
      { fromState: 'q0', readSymbol: '0', nextState: 'q1', writeSymbol: 'X', move: 'R' },
      { fromState: 'q0', readSymbol: 'Y', nextState: 'q4', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q1', readSymbol: '0', nextState: 'q1', writeSymbol: '0', move: 'R' },
      { fromState: 'q1', readSymbol: 'Y', nextState: 'q1', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q1', readSymbol: '1', nextState: 'q2', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q2', readSymbol: '1', nextState: 'q2', writeSymbol: '1', move: 'R' },
      { fromState: 'q2', readSymbol: 'Z', nextState: 'q2', writeSymbol: 'Z', move: 'R' },
      { fromState: 'q2', readSymbol: '2', nextState: 'q3', writeSymbol: 'Z', move: 'L' },
      { fromState: 'q3', readSymbol: 'Z', nextState: 'q3', writeSymbol: 'Z', move: 'L' },
      { fromState: 'q3', readSymbol: '1', nextState: 'q3', writeSymbol: '1', move: 'L' },
      { fromState: 'q3', readSymbol: 'Y', nextState: 'q3', writeSymbol: 'Y', move: 'L' },
      { fromState: 'q3', readSymbol: '0', nextState: 'q3', writeSymbol: '0', move: 'L' },
      { fromState: 'q3', readSymbol: 'X', nextState: 'q0', writeSymbol: 'X', move: 'R' },
      { fromState: 'q4', readSymbol: 'Y', nextState: 'q4', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q4', readSymbol: 'Z', nextState: 'q4', writeSymbol: 'Z', move: 'R' },
      { fromState: 'q4', readSymbol: 'B', nextState: 'qf', writeSymbol: 'B', move: 'S' },
    ],
  },
  {
    id: 'tm-anbncn',
    name: 'L = { aⁿbⁿcⁿ | n ≥ 1 }',
    languageLabel: 'aⁿbⁿcⁿ (n ≥ 1)',
    description:
      'Marks a→X, b→Y, c→Z on each sweep across the tape, verifying equal counts in order.',
    syllabusSource: 'Hopcroft Sec. 8.2 · Dec 2025/Jan 2026, June/July 2025',
    states: ['q0', 'q1', 'q2', 'q3', 'q4', 'qf'],
    inputAlphabet: ['a', 'b', 'c'],
    tapeAlphabet: ['a', 'b', 'c', 'X', 'Y', 'Z', 'B'],
    blankSymbol: 'B',
    startState: 'q0',
    acceptStates: ['qf'],
    defaultInput: 'aabbcc',
    sampleInputs: [
      { label: 'aabbcc (valid)', value: 'aabbcc', expected: 'accepted' },
      { label: 'abc (valid)', value: 'abc', expected: 'accepted' },
      { label: 'aabcc (mismatch)', value: 'aabcc', expected: 'rejected' },
      { label: 'acb (wrong order)', value: 'acb', expected: 'rejected' },
    ],
    transitions: [
      { fromState: 'q0', readSymbol: 'a', nextState: 'q1', writeSymbol: 'X', move: 'R' },
      { fromState: 'q0', readSymbol: 'Y', nextState: 'q4', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q1', readSymbol: 'a', nextState: 'q1', writeSymbol: 'a', move: 'R' },
      { fromState: 'q1', readSymbol: 'Y', nextState: 'q1', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q1', readSymbol: 'b', nextState: 'q2', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q2', readSymbol: 'b', nextState: 'q2', writeSymbol: 'b', move: 'R' },
      { fromState: 'q2', readSymbol: 'Z', nextState: 'q2', writeSymbol: 'Z', move: 'R' },
      { fromState: 'q2', readSymbol: 'c', nextState: 'q3', writeSymbol: 'Z', move: 'L' },
      { fromState: 'q3', readSymbol: 'Z', nextState: 'q3', writeSymbol: 'Z', move: 'L' },
      { fromState: 'q3', readSymbol: 'b', nextState: 'q3', writeSymbol: 'b', move: 'L' },
      { fromState: 'q3', readSymbol: 'Y', nextState: 'q3', writeSymbol: 'Y', move: 'L' },
      { fromState: 'q3', readSymbol: 'a', nextState: 'q3', writeSymbol: 'a', move: 'L' },
      { fromState: 'q3', readSymbol: 'X', nextState: 'q0', writeSymbol: 'X', move: 'R' },
      { fromState: 'q4', readSymbol: 'Y', nextState: 'q4', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q4', readSymbol: 'Z', nextState: 'q4', writeSymbol: 'Z', move: 'R' },
      { fromState: 'q4', readSymbol: 'B', nextState: 'qf', writeSymbol: 'B', move: 'S' },
    ],
  },
  {
    id: 'tm-anbncn-ge0',
    name: 'L = { aⁿbⁿcⁿ | n ≥ 0 }',
    languageLabel: 'aⁿbⁿcⁿ (n ≥ 0)',
    description:
      'Accepts the empty string (n = 0) directly in q0 on blank B, and otherwise marks a→X, b→Y, c→Z per pass.',
    syllabusSource: 'Practice · Empty string variant',
    states: ['q0', 'q1', 'q2', 'q3', 'q4', 'qf'],
    inputAlphabet: ['a', 'b', 'c'],
    tapeAlphabet: ['a', 'b', 'c', 'X', 'Y', 'Z', 'B'],
    blankSymbol: 'B',
    startState: 'q0',
    acceptStates: ['qf'],
    defaultInput: 'aabbcc',
    sampleInputs: [
      { label: 'ε (empty, n=0)', value: '', expected: 'accepted' },
      { label: 'abc (valid)', value: 'abc', expected: 'accepted' },
      { label: 'aabbcc (valid)', value: 'aabbcc', expected: 'accepted' },
      { label: 'aabbc (reject)', value: 'aabbc', expected: 'rejected' },
    ],
    transitions: [
      { fromState: 'q0', readSymbol: 'B', nextState: 'qf', writeSymbol: 'B', move: 'S' },
      { fromState: 'q0', readSymbol: 'a', nextState: 'q1', writeSymbol: 'X', move: 'R' },
      { fromState: 'q0', readSymbol: 'Y', nextState: 'q4', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q1', readSymbol: 'a', nextState: 'q1', writeSymbol: 'a', move: 'R' },
      { fromState: 'q1', readSymbol: 'Y', nextState: 'q1', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q1', readSymbol: 'b', nextState: 'q2', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q2', readSymbol: 'b', nextState: 'q2', writeSymbol: 'b', move: 'R' },
      { fromState: 'q2', readSymbol: 'Z', nextState: 'q2', writeSymbol: 'Z', move: 'R' },
      { fromState: 'q2', readSymbol: 'c', nextState: 'q3', writeSymbol: 'Z', move: 'L' },
      { fromState: 'q3', readSymbol: 'Z', nextState: 'q3', writeSymbol: 'Z', move: 'L' },
      { fromState: 'q3', readSymbol: 'b', nextState: 'q3', writeSymbol: 'b', move: 'L' },
      { fromState: 'q3', readSymbol: 'Y', nextState: 'q3', writeSymbol: 'Y', move: 'L' },
      { fromState: 'q3', readSymbol: 'a', nextState: 'q3', writeSymbol: 'a', move: 'L' },
      { fromState: 'q3', readSymbol: 'X', nextState: 'q0', writeSymbol: 'X', move: 'R' },
      { fromState: 'q4', readSymbol: 'Y', nextState: 'q4', writeSymbol: 'Y', move: 'R' },
      { fromState: 'q4', readSymbol: 'Z', nextState: 'q4', writeSymbol: 'Z', move: 'R' },
      { fromState: 'q4', readSymbol: 'B', nextState: 'qf', writeSymbol: 'B', move: 'S' },
    ],
  },
  {
    id: 'tm-palindrome',
    name: 'L = { w ∈ {a,b}* | w = wᴿ }',
    languageLabel: '{ w ∈ {a, b}* | w = wᴿ }',
    description:
      'Marks the leftmost unprocessed letter with X, remembers it in the state and checks the rightmost unmarked letter. A matching pair is marked X at both ends.',
    syllabusSource: 'Module 5 · Palindromes · Class notes pp. 9–11',
    states: ['q0', 'q1', 'q2', 'q3', 'q4', 'q5', 'qf'],
    inputAlphabet: ['a', 'b'],
    tapeAlphabet: ['a', 'b', 'X', 'B'],
    blankSymbol: 'B',
    startState: 'q0',
    acceptStates: ['qf'],
    defaultInput: 'abbbba',
    sampleInputs: [
      { label: 'abbbba (class example)', value: 'abbbba', expected: 'accepted' },
      { label: 'abba (even palindrome)', value: 'abba', expected: 'accepted' },
      { label: 'aba (odd palindrome)', value: 'aba', expected: 'accepted' },
      { label: 'ababa (odd palindrome)', value: 'ababa', expected: 'accepted' },
      { label: 'ε (empty palindrome)', value: '', expected: 'accepted' },
      { label: 'abab (non-palindrome)', value: 'abab', expected: 'rejected' },
    ],
    transitions: [
      { fromState: 'q0', readSymbol: 'B', nextState: 'qf', writeSymbol: 'B', move: 'S' },
      { fromState: 'q0', readSymbol: 'X', nextState: 'qf', writeSymbol: 'X', move: 'S' },
      { fromState: 'q0', readSymbol: 'a', nextState: 'q1', writeSymbol: 'X', move: 'R' },
      { fromState: 'q0', readSymbol: 'b', nextState: 'q2', writeSymbol: 'X', move: 'R' },
      { fromState: 'q1', readSymbol: 'a', nextState: 'q1', writeSymbol: 'a', move: 'R' },
      { fromState: 'q1', readSymbol: 'b', nextState: 'q1', writeSymbol: 'b', move: 'R' },
      { fromState: 'q1', readSymbol: 'B', nextState: 'q3', writeSymbol: 'B', move: 'L' },
      { fromState: 'q1', readSymbol: 'X', nextState: 'q3', writeSymbol: 'X', move: 'L' },
      { fromState: 'q2', readSymbol: 'a', nextState: 'q2', writeSymbol: 'a', move: 'R' },
      { fromState: 'q2', readSymbol: 'b', nextState: 'q2', writeSymbol: 'b', move: 'R' },
      { fromState: 'q2', readSymbol: 'B', nextState: 'q4', writeSymbol: 'B', move: 'L' },
      { fromState: 'q2', readSymbol: 'X', nextState: 'q4', writeSymbol: 'X', move: 'L' },
      { fromState: 'q3', readSymbol: 'X', nextState: 'qf', writeSymbol: 'X', move: 'S' },
      { fromState: 'q3', readSymbol: 'a', nextState: 'q5', writeSymbol: 'X', move: 'L' },
      { fromState: 'q4', readSymbol: 'X', nextState: 'qf', writeSymbol: 'X', move: 'S' },
      { fromState: 'q4', readSymbol: 'b', nextState: 'q5', writeSymbol: 'X', move: 'L' },
      { fromState: 'q5', readSymbol: 'a', nextState: 'q5', writeSymbol: 'a', move: 'L' },
      { fromState: 'q5', readSymbol: 'b', nextState: 'q5', writeSymbol: 'b', move: 'L' },
      { fromState: 'q5', readSymbol: 'X', nextState: 'q0', writeSymbol: 'X', move: 'R' },
    ],
  },
  {
    id: 'tm-contains-001',
    name: 'L = {0,1}*001{0,1}*',
    languageLabel: '{ w ∈ {0, 1}* | 001 is a substring of w }',
    description:
      'Scans left-to-right tracking consecutive 0s (q0 → q1 → q2) and accepts upon seeing 1 immediately after 00.',
    syllabusSource: 'Practice · Substring recognition',
    states: ['q0', 'q1', 'q2', 'qf'],
    inputAlphabet: ['0', '1'],
    tapeAlphabet: ['0', '1', 'B'],
    blankSymbol: 'B',
    startState: 'q0',
    acceptStates: ['qf'],
    defaultInput: '10010',
    sampleInputs: [
      { label: '10010 (accept)', value: '10010', expected: 'accepted' },
      { label: '0101 (reject)', value: '0101', expected: 'rejected' },
    ],
    transitions: [
      { fromState: 'q0', readSymbol: '1', nextState: 'q0', writeSymbol: '1', move: 'R' },
      { fromState: 'q0', readSymbol: '0', nextState: 'q1', writeSymbol: '0', move: 'R' },
      { fromState: 'q1', readSymbol: '0', nextState: 'q2', writeSymbol: '0', move: 'R' },
      { fromState: 'q1', readSymbol: '1', nextState: 'q0', writeSymbol: '1', move: 'R' },
      { fromState: 'q2', readSymbol: '0', nextState: 'q2', writeSymbol: '0', move: 'R' },
      { fromState: 'q2', readSymbol: '1', nextState: 'qf', writeSymbol: '1', move: 'R' },
    ],
  },
];
