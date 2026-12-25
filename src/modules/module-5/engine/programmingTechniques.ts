import { runTuringMachine, type TMDefinition, type TMStepSnapshot } from './turingMachine';

export interface TechniqueDemo {
  id: 'finite-control' | 'marking-tape' | 'shifting-over' | 'multi-track';
  title: string;
  syllabusTag: string;
  conceptSummary: string;
  howItWorks: string[];
  machine: TMDefinition;
  /** Optional memory/track interpretation for each step */
  annotateStep: (step: TMStepSnapshot) => {
    memoryLabel: string;
    operationType: string;
  };
}

export const TECHNIQUE_DEMOS: TechniqueDemo[] = [
  {
    id: 'finite-control',
    title: '1. Storage in Finite Control',
    syllabusTag: 'Hopcroft 8.3.1 (State Transitions)',
    conceptSummary:
      'Instead of writing extra markers onto the tape, the TM state q encodes a finite piece of memory—here, remembering the very first symbol read while scanning to the end of the string.',
    howItWorks: [
      'State q0 reads the first symbol: branches to a_last_a if "a" or b_last_b if "b".',
      'While scanning right, the state remembers both the first symbol AND the most recent symbol seen.',
      'Upon reaching blank B, the machine accepts iff first symbol == last symbol.',
    ],
    machine: {
      id: 'tech-finite-control',
      name: 'First Symbol Equals Last Symbol',
      languageLabel: '{ w ∈ {a,b}+ | first(w) = last(w) }',
      description: 'Uses finite control states to remember the first and most recently scanned symbol.',
      syllabusSource: 'Hopcroft Sec. 8.3.1',
      states: ['q0', 'a_last_a', 'a_last_b', 'b_last_a', 'b_last_b', 'qf'],
      inputAlphabet: ['a', 'b'],
      tapeAlphabet: ['a', 'b', 'B'],
      blankSymbol: 'B',
      startState: 'q0',
      acceptStates: ['qf'],
      defaultInput: 'abba',
      sampleInputs: [
        { label: 'abba (starts & ends with a)', value: 'abba', expected: 'accepted' },
        { label: 'bab (starts & ends with b)', value: 'bab', expected: 'accepted' },
        { label: 'abb (mismatch)', value: 'abb', expected: 'rejected' },
      ],
      transitions: [
        { fromState: 'q0', readSymbol: 'a', nextState: 'a_last_a', writeSymbol: 'a', move: 'R' },
        { fromState: 'q0', readSymbol: 'b', nextState: 'b_last_b', writeSymbol: 'b', move: 'R' },
        { fromState: 'a_last_a', readSymbol: 'a', nextState: 'a_last_a', writeSymbol: 'a', move: 'R' },
        { fromState: 'a_last_a', readSymbol: 'b', nextState: 'a_last_b', writeSymbol: 'b', move: 'R' },
        { fromState: 'a_last_a', readSymbol: 'B', nextState: 'qf', writeSymbol: 'B', move: 'S' },
        { fromState: 'a_last_b', readSymbol: 'a', nextState: 'a_last_a', writeSymbol: 'a', move: 'R' },
        { fromState: 'a_last_b', readSymbol: 'b', nextState: 'a_last_b', writeSymbol: 'b', move: 'R' },
        { fromState: 'b_last_a', readSymbol: 'a', nextState: 'b_last_a', writeSymbol: 'a', move: 'R' },
        { fromState: 'b_last_a', readSymbol: 'b', nextState: 'b_last_b', writeSymbol: 'b', move: 'R' },
        { fromState: 'b_last_b', readSymbol: 'a', nextState: 'b_last_a', writeSymbol: 'a', move: 'R' },
        { fromState: 'b_last_b', readSymbol: 'b', nextState: 'b_last_b', writeSymbol: 'b', move: 'R' },
        { fromState: 'b_last_b', readSymbol: 'B', nextState: 'qf', writeSymbol: 'B', move: 'S' },
      ],
    },
    annotateStep: (step) => {
      const map: Record<string, string> = {
        q0: 'Memory: [first=?, last=?]',
        a_last_a: 'Memory: [first=a, last=a]',
        a_last_b: 'Memory: [first=a, last=b]',
        b_last_a: 'Memory: [first=b, last=a]',
        b_last_b: 'Memory: [first=b, last=b]',
        qf: 'Memory: Match verified → ACCEPT',
      };
      return {
        memoryLabel: map[step.state] ?? step.state,
        operationType: 'Finite-Control Memory Update',
      };
    },
  },
  {
    id: 'marking-tape',
    title: '2. Marking & Checking Off Symbols',
    syllabusTag: 'Hopcroft 8.3 (Manipulating Tape & Head)',
    conceptSummary:
      'Uses the tape itself as scratchpad memory by replacing processed symbols (0→X, 1→Y) so the machine can pair symbols in any order.',
    howItWorks: [
      'Scans left-to-right from q0 for the first unmarked 0 or 1.',
      'Marks it (0→X or 1→Y) and sweeps to find its opposite unmarked partner.',
      'Rewinds to the left boundary and repeats until only X and Y remain.',
    ],
    machine: {
      id: 'tech-marking-equal',
      name: 'Equal Number of 0s and 1s (Any Order)',
      languageLabel: '{ w ∈ {0,1}* | #₀(w) = #₁(w) }',
      description: 'Checks off pairs of 0 and 1 regardless of their order on the tape.',
      syllabusSource: 'Hopcroft Sec. 8.3 · Tape Marking Technique',
      states: ['q0', 'find_1', 'find_0', 'rewind', 'qf'],
      inputAlphabet: ['0', '1'],
      tapeAlphabet: ['0', '1', 'X', 'Y', 'B'],
      blankSymbol: 'B',
      startState: 'q0',
      acceptStates: ['qf'],
      defaultInput: '1001',
      sampleInputs: [
        { label: '1001 (2 zeros, 2 ones)', value: '1001', expected: 'accepted' },
        { label: '0110 (2 zeros, 2 ones)', value: '0110', expected: 'accepted' },
        { label: '101 (unequal)', value: '101', expected: 'rejected' },
      ],
      transitions: [
        // q0: skip marked cells; on 0 seek 1; on 1 seek 0; on B accept (all paired)
        { fromState: 'q0', readSymbol: 'X', nextState: 'q0', writeSymbol: 'X', move: 'R' },
        { fromState: 'q0', readSymbol: 'Y', nextState: 'q0', writeSymbol: 'Y', move: 'R' },
        { fromState: 'q0', readSymbol: '0', nextState: 'find_1', writeSymbol: 'X', move: 'R' },
        { fromState: 'q0', readSymbol: '1', nextState: 'find_0', writeSymbol: 'Y', move: 'R' },
        { fromState: 'q0', readSymbol: 'B', nextState: 'qf', writeSymbol: 'B', move: 'S' },
        // find_1: scan right for an unmarked 1 (q0 always picks leftmost unmarked symbol)
        { fromState: 'find_1', readSymbol: '0', nextState: 'find_1', writeSymbol: '0', move: 'R' },
        { fromState: 'find_1', readSymbol: 'X', nextState: 'find_1', writeSymbol: 'X', move: 'R' },
        { fromState: 'find_1', readSymbol: 'Y', nextState: 'find_1', writeSymbol: 'Y', move: 'R' },
        { fromState: 'find_1', readSymbol: '1', nextState: 'rewind', writeSymbol: 'Y', move: 'L' },
        // find_0: scan right for unmarked 0
        { fromState: 'find_0', readSymbol: '1', nextState: 'find_0', writeSymbol: '1', move: 'R' },
        { fromState: 'find_0', readSymbol: 'X', nextState: 'find_0', writeSymbol: 'X', move: 'R' },
        { fromState: 'find_0', readSymbol: 'Y', nextState: 'find_0', writeSymbol: 'Y', move: 'R' },
        { fromState: 'find_0', readSymbol: '0', nextState: 'rewind', writeSymbol: 'X', move: 'L' },
        // rewind all the way to left blank B, then step right into q0
        { fromState: 'rewind', readSymbol: '0', nextState: 'rewind', writeSymbol: '0', move: 'L' },
        { fromState: 'rewind', readSymbol: '1', nextState: 'rewind', writeSymbol: '1', move: 'L' },
        { fromState: 'rewind', readSymbol: 'X', nextState: 'rewind', writeSymbol: 'X', move: 'L' },
        { fromState: 'rewind', readSymbol: 'Y', nextState: 'rewind', writeSymbol: 'Y', move: 'L' },
        { fromState: 'rewind', readSymbol: 'B', nextState: 'q0', writeSymbol: 'B', move: 'R' },
      ],
    },
    annotateStep: (step) => {
      if (step.state === 'find_1') return { memoryLabel: 'Marked 0→X, scanning right for 1', operationType: 'Mark & Seek' };
      if (step.state === 'find_0') return { memoryLabel: 'Marked 1→Y, scanning right for 0', operationType: 'Mark & Seek' };
      if (step.state === 'rewind') return { memoryLabel: 'Pair matched; rewinding to left boundary', operationType: 'Rewind Sweep' };
      if (step.state === 'qf') return { memoryLabel: 'All symbols marked (X/Y) → ACCEPT', operationType: 'Accept' };
      return { memoryLabel: 'Scanning for next unmarked symbol', operationType: 'Scan' };
    },
  },
  {
    id: 'shifting-over',
    title: '3. Shifting Over (Insert Boundary Marker)',
    syllabusTag: 'Hopcroft 8.3.3 (Shifting Data)',
    conceptSummary:
      'Because TM cells cannot physically slide apart, inserting a symbol (#) at the front requires shifting every existing symbol right by one cell using the finite control as a 1-character carry buffer.',
    howItWorks: [
      'Reads the current symbol into finite control (carry_0 or carry_1) and writes # in cell 1.',
      'Steps right, swaps the carried symbol with the cell under the head, and repeats.',
      'Writes the final carried symbol into the trailing blank B and halts.',
    ],
    machine: {
      id: 'tech-shift-right',
      name: 'Shift String Right by 1 & Insert #',
      languageLabel: 'Transform w ↦ #w',
      description: 'Demonstrates the Shifting Over subroutine: shifts binary string right and inserts # at index 1.',
      syllabusSource: 'Hopcroft Sec. 8.3.3',
      states: ['q0', 'carry_0', 'carry_1', 'qf'],
      inputAlphabet: ['0', '1'],
      tapeAlphabet: ['0', '1', '#', 'B'],
      blankSymbol: 'B',
      startState: 'q0',
      acceptStates: ['qf'],
      defaultInput: '011',
      sampleInputs: [
        { label: '011 → #011', value: '011', expected: 'accepted' },
        { label: '1010 → #1010', value: '1010', expected: 'accepted' },
      ],
      transitions: [
        { fromState: 'q0', readSymbol: '0', nextState: 'carry_0', writeSymbol: '#', move: 'R' },
        { fromState: 'q0', readSymbol: '1', nextState: 'carry_1', writeSymbol: '#', move: 'R' },
        { fromState: 'q0', readSymbol: 'B', nextState: 'qf', writeSymbol: '#', move: 'S' },
        { fromState: 'carry_0', readSymbol: '0', nextState: 'carry_0', writeSymbol: '0', move: 'R' },
        { fromState: 'carry_0', readSymbol: '1', nextState: 'carry_1', writeSymbol: '0', move: 'R' },
        { fromState: 'carry_0', readSymbol: 'B', nextState: 'qf', writeSymbol: '0', move: 'S' },
        { fromState: 'carry_1', readSymbol: '0', nextState: 'carry_0', writeSymbol: '1', move: 'R' },
        { fromState: 'carry_1', readSymbol: '1', nextState: 'carry_1', writeSymbol: '1', move: 'R' },
        { fromState: 'carry_1', readSymbol: 'B', nextState: 'qf', writeSymbol: '1', move: 'S' },
      ],
    },
    annotateStep: (step) => {
      if (step.state === 'carry_0') return { memoryLabel: 'Buffer carries "0" to next cell right', operationType: 'Shift & Carry' };
      if (step.state === 'carry_1') return { memoryLabel: 'Buffer carries "1" to next cell right', operationType: 'Shift & Carry' };
      if (step.state === 'qf') return { memoryLabel: 'Shift complete; marker # inserted', operationType: 'Done' };
      return { memoryLabel: 'Starting shift-over at first cell', operationType: 'Init' };
    },
  },
  {
    id: 'multi-track',
    title: '4. Multiple Tracks (Sub-Track Encoding)',
    syllabusTag: 'Hopcroft 8.3.2',
    conceptSummary:
      'A single tape can simulate k parallel tracks by viewing each cell symbol as a k-tuple (track1, track2). Here Track 1 stores a binary number and Track 2 marks processed/carry bits.',
    howItWorks: [
      'Scans right to the end of the binary input while marking Track 2 with "*" (visited).',
      'Adds +1 from LSB to MSB using Track 2 to record carry propagation ("c").',
      'Demonstrates that multiple tracks add convenience without increasing computational power.',
    ],
    machine: {
      id: 'tech-multi-track-inc',
      name: '2-Track Binary Increment (+1)',
      languageLabel: 'n ↦ n + 1 in binary',
      description: 'Encodes Track 1 (bits) and Track 2 (scan/carry flags) in paired tape symbols.',
      syllabusSource: 'Hopcroft Sec. 8.3.2',
      states: ['scan_r', 'add_1', 'done_left', 'qf'],
      inputAlphabet: ['0', '1'],
      tapeAlphabet: ['0', '1', '0*', '1*', '0c', '1c', 'B'],
      blankSymbol: 'B',
      startState: 'scan_r',
      acceptStates: ['qf'],
      defaultInput: '1011',
      sampleInputs: [
        { label: '1011 (11 → 12)', value: '1011', expected: 'accepted' },
        { label: '111 (7 → 8)', value: '111', expected: 'accepted' },
        { label: '100 (4 → 5)', value: '100', expected: 'accepted' },
      ],
      transitions: [
        { fromState: 'scan_r', readSymbol: '0', nextState: 'scan_r', writeSymbol: '0*', move: 'R' },
        { fromState: 'scan_r', readSymbol: '1', nextState: 'scan_r', writeSymbol: '1*', move: 'R' },
        { fromState: 'scan_r', readSymbol: 'B', nextState: 'add_1', writeSymbol: 'B', move: 'L' },
        { fromState: 'add_1', readSymbol: '0*', nextState: 'done_left', writeSymbol: '1*', move: 'L' },
        { fromState: 'add_1', readSymbol: '1*', nextState: 'add_1', writeSymbol: '0c', move: 'L' },
        { fromState: 'add_1', readSymbol: 'B', nextState: 'qf', writeSymbol: '1c', move: 'S' },
        { fromState: 'done_left', readSymbol: '0*', nextState: 'done_left', writeSymbol: '0*', move: 'L' },
        { fromState: 'done_left', readSymbol: '1*', nextState: 'done_left', writeSymbol: '1*', move: 'L' },
        { fromState: 'done_left', readSymbol: 'B', nextState: 'qf', writeSymbol: 'B', move: 'R' },
      ],
    },
    annotateStep: (step) => {
      if (step.state === 'scan_r') return { memoryLabel: 'Track 2 marking visited cells (*)', operationType: 'Forward Scan' };
      if (step.state === 'add_1') return { memoryLabel: 'Track 2 recording carry bits (c)', operationType: 'Carry Propagation' };
      if (step.state === 'done_left') return { memoryLabel: 'No more carry; returning to MSB', operationType: 'Rewind' };
      return { memoryLabel: 'Increment finished on Track 1', operationType: 'Complete' };
    },
  },
];

export function runTechniqueDemo(demo: TechniqueDemo, input: string) {
  const result = runTuringMachine(demo.machine, input);
  return {
    ...result,
    annotations: result.steps.map((s) => demo.annotateStep(s)),
  };
}
