import {expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {questions,topics,type Topic} from './data/questions';
import {construction} from './engine/lesson';
import {getTransitionTargets,minimizeByPartition,minimizeByTableFilling,runAutomaton} from './engine';
import {AutomatonDiagram} from './components/AutomatonDiagram';

for(const topic of Object.keys(topics) as Topic[]) {
  it('keeps the default single row for '+topic+' machines without a layout override',()=>{
    const lists=questions(topic);
    for(const q of [...lists.notes,...lists.pyqs]){
      const diagrams=[q.machine];
      if(topic==='minimize'||topic==='nfa-to-dfa')
        diagrams.push(construction(q.machine,q.pairs).at(-1)!.diagram!);
      for(const m of diagrams){
        const html=renderToStaticMarkup(<AutomatonDiagram automaton={m} showFullMachine/>);
        const ys=Array.from(html.matchAll(/<circle [^>]*cy="([^"]+)"/g),match=>match[1]);
        expect(new Set(ys).size,q.id).toBe(1);
        expect(html.match(/data-state=/g),q.id).toHaveLength(m.states.length);
        expect(html).not.toContain('NaN');
      }
    }
  });
}
const lists=questions('minimize');
for(const q of [...lists.notes,...lists.pyqs]){
  it('shows all original and reduced arrows for '+q.id,()=>{
    const frames=construction(q.machine,q.pairs);
    const result=minimizeByPartition(q.machine);
    const reach=frames.filter(f=>f.phase==='Reachable states'&&f.focus);
    const drawn=frames.filter(f=>f.phase==='New transitions');
    expect(reach.length).toBe(result.reachableStates.length*q.machine.alphabet.length);
    expect(drawn.length).toBe(result.minimalDfa.transitions.length);
    for(const sequence of [reach,drawn]){
      sequence.forEach((f,i)=>expect(f.diagram!.transitions.length).toBe(i+1));
    }
    for(const f of frames){
      const focus=f.focus;
      if(!focus)continue;
      focus.from.forEach((s,i)=>expect(getTransitionTargets(f.diagram!,s,focus.symbol)).toEqual([focus.to[i]]));
    }
    if(q.pairs){
      const marks=minimizeByTableFilling(q.machine).marks;
      expect(frames.filter(f=>f.mark).length).toBe(marks.length);
      for(const m of marks)expect(frames.some(f=>f.mark&&m.pair.every(s=>f.pair?.includes(s)))).toBe(true);
    }
    if(!q.pairs || q.id==='ex-35'){
      for(const round of result.rounds)for(const block of round.classes.filter(g=>g.length>1)){
        for(const a of q.machine.alphabet){
          expect(frames.some(f=>f.phase==='Group check · round '+(round.round+1) && f.focus?.symbol===a
            && block.every(s=>f.focus!.from.includes(s)))).toBe(true);
        }
      }
    }
  });
}
it('reveals the free arrow before its letter on the same path',()=>{
  const m=questions('epsilon').notes[0]!.machine;
  const trace=runAutomaton(m,'aa');
  const html=renderToStaticMarkup(<AutomatonDiagram automaton={m} steps={trace.steps} currentStepIndex={1}/>);
  expect(html).toContain('>ε</text>');
  expect(html).not.toContain('>ε, a</text>');
});
