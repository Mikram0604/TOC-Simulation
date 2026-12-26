import { expect, it } from 'vitest';
import { questions, topics, type Topic } from './data/questions';
import { runAutomaton } from './engine';
import { construction } from './engine/lesson';
import { diagramStep, displayMachine, finalNames } from './finalNames';

it('keeps every transition and active state across the question bank', () => {
  for (const topic of Object.keys(topics) as Topic[]) {
    const {notes,pyqs} = questions(topic);
    for (const q of [...notes,...pyqs]) {
      const machines = [q.machine];
      if (topic==='minimize' || topic==='nfa-to-dfa' || (topic==='epsilon' && q.given)) {
        const frames = construction(q.machine,q.pairs,topic==='epsilon',true);
        const raw = construction(q.machine,q.pairs,topic==='epsilon');
        expect(frames.map(f=>[f.diagram,f.focus,f.pair,f.groups])).toEqual(
          raw.map(f=>[f.diagram,f.focus,f.pair,f.groups]));
        const result = frames.at(-1)?.diagram;
        if (result) machines.push(result);
      }
      for (const machine of machines) {
        const names = finalNames(machine);
        const shown = displayMachine(machine,names);
        expect(shown.finals).toEqual(machine.finals.map((_,i)=>machine.finals.length===1?'qf':'qf'+(i+1)));
        expect(shown.states.map(names.original)).toEqual(machine.states);
        for (const word of ['',...q.words]) {
          const raw = runAutomaton(machine,word);
          const trace = runAutomaton(shown,word);
          expect(trace.accepted).toBe(raw.accepted);
          expect(trace.steps.length).toBe(raw.steps.length);
          for (const [i,step] of trace.steps.entries()) {
            const restored = diagramStep(step,names);
            const original = raw.steps[i]!;
            expect(restored.currentStates).toEqual(original.currentStates);
            expect(restored.traversedEdges).toEqual(original.traversedEdges);
            expect(restored.epsilonEdges).toEqual(original.epsilonEdges);
          }
        }
      }
    }
  }
});

it('keeps custom non-final names distinct and leaves machines with no finals alone', () => {
  const machine = {...questions('dfa').notes[0]!.machine,states:['qf','qf1','end'],finals:['end']};
  expect(displayMachine(machine,finalNames(machine)).states).toEqual(['qf','qf1','qf2']);
  expect(finalNames({...machine,finals:[]}).name('end')).toBe('end');
});
