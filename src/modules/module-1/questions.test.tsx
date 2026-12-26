import {questionGuide} from './data/questionGuide';
import {expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {questions,topics,type Topic} from './data/questions';
import {Lesson} from './components/QuestionFeed';
import {getTransitionTargets,runAutomaton,validateAutomaton} from './engine';
import {construction} from './engine/lesson';
import {SOLVED_EXAMPLES} from './data/solved';

for(const topic of Object.keys(topics) as Topic[]) {
  it('starts every question in '+topic,()=>{
    const {notes,pyqs}=questions(topic);
    expect(notes.length).toBeGreaterThan(0);
    expect(pyqs.length).toBeGreaterThan(0);
    for(const q of [...notes,...pyqs]){
      expect(validateAutomaton(q.machine).valid,q.id).toBe(true);
      expect(q.words.length,q.id).toBeGreaterThan(0);
      const html=renderToStaticMarkup(<Lesson q={q} topic={topic}/>);
      expect(html.includes('Next simulation step'),q.id).toBe(true);
      expect(html.match(/role="img"/g), q.id).toHaveLength(q.givenFormat==='diagram' ? 2 : 1);
      if (topic==='nfa-to-dfa') {
        expect(html).not.toMatch(/Trace the NFA|Build the DFA|Input word tape/);
        expect(html).toContain(q.machine.kind === 'NFA' ? 'DFA start state' : 'Initial state');
      }
      if (topic==='nfa') {
        expect(html).toContain('Input word tape');
        expect(html).not.toMatch(/Build the DFA|studio-switch|DFA start state|DFA so far/);
      }
      expect(html, q.id).toContain('showing 1 of ');
      expect(html, q.id).toContain('data-current="true"');
      expect(html, q.id).not.toContain('Pause simulation');
      expect(html, q.id).toContain('lab-question');
      expect(html, q.id).toContain('Input symbols');
      expect(questionGuide(q,topic).length,q.id).toBeGreaterThan(15);
      expect(html,q.id).toContain(renderToStaticMarkup(<h2 className="lab-question">{q.prompt}</h2>));
      if(topic==='minimize'||topic==='nfa-to-dfa'){
        const frames=construction(q.machine,q.pairs);
        expect(JSON.stringify(frames)).not.toContain('undefined');
        const result=frames.at(-1)!.diagram!;
        expect(validateAutomaton(result).valid,q.id).toBe(true);
        let words=[''];
        for(let i=0;i<=4;i++){
          for(const w of words)expect(runAutomaton(result,w).accepted,q.id+w).toBe(runAutomaton(q.machine,w).accepted);
          words=words.flatMap(w=>q.machine.alphabet.map(a=>w+a));
        }
      }
    }
  });
}
it('keeps every original notebook example and separates NFA tracing from conversions',()=>{
  const all=Object.keys(topics).flatMap(k=>questions(k as Topic).notes.map(q=>q.id));
  for(const ex of SOLVED_EXAMPLES) expect(all).toContain(ex.id);
  for(const folder of ['notes','pyqs'] as const){
    const conversion=questions('nfa-to-dfa')[folder];
    for(const q of questions('nfa')[folder]){
      expect(conversion.some(c=>c.id===q.id || c.prompt===q.prompt)).toBe(false);
      expect(q.prompt).not.toMatch(/convert|DFA/i);
    }
  }
});
it('opens each minimization photo separately after the three original examples',()=>{
  const {notes}=questions('minimize');
  expect(notes.map(q=>q.id)).toEqual(['ex-33','ex-34','ex-35',
    'photo-equivalent-classes','photo-group-splitting','photo-table-filling']);
  notes.slice(3).forEach((q,i)=>{
    expect(q.machine).toEqual(notes[i]!.machine);
    expect(q.pairs).toBe(i===2);
    const html=renderToStaticMarkup(<Lesson topic="minimize" q={q}/>);
    expect(html).toContain('Given DFA');
    expect(html).toContain('From your notes');
    expect(html).toContain('Given transition table');
  });
});
it('recognizes precisely the three exam words',()=>{
 const machine=questions('nfa').pyqs[0]!.machine;
 for(let n=1;n<128;n++){
   const w=n.toString(2).slice(1);
   expect(runAutomaton(machine,w).accepted,w).toBe(['0101','101','011'].includes(w));
 }
});

it('matches the four photographed NFAs and builds one DFA arrow at a time',()=>{
  const photos = [
    {id:'ex-28', alphabet:'01', final:'q1', cells:[['q0 q1','q1'],['q2','q2'],['','q2']]},
    {id:'ex-29', alphabet:'ab', final:'q2', cells:[['q1 q2','q2'],['q1 q2','q0 q1'],['q2','']]},
    {id:'ex-30', alphabet:'01', final:'S', cells:[['P Q','P'],['R','R'],['S',''],['S','S']]},
    {id:'ex-31', alphabet:'01', final:'q2', cells:[['q0','q0 q1'],['q2','q2'],['','']]},
  ];
  const {notes}=questions('nfa-to-dfa');
  for(const photo of photos){
    const matches=notes.filter(q=>q.id===photo.id);
    expect(matches).toHaveLength(1);
    const q=matches[0]!;
    expect(q.givenFormat).toBe(q.id==='ex-30'?'table':'diagram');
    const m=q.machine;
    expect(m.alphabet.join('')).toBe(photo.alphabet);
    expect(m.finals).toEqual([photo.final]);
    expect(m.start).toBe(q.id==='ex-30'?'P':'q0');
    expect(m.states.map(state=>m.alphabet.map(a=>getTransitionTargets(m,state,a).join(' ')))).toEqual(photo.cells);
    const steps=construction(m);
    expect(steps[0]!.diagram?.states).toEqual([m.start]);
    const result=steps.at(-1)!.diagram!;
    expect(steps.length).toBe(result.transitions.length+2);
    steps.slice(1,-1).forEach((frame,i)=>{
      expect(frame.diagram!.transitions).toHaveLength(i+1);
      const focus=frame.focus!;
      expect(getTransitionTargets(result,focus.from[0]!,focus.symbol)).toEqual(focus.to);
    });
  }
});
