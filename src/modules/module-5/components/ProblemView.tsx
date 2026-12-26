import { ArrowLeft, BookOpen, CheckCircle2, ChevronDown, Lightbulb } from 'lucide-react';
import { useRef, useState } from 'react';
import { QuestionAnswer } from '@/components/QuestionBank';
import type { ExperimentDefinition, SimulationLaunchRequest } from '@/shared/types';
import { PCP_PRESETS } from '../engine/undecidability';
import { DominoRow } from './ClassSolutions';
import type { Problem } from '../data/problems';

interface ProblemViewProps {
  problem: Problem;
  lab: ExperimentDefinition;
  active: boolean;
  custom: boolean;
  back: () => void;
  markComplete: () => void;
  completed: boolean;
}

export function ProblemView({ problem, lab, active, custom, back, markComplete, completed }: ProblemViewProps) {
  const { check, group, item, formula } = problem;
  const [answer, setAnswer] = useState<number>();
  const [launch, setLaunch] = useState<SimulationLaunchRequest>(() => ({
    ...item.launchConfig,
    ...(custom && lab.number === 3 ? { mode: 'custom' } : {}),
    autoPlay: false,
    nonce: 0,
  }));
  const tiles = PCP_PRESETS.find(p => p.id === item.launchConfig?.presetId);
  const simRef = useRef<HTMLElement>(null);
  const solution = useRef<HTMLDetailsElement>(null);
  const Simulation = lab.SimulationComponent;
  const correct = answer === check.correct;
  const focusSimulation = () => {
    simRef.current?.focus({ preventScroll: true });
    simRef.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <div className="space-y-4">
      <button type="button" onClick={back} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-accent hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to questions
      </button>
      <header className="m5-problem-heading">
        <h1 className="lab-question-title">{custom ? (lab.number === 3 ? 'Build a domino set' : 'Try your own input') : check.title}</h1>
        {tiles ? (
          <div className="mt-3">
            <DominoRow instance={tiles} sequence={tiles.dominoes.map(tile => tile.index)} />
          </div>
        ) : <p className="m5-formula mt-1 text-accent">{formula}</p>}
        {!custom && (
          <p className="mt-2 text-sm text-ink-secondary">
            {problem.pyq ? 'PYQ · ' + item.examSessions?.join(' · ') : 'Practice'}
            {item.marks && ' · ' + item.marks}
          </p>
        )}
        <details className="m5-check lab-glass group">
          <summary className="flex min-h-11 list-none items-center justify-between gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-accent hover:bg-accent-soft [&::-webkit-details-marker]:hidden">
            <span>Quick check <span className="font-normal text-ink-secondary">(optional)</span></span>
            <ChevronDown className="h-4 w-4 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <section aria-label="Quick check" className="px-4 pb-4">
            <h2 className="mt-2 font-semibold">{check.prompt}</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {check.choices.map((choice, i) => {
                const selected = answer === i;
                return (
                  <button type="button" key={choice} aria-pressed={selected} onClick={() => setAnswer(i)}
                    className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm font-medium ${
                      selected ? (correct ? 'border-accept bg-accept-soft text-accept' : 'border-warn bg-warn-soft text-warn')
                        : 'border-border-subtle hover:border-accent hover:bg-accent-soft'
                    }`}>
                    <span className="font-semibold">{'ABC'[i]}.</span> {choice}
                  </button>
                );
              })}
            </div>
            <div role="status" aria-live="polite">
              {answer !== undefined && (
                <div className={`mt-3 flex items-start gap-2 text-sm leading-relaxed ${correct ? 'text-accept' : 'text-warn'}`}>
                  {correct ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />}
                  <p><strong>{correct ? 'Correct.' : 'The answer is ' + 'ABC'[check.correct] + '.'}</strong> {check.why}</p>
                </div>
              )}
            </div>
          </section>
        </details>
      </header>
      <section aria-label="Interactive simulation" ref={simRef} tabIndex={-1}
        className="m5-simulation lab-glass lab-panel scroll-mt-20 p-3 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Simulation</h2>
          {!custom && (
            <button type="button" onClick={() => {
              if (!solution.current) return;
              solution.current.open = true;
              solution.current.querySelector('summary')?.focus({ preventScroll: true });
              solution.current.scrollIntoView({ block: 'start' });
            }} className="inline-flex items-center gap-2 py-2 text-sm font-semibold text-accent hover:underline">
              <BookOpen className="h-4 w-4" /> Worked answer
            </button>
          )}
        </div>
        <Simulation fixedProblem isActive={active} launchRequest={launch} onComplete={markComplete} />
      </section>
      {!custom && (
        <details ref={solution} className="lab-glass scroll-mt-20 rounded-2xl border border-border-subtle bg-surface">
          <summary className="p-4 font-semibold text-accent">Worked answer · {item.questionNumber}</summary>
          <QuestionAnswer item={item} group={group} onLaunchExample={config => {
            setLaunch(prev => ({ ...config, nonce: prev.nonce + 1 }));
            focusSimulation();
          }} />
        </details>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="py-2 text-sm font-semibold text-accent" onClick={back}>← Back to questions</button>
        <button type="button" className="inline-flex items-center gap-2 py-2 text-sm font-semibold text-accept" disabled={completed} onClick={markComplete}>
          <CheckCircle2 className="h-4 w-4" /> {completed ? 'Lab completed' : 'Mark lab complete'}
        </button>
      </div>
    </div>
  );
}
