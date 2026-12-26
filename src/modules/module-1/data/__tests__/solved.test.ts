import { describe, expect, it } from 'vitest';
import {
  generateDivisibilityDfa,
  minimizeByPartition,
  minimizeByTableFilling,
  runAutomaton,
  subsetConstruction,
  validateAutomaton,
} from '../../engine';
import { checkSource, PAGE_COVERAGE_MATRIX, SOLVED_EXAMPLES } from '../solved';

function* generateStringsUpTo(alphabet: string[], maxLen: number): Generator<string> {
  yield '';
  let layer: string[] = [''];
  for (let len = 1; len <= maxLen; len++) {
    const next: string[] = [];
    for (const prefix of layer) {
      for (const sym of alphabet) {
        const s = prefix + sym;
        yield s;
        next.push(s);
      }
    }
    layer = next;
  }
}

describe('Class Notes Solved Examples (1–35) Verification', () => {
  it('all solved automata validate with zero errors', () => {
    for (const ex of SOLVED_EXAMPLES) {
      if (ex.automaton) {
        const res = validateAutomaton(ex.automaton);
        expect(res.valid, `${ex.id} should be valid`).toBe(true);
      }
      if (ex.additionalAlternative) {
        const res = validateAutomaton(ex.additionalAlternative.automaton);
        expect(res.valid, `${ex.id} additionalAlternative should be valid`).toBe(true);
      }
    }
  });

  it('matches every notes verify string verdict', () => {
    for (const ex of SOLVED_EXAMPLES) {
      if (ex.automaton) {
        for (const v of ex.verifyStrings) {
          const sim = runAutomaton(ex.automaton, v.input);
          const got = sim.accepted ? 'ACCEPT' : 'REJECT';
          expect(got, `${ex.id} on "${v.input}"`).toBe(v.notesVerdict);
        }
      }
      if (ex.additionalAlternative) {
        for (const v of ex.additionalAlternative.verifyStrings) {
          const sim = runAutomaton(ex.additionalAlternative.automaton, v.input);
          const got = sim.accepted ? 'ACCEPT' : 'REJECT';
          expect(got, `${ex.id} additional on "${v.input}"`).toBe(v.notesVerdict);
        }
      }
    }
  });

  it('matches brute-force language predicates for all strings up to length 8 (flagging Ex 27 overlap bug)', () => {
    for (const ex of SOLVED_EXAMPLES) {
      if (!ex.languagePredicate) throw Error(ex.id + " needs a language predicate");

      if (ex.knownNotesBug) {
        // Ex 27: verify the notes machine specifically misses overlapping strings like "1010" and "10101"
        expect(ex.automaton).not.toBeNull();
        expect(ex.languagePredicate('1010')).toBe(true);
        expect(runAutomaton(ex.automaton!, '1010').accepted).toBe(false);
        expect(ex.languagePredicate('10101')).toBe(true);
        expect(runAutomaton(ex.automaton!, '10101').accepted).toBe(false);

        // And verify the Additional Corrected DFA matches 100% of strings up to length 8
        expect(ex.flaggedInNotes).toBeTruthy();
        let missed = 0;
        for (const word of generateStringsUpTo(['0','1'], 8)) {
          const original = runAutomaton(ex.automaton!, word).accepted;
          expect(original, word).toBe(/101.*010|010.*101/.test(word));
          if (original !== ex.languagePredicate(word)) missed++;
        }
        expect(missed).toBe(112);
        const corrected = ex.additionalAlternative!.automaton;
        for (const w of generateStringsUpTo(corrected.alphabet, 8)) {
          expect(
            runAutomaton(corrected, w).accepted,
            `${ex.id} corrected on "${w}"`
          ).toBe(ex.languagePredicate(w));
        }
        continue;
      }

      const machine = ex.automaton ?? ex.additionalAlternative?.automaton;
      if (!machine) throw Error(ex.id + " needs a machine");

      for (const w of generateStringsUpTo(machine.alphabet, 8)) {
        const sim = runAutomaton(machine, w);
        expect(sim.accepted, `${ex.id} brute-force mismatch on "${w}"`).toBe(
          ex.languagePredicate(w)
        );
      }
    }
  }, 20000);

  it('subset construction matches notes DFA state sets & finals for Ex 28–32', () => {
    const expected: Record<string, { states: string[]; finals: string[] }> = {
      'ex-28': {
        states: ['q0', 'q0q1', 'q1', 'q2', 'q1q2', 'q0q1q2', '∅'],
        finals: ['q1', 'q0q1', 'q1q2', 'q0q1q2'],
      },
      'ex-29': {
        states: ['q0', 'q1q2', 'q2', 'q0q1', 'q0q1q2', '∅'],
        finals: ['q1q2', 'q2', 'q0q1q2'],
      },
      'ex-30': {
        states: ['P', 'PQ', 'PQR', 'PR', 'PQRS', 'PQS', 'PRS', 'PS'],
        finals: ['PQS', 'PRS', 'PS', 'PQRS'],
      },
      'ex-31': {
        states: ['q0', 'q0q1', 'q0q2', 'q0q1q2'],
        finals: ['q0q2', 'q0q1q2'],
      },
      'ex-32': {
        states: ['P', 'PQ', 'PQR'],
        finals: ['PQR'],
      },
    };

    for (const [id, exp] of Object.entries(expected)) {
      const ex = SOLVED_EXAMPLES.find((e) => e.id === id)!;
      const res = subsetConstruction(ex.automaton!, { includeDeadState: true });
      expect([...res.dfa.states].sort(), `${id} DFA states`).toEqual([...exp.states].sort());
      expect([...res.dfa.finals].sort(), `${id} DFA finals`).toEqual([...exp.finals].sort());

      // Also verify behavioral equivalence between NFA and converted DFA up to length 6
      for (const w of generateStringsUpTo(ex.automaton!.alphabet, 6)) {
        expect(runAutomaton(res.dfa, w).accepted, `${id} equiv on "${w}"`).toBe(
          runAutomaton(ex.automaton!, w).accepted
        );
      }
    }
  });

  it('minimization matches notes class partitions and minimal state counts for Ex 33–35', () => {
    const ex33 = SOLVED_EXAMPLES.find((e) => e.id === 'ex-33')!.automaton!;
    const min33 = minimizeByPartition(ex33);
    expect(min33.minimalDfa.states).toHaveLength(4);
    expect(min33.rounds.at(-1)?.classes.map((c) => [...c].sort())).toEqual([
      ['2'],
      ['4'],
      ['1', '3', '5'],
      ['6'],
    ]);

    const ex34 = SOLVED_EXAMPLES.find((e) => e.id === 'ex-34')!.automaton!;
    const min34 = minimizeByPartition(ex34);
    expect(min34.minimalDfa.states).toHaveLength(4);
    expect(min34.rounds.at(-1)?.classes.map((c) => [...c].sort())).toEqual([
      ['q1', 'q3'],
      ['q2'],
      ['q4', 'q6'],
      ['q5'],
    ]);

    const ex35 = SOLVED_EXAMPLES.find((e) => e.id === 'ex-35')!.automaton!;
    const part35 = minimizeByPartition(ex35);
    const tbl35 = minimizeByTableFilling(ex35);
    expect(part35.minimalDfa.states).toHaveLength(4);
    expect(tbl35.minimalDfa.states).toHaveLength(4);
    expect(tbl35.unmarkedPairs).toEqual([
      ['q1', 'q2'],
      ['q3', 'q4'],
    ]);
  });

  it('k-generator matches notes tables for k=3 (Ex 17) and k=5 (Ex 18)', () => {
    const div3 = generateDivisibilityDfa(3).automaton;
    expect(div3.states).toEqual(['q0', 'q1', 'q2']);
    expect(div3.finals).toEqual(['q0']);
    expect(div3.transitions).toEqual([
      { from: 'q0', symbol: '0', to: ['q0'] },
      { from: 'q0', symbol: '1', to: ['q1'] },
      { from: 'q1', symbol: '0', to: ['q2'] },
      { from: 'q1', symbol: '1', to: ['q0'] },
      { from: 'q2', symbol: '0', to: ['q1'] },
      { from: 'q2', symbol: '1', to: ['q2'] },
    ]);

    const div5 = generateDivisibilityDfa(5).automaton;
    expect(div5.states).toEqual(['q0', 'q1', 'q2', 'q3', 'q4']);
    expect(div5.finals).toEqual(['q0']);
    expect(div5.transitions).toEqual([
      { from: 'q0', symbol: '0', to: ['q0'] },
      { from: 'q0', symbol: '1', to: ['q1'] },
      { from: 'q1', symbol: '0', to: ['q2'] },
      { from: 'q1', symbol: '1', to: ['q3'] },
      { from: 'q2', symbol: '0', to: ['q4'] },
      { from: 'q2', symbol: '1', to: ['q0'] },
      { from: 'q3', symbol: '0', to: ['q1'] },
      { from: 'q3', symbol: '1', to: ['q2'] },
      { from: 'q4', symbol: '0', to: ['q3'] },
      { from: 'q4', symbol: '1', to: ['q4'] },
    ]);
  });

  it('product construction Ex 19–22 matches notes finals exactly', () => {
    expect(SOLVED_EXAMPLES.find((e) => e.id === 'ex-19')!.automaton!.finals).toEqual([
      '00', '11', '20', '10', '21',
    ]);
    expect(SOLVED_EXAMPLES.find((e) => e.id === 'ex-20')!.automaton!.finals).toEqual([
      '00', '11', '01',
    ]);
    expect(SOLVED_EXAMPLES.find((e) => e.id === 'ex-21')!.automaton!.finals).toEqual([
      '20', '10', '21',
    ]);
    expect(SOLVED_EXAMPLES.find((e) => e.id === 'ex-22')!.automaton!.finals).toEqual([
      '00', '11',
    ]);
  });

  it('coverage matrix maps every notes page 1..53 exactly once', () => {
    expect(PAGE_COVERAGE_MATRIX).toHaveLength(53);
    expect(PAGE_COVERAGE_MATRIX.map((r) => r.page)).toEqual(
      Array.from({ length: 53 }, (_, i) => i + 1)
    );
  });
});

describe('Scan reconciliation', () => {
  it('maps all 39 entries, including the last-page ε conversion', () => {
    const ids = new Set(PAGE_COVERAGE_MATRIX.flatMap(row => row.exampleIds.split(', ')));
    expect(ids.size).toBe(39);
    expect([...ids].sort()).toEqual(SOLVED_EXAMPLES.map(e => e.id).sort());
    expect(PAGE_COVERAGE_MATRIX[0]?.exampleIds).toBe('ex-1');
    expect(PAGE_COVERAGE_MATRIX[52]?.exampleIds).toBe('ex-32');
  });
  it.each(['ex-13','ex-14','ex-23'])('keeps the ε sample conflict visible for %s', id => {
    const ex = SOLVED_EXAMPLES.find(e => e.id === id)!;
    expect(checkSource(id, '')).toBe('Sample list');
    expect(ex.flaggedInNotes).toBeTruthy();
    expect(runAutomaton(ex.automaton!, '').accepted).toBe(false);
  });
  it('matches every product transition on both symbols', () => {
    const cycle = ['00','11','20','01','10','21'];
    for (const id of [19,20,21,22]) {
      const m = SOLVED_EXAMPLES.find(e => e.id === 'ex-' + id)!.automaton!;
      cycle.forEach((from,i) => {
        for (const symbol of ['a','b']) {
          expect(m.transitions.find(t => t.from === from && t.symbol === symbol)?.to)
            .toEqual([cycle[(i+1)%6]]);
        }
      });
    }
  });
  it('replays all partition rounds from both notebook methods', () => {
    const expected = [
      ['24 1356','24 135 6','2 4 135 6'],
      ['13 2456','13 2 46 5'],
      ['125 034','12 5 034','12 5 0 34'],
    ];
    expected.forEach((rounds,i) => {
      const m = SOLVED_EXAMPLES.find(e => e.id === 'ex-' + (33+i))!.automaton!;
      const result = minimizeByPartition(m);
      expect(result.rounds.map(r=>r.classes.map(c=>c.join('').replaceAll('q','')).sort()))
        .toEqual(rounds.map(r=>r.split(' ').sort()));
      expect(minimizeByTableFilling(m).minimalDfa.states).toHaveLength(4);
      for (const word of generateStringsUpTo(m.alphabet,8)) {
        expect(runAutomaton(result.minimalDfa,word).accepted).toBe(runAutomaton(m,word).accepted);
      }
    });
  });
});
