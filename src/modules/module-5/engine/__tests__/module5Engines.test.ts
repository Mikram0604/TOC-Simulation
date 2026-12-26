import { describe, expect, it } from 'vitest';
import { buildHashUrl, parseHashRoute } from '@/app/router';
import {
  EXP1_QUESTION_BANK,
  EXP2_QUESTION_BANK,
  EXP3_QUESTION_BANK,
} from '../../data/questionBank';
import { runLBAanbncn, runNTMContainsAba, runTwoTape0n1n } from '../extensions';
import { MAX_INPUT_LENGTH, runTuringMachine, TM_PRESETS, type TMDefinition } from '../turingMachine';
import {
  boundedSearchPCP,
  buildPCPWalkthrough,
  evaluatePCPSequence,
  LANGUAGE_CLASSIFICATIONS,
  PCP_PRESETS,
} from '../undecidability';

import { module5 } from '../../index';
import { getExperimentById } from '@/app/ModuleRegistry';

describe('Module 5 — revised syllabus', () => {
  it('registers exactly three numbered experiments and resolves each route', () => {
    expect(module5.experiments.map(exp => exp.number)).toEqual([1, 2, 3]);
    for (const exp of module5.experiments) {
      const route = { kind: 'experiment', moduleId: module5.id, experimentId: exp.id } as const;
      expect(parseHashRoute(buildHashUrl(route))).toEqual(route);
      expect(getExperimentById(module5.id, exp.id)?.experiment).toBe(exp);
    }
  });

  it('replays every worked TM trace and validates sample verdicts and transitions', () => {
    for (const preset of TM_PRESETS) {
      const question = EXP1_QUESTION_BANK.flatMap(group => group.questions)
        .find(q => q.launchConfig?.presetId === preset.id)!;
      const run = runTuringMachine(preset, question.launchConfig!.input!);
      expect(run.outcome).toBe('accepted');
      expect(question.diagramOrTable).toContain(run.steps.map(s => s.instantaneousDescription).join(' ⊢ '));
      const keys = preset.transitions.map(t => [t.fromState, t.readSymbol].join(':'));
      expect(new Set(keys).size).toBe(keys.length);
      for (const sample of preset.sampleInputs) {
        const result = runTuringMachine(preset, sample.value);
        expect(result.outcome).toBe(sample.expected);
        result.steps.slice(1).forEach((step, index) => {
          const before = result.steps[index];
          const rule = step.appliedTransition!;
          expect(rule.fromState).toBe(before.state);
          expect(rule.readSymbol).toBe(before.tape[before.headIndex]);
          expect(step.tape[before.headIndex]).toBe(rule.writeSymbol);
          expect(step.state).toBe(rule.nextState);
          expect(step.headIndex).toBe(before.headIndex + { L: -1, S: 0, R: 1 }[rule.move]);
        });
      }
    }
  });

  it('treats whitespace as invalid and limits input before building the history', () => {
    expect(runTuringMachine(TM_PRESETS[0], ' 01').outcome).toBe('error');
    expect(runTuringMachine(TM_PRESETS[0], '0'.repeat(MAX_INPUT_LENGTH + 1)).steps).toHaveLength(0);
    expect(runTuringMachine(TM_PRESETS[0], '0'.repeat(40) + '1'.repeat(40)).outcome).toBe('step_limit');
  });

  it('keeps the last snapshot consistent with a capped extension run', () => {
    for (const result of [runTwoTape0n1n('0011', 1), runLBAanbncn('abc', 1)]) {
      expect(result.outcome).toBe('step_limit');
      expect(result.steps.at(-1)?.outcome).toBe('step_limit');
      expect(result.steps.at(-1)?.explanation).toContain('unknown');
    }
  });

  it('checks both strings and the stated verdict of every PCP demo', () => {
    for (const preset of PCP_PRESETS) {
      const question = EXP3_QUESTION_BANK.flatMap(group => group.questions)
        .find(q => q.launchConfig?.presetId === preset.id)!;
      expect(question.launchConfig?.sequence).toEqual(preset.demoSequence);
      const end = buildPCPWalkthrough(preset.dominoes, preset.demoSequence).at(-1)!;
      expect(end.isMatch).toBe(preset.hasKnownSolution);
      expect(question.solutionSteps.join(' ')).toContain(end.topString);
      expect(question.solutionSteps.join(' ')).toContain(end.bottomString);
      if (!preset.hasKnownSolution) {
        expect(preset.dominoes.every(d => d.top.length > d.bottom.length)).toBe(true);
      }
    }
  });

  it('rejects missing indices and never counts an empty sequence or exceeds a zero depth bound', () => {
    const tiles = [{ index: 1, top: 'x', bottom: 'x' }];
    expect(() => evaluatePCPSequence(tiles, [1, 2])).toThrow(RangeError);
    expect(evaluatePCPSequence(tiles, []).isMatch).toBe(false);
    expect(boundedSearchPCP(tiles, 0).found).toBe(false);
    expect(boundedSearchPCP(tiles, 1, 1).sequence).toEqual([1]);
  });
});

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

  it('accepts and rejects L = {a^n b^n c^n | n >= 0}', () => {
    const tm = TM_PRESETS.find((m) => m.id === 'tm-anbncn-ge0')!;
    expect(runTuringMachine(tm, '').outcome).toBe('accepted');
    expect(runTuringMachine(tm, 'abc').outcome).toBe('accepted');
    expect(runTuringMachine(tm, 'aabbcc').outcome).toBe('accepted');
    expect(runTuringMachine(tm, 'aabbc').outcome).toBe('rejected');
  });

  it('accepts and rejects Strings over {0,1} containing 001', () => {
    const tm = TM_PRESETS.find((m) => m.id === 'tm-contains-001')!;
    expect(runTuringMachine(tm, '10010').outcome).toBe('accepted');
    expect(runTuringMachine(tm, '001').outcome).toBe('accepted');
    expect(runTuringMachine(tm, '0101').outcome).toBe('rejected');
    expect(runTuringMachine(tm, '').outcome).toBe('rejected');
  });

  it('falls back to dashboard on malformed URI hash in router', () => {
    expect(parseHashRoute('#/module-5/%E0%A4%A')).toEqual({ kind: 'dashboard' });
    expect(parseHashRoute('#/module-5/exp-1-turing-machine')).toEqual({
      kind: 'experiment',
      moduleId: 'module-5',
      experimentId: 'exp-1-turing-machine',
    });
  });

  it('marks both ends like the class trace and recognizes exactly the short palindromes', () => {
    const tm = TM_PRESETS.find(preset => preset.id === 'tm-palindrome')!;
    const { steps } = runTuringMachine(tm, 'abbbba');
    expect(steps.at(-1)?.tape.join('')).toBe('BXXXXXXB');
    const passes = steps.filter(step => step.state === 'q0').map(step => step.tape.join(''));
    expect(passes).toEqual(['BabbbbaB', 'BXbbbbXB', 'BXXbbXXB', 'BXXXXXXB']);
    for (let i = 1; i < 1024; i++) {
      const word = i.toString(2).slice(1).replaceAll('0', 'a').replaceAll('1', 'b');
      const palindrome = word === [...word].reverse().join('');
      expect(runTuringMachine(tm, word).outcome).toBe(palindrome ? 'accepted' : 'rejected');
    }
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

  it('builds step-by-step PCP walkthroughs accurately for matching and non-matching sequences', () => {
    const ex1 = PCP_PRESETS.find((p) => p.id === 'pcp-notes-ex1')!;
    const steps = buildPCPWalkthrough(ex1.dominoes, [1, 2, 1, 3]);
    expect(steps).toHaveLength(5);
    expect(steps[0].topString).toBe('');
    expect(steps[1].selectedDominoIndex).toBe(1);
    expect(steps[1].topString).toBe('aa');
    expect(steps[1].bottomString).toBe('aab');
    expect(steps[1].commonPrefixLength).toBe(2);
    expect(steps[1].isValidPrefix).toBe(true);
    expect(steps[4].topString).toBe('aabbaaabb');
    expect(steps[4].bottomString).toBe('aabbaaabb');
    expect(steps[4].isMatch).toBe(true);

    const q5 = PCP_PRESETS.find((p) => p.id === 'pcp-notes-q5')!;
    const failSteps = buildPCPWalkthrough(q5.dominoes, [2, 1, 3, 2]);
    const finalStep = failSteps[failSteps.length - 1];
    expect(finalStep.topString).toBe('bababbbaaabab');
    expect(finalStep.bottomString).toBe('babbabba');
    expect(finalStep.isMatch).toBe(false);
    expect(finalStep.isValidPrefix).toBe(false);
    expect(finalStep.firstMismatchIndex).toBe(3);
  });

  it('validates Question Bank entries reference valid presets, unique IDs, and no removed topics', () => {
    const allGroups = [
      ...EXP1_QUESTION_BANK,
      ...EXP2_QUESTION_BANK,
      ...EXP3_QUESTION_BANK,
    ];
    const allIds = allGroups.flatMap((g) => g.questions.map((q) => q.id));
    expect(new Set(allIds).size).toBe(allIds.length);

    const tmIds = new Set(TM_PRESETS.map((p) => p.id));
    for (const q of EXP1_QUESTION_BANK.flatMap((g) => g.questions)) {
      if (q.launchConfig?.presetId) {
        expect(tmIds.has(q.launchConfig.presetId)).toBe(true);
      }
    }

    const pcpIds = new Set(PCP_PRESETS.map((p) => p.id));
    for (const q of EXP3_QUESTION_BANK.flatMap((g) => g.questions)) {
      if (q.launchConfig?.presetId) {
        expect(pcpIds.has(q.launchConfig.presetId)).toBe(true);
      }
    }

    expect(LANGUAGE_CLASSIFICATIONS.every((item) => item.id !== 'lang-ld' && item.id !== 'lang-co-halt')).toBe(true);
  });
});
