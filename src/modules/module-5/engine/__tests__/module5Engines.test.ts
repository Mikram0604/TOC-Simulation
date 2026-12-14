import { describe, expect, it } from 'vitest';
import { runLBAanbncn, runNTMContainsAba, runTwoTape0n1n } from '../extensions';
import { runTechniqueDemo, TECHNIQUE_DEMOS } from '../programmingTechniques';
import { runTuringMachine, TM_PRESETS, type TMDefinition } from '../turingMachine';
import { boundedSearchPCP, evaluatePCPSequence, PCP_PRESETS } from '../undecidability';

describe('Module 5 — Basic Turing Machine Engine', () => {
  it('accepts and rejects L = {0^n 1^n | n >= 1} accurately including empty input', () => {
    const tm = TM_PRESETS.find((m) => m.id === 'tm-0n1n')!;
    expect(runTuringMachine(tm, '01').outcome).toBe('accepted');
    expect(runTuringMachine(tm, '0011').outcome).toBe('accepted');
    expect(runTuringMachine(tm, '000111').outcome).toBe('accepted');

    expect(runTuringMachine(tm, '').outcome).toBe('rejected');
    expect(runTuringMachine(tm, '0').outcome).toBe('rejected');
    expect(runTuringMachine(tm, '001').outcome).toBe('rejected');
    expect(runTuringMachine(tm, '011').outcome).toBe('rejected');
    expect(runTuringMachine(tm, '10').outcome).toBe('rejected');
    expect(runTuringMachine(tm, '0101').outcome).toBe('rejected');
  });

  it('accepts and rejects L = {a^n b^n | n >= 1}', () => {
    const tm = TM_PRESETS.find((m) => m.id === 'tm-anbn')!;
    expect(runTuringMachine(tm, 'ab').outcome).toBe('accepted');
    expect(runTuringMachine(tm, 'aabb').outcome).toBe('accepted');
    expect(runTuringMachine(tm, 'aab').outcome).toBe('rejected');
    expect(runTuringMachine(tm, 'abab').outcome).toBe('rejected');
    expect(runTuringMachine(tm, '').outcome).toBe('rejected');
  });

  it('accepts and rejects L = {0^n 1^n 2^n | n >= 1}', () => {
    const tm = TM_PRESETS.find((m) => m.id === 'tm-0n1n2n')!;
    expect(runTuringMachine(tm, '012').outcome).toBe('accepted');
    expect(runTuringMachine(tm, '000111222').outcome).toBe('accepted');
    expect(runTuringMachine(tm, '00112').outcome).toBe('rejected');
    expect(runTuringMachine(tm, '0122').outcome).toBe('rejected');
    expect(runTuringMachine(tm, '').outcome).toBe('rejected');
  });

  it('accepts and rejects L = {a^n b^n c^n | n >= 1}', () => {
    const tm = TM_PRESETS.find((m) => m.id === 'tm-anbncn')!;
    expect(runTuringMachine(tm, 'abc').outcome).toBe('accepted');
    expect(runTuringMachine(tm, 'aabbcc').outcome).toBe('accepted');
    expect(runTuringMachine(tm, 'aabcc').outcome).toBe('rejected');
    expect(runTuringMachine(tm, 'acb').outcome).toBe('rejected');
    expect(runTuringMachine(tm, '').outcome).toBe('rejected');
  });

  it('accepts and rejects Palindromes over {a, b}', () => {
    const tm = TM_PRESETS.find((m) => m.id === 'tm-palindrome')!;
    expect(runTuringMachine(tm, '').outcome).toBe('accepted');
    expect(runTuringMachine(tm, 'a').outcome).toBe('accepted');
    expect(runTuringMachine(tm, 'aba').outcome).toBe('accepted');
    expect(runTuringMachine(tm, 'abba').outcome).toBe('accepted');
    expect(runTuringMachine(tm, 'aabbaa').outcome).toBe('accepted');
    expect(runTuringMachine(tm, 'ab').outcome).toBe('rejected');
    expect(runTuringMachine(tm, 'abab').outcome).toBe('rejected');
  });

  it('uses qf as accept state in every preset and defaults tm-0n1n2n to 000111222', () => {
    for (const preset of TM_PRESETS) {
      expect(preset.acceptStates).toEqual(['qf']);
      expect(preset.states).toContain('qf');
    }
    const tm012 = TM_PRESETS.find((m) => m.id === 'tm-0n1n2n')!;
    expect(tm012.defaultInput).toBe('000111222');
    expect(tm012.sampleInputs[0].value).toBe('000111222');
  });

  it('reports error on invalid alphabet symbols and stops infinite loops at step limit', () => {
    const tm = TM_PRESETS.find((m) => m.id === 'tm-0n1n')!;
    const invalid = runTuringMachine(tm, '01a');
    expect(invalid.outcome).toBe('error');
    expect(invalid.errorMessage).toContain('"a"');

    const loopingTM: TMDefinition = {
      id: 'loop',
      name: 'Loop',
      languageLabel: 'loop',
      description: 'Infinite right loop',
      syllabusSource: 'test',
      states: ['q0', 'qf'],
      inputAlphabet: ['0'],
      tapeAlphabet: ['0', 'B'],
      blankSymbol: 'B',
      startState: 'q0',
      acceptStates: ['qf'],
      defaultInput: '0',
      sampleInputs: [],
      transitions: [
        { fromState: 'q0', readSymbol: '0', nextState: 'q0', writeSymbol: '0', move: 'R' },
        { fromState: 'q0', readSymbol: 'B', nextState: 'q0', writeSymbol: 'B', move: 'R' },
      ],
    };
    const loopRes = runTuringMachine(loopingTM, '0', 50);
    expect(loopRes.outcome).toBe('step_limit');
    expect(loopRes.steps.length).toBe(51);
  });
});

describe('Module 5 — Programming Techniques Engines', () => {
  it('executes all four programming technique demonstrations correctly', () => {
    const fc = TECHNIQUE_DEMOS.find((d) => d.id === 'finite-control')!;
    expect(runTechniqueDemo(fc, 'abba').outcome).toBe('accepted');
    expect(runTechniqueDemo(fc, 'abb').outcome).toBe('rejected');

    const mark = TECHNIQUE_DEMOS.find((d) => d.id === 'marking-tape')!;
    expect(runTechniqueDemo(mark, '1001').outcome).toBe('accepted');
    expect(runTechniqueDemo(mark, '101').outcome).toBe('rejected');

    const shift = TECHNIQUE_DEMOS.find((d) => d.id === 'shifting-over')!;
    const shiftRes = runTechniqueDemo(shift, '011');
    expect(shiftRes.outcome).toBe('accepted');
    const finalTape = shiftRes.steps[shiftRes.steps.length - 1].tape.join('');
    expect(finalTape).toContain('#011');

    const track = TECHNIQUE_DEMOS.find((d) => d.id === 'multi-track')!;
    expect(runTechniqueDemo(track, '1011').outcome).toBe('accepted');
  });
});

describe('Module 5 — TM Extensions (Multi-Tape, NTM, LBA)', () => {
  it('runs 2-tape 0^n1^n faster than 1-tape 0^n1^n', () => {
    const res = runTwoTape0n1n('000111');
    expect(res.outcome).toBe('accepted');
    expect(res.steps.length - 1).toBeLessThan(res.singleTapeStepsCount);
    expect(runTwoTape0n1n('00111').outcome).toBe('rejected');
  });

  it('explores NTM computation tree for substring "aba" and reports step_limit when capped', () => {
    expect(runNTMContainsAba('aababa').outcome).toBe('accepted');
    expect(runNTMContainsAba('aabbb').outcome).toBe('rejected');
    expect(runNTMContainsAba('').outcome).toBe('rejected');
    expect(runNTMContainsAba('a'.repeat(28) + 'ba', 15).outcome).toBe('step_limit');
  });

  it('enforces 30-character limit across Multi-Tape, NTM, and LBA engines', () => {
    expect(runTwoTape0n1n('0'.repeat(31)).outcome).toBe('error');
    expect(runNTMContainsAba('a'.repeat(31)).outcome).toBe('error');
    expect(runLBAanbncn('a'.repeat(31)).outcome).toBe('error');
  });

  it('runs bounded LBA for a^n b^n c^n strictly within n+2 cells and logs previous state', () => {
    const abc = runLBAanbncn('abc');
    expect(abc.outcome).toBe('accepted');
    expect(abc.steps[1].explanation).toContain('δ(q0, a)');

    const ok = runLBAanbncn('aabbcc');
    expect(ok.outcome).toBe('accepted');
    expect(ok.tapeLength).toBe(8); // ¢ + 6 + $
    expect(runLBAanbncn('aabcc').outcome).toBe('rejected');
  });
});

describe('Module 5 — Post Correspondence Problem (PCP) Engine', () => {
  it('verifies exact syllabus note solutions and detects non-matching sequences', () => {
    // Photo 1 Example: 1,2,1,3
    const ex1 = PCP_PRESETS.find((p) => p.id === 'pcp-notes-ex1')!;
    expect(evaluatePCPSequence(ex1.dominoes, [1, 2, 1, 3]).isMatch).toBe(true);

    // Photo 1 Q1: 2,1,1,3
    const q1 = PCP_PRESETS.find((p) => p.id === 'pcp-notes-q1')!;
    expect(evaluatePCPSequence(q1.dominoes, [2, 1, 1, 3]).isMatch).toBe(true);

    // Photo 1 Q2: 2,1,3
    const q2 = PCP_PRESETS.find((p) => p.id === 'pcp-notes-q2')!;
    expect(evaluatePCPSequence(q2.dominoes, [2, 1, 3]).isMatch).toBe(true);

    // Photo 1 Q3: 2,1,3,4
    const q3 = PCP_PRESETS.find((p) => p.id === 'pcp-notes-q3')!;
    expect(evaluatePCPSequence(q3.dominoes, [2, 1, 3, 4]).isMatch).toBe(true);

    // Photo 1 Q4: Actually solved by 7-step sequence [1, 3, 1, 1, 3, 2, 2]!
    const q4 = PCP_PRESETS.find((p) => p.id === 'pcp-notes-q4')!;
    const q4Search = boundedSearchPCP(q4.dominoes, 10, 4000);
    expect(q4Search.found).toBe(true);
    expect(evaluatePCPSequence(q4.dominoes, q4Search.sequence!).isMatch).toBe(true);

    // Photo 2 Q5: Genuinely has no solution
    const q5 = PCP_PRESETS.find((p) => p.id === 'pcp-notes-q5')!;
    expect(boundedSearchPCP(q5.dominoes, 10, 4000).found).toBe(false);

    // Bounded search finds Q2 solution automatically
    expect(boundedSearchPCP(q2.dominoes, 6, 2000).found).toBe(true);
  });
});
