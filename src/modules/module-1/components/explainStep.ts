import type { Automaton, SimulationStep } from '../automaton';

export function explainStep(machine: Automaton, step: SimulationStep, input: string,
  next: SimulationStep | undefined, originalRule?: string) {
  const states = step.currentStates;
  const locations = states.join(', ');
  const final = states.filter(s => machine.finals.includes(s));
  const symbol = step.symbolRead;
  const first = step.stepIndex === 0;
  const heading = first ? 'Start at ' + machine.start
    : symbol === null ? 'Follow the ε arrows'
    : 'Read “' + symbol + '”';
  let message: string;
  if (first) {
    message = next?.symbolRead === null
      ? 'Follow the ε arrows first. They let you move without using any input.'
      : next ? 'Press Next to read “' + next.symbolRead + '”. Look for that label on the arrows.'
      : 'The input is empty, so we stay at the start.';
  } else if (!states.length) {
    message = step.previousStates.length
      ? 'No arrow matches “' + symbol + '”. This path stops here.'
      : 'All paths have stopped. The remaining symbols cannot restart them.';
  } else if (symbol === null) {
    message = 'No input was used. You can now be at ' + locations + '.';
  } else if (machine.kind === 'DFA') {
    const from = step.previousStates[0];
    message = from === locations ? 'The arrow loops back to ' + from + '.'
      : 'The arrow takes you from ' + from + ' to ' + locations + '.';
    if (originalRule === 'dfa-contains-01') {
      message += locations === 'q1' ? ' We have a 0. A 1 next will complete 01.'
        : locations === 'q0' ? ' We still need a 0 to start the pair.'
        : from && machine.finals.includes(from) ? ' We already found 01.' : ' We found 01!';
    }
  } else {
    message = 'Follow every “' + symbol + '” arrow from ' + step.previousStates.join(', ') + '. ';
    if (step.epsilonEdges.length) message += 'Then follow the free ε arrows. ';
    message += (states.length > 1 ? 'Possible states now: ' : 'You are now at ') + locations + '.';
  }
  const reason = originalRule === 'dfa-contains-01'
    ? final.length ? 'The input contains 01. Once we find it, later symbols cannot change the result.'
      : 'There is no 0 immediately followed by 1. Try 0011 to see a match.'
    : !states.length ? 'No path reached a final state.'
    : final.length ? 'The input is finished and ' + final[0] + ' is a final state (double circle).'
    : !machine.finals.length ? 'This machine has no final states.'
    : 'The input is finished at ' + locations + '. To pass, finish at ' + machine.finals.join(' or ') + '.';
  return { heading, message, reason, upcoming: next?.symbolRead === null ? 'ε (free move)' : input[step.inputIndex] };
}
