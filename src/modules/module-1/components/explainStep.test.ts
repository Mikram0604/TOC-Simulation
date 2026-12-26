import { describe, expect, it } from 'vitest';
import { DFA_PRESETS, ENFA_PRESETS, NFA_PRESETS } from '../data/presets';
import { buildAutomaton, runAutomaton } from '../engine';
import { explainStep } from './explainStep';

function explain(preset: typeof DFA_PRESETS[number], input: string) {
  const { automaton } = buildAutomaton(preset.draft);
  const { steps } = runAutomaton(automaton, input);
  return steps.map((step, i) => explainStep(automaton, step, input, steps[i+1], preset.id));
}

describe('Beginner walkthrough', () => {
  it('shows the loop, the first match and the result in order', () => {
    const steps = explain(DFA_PRESETS[0]!, '0011');
    expect(steps[0]?.upcoming).toBe('0');
    expect(steps[2]?.message).toContain('loops back');
    expect(steps[3]?.message).toContain('found 01');
    expect(steps.at(-1)?.reason).toContain('contains 01');
  });
  it('gives a concrete reason for rejection', () => {
    expect(explain(DFA_PRESETS[0]!, '10').at(-1)?.reason).toContain('no 0 immediately followed by 1');
  });
  it('describes a free move before consuming the first symbol', () => {
    const steps = explain(ENFA_PRESETS[0]!, '012');
    expect(steps[0]?.upcoming).toContain('ε');
    expect(steps[1]?.message).toContain('No input was used');
    expect(steps[1]?.upcoming).toBe('0');
  });
  it('shows both paths after a branching symbol', () => {
    expect(explain(NFA_PRESETS[0]!, '01')[1]?.message).toContain('q0, q1');
  });
  it('handles a word with no symbols', () => {
    expect(explain(DFA_PRESETS[0]!, '')[0]?.message).toContain('empty');
  });
});
