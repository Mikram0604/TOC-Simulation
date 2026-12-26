import { ModuleTabs, introPath, topicIds } from '../components/ModuleTabs';
import { AdvancedLesson, Procedure, procedurePath } from '../components/TheoryGuide';
import {SymbolDictionary} from '../components/LearningTools';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from '../navigation';
import { Button } from '../ui/Button';
import type { Automaton } from '../automaton';
import { TransitionWalkthrough } from '../components/TransitionWalkthrough';
import { endingAB, evenLength } from '../data/introMachines';

const panel = 'surface-card theory-card space-y-3 p-4 sm:p-6';
const nextLink = 'inline-flex items-center min-h-11 text-accent font-semibold hover:underline';

function Basics({ word, change }: { word: string; change: (value: string) => void }) {
  const even = word.length % 2 === 0;
  return <>
    <section className={panel}>
      <h2 className="studio-subtitle">What is a finite automaton?</h2>
      <p>Imagine a gate that opens only after an even number of button presses. You can press <b>a</b> or <b>b</b>.
        The gate only needs to remember one thing. Is the count even or odd?</p>
      <p className="text-secondary">A <strong>finite automaton</strong> is a mathematical model of a machine that checks a rule.
        It reads one symbol at a time. A <strong>state</strong> records what it needs to remember.
        “Finite” means the machine has a fixed number of states. The gate needs just two.</p>
      <div className="theory-example space-y-2">
        <p><strong>Try two presses.</strong> Start at q0 with no input. Each press changes the count from even to odd or back again.</p>
        <code>q0 (even) —a→ q1 (odd) —b→ q0 (even)</code>
        <p>The word <code>ab</code> ends at q0, so the gate opens. The word <code>a</code> ends at q1, so it stays closed.</p>
      </div>
      <Link className="lab-primary theory-action" to="?section=dfa">See how a DFA works →</Link>
    </section>
    <details className="surface-card p-4">
      <summary className="cursor-pointer text-accent font-semibold">Symbol dictionary</summary>
      <div className="mt-3"><SymbolDictionary/></div>
    </details>
    <section className={panel}>
      <h2 className="studio-subtitle">From symbols to a string</h2>
      <dl className="grid gap-x-5 gap-y-1 sm:grid-cols-[auto_1fr] sm:gap-y-3">
        <dt className="font-semibold">Symbol</dt>
        <dd>One item the machine can read, such as <code>a</code>, <code>7</code> or <code>+</code>.</dd>
        <dt className="font-semibold">Alphabet (Σ)</dt>
        <dd>The finite set of allowed symbols. Our gate uses <code>Σ = {'{a, b}'}</code>. A keypad might use <code>{'{0, 1, …, 9}'}</code>.</dd>
        <dt className="font-semibold">String (w)</dt>
        <dd>A finite sequence of symbols, like <code>aa</code>, <code>aba</code> or <code>bbbb</code>. Repetition gives us infinitely many possible strings.</dd>
        <dt className="font-semibold">Empty string (ε)</dt>
        <dd>No symbols at all. Its length is zero. Say “epsilon”.</dd>
      </dl>
      <div className="rounded-[var(--radius-md)] bg-elevated p-4 space-y-3">
        <h3 className="font-semibold">Build a string</h3>
        <div className="flex flex-wrap gap-2">
          {['a', 'b'].map(letter => <Button key={letter} size="sm" disabled={word.length >= 12}
            onClick={() => change(word + letter)}>Add {letter}</Button>)}
          <Button variant="outline" size="sm" disabled={!word} onClick={() => change(word.slice(0, -1))}>Remove last</Button>
          <Button variant="outline" size="sm" disabled={!word} onClick={() => change('')}>Clear to ε</Button>
        </div>
        <div aria-live="polite" aria-atomic="true" className="space-y-3">
          <div className="flex flex-wrap gap-1.5 font-mono text-lg text-accent">
            {[...(word || 'ε')].map((letter, i) => <span key={i}
              className="grid place-items-center h-10 w-9 bg-surface border border-accent/40 rounded-[var(--radius-sm)]">{letter}</span>)}
          </div>
          <p className="text-sm flex flex-wrap gap-x-6 gap-y-1">
            <span>Length <code>|w| = {word.length}</code></span>
            <span>Reverse <code>w<sup>R</sup> = {[...word].reverse().join('') || 'ε'}</code></span>
            <strong className={even ? 'text-accept' : 'text-reject'}>{even ? 'Even · gate opens' : 'Odd · gate stays closed'}</strong>
          </p>
          {word.length === 12 && <p className="text-sm">This practice strip holds 12 symbols. Remove a symbol or clear to keep experimenting.</p>}
        </div>
      </div>
      <p className="text-secondary">Count the symbols to get the <b>length</b>, so |aaa| = 3. Read <b>ba</b> backwards to get <b>ab</b>.
        Joining <b>aa</b> and <b>ba</b> gives <b>aaba</b>. This is called <b>concatenation</b>.</p>
    </section>
    <section className={panel}>
      <h2 className="studio-subtitle">Which strings belong to a language?</h2>
      <p>A <strong>language</strong> is a set of strings. We can describe it with a rule.
        <strong> Σ*</strong> means all finite strings we can make from Σ, including ε.</p>
      <p><b>L₁ = {'{a}*'}</b> allows zero or more copies of a. Its strings are ε, a, aa, aaa, …</p>
      <p><b>L₂</b> contains all strings over <code>{'{a, b}'}</code> whose total length is even. Examples include ε, aa, ab, ba, bb, bbbb and abab.</p>
      <div className="bg-accent-soft rounded-[var(--radius-md)] p-4 space-y-1">
        <h3 className="font-semibold break-all">Your string · <code>{word || 'ε'}</code></h3>
        <p>{word.includes('b') ? 'Outside L₁ because it contains b.' : word ? 'In L₁ because every symbol is a.' : 'In L₁ because zero copies of a are allowed.'}</p>
        <p>{even ? 'In L₂' : 'Outside L₂'} because {word.length} is {even ? 'even' : 'odd'}.</p>
      </div>
    </section>
    <section className={panel}>
      <h2 className="studio-subtitle">How does the machine decide?</h2>
      <ol className="space-y-2 list-decimal pl-5 marker:text-accent">
        <li><b>Input tape.</b> Put the string in a row of boxes. Start on the left.</li>
        <li><b>Finite control.</b> Begin in the start state. Read a symbol and follow the matching arrow. Each move is a <b>transition</b>.</li>
        <li><b>Decision.</b> After the last symbol, accept if a path ends in a final state. Otherwise reject. For ε, check the start state straight away in a DFA or plain NFA.</li>
      </ol>
      <p className="text-secondary">A DFA follows one path. An NFA can follow several. Both recognize the same family of languages, called <strong>regular languages</strong>.</p>
      <Link className={nextLink} to="?section=dfa">Trace {word || 'ε'} in the DFA →</Link>
    </section>
  </>;
}

function MachineParts({ machine }: { machine: Automaton }) {
  const dfa = machine.kind === 'DFA';
  const parts = [
    ['Q', 'States', 'All the circles in the diagram.', '{' + machine.states.join(', ') + '}'],
    ['Σ', 'Input alphabet', 'The symbols the machine can read.', '{' + machine.alphabet.join(', ') + '}'],
    ['δ', 'Transition function', 'Which arrow or arrows to follow.', dfa ? 'δ(q0, a) = q1' : 'δ(q0, a) = {q0, q1}'],
    ['s', 'Start state', 'The circle with an arrow coming in from outside.', machine.start],
    ['F', 'Final states', 'The circles with a double outline.', '{' + machine.finals.join(', ') + '}'],
  ];
  return <section className={panel}>
    <h2 className="studio-subtitle">The five parts of this {machine.kind}</h2>
    <p>In your notes, <code>M = (Q, Σ, δ, s, F)</code> describes the whole machine.</p>
    <dl className="divide-y divide-subtle">
      {parts.map(([symbol, label, description, value]) =>
        <div key={symbol} className="grid sm:grid-cols-[minmax(0,1fr)_auto] items-center gap-1 py-3">
          <dt><span className="inline-block text-accent font-mono font-semibold w-7">{symbol}</span>
            <b>{label}</b><span className="block text-secondary ml-7">{description}</span></dt>
          <dd className="font-mono text-accent ml-7 sm:ml-0">{value}</dd>
        </div>)}
    </dl>
    <p className="text-secondary">Open the transition table above. Read across the row for <b>q0</b> to the column for <b>a</b>.
      {dfa ? ' You get one state, q1. We write δ ∶ Q × Σ → Q because each state and symbol give exactly one next state.'
        : <> You get two states, q0 and q1. We write δ ∶ Q × Σ → 2<sup>Q</sup> because the answer is a set of states. It can even be empty (∅).</>}</p>
    {!dfa && <p><b>∅ and ε mean different things.</b> An empty set (∅) means no next state.
      The empty string (ε) has no symbols. In an ε-NFA, an arrow marked ε lets you move without reading a symbol.</p>}
  </section>;
}

function MachineLesson({ dfa, word }: { dfa: boolean; word: string }) {
  const machine = dfa ? evenLength : endingAB;
  return <>
    <section className={panel}>
      {dfa ? <>
        <h2 className="studio-subtitle">DFA · Deterministic Finite Automaton</h2>
        <p>For each state and each input symbol, there is <strong>exactly one next state</strong>.
          This makes a DFA easy to run. Just remember the current state and follow the matching arrow.</p>
        <p><strong>Is the string length even?</strong> Start at <b>q0</b> for even length. Zero is even, so q0 is also a final state.
          Each <b>a</b> or <b>b</b> switches between q0 (even) and <b>q1</b> (odd). The gate opens if you finish at q0.</p>
      </> : <>
        <h2 className="studio-subtitle">NFA · Nondeterministic Finite Automaton</h2>
        <p>For one state and one symbol, there can be <strong>zero, one or several next states</strong>.
          Follow every possible path. Just one path needs to finish in a final state after reading the entire string.</p>
        <p><strong>Does the string end in ab?</strong> At <b>q0</b>, each <b>a</b> could start the ending.
          One path keeps looking at q0. Another moves to <b>q1</b> to wait for <b>b</b>. This lets the machine try a new starting point without losing an earlier possibility.</p>
        <p className="text-secondary">Try <b>aab</b>. The second a stops the first attempt and starts another. The last b reaches <b>q2</b>.
          Now try <b>aba</b>. The extra a leaves no path at q2.</p>
      </>}
      <Link className="lab-primary theory-action" to={procedurePath(dfa ? 'dfa' : 'nfa')}>View procedure →</Link>
    </section>
    <div className="lesson-panel intro-machine">
      <TransitionWalkthrough automaton={machine} defaultShowFull defaultInput={dfa ? word : 'aab'}
        rule={dfa ? '5' : 'intro-ends-ab'}
        quickInputs={(dfa ? ['aaba', 'aba'] : ['aab', 'aba']).map(value => ({ value }))} />
    </div>
    <MachineParts machine={machine} />
    <nav aria-label="Continue learning" className="flex flex-wrap items-center justify-between gap-x-5">
      <Link to={dfa ? '?section=nfa' : introPath} className={nextLink}>{dfa ? 'Next · How an NFA works →' : '← Back to basics'}</Link>
      <Link to={dfa ? '/modules/1/dfa' : '/modules/1/nfa'} className={nextLink}>Practise {machine.kind} questions →</Link>
    </nav>
  </>;
}

const lessons = [
  ['basics', 'FA basics'], ['dfa', 'DFA'], ['nfa', 'NFA'], ['epsilon', 'ε-NFA'],
  ['nfa-to-dfa', 'Conversion'], ['minimize', 'Minimization'], ['procedure', 'Procedure'],
] as const;

function TheoryArt() {
  return <svg className="theory-art" aria-hidden="true" viewBox="0 0 242 142" fill="none">
    <g stroke="currentColor" strokeWidth="1.5">
      <path d="M44 46H98 M141 46H195 M19 28C-2 -3 61 -3 39 28"/>
      <path d="M91 42l7 4-7 4m97-8 7 4-7 4M38 19l1 9 8-4"/>
      <circle cx="28" cy="46" r="19" fill="white"/>
      <circle cx="120" cy="46" r="19" fill="currentColor"/>
      <circle cx="217" cy="46" r="19" fill="white"/>
      <circle cx="217" cy="46" r="15"/>
    </g>
    <g fill="currentColor" textAnchor="middle">
      <text x="28" y="51">q0</text><text x="120" y="51" fill="white">q1</text><text x="217" y="51">q2</text>
      <text x="70" y="37">a</text><text x="168" y="37">b</text><text x="65" y="16">a,b</text>
      {['a','b','a','a','b'].map((symbol, i) =>
        <g key={i} transform={'translate(' + (i*45 + 10) + ' 91)'}>
          <rect width="39" height="39" rx="8" stroke={i === 4 ? '#c27906' : 'var(--border-subtle)'}
            fill={i === 4 ? '#ffda80' : 'white'}/>
          <text x="19.5" y="25">{symbol}</text>
        </g>
      )}
      <path d="M205 79h10l-5 7Z"/>
    </g>
  </svg>;
}

export function IntroductionPage() {
  const [params] = useSearchParams();
  const section = lessons.find(([id]) => id === params.get('section'))?.[0] ?? 'basics';
  const topic = topicIds.find(id => id === params.get('topic')) ?? 'dfa';
  const [word, setWord] = useState('aaba');
  useEffect(() => { window.scrollTo(0, 0); }, [section, topic]);
  return <div className="intro-home mx-auto space-y-5">
    <ModuleTabs />
    <header className="theory-header">
      <div className="space-y-3">
        <p className="studio-caption">Theory of Computation / Module 01</p>
        <h1 className="studio-title">Theory and procedures</h1>
        <p className="text-secondary">Learn how finite automata work, then follow a procedure in the simulator.</p>
      </div>
      <TheoryArt />
    </header>
    <nav aria-label="Introduction lessons" className="theory-sections lab-glass">
      {lessons.map(([id, label]) =>
        <Link key={id} to={id === 'basics' ? introPath : '?section=' + id}
          aria-current={section === id ? 'page' : undefined}>{label}</Link>
      )}
    </nav>
    {section === 'basics' ? <Basics word={word} change={setWord} />
      : section === 'procedure' ? <Procedure topic={topic} />
      : section === 'dfa' || section === 'nfa'
        ? <MachineLesson key={section} dfa={section === 'dfa'} word={word} />
        : <AdvancedLesson topic={section} />}
  </div>;
}
