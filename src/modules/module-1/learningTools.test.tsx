import {it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {questions,topics,type Topic} from './data/questions';
import {examplesFor,stateMeaning} from './components/study';
import {TransitionTable} from './components/TransitionTable';
import {Lesson} from './components/QuestionFeed';
import {runAutomaton,subsetConstruction} from './engine';
import {construction} from './engine/lesson';
import {minimizationNote} from './data/minimizationNotes';

it('places the notebook comparisons on the matching minimization steps',()=>{
  for(const q of questions('minimize').notes){
    const frames=construction(q.machine,q.pairs,false,true);
    const notes=frames.map(f=>minimizationNote(q.machine.id!,f));
    expect(notes[0]).toBeTruthy();
    expect(notes.at(-1)).toContain('Six states become four');
    expect(frames.at(-1)?.diagram?.states).toHaveLength(4);
    const text=notes.join(' ');
    if(q.id==='ex-33') expect(text).toContain('Now that 6 is separate');
    if(q.id==='ex-34') expect(text).toContain('q4 and q6 both go to q5');
    if(q.id==='ex-35'){
      expect(text).toContain('Try 00');
      expect(text).toContain('equivalent pairs');
      expect(frames.at(-1)?.diagram?.finals).toHaveLength(2);
    }
  }
});

for(const topic of Object.keys(topics) as Topic[]) {
  it('checks the tools and both example outcomes in every '+topic+' question',()=>{
    const {notes,pyqs}=questions(topic);
    for(const q of [...notes,...pyqs]){
      const page=renderToStaticMarkup(<Lesson q={q} topic={topic}/>);
      expect(page).not.toContain('>Symbols</button>');
      expect(page).not.toContain('aria-label="Symbol dictionary"');
      for(const label of ['Why this transition?','Live table','Machine parts','State meaning for'])
        expect(page.includes(label),q.id+' '+label).toBe(true);
      const build=topic==='minimize'||topic==='nfa-to-dfa';
      const machine=build?construction(q.machine,q.pairs).at(-1)!.diagram!:q.machine;
      const {accepted,rejected}=examplesFor(machine,q.words.slice(0,build?4:5));
      expect(accepted.length,q.id).toBeGreaterThan(0);
      expect(rejected.length,q.id).toBeGreaterThan(0);
      expect([...accepted,...rejected]).toContain('');
      for(const w of [...accepted,...rejected]) {
        const result=runAutomaton(q.machine,w);
        expect(result.haltedReason,q.id).not.toBe('invalid-input');
        expect(result.accepted,q.id+w).toBe(accepted.includes(w));
      }
      const sets=topic==='nfa-to-dfa'?new Map(subsetConstruction(q.machine,{includeDeadState:true}).rows.map(row=>[row.subsetName,row.states])):undefined;
      for(const s of machine.states){
        const meaning=stateMeaning(machine,s,{rule:build?undefined:q.rule,subsets:sets});
        expect(meaning.trim(),q.id+s).not.toBe('');
        expect(meaning).not.toMatch(/undefined|NaN/);
        if(sets)expect(meaning).toContain('NFA');
      }
    }
  });
}
it('keeps the input index still for ε and outlines the right cells on mixed moves',()=>{
  const q=questions('epsilon').pyqs.find(q=>q.id==='ordered')!;
  const steps=runAutomaton(q.machine,'a').steps;
  expect(steps[1]!.inputIndex).toBe(0);
  for(const step of steps){
    const html=renderToStaticMarkup(<TransitionTable currentStep={step} automaton={q.machine}/>);
    const count=(step.symbolRead?step.previousStates.length:0)+new Set(step.epsilonEdges.map(e=>e.from)).size;
    expect(html.match(/aria-current="step"/g)?.length??0).toBe(count);
  }
});
it('distinguishes the same state label across questions',()=>{
  const {notes}=questions('dfa');
  expect(stateMeaning(notes[0]!.machine,'q1',{rule:'1'})).toContain('first letter');
  expect(stateMeaning(notes[1]!.machine,'q1',{rule:'2'})).toContain('most recent');
});
