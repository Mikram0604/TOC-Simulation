import { EPSILON, type Automaton } from '../automaton';
import type { AutomatonPreset } from '../components';
import { automatonToDraft } from '../engine';

const DFA_ENDS_A: Automaton = {
  id: 'dfa-ends-a',
  name: 'Ends with a over {a, b}',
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

const DFA_CONTAINS_01: Automaton = {
  id: 'dfa-contains-01',
  name: 'Contains substring 01 over {0, 1}',
  kind: 'DFA',
  states: ['q0', 'q1', 'q2'],
  alphabet: ['0', '1'],
  start: 'q0',
  finals: ['q2'],
  transitions: [
    { from: 'q0', symbol: '0', to: ['q1'] },
    { from: 'q0', symbol: '1', to: ['q0'] },
    { from: 'q1', symbol: '0', to: ['q1'] },
    { from: 'q1', symbol: '1', to: ['q2'] },
    { from: 'q2', symbol: '0', to: ['q2'] },
    { from: 'q2', symbol: '1', to: ['q2'] },
  ],
};

const DFA_EVEN_A_ODD_B: Automaton = {
  id: 'dfa-even-a-odd-b',
  name: 'Even number of a and odd number of b',
  kind: 'DFA',
  states: ['q0', 'q1', 'q2', 'q3'],
  alphabet: ['a', 'b'],
  start: 'q0',
  finals: ['q1'],
  transitions: [
    { from: 'q0', symbol: 'a', to: ['q2'] },
    { from: 'q0', symbol: 'b', to: ['q1'] },
    { from: 'q1', symbol: 'a', to: ['q3'] },
    { from: 'q1', symbol: 'b', to: ['q0'] },
    { from: 'q2', symbol: 'a', to: ['q0'] },
    { from: 'q2', symbol: 'b', to: ['q3'] },
    { from: 'q3', symbol: 'a', to: ['q1'] },
    { from: 'q3', symbol: 'b', to: ['q2'] },
  ],
};

const DFA_DIV_3: Automaton = {
  id: 'dfa-div-3',
  name: 'Binary numbers divisible by 3',
  kind: 'DFA',
  states: ['q0', 'q1', 'q2'],
  alphabet: ['0', '1'],
  start: 'q0',
  finals: ['q0'],
  transitions: [
    { from: 'q0', symbol: '0', to: ['q0'] },
    { from: 'q0', symbol: '1', to: ['q1'] },
    { from: 'q1', symbol: '0', to: ['q2'] },
    { from: 'q1', symbol: '1', to: ['q0'] },
    { from: 'q2', symbol: '0', to: ['q1'] },
    { from: 'q2', symbol: '1', to: ['q2'] },
  ],
};

export const DFA_PRESETS: AutomatonPreset[] = [
  {
    id: 'dfa-contains-01',
    label: 'Contains 01 anywhere',
    draft: automatonToDraft(DFA_CONTAINS_01),
    sampleInputs: [
      { value: '0011', expected: 'ACCEPT' },
      { value: '10', expected: 'REJECT' },
      { value: '11101', expected: 'ACCEPT' },
      { value: '', label: 'ε', expected: 'REJECT' },
    ],
  },
  {
    id: 'dfa-ends-a',
    label: 'Ends with a',
    draft: automatonToDraft(DFA_ENDS_A),
    sampleInputs: [
      { value: 'aba', expected: 'ACCEPT' },
      { value: 'abb', expected: 'REJECT' },
      { value: 'a', expected: 'ACCEPT' },
    ],
  },
  {
    id: 'dfa-even-a-odd-b',
    label: "Even a's and odd b's ({a,b})",
    draft: automatonToDraft(DFA_EVEN_A_ODD_B),
    sampleInputs: [
      { value: 'aab', expected: 'ACCEPT' },
      { value: 'ab', expected: 'REJECT' },
      { value: 'b', expected: 'ACCEPT' },
    ],
  },
  {
    id: 'dfa-div-3',
    label: 'Binary divisible by 3 ({0,1})',
    draft: automatonToDraft(DFA_DIV_3),
    sampleInputs: [
      { value: '01001', expected: 'ACCEPT' },
      { value: '0010', expected: 'REJECT' },
      { value: '110', expected: 'ACCEPT' },
    ],
  },
];

const NFA_ENDS_01: Automaton = {
  id: 'nfa-ends-01',
  name: 'Ends with 01',
  kind: 'NFA',
  states: ['q0', 'q1', 'q2'],
  alphabet: ['0', '1'],
  start: 'q0',
  finals: ['q2'],
  transitions: [
    { from: 'q0', symbol: '0', to: ['q0', 'q1'] },
    { from: 'q0', symbol: '1', to: ['q0'] },
    { from: 'q1', symbol: '1', to: ['q2'] },
  ],
};

const NFA_JAN_2025: Automaton = {
  id: 'nfa-jan-2025',
  name: 'JAN 2025 NFA (P, Q, R, S)',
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

const NFA_SECOND_FROM_END_1: Automaton = {
  id: 'nfa-2nd-from-end',
  name: '2nd symbol from end is 1',
  kind: 'NFA',
  states: ['q0', 'q1', 'q2'],
  alphabet: ['0', '1'],
  start: 'q0',
  finals: ['q2'],
  transitions: [
    { from: 'q0', symbol: '0', to: ['q0'] },
    { from: 'q0', symbol: '1', to: ['q0', 'q1'] },
    { from: 'q1', symbol: '0', to: ['q2'] },
    { from: 'q1', symbol: '1', to: ['q2'] },
  ],
};

export const NFA_PRESETS: AutomatonPreset[] = [
  {
    id: 'nfa-ends-01',
    label: 'Ends with 01',
    draft: automatonToDraft(NFA_ENDS_01),
    sampleInputs: [
      { value: '1001', expected: 'ACCEPT' },
      { value: '010', expected: 'REJECT' },
      { value: '01', expected: 'ACCEPT' },
    ],
  },
  {
    id: 'nfa-2nd-from-end',
    label: 'Second symbol from the right is 1',
    draft: automatonToDraft(NFA_SECOND_FROM_END_1),
    sampleInputs: [
      { value: '010', expected: 'ACCEPT' },
      { value: '101', expected: 'REJECT' },
      { value: '11', expected: 'ACCEPT' },
    ],
  },
  {
    id: 'nfa-jan-2025',
    label: 'JAN 2025 PYQ NFA (P,Q,R,S)',
    draft: automatonToDraft(NFA_JAN_2025),
    sampleInputs: [
      { value: '010', expected: 'ACCEPT' },
      { value: '0011', expected: 'REJECT' },
      { value: '1000', expected: 'ACCEPT' },
    ],
  },
];

const ENFA_OPT_A_AA_BSTAR: Automaton = {
  id: 'enfa-opt-a-aa-bstar',
  name: 'Optional a, then aa, then b*',
  kind: 'ENFA',
  states: ['q0', 'q1', 'q2', 'q3'],
  alphabet: ['a', 'b'],
  start: 'q0',
  finals: ['q3'],
  transitions: [
    { from: 'q0', symbol: EPSILON, to: ['q1'] },
    { from: 'q0', symbol: 'a', to: ['q1'] },
    { from: 'q1', symbol: 'a', to: ['q2'] },
    { from: 'q2', symbol: 'a', to: ['q3'] },
    { from: 'q3', symbol: 'b', to: ['q3'] },
  ],
};

const ENFA_PQR_NOTES: Automaton = {
  id: 'enfa-pqr-notes',
  name: 'Notes Ex 32 ε-NFA over {a,b,c}',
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

const ENFA_ZERO_ONE_TWO: Automaton = {
  id: 'enfa-0star-1star-2star',
  name: '0*1*2* with ε-transitions',
  kind: 'ENFA',
  states: ['q0', 'q1', 'q2'],
  alphabet: ['0', '1', '2'],
  start: 'q0',
  finals: ['q2'],
  transitions: [
    { from: 'q0', symbol: '0', to: ['q0'] },
    { from: 'q0', symbol: EPSILON, to: ['q1'] },
    { from: 'q1', symbol: '1', to: ['q1'] },
    { from: 'q1', symbol: EPSILON, to: ['q2'] },
    { from: 'q2', symbol: '2', to: ['q2'] },
  ],
};

export const ENFA_PRESETS: AutomatonPreset[] = [
  {
    id: 'enfa-0star-1star-2star',
    label: '0s, then 1s, then 2s (any group can be empty)',
    draft: automatonToDraft(ENFA_ZERO_ONE_TWO),
    sampleInputs: [
      { value: '00112', expected: 'ACCEPT' },
      { value: '', label: 'ε', expected: 'ACCEPT' },
      { value: '0120', expected: 'REJECT' },
    ],
  },
  {
    id: 'enfa-opt-a-aa-bstar',
    label: 'Two or three a’s, then any number of b’s',
    draft: automatonToDraft(ENFA_OPT_A_AA_BSTAR),
    sampleInputs: [
      { value: 'aa', expected: 'ACCEPT' },
      { value: 'aaab', expected: 'ACCEPT' },
      { value: 'a', expected: 'REJECT' },
      { value: '', label: 'ε', expected: 'REJECT' },
    ],
  },
  {
    id: 'enfa-pqr-notes',
    label: 'Notes Ex 32: P, Q, R ({a,b,c})',
    draft: automatonToDraft(ENFA_PQR_NOTES),
    sampleInputs: [
      { value: 'c', expected: 'ACCEPT' },
      { value: 'bb', expected: 'ACCEPT' },
      { value: 'a', expected: 'REJECT' },
    ],
  },
];

export const CONVERSION_PRESETS: AutomatonPreset[] = [
  ...NFA_PRESETS,
  ...ENFA_PRESETS.filter((p) => p.id === 'enfa-pqr-notes' || p.id === 'enfa-opt-a-aa-bstar'),
];

const MIN_EX33: Automaton = {
  id: 'min-ex33',
  name: 'Notes Ex 33 (6 states → 4 states)',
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

const MIN_EX35: Automaton = {
  id: 'min-ex35',
  name: 'Notes Ex 35 (Table-filling & Partition, 6 → 4)',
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

const MIN_EX34: Automaton = {
  id: 'min-ex34',
  name: 'Notes Ex 34 (q1..q6 → 4 states)',
  kind: 'DFA',
  states: ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'],
  alphabet: ['a', 'b'],
  start: 'q1',
  finals: ['q1', 'q3'],
  transitions: [
    { from: 'q1', symbol: 'a', to: ['q2'] },
    { from: 'q1', symbol: 'b', to: ['q4'] },
    { from: 'q2', symbol: 'a', to: ['q3'] },
    { from: 'q2', symbol: 'b', to: ['q5'] },
    { from: 'q3', symbol: 'a', to: ['q2'] },
    { from: 'q3', symbol: 'b', to: ['q6'] },
    { from: 'q4', symbol: 'a', to: ['q5'] },
    { from: 'q4', symbol: 'b', to: ['q1'] },
    { from: 'q5', symbol: 'a', to: ['q6'] },
    { from: 'q5', symbol: 'b', to: ['q2'] },
    { from: 'q6', symbol: 'a', to: ['q5'] },
    { from: 'q6', symbol: 'b', to: ['q3'] },
  ],
};

export const MINIMIZATION_PRESETS: AutomatonPreset[] = [
  {
    id: 'min-ex33',
    label: 'Notes Ex 33 (States 1..6 → 4)',
    draft: automatonToDraft(MIN_EX33),
    sampleInputs: [
      { value: 'a', expected: 'ACCEPT' },
      { value: 'ab', expected: 'REJECT' },
      { value: 'aab', expected: 'ACCEPT' },
    ],
  },
  {
    id: 'min-ex35',
    label: 'Notes Ex 35 (q0..q5 → 4)',
    draft: automatonToDraft(MIN_EX35),
    sampleInputs: [
      { value: '0', expected: 'ACCEPT' },
      { value: '01', expected: 'REJECT' },
      { value: '010', expected: 'ACCEPT' },
    ],
  },
  {
    id: 'min-ex34',
    label: 'Notes Ex 34 (q1..q6 → 4)',
    draft: automatonToDraft(MIN_EX34),
    sampleInputs: [
      { value: '', label: 'ε', expected: 'ACCEPT' },
      { value: 'aa', expected: 'ACCEPT' },
      { value: 'a', expected: 'REJECT' },
    ],
  },
];

export const STRUCTURE_MACHINES: Automaton[] = [
  DFA_CONTAINS_01,
  DFA_ENDS_A,
  DFA_DIV_3,
];
