import type { Automaton, SimulationStep } from './automaton';

// Build once from the complete machine so revealing another final never renumbers it.
export function finalNames(machine: Automaton) {
  const finals = new Set(machine.finals);
  const taken = new Set(machine.states.filter(s => !finals.has(s)));
  const labels = new Map<string,string>();
  let index = finals.size === 1 ? 0 : 1;
  for (const state of finals) {
    while (taken.has('qf' + (index || ''))) index++;
    labels.set(state, 'qf' + (index || ''));
    index++;
  }
  const originals = new Map([...labels].map(([id,label]) => [label,id]));
  const name = (id:string) => labels.get(id) ?? id;
  const original = (label:string) => originals.get(label) ?? label;
  return {name, original};
}

export type Names = ReturnType<typeof finalNames>;

export function displayMachine(machine:Automaton, {name}:Names):Automaton {
  return {...machine, states:machine.states.map(name), start:name(machine.start),
    finals:machine.finals.map(name), transitions:machine.transitions.map(t =>
      ({...t, from:name(t.from), to:t.to.map(name)}))};
}

// Layouts and edge highlights use source IDs even when the trace uses student labels.
export function diagramStep(step:SimulationStep, {original}:Names):SimulationStep {
  const edge = <T extends {from:string;to:string}>(e:T) =>
    ({...e, from:original(e.from), to:original(e.to)});
  return {...step, currentStates:step.currentStates.map(original),
    previousStates:step.previousStates.map(original), movedStates:step.movedStates.map(original),
    epsilonEdges:step.epsilonEdges.map(edge), traversedEdges:step.traversedEdges.map(edge)};
}
