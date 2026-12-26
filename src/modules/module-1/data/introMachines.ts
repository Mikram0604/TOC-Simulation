import type { Automaton } from '../automaton';
import { SOLVED_EXAMPLES } from './solved';

// The introduction and the notebook exercise share the same two-state DFA.
export const evenLength = SOLVED_EXAMPLES.find(example => example.id === 'ex-5')!.automaton!;

export const endingAB: Automaton = {
  name: 'Strings ending in ab',
  kind: 'NFA',
  states: ['q0', 'q1', 'q2'],
  alphabet: ['a', 'b'],
  start: 'q0',
  finals: ['q2'],
  transitions: [
    { from: 'q0', symbol: 'a', to: ['q0', 'q1'] },
    { from: 'q0', symbol: 'b', to: ['q0'] },
    { from: 'q1', symbol: 'b', to: ['q2'] },
  ],
};
