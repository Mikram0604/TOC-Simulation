import {displayMachine, finalNames} from '../finalNames';
import { ModuleTabs } from './ModuleTabs';
import {LearningTools,useStudy} from './LearningTools';
import {groupColor} from './study';
import {computeEpsilonClosure,subsetConstruction} from '../engine';
import type { Frame } from '../engine/minimizationSteps';
import { questionGuide } from '../data/questionGuide';
import { minimizationNote } from '../data/minimizationNotes';
import { Link, Navigate, useLocation, useNavigate, useParams } from '../navigation';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button } from '../ui/Button';
import { SimulationControls, type PlaybackSpeed } from '../ui/SimulationControls';
import { questions, topics, type Topic, type Question } from '../data/questions';
import { SOLVED_EXAMPLES } from '../data/solved';
import { construction } from '../engine/lesson';
import { AutomatonDiagram } from './AutomatonDiagram';
import { TransitionTable } from './TransitionTable';
import { TransitionWalkthrough } from './TransitionWalkthrough';

function GivenMachine({q}:{q:Question}) {
  if (q.givenFormat === 'diagram') {
    return <div className="given-nfa">
      <AutomatonDiagram study={{}} automaton={q.machine} showFullMachine skipsBelow
        minimizingFor={q.machine.kind==='DFA'?q.machine:undefined}
        caption={'Given '+q.machine.kind+' · ' + q.source} />
    </div>;
  }
  return <TransitionTable automaton={q.machine} compact/>;
}

function QuestionIntro({q,topic}:{q:Question;topic:Topic}) {
  const machine=q.machine;
  return <section className="question-intro space-y-3" aria-label="Question and input symbols">
    <div className={q.givenFormat ? 'question-with-table' : undefined}>
      <div className="min-w-0 space-y-3">
        {(q.givenFormat || topic==='nfa') && <p className="studio-caption">{q.source}</p>}
        <h2 className="lab-question">{q.prompt}</h2>
        <p className="text-secondary">{questionGuide(q,topic)}</p>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold">Input symbols</span>
          {machine.alphabet.map(s=><code key={s} className="rounded-lg bg-accent-soft px-3 py-1 text-base text-accent">{s}</code>)}
          {machine.kind==='ENFA' && <span className="text-secondary">An ε arrow lets you move without reading a symbol.</span>}
          {q.given && <span className="text-secondary">Start at <code>{machine.start}</code> · Final {machine.finals.length===1?'state':'states'} <code>{machine.finals.join(', ')}</code></span>}
        </div>
      </div>
      {q.givenFormat && <GivenMachine q={q}/>}
    </div>
    {q.given && q.givenFormat !== 'table' && <details>
      <summary className="cursor-pointer text-sm font-semibold text-accent">Given transition table</summary>
      <TransitionTable automaton={machine} compact/>
    </details>}
  </section>;
}

function PairTable({states,frames,at,name}:{name:(id:string)=>string;states:string[];frames:Frame[];at:number}) {
  const key=(a:string,b:string)=>JSON.stringify([a,b].sort());
  const marked = new Set(frames.slice(0,at+1).flatMap(f=>f.mark && f.pair ? [key(f.pair[0]!,f.pair[1]!)] : []));
  const current=frames[at]!;
  const done=current.heading==='Which pairs can merge?';
  return <section className="surface-card p-4 space-y-2">
    <h3 className="font-semibold">Pair table</h3>
    <p className="text-sm text-secondary">× means the states must stay separate. {done?'An equal sign means they can merge.':'A dot means we have not ruled out a merge yet.'}</p>
    <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="State comparisons">
      <table className="border-collapse font-mono text-sm">
        <thead><tr><th aria-label="States"></th>{states.slice(0,-1).map(s=><th key={s} className="min-w-12 px-2 py-1">{name(s)}</th>)}</tr></thead>
        <tbody>{states.slice(1).map((b,i)=><tr key={b}>
          <th className="px-3 py-1">{name(b)}</th>
          {states.slice(0,i+1).map(a=>{
            const different=marked.has(key(a,b));
            const active=current.pair?.includes(a)&&current.pair.includes(b);
            return <td key={a} aria-current={active?'step':undefined}
              className={'border border-subtle text-center p-1 '+(active?'bg-accent-soft text-accent ring-2 ring-inset ring-accent':different?'bg-reject-bg text-reject':done?'bg-accept-bg text-accept':'text-secondary')}>
              {different?'×':done?'=':'·'}
            </td>;
          })}
        </tr>)}</tbody>
      </table>
    </div>
  </section>;
}

export function Build({machine,words,pairs=false,closureOnly=false,conversion=false,exampleId}:{
  exampleId?:string;
  machine: Question['machine']; words: string[]; pairs?:boolean; closureOnly?:boolean; conversion?:boolean;
}) {
  const frames=useMemo(()=>construction(machine,pairs,closureOnly,true),[machine,pairs,closureOnly]);
  const [at,setAt]=useState(0);
  const [play,setPlay]=useState(false);
  const [speed,setSpeed]=useState<PlaybackSpeed>(1);
  const last=at===frames.length-1;
  const frame=frames[at]!;
  const note=exampleId && minimizationNote(exampleId,frame);
  const minimizing=machine.kind==='DFA';
  const diagram=frame.diagram ?? machine;
  const layout=conversion && frame.diagram ? frames.at(-1)!.diagram : undefined;
  // Reserve fixed slots while revealing the original DFA, then use the
  // reduced graph from the first merge through the final word trace.
  const original=useMemo(()=>minimizing
    ? frames.filter(f=>f.phase==='Reachable states').at(-1)?.diagram : undefined,[minimizing,frames]);
  const reduced=frames.at(-1)!.diagram;
  const minimizingFor=minimizing && (frame.phase==='Merge states' || frame.phase==='New transitions' || last)
    ? reduced : original;
  const controls=useStudy(()=>setPlay(false));
  const sets=useMemo(()=>conversion?new Map(subsetConstruction(machine,{includeDeadState:true}).rows.map(row=>[row.subsetName,row.states])):undefined,[machine,conversion]);
  const closure=at>0&&!frame.diagram&&machine.kind==='ENFA'?machine.states[at-1]:undefined;
  const free=closure?computeEpsilonClosure(machine,[closure]):undefined;
  const focus=free?.edges.length?{symbol:'ε',from:free.edges.map(e=>e.from),to:free.edges.map(e=>e.to)}:frame.focus;
  const grouping=minimizing && (frame.phase==='Merge states'||frame.phase==='New transitions'||last);
  const sourceNames=useMemo(()=>finalNames(machine),[machine]);
  const names=useMemo(()=>reduced && (grouping || layout) ? finalNames(reduced) : sourceNames,
    [reduced,grouping,layout,sourceNames]);
  const displayFrame={...frame,pair:frame.pair?.map(names.name),focus:frame.focus && {
    ...frame.focus,from:frame.focus.from.map(names.name),to:frame.focus.to.map(names.name)
  }};
  const groups=grouping?diagram.states.map(id=>id.startsWith('[')?id.slice(1,-1).split(','):[id]):frame.groups;
  const study={part:controls.part,pause:controls.pause,groups,pair:frame.pair,subsets:frame.diagram?sets:undefined,
    partial:!!frame.diagram&&!last&&diagram.transitions.length<diagram.states.length*diagram.alphabet.length};
  const subsetId=frame.focus?.to[0]??diagram.start;
  const subset=study.subsets?.get(subsetId);
  const phases=useMemo(()=>frames.flatMap((f,i)=>i===0 || f.phase!==frames[i-1]?.phase
    ? [{name:f.phase ?? 'Start',index:i}] : []),[frames]);
  const currentPhase=phases.filter(p=>p.index<=at).at(-1)!;
  useEffect(()=>{
    if (!play) return;
    if (last) {setPlay(false);return;}
    const id=window.setTimeout(()=>setAt(at+1),3500/speed);
    return ()=>window.clearTimeout(id);
  },[at,play,last,speed]);
  function seek(n:number){setPlay(false);setAt(Math.min(frames.length-1,Math.max(0,n)));}
  return <div className="space-y-4">
    <div className="surface-card studio-workspace">
      {minimizing && <div className="flex flex-wrap gap-3 items-center px-4 py-2 border-b border-subtle">
        <label className="text-sm font-semibold">Stage
          <select className="ml-2 rounded-[var(--radius-sm)] min-h-11 px-2 bg-surface border border-subtle"
            value={currentPhase.index} onChange={e=>seek(Number(e.target.value))}>
            {phases.map(p=><option key={p.index} value={p.index}>{p.name}</option>)}
          </select>
        </label>
        <span className="text-secondary text-sm">Use Next to follow each arrow.</span>
      </div>}
      <div className={'studio-split'+(minimizing || (!layout && diagram.states.length>4)?' wide-machine':'')}>
        <div className="studio-paper diagram-grid-bg space-y-2">
          <p className="text-sm font-semibold text-secondary">
            {at===0?(frame.diagram?'DFA start state':'Initial state'):last&&!closureOnly?'Resulting DFA':minimizing?frame.phase:frame.diagram?'DFA so far':'Given machine'} · Tap a state
          </p>
          <AutomatonDiagram motionStep={at} names={names} study={study} automaton={diagram} conversionFor={layout} minimizingFor={minimizingFor} initialOnly={at===0&&!controls.part} showFullMachine={at>0||!!controls.part} focus={focus}/>
        </div>
        <div className="studio-explanation space-y-2" aria-live="polite">
          <p className="studio-caption">Step {at} of {frames.length-1}</p>
          <h3 className="studio-subtitle">{frame.heading}</h3>
          <p className="text-secondary">{frame.message}</p>
          {subset&&<div className="study-line"><span>NFA states</span>
            {subset.length?subset.map(s=><code key={s}>{s}</code>):<code>∅</code>}
            <span>→ one DFA state</span><code>{names.name(subsetId)}</code>
          </div>}
          {groups && <div className="study-groups">{groups.map((g,k)=>
            <span key={k} style={{borderLeftColor:groupColor(k)}}>{grouping?'':'G'+(k+1)+' · '}{g.map(sourceNames.name).join(' + ')}</span>)}</div>}
          {frame.items.length>0 && <div className="flex flex-wrap gap-2">{frame.items.map((item,i)=>
            <span key={i} className="rounded-lg px-3 py-1.5 font-mono text-sm bg-accent-soft text-accent">{item}</span>)}</div>}
          {note && <p className="studio-logic"><strong>From your notes · </strong>{note}</p>}
        </div>
        <div className="studio-player"><SimulationControls currentStep={at} totalSteps={frames.length}
          speed={speed} onSpeedChange={setSpeed} isPlaying={play} onSeek={seek} onNext={()=>seek(at+1)}
          onPrevious={()=>seek(at-1)} onReset={()=>seek(0)} onTogglePlay={()=>{if(last)setAt(0);setPlay(!play);}} /></div>
      </div>
    </div>
    {frame.phase==='Table filling' && <PairTable name={names.name} states={diagram.states} frames={frames} at={at}/>}
    <LearningTools machine={displayMachine(diagram,names)} study={{...study,names,source:diagram}}
      controls={controls} closure={closure && names.name(closure)} frame={displayFrame}/>
    {minimizing && at>0 && <details className="surface-card p-4">
      <summary className="cursor-pointer text-accent font-semibold">Review steps so far</summary>
      <ol className="space-y-2 max-h-72 overflow-auto">
        {frames.slice(0,at+1).map((f,i)=><li key={i}>
          <button type="button" className="text-left text-accent font-semibold min-h-11" onClick={()=>seek(i)}>{i} · {f.heading}</button>
          <p className="text-secondary">{f.message}</p>
          <p className="font-mono text-sm">{f.items.join(' · ')}</p>
        </li>)}
      </ol>
    </details>}
    {last && closureOnly && <details className="surface-card p-4"><summary className="cursor-pointer font-semibold text-accent">Try accepted and rejected words</summary>
      <TransitionWalkthrough automaton={machine} defaultInput={words[0]} quickInputs={words.map(value=>({value}))} defaultShowFull/>
    </details>}
    {last && frame.diagram && <TransitionWalkthrough subsets={sets} title="Try the new DFA" minimizing={minimizing} conversion={conversion} automaton={frame.diagram}
      defaultInput={words[0]} quickInputs={words.slice(0,4).map(value=>({value}))} defaultShowFull />}
  </div>;
}

export function Lesson({q,topic}:{q:Question;topic:Topic}) {
  const [compare,setCompare]=useState(false);
  const closure=topic==='epsilon'&&q.given;
  const corrected=q.id==='ex-27'?SOLVED_EXAMPLES.find(e=>e.id===q.id)!.additionalAlternative:null;
  return <div className="space-y-4">
    <QuestionIntro q={q} topic={topic}/>
    {topic==='nfa' && q.notice && <p className="studio-logic">{q.notice}</p>}
    {topic==='nfa-to-dfa' || topic==='minimize' || closure ? <Build
      exampleId={q.id.startsWith('photo-') ? q.machine.id : q.id}
      machine={q.machine} words={q.words} pairs={q.pairs} closureOnly={closure} conversion={topic==='nfa-to-dfa'}/> :
      <TransitionWalkthrough automaton={q.machine} defaultInput={q.words[0]} rule={q.rule}
        epsilonRows={topic==='epsilon' && ['ex-25','ex-26','ex-27'].includes(q.id)}
        longNfa={topic==='nfa' && q.machine.states.length>=7 ? q.id : undefined}
        quickInputs={q.words.slice(0,5).map(value=>({value}))}/>}
    {topic!=='nfa' && q.notice && <details className="surface-card p-4">
      <summary>About this example</summary><p>{q.notice}</p>
    </details>}
    {corrected && <details className="surface-card p-4" onToggle={e=>setCompare(e.currentTarget.open)}>
      <summary className="cursor-pointer font-semibold text-accent">Compare the corrected DFA on 1010</summary>
      {compare && <TransitionWalkthrough automaton={corrected.automaton} defaultInput="1010" quickInputs={corrected.verifyStrings.map(v=>({value:v.input}))}/>}
    </details>}
  </div>;
}

function FolderSwitch({topic, folder, lists}: {
  topic: Topic;
  folder: 'notes' | 'pyqs';
  lists: ReturnType<typeof questions>;
}) {
  return (
    <nav aria-label="Question folders" className="folder-switch" data-folder={folder}>
      {(['notes','pyqs'] as const).map(key => (
        <Link key={key} to={'/modules/1/' + topic + '/' + key}
          aria-current={folder === key ? 'page' : undefined}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"
            fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M3 7V5a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>
            <path d="M3 9h18"/>
          </svg>
          {key === 'notes' ? 'Notes' : 'PYQs'} ({lists[key].length})
        </Link>
      ))}
    </nav>
  );
}

function QuestionRow({q, index, path}: {q: Question; index: number; path: string}) {
  return (
    <article id={q.id} className="surface-card studio-question question-row scroll-mt-20">
      <div className={q.given ? 'question-with-table' : undefined}>
        <div className="question-header">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="studio-caption question-number">Question {index+1}</span>
              <span className="text-sm text-secondary">{q.source}</span>
            </div>
            <h2 className="lab-question">
              <Link data-question={q.id} to={path + '/' + q.id} state={{fromList: true}}>
                {q.prompt}
              </Link>
            </h2>
          </div>
          <svg className="question-next text-accent" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14m-6-6 6 6-6 6"/>
          </svg>
        </div>
        {q.given && <div className="min-w-0 space-y-2">
          <p className="text-sm text-secondary">
            Start at <code>{q.machine.start}</code> · Final <code>{q.machine.finals.join(', ')}</code>
          </p>
          <GivenMachine q={q}/>
        </div>}
      </div>
    </article>
  );
}

export function QuestionFeed({topic,children}:{topic:Topic;children:ReactNode}) {
  const lists = useMemo(()=>questions(topic),[topic]);
  const {folder: requested, questionId} = useParams();
  const folder = requested === 'pyqs' ? 'pyqs' : 'notes';
  const path = '/modules/1/' + topic + '/' + folder;
  const list = lists[folder];
  const index = list.findIndex(q => q.id === questionId);
  const selected = index < 0 ? undefined : list[index];
  const location = useLocation();
  const navigate = useNavigate();
  const previous = useRef<string | undefined>(undefined);
  const [custom,setCustom] = useState(false);

  useEffect(() => {
    const lastId = previous.current;
    previous.current = questionId;
    setCustom(false);
    const row = !selected && lastId && document.getElementById(lastId);
    if (row) {
      row.scrollIntoView({block:'center'});
      row.querySelector('a')?.focus({preventScroll:true});
    } else {
      window.scrollTo(0,0);
      if (selected) document.getElementById('lesson-title')?.focus({preventScroll:true});
    }
  },[selected, topic, folder, questionId]);

  if ((requested && requested !== folder) || (questionId && !selected)) {
    return <Navigate to={path} replace/>;
  }

  if (selected) {
    return (
      <section className="space-y-4" aria-label="Interactive simulation">
        <ModuleTabs />
        <header className="flex items-center justify-between gap-3 flex-wrap">
          <h1 id="lesson-title" tabIndex={-1} className="studio-subtitle outline-none">
            {topics[topic]} · {folder === 'notes' ? 'Notes' : 'PYQs'} · Question {index+1}
          </h1>
          <Button variant="outline" onClick={() => location.state?.fromList
            ? navigate(-1) : navigate(path,{replace:true})}>
            ← Back to {folder === 'notes' ? 'Notes' : 'PYQs'}
          </Button>
        </header>
        <div className="lesson-panel">
          <Lesson key={selected.id} q={selected} topic={topic}/>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5" aria-label="Interactive simulation">
      <ModuleTabs />
      <header className="flex flex-wrap justify-between gap-4 items-center">
        <h1 className="studio-title">{topics[topic]}</h1>
        <FolderSwitch topic={topic} folder={folder} lists={lists}/>
      </header>
      <section className="space-y-4" aria-label={folder === 'notes' ? 'Class notes' : 'Previous year questions'}>
        {list.map((q,j) => <QuestionRow key={q.id} path={path} q={q} index={j}/>)}
      </section>
      <div className="space-y-4 pb-12">
        <Button variant="outline" aria-expanded={custom} onClick={()=>setCustom(!custom)}>
          {custom?'Close editor':'Build your own machine'}
        </Button>
        {custom && children}
      </div>
    </section>
  );
}
