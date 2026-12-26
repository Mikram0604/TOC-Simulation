import { ArrowRight, ArrowUp } from 'lucide-react';
import { useState } from 'react';
import { TheoryNotes } from '@/components/ExperimentLayout';
import type { ExperimentDefinition, ModuleDefinition } from '@/shared/types';
import { TM_PRESETS, runTuringMachine } from '../engine/turingMachine';

const topics = [
  ['tm', 'TM basics'], ['variants', 'Variants'], ['decidable', 'Decidability'],
  ['recursive', 'Recursive & RE'], ['lba', 'LBA'], ['halting', 'Halting'], ['procedure', 'Procedure'],
];
const variants = [
  ['multi', 'Multitape'], ['plane', '2-D TM'], ['twoWay', 'Two-way TM'], ['ntm', 'Nondeterministic'],
];

const lessons: Record<string, { title: string; text: string; example: string; conclusion: string }> = {
  multi: {
    title: 'Multitape Turing machine',
    text: 'One control reads several tapes at once. Each tape has its own head, so one head can move while another stays still.',
    example: 'Tape 1   B  0  0  1  1  B\nTape 2   B  0  0  B  B  B',
    conclusion: 'For 0011, copy the two 0s to tape 2. Match each 1 on tape 1 with a copied 0 by moving the second head back.',
  },
  plane: {
    title: 'Two-dimensional Turing machine',
    text: 'The tape is a grid. The head can move up, down, left or right. Each square holds one symbol and unused squares contain B.',
    example: '     B  B  B\n     B  X  B\n        ↑\n     B  1  B',
    conclusion: 'Start at 1 and move up one square to reach X. A single tape can store the visited squares as coordinates and symbols, so this model recognizes the same languages.',
  },
  twoWay: {
    title: 'Two-way infinite tape',
    text: 'The tape extends forever in both directions. Cell 0 is a reference point. A move left from cell 0 reaches cell −1.',
    example: 'Cell    −2  −1   0   1   2\nTape  …  B   X   a   b   B  …',
    conclusion: 'Start at a, move left and write X. A one-way tape can simulate both halves by keeping nonnegative and negative positions on separate tracks.',
  },
  ntm: {
    title: 'Nondeterministic Turing machine',
    text: 'A state and a symbol can allow several moves. A string belongs to the language if at least one path reaches an accepting state.',
    example: 'L = {a,b}*aba{a,b}*\nw = aababa',
    conclusion: 'The first a is followed by another a, so that attempt fails. Starting at the second a gives aba and that path accepts.',
  },
  decidable: {
    title: 'Decidable and undecidable problems',
    text: 'A decider must stop and give the correct yes or no answer for every input. An undecidable problem has no algorithm that can do this for every case.',
    example: 'L = { aⁿbⁿ | n ≥ 1 }\naabb  →  accept and halt\nabb   →  reject and halt',
    conclusion: 'Each successful pass marks one a and one b. A missing partner or a leftover symbol causes rejection. There are only finitely many pairs, so the machine always stops.',
  },
  recursive: {
    title: 'Recursive and recursively enumerable languages',
    text: 'A recursive language has a decider. A recursively enumerable (RE) language has a recognizer. Both must accept every member after finitely many steps.',
    example: 'w ∈ L   Both accept and halt.\nw ∉ L   A decider rejects and halts.\n        A recognizer may reject or loop.',
    conclusion: 'Every recursive language is RE. HALT is an example of an RE language that is undecidable. Simulating a program confirms when it stops, but waiting longer cannot prove it will run forever.',
  },
  lba: {
    title: 'Linear bounded automaton',
    text: 'An LBA works in space bounded by a constant times the input length. In our example the head stays between the two end markers and cannot overwrite them.',
    example: 'L = { aⁿbⁿcⁿ | n ≥ 1 }\n¢ a a b b c c $\n¢ X a Y b Z c $\n¢ X X Y Y Z Z $',
    conclusion: 'Each pass marks one a, one b and one c. The markers stay fixed. A finite tape gives only finitely many possible configurations, so membership can be decided by exploring them.',
  },
  halting: {
    title: 'The halting problem',
    text: 'Given a program P and input I, will P ever stop? Suppose a machine HM always answers this correctly. Build a program IM that asks HM about its own argument running on itself and does the opposite.',
    example: 'IM(P) queries HM(P, P)\nYES  →  loop forever\nNO   →  halt',
    conclusion: 'Now run IM on IM. If HM predicts a halt, IM loops. If HM predicts a loop, IM halts. Both predictions fail, so a universal halting decider cannot exist.',
  },
};

function TopicRow({ options, selected, choose, label }: {
  options: string[][]; selected: string; choose: (key: string) => void; label: string;
}) {
  return (
    <nav aria-label={label} className={`lab-glass grid gap-1 rounded-xl border border-border-subtle bg-surface p-1 sm:flex sm:flex-wrap ${
      options.length >= 6 ? 'grid-cols-3' : 'grid-cols-2'
    }`}>
      {options.map(([id, name]) => (
        <button key={id} type="button" aria-pressed={selected === id} onClick={() => choose(id)}
          className={`min-h-11 rounded-lg px-1 py-2 text-xs font-semibold sm:flex-auto sm:px-3 sm:text-sm ${id === 'procedure' ? 'col-span-3' : ''} ${
            selected === id ? 'bg-accent-soft text-accent' : 'text-ink-secondary hover:bg-canvas'
          }`}>{name}</button>
      ))}
    </nav>
  );
}

const tuple = [
  ['Q', 'Finite set of states'], ['Σ', 'Input alphabet'], ['Γ', 'Tape alphabet, including B'],
  ['δ', 'Transition function'], ['q₀', 'Starting state'], ['B', 'Blank symbol'], ['F', 'Set of accepting states'],
];
const firstMoves = runTuringMachine(TM_PRESETS[0], '0011').steps.slice(0, 2);

function Basics() {
  const [moved, setMoved] = useState(false);
  const step = firstMoves[moved ? 1 : 0];
  return (
    <>
      <h2 className="text-xl font-bold">What is a Turing machine?</h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary">
        A Turing machine reads and writes one symbol at a time on a tape. Its finite control remembers the current state.
        Together, the state and the symbol under the head tell the machine which rule to use.
      </p>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
        <div>
          <h3 className="font-semibold">The seven parts of a TM</h3>
          <p className="my-3 font-mono font-semibold text-accent">M = (Q, Σ, Γ, δ, q₀, B, F)</p>
          <dl className="divide-y divide-border-subtle text-sm">
            {tuple.map(([symbol, meaning]) => (
              <div className="flex gap-2 py-2" key={symbol}>
                <dt className="w-8 font-mono font-bold text-accent">{symbol}</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="min-w-0 rounded-xl border border-border-subtle bg-canvas p-3 sm:p-5">
          <h3 className="font-semibold">Example · One move on 0011</h3>
          <p className="mt-1 text-sm text-ink-secondary">L = {'{ 0ⁿ1ⁿ | n ≥ 1 }'}, n = 2</p>
          <div className="mx-auto mt-5 max-w-xs">
            <div className="grid grid-cols-6 rounded-lg border border-border-strong bg-surface">
              {step.tape.map((symbol, i) => (
                <span key={i} className={`border-r border-border-strong py-2 text-center font-mono text-lg font-semibold last:border-0 ${
                  step.headIndex === i ? 'm5-head-cell' : ''
                }`}>{symbol}</span>
              ))}
            </div>
            <div className="grid grid-cols-6 items-center pt-1 text-accent">
              <ArrowUp style={{ gridColumn: step.headIndex + 1 }} className="mx-auto h-5 w-5" />
              <span className="col-span-3 text-xs font-semibold">Read/write head</span>
            </div>
            <p className="mt-2 text-center text-xs text-ink-secondary">Finite control · {step.state}</p>
          </div>
          <p className="mt-5 font-mono text-sm font-semibold">δ(q₀, 0) = (q₁, X, R)</p>
          <p aria-live="polite" className="mt-1 text-sm leading-relaxed text-ink-secondary">
            {moved ? 'The first 0 is now X. The head moved right to the next 0 and the state changed to q₁.'
              : 'In state q₀, read 0, write X and move right into state q₁. L means left and S means stay.'}
          </p>
          <button type="button" onClick={() => setMoved(!moved)}
            className="mt-3 rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm font-semibold text-accent hover:bg-accent-soft">
            {moved ? 'Reset example' : 'Show first move'}
          </button>
        </div>
      </div>
    </>
  );
}

interface TopicProps {
  module: ModuleDefinition;
  topic: string;
  setTopic: (topic: string) => void;
  variant: string;
  setVariant: (variant: string) => void;
  openLab: (lab: ExperimentDefinition, mode?: string) => void;
}

export function TheoryTopics({ module, topic, setTopic, variant, setVariant, openLab }: TopicProps) {
  if (topic === 'procedure') {
    return (
      <>
        <TopicRow label="Theory topics" options={topics} selected={topic} choose={setTopic} />
        <article className="lab-glass space-y-4 rounded-2xl border border-border-subtle bg-surface p-4 sm:p-6">
          <h2 className="text-xl font-semibold">Lab procedures</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">Choose a question and use the simulation controls right away. You can try the optional quick check at any time. Open the worked answer to compare your steps.</p>
          {module.experiments.map(lab => (
            <details key={lab.id} className="rounded-xl border border-border-subtle p-4" open={lab.number === 1}>
              <summary className="cursor-pointer font-semibold text-accent">{lab.title}</summary>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink-secondary">
                <p>{lab.aim}</p>
                <h3 className="font-semibold text-ink">Steps</h3>
                <ol className="list-decimal space-y-2 pl-5">
                  {lab.procedure?.map(step => <li key={step}>{step}</li>)}
                </ol>
                <h3 className="font-semibold text-ink">Observations</h3>
                <ul className="list-disc space-y-1 pl-5">
                  {lab.observations?.map(note => <li key={note}>{note}</li>)}
                </ul>
                <details>
                  <summary className="cursor-pointer font-medium text-ink">Learning objectives and reading</summary>
                  <ul className="my-2 list-disc pl-5">{lab.learningObjectives?.map(goal => <li key={goal}>{goal}</li>)}</ul>
                  Textbook sections {lab.syllabusRefs?.join(', ')}
                </details>
                <button type="button" className="font-semibold text-accent hover:underline" onClick={() => openLab(lab)}>Browse questions →</button>
              </div>
            </details>
          ))}
        </article>
      </>
    );
  }

  const key = topic === 'variants' ? variant : topic;
  const notes = module.experiments.flatMap(lab => lab.theory ?? []).filter(section => section.topic === key);
  const lesson = lessons[key];
  const mode = key === 'multi' ? 'multitape' : ['ntm', 'lba', 'halting'].includes(key) ? key : undefined;
  const target = module.experiments[topic === 'variants' || topic === 'lba' ? 1 : topic === 'halting' ? 2 : 0];
  return (
    <>
      <TopicRow label="Theory topics" options={topics} selected={topic} choose={setTopic} />
      <article className="lab-glass rounded-2xl border border-border-subtle bg-surface p-4 sm:p-6">
        {topic === 'variants' && (
          <div className="mb-5">
            <TopicRow label="Machine variants" options={variants} selected={variant} choose={setVariant} />
          </div>
        )}
        {key === 'tm' ? <Basics /> : (
          <div className="max-w-3xl space-y-3 text-sm leading-relaxed text-ink-secondary">
            <h2 className="text-xl font-bold text-ink">{lesson.title}</h2>
            <p>{lesson.text}</p>
            <pre className="whitespace-pre-wrap rounded-xl bg-accent-soft p-4 font-mono text-xs leading-6 text-accent sm:text-sm">{lesson.example}</pre>
            <p>{lesson.conclusion}</p>
          </div>
        )}
        <button type="button" onClick={() => openLab(target, mode)}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover">
          {target.number === 1 ? 'Open Turing Machine' : target.number === 2 ? 'Explore extensions' : 'Explore the halting problem'}
          <ArrowRight className="h-4 w-4" />
        </button>
        {notes.length > 0 && (
          <details key={key} className="mt-5 border-t border-border-subtle pt-4">
            <summary className="cursor-pointer text-sm font-semibold text-accent">Definitions and further reading</summary>
            <TheoryNotes sections={notes} />
          </details>
        )}
      </article>
    </>
  );
}
