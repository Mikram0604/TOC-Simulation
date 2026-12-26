import {useId, useState} from 'react';
import type {Automaton,SimulationStep} from '../automaton';
import type {Frame} from '../engine/minimizationSteps';
import {computeEpsilonClosure,getTransitionTargets} from '../engine';
import {TransitionTable} from './TransitionTable';
import {stateMeaning,type Part,type Study} from './study';

const dictionary:Record<string,string>={
  'ε':'Epsilon means an empty word. An ε arrow moves without reading a symbol.',
  '∅':'The empty set contains nothing. In an NFA table it means there is no next state for that input.',
  'Σ':'The alphabet is the set of symbols you can type into this machine.',
  'Σ*':'All finite words made from the alphabet, including the empty word ε.',
  '|w|':'The number of symbols in word w. For example, |aba| = 3 and |ε| = 0.',
  'δ':'Delta is the transition rule. δ(q0, a) tells you where to go from q0 on a.',
  '→':'An arrow shows where to move. An arrow coming from outside marks the start.',
  'Q':'All the states in this machine. Each circle represents one state.',
  's':'The start state, often called q₀. This is where you begin.',
  'F':'The set of final states. A double circle marks each one.',
  '∈':'Belongs to. For example, a ∈ {a, b} means a is in the set.',
  '∃':'There is at least one choice that works.',
  '⊢':'One step of the machine. The pair on each side shows the state and the unread input.',
  'ε-closure':'Keep the starting states and add every state reachable by following only ε arrows.',
};
export function SymbolDictionary(){
  const [selected,set]=useState('ε');
  return <div className="space-y-2">
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Symbol dictionary">
      {Object.keys(dictionary).map(s=><button key={s} className="study-chip" type="button"
        aria-pressed={s===selected} onClick={()=>set(s)}>{s}</button>)}
    </div>
    <p aria-live="polite"><b className="text-accent">{selected}</b> · {dictionary[selected]}</p>
  </div>;
}

type Panel='why'|'table'|'parts';
export function useStudy(pause:()=>void) {
  const [panel,setPanel]=useState<Panel>();
  const [part,choose]=useState<Part>('Q');
  function toggle(next:Panel){
    pause();
    setPanel(panel===next?undefined:next);
  }
  return {panel,part:panel==='parts'?part:undefined,choose,toggle,pause};
}
type Props={
  machine:Automaton;
  study:Study;
  controls:ReturnType<typeof useStudy>;
  step?:SimulationStep;
  frame?:Frame;
  closure?:string;
  invalid?:boolean;
};
const setText=(states:string[])=>states.length?'{'+states.join(', ')+'}':'∅';

function Parts({machine:m,controls,study}:Props){
  const p=controls.part!;
  const names:Record<Part,string>={Q:'States',Σ:'Input symbols',δ:'Transitions',s:'Start state',F:'Final states'};
  const first=m.transitions.find(t=>t.to.length);
  const values:Record<Part,string>={
    Q:setText(m.states),Σ:setText(m.alphabet),s:m.start,
    F:m.finals.length?setText(m.finals):study.partial?'None drawn yet.':'∅',
    δ:first?'δ('+first.from+', '+first.symbol+') = '+(m.kind==='DFA'?first.to[0]:setText(first.to)):'No arrows drawn yet.',
  };
  return <div className="space-y-2">
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Machine components">
      {(Object.keys(names) as Part[]).map(key=><button key={key} className="study-chip" type="button"
        aria-pressed={p===key} onClick={()=>{controls.pause();controls.choose(key)}}>{key} · {names[key]}</button>)}
    </div>
    <p aria-live="polite"><strong className="text-accent font-mono">{values[p]}</strong> · {dictionary[p]}</p>
    <p className="text-secondary">{study.partial?'The guide follows the part drawn so far. ':''}
      {p==='Q'?'Select any circle to see what it remembers.':p==='δ'?'Follow the arrow matching the symbol you read.':
      p==='Σ'?'Look for these labels on the arrows.':p==='F'?'A word passes if a path ends here after all input is read.':'Look for the arrow coming from outside.'}</p>
  </div>;
}

function Why({machine:m,study,step,frame,closure,invalid}:Props){
  if(invalid)return <p>Use only {m.alphabet.join(', ')} to try this machine.</p>;
  if(closure){
    const result=computeEpsilonClosure(m,[closure]);
    return <p>Keep {closure} itself. {result.edges.length?result.edges.map(e=>e.from+' → '+e.to).join(' · ')+'. Each of these moves is free.':'There is no ε arrow to follow.'} The closure is <b>{setText(result.closure)}</b>.</p>;
  }
  const f=frame?.focus;
  const symbol=step?.symbolRead??f?.symbol;
  const from=step?.previousStates??f?.from??[];
  const free=step?.epsilonEdges??[];
  const dest=step?.currentStates??f?.to??[];
  if(!symbol&&!free.length){
    if(frame?.pair)return <p>Compare {frame.pair.join(' and ')}. {frame.mark?'A mark means we found a way to tell them apart. They cannot merge.':'An unmarked pair might still behave alike. Check where each input leads.'}</p>;
    if(frame?.phase==='Merge states')return <p>States can share a circle when every possible remaining word gives them the same result. A double circle keeps the group’s accepting status.</p>;
    if(frame?.phase==='Result')return <p>The new DFA must accept exactly the same words. Try the examples below to check how it works.</p>;
    if(frame?.phase?.startsWith('Group'))return <p>Check the destination group for each input. Two states can stay together only if their destinations match for every input in this round.</p>;
    if(frame?.phase==='Table filling')return <p>Each cell represents two states. A cross records that some word gives the two states different results.</p>;
    if(frame?.phase==='Reachable states')return <p>Only states reachable from the start can affect a word. Every outgoing arrow has now been checked.</p>;
    if(study.subsets)return <p>Start with every NFA state reachable before reading a symbol. Together they form the first DFA state, <b>{m.start}</b>.</p>;
    return <p>The arrow from outside points to <b>{m.start}</b>. No input has been read. {m.kind==='ENFA'?'Check for free ε moves before reading a letter.':'For a nonempty word, follow the arrows matching its first symbol.'}</p>;
  }
  return <div className="space-y-2">
    {symbol && <p>{!from.length?'No path is left. Reading another symbol cannot restart the machine.':
      study.subsets?'Follow the '+symbol+' arrows from every state in the source set. Combine the destinations, including any free moves.':
      m.kind==='DFA'?'Read the '+symbol+' column in the row for '+from.join(' and ')+'. Each cell gives the next state.':
      'Follow every '+symbol+' arrow. A path stops if it has no match.'}</p>}
    {symbol && from.map(s=>{
      const next=getTransitionTargets(m,s,symbol);
      return <div key={s} className="study-line">
        <code>δ({s}, {symbol}) = {m.kind==='DFA'?next[0]??'∅':setText(next)}</code>
        <span>{!next.length?'This path stops.':next.length>1?'Keep each possible path.':next[0]===s?'Loop back to the same state.':'Move to '+next[0]+'.'}</span>
      </div>;
    })}
    {!!free.length && <p><b>Free moves</b> · {free.map(e=>e.from+' → '+e.to).join(' · ')}. Keep the starting states too. These arrows use no input.</p>}
    {m.kind!=='DFA'&&<p>Active now · <b>{setText(dest)}</b></p>}
    {m.kind==='DFA'&&dest.length===1&&<p>{stateMeaning(m,dest[0]!,study)}</p>}
  </div>;
}

export function LearningTools(props:Props) {
  const {machine,controls,step,frame,closure,study}=props;
  const {panel,toggle}=controls;
  const id=useId();
  const choices: [Panel,string,string][]=[
    ['why','?','Why this transition?'],['table','▦','Live table'],['parts','M','Machine parts']
  ];
  const epsilonFocus=closure?computeEpsilonClosure(machine,[closure]).edges:undefined;
  return <section className="surface-card study-tools" aria-label="Learning tools">
    <div className="study-options">
      {choices.map(([key,icon,label])=><button key={key} type="button" aria-expanded={key===panel}
        title={key==='table'?'Transition table · follows each move':undefined} aria-controls={id} onClick={()=>toggle(key)}><span aria-hidden="true">{icon}</span>{label}</button>)}
    </div>
    <div id={id} hidden={!panel} className="study-content">
      {panel==='why'&&<Why {...props}/>}
      {panel==='parts'&&<Parts {...props}/>}
      {panel==='table'&&<div className="space-y-2">
        <p className="text-secondary">{closure?(epsilonFocus?.length?'Read the ε column. Each outlined cell is a free move.':'No ε arrow leaves '+closure+'. Its closure contains only itself.'):
          step?.symbolRead||frame?.focus?'The outlined cells show the moves just checked. Read across each source row to the highlighted column.':
          step?.epsilonEdges.length?'The ε column shows the free moves.':frame?.phase==='Result'?'This is the complete table for the new DFA.':'Press Next to see which cells the machine uses.'}</p>
        <TransitionTable automaton={machine} currentStep={step} focus={frame?.focus}
          partial={study.partial} compact freeEdges={epsilonFocus}/>
        {machine.kind==='ENFA'&&<details><summary className="cursor-pointer font-semibold text-accent">States reachable using only ε arrows (ε-closure)</summary>
          {machine.states.map(s=><p className="font-mono" key={s}>{s} → {setText(computeEpsilonClosure(machine,[s]).closure)}</p>)}
        </details>}
      </div>}
    </div>
  </section>;
}
