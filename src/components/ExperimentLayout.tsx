import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ArrowDown,
  ArrowUp,
  ListChecks,
  Target,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { QuestionBank } from '@/components/QuestionBank';
import { Quiz } from '@/components/Quiz';
import type {
  ExperimentDefinition,
  ModuleDefinition,
  QuestionBankLaunchConfig,
  SimulationLaunchRequest,
} from '@/shared/types';

interface ExperimentLayoutProps {
  module: ModuleDefinition;
  experiment: ExperimentDefinition;
  isCompleted: boolean;
  onMarkComplete: () => void;
  onRecordQuizScore: (quizType: 'pretest' | 'posttest', score: number, total: number) => void;
  onBackToModule: () => void;
}

type ExperimentSectionId =
  | 'simulation'
  | 'aim-theory'
  | 'pretest'
  | 'procedure-observations'
  | 'posttest';

const SECTION_TABS: { id: ExperimentSectionId; label: string }[] = [
  { id: 'simulation', label: 'Simulation' },
  { id: 'aim-theory', label: 'Theory' },
  { id: 'procedure-observations', label: 'Procedure' },
  { id: 'pretest', label: 'Pretest' },
  { id: 'posttest', label: 'Posttest' },
];

export function ExperimentLayout({
  module,
  experiment,
  isCompleted,
  onMarkComplete,
  onRecordQuizScore,
  onBackToModule,
}: ExperimentLayoutProps) {
  const [activeTab, setActiveTab] = useState<ExperimentSectionId>('simulation');
  const [launchRequest, setLaunchRequest] = useState<SimulationLaunchRequest | null>(null);
  const simSectionRef = useRef<HTMLElement | null>(null);
  const questionsRef = useRef<HTMLDivElement>(null);
  const Simulation = experiment.SimulationComponent;

  const showSimulation = (config?: QuestionBankLaunchConfig) => {
    setActiveTab('simulation');
    if (config) setLaunchRequest({ ...config, nonce: Date.now() });
    window.requestAnimationFrame(() => {
      simSectionRef.current?.focus({ preventScroll: true });
      simSectionRef.current?.scrollIntoView({ block: 'start' });
    });
  };

  return (
    <div className="mx-auto max-w-[1140px] min-w-0 space-y-5 [overflow-wrap:anywhere]">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <div className="flex items-center gap-3">
            <button type="button" onClick={onBackToModule} className="flex items-center gap-1.5 py-1 font-medium text-accent hover:underline">
              <ArrowLeft className="h-4 w-4" /> Module {module.number}
            </button>
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {experiment.estimatedMinutes} min</span>
          </div>
          <button type="button" onClick={onMarkComplete} disabled={isCompleted}
            className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 font-medium ${isCompleted ? 'bg-accept-soft text-accept' : 'text-ink-secondary hover:bg-elevated'}`}>
            <CheckCircle2 className="h-4 w-4" /> {isCompleted ? 'Completed' : 'Mark complete'}
          </button>
        </div>
        <h1 className="lab-question-title mt-2">
          <span className="sr-only">Experiment {experiment.number}: </span>{experiment.title}
        </h1>
        <nav aria-label="Experiment sections" className="lab-glass lab-sections mt-4 grid grid-cols-3 gap-1 rounded-xl border border-border-subtle bg-surface p-1 sm:flex sm:flex-wrap">
          {SECTION_TABS.map(tab => (
            <button key={tab.id} type="button" aria-pressed={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-1 py-2.5 text-xs font-semibold transition-colors sm:flex-auto sm:px-3 sm:text-sm ${
                activeTab === tab.id ? 'bg-accent-soft text-accent' : 'text-ink-secondary hover:bg-canvas'
              }`}>
              {tab.label}
            </button>
          ))}
          {!!experiment.questionBank?.length && (
            <button type="button" onClick={() => {
              questionsRef.current?.focus({ preventScroll: true });
              questionsRef.current?.scrollIntoView({ block: 'start' });
            }}
              className="flex items-center justify-center gap-1 rounded-lg px-1 py-2 text-xs font-semibold text-ink-secondary hover:bg-canvas sm:flex-auto sm:px-3 sm:text-sm">
              Questions <ArrowDown className="h-3.5 w-3.5" />
            </button>
          )}
        </nav>
      </header>

      {/* Section 1: Aim, Theory & Learning Objectives */}
      {activeTab === 'aim-theory' && (
        <div className="space-y-4">
          <section className="lab-glass rounded-xl p-5">
            <div className="flex items-center gap-2 text-accent">
              <Target className="h-4 w-4" />
              <h2 className="text-base font-semibold text-ink">Aim</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{experiment.aim}</p>
            {!!experiment.syllabusRefs?.length && (
              <p className="mt-2 text-xs text-ink-muted">Textbook sections {experiment.syllabusRefs.join(', ')}</p>
            )}
          </section>

          <section className="lab-glass rounded-xl p-5">
            <div className="flex items-center gap-2 text-accent">
              <ListChecks className="h-4 w-4" />
              <h2 className="text-base font-semibold text-ink">Learning Objectives</h2>
            </div>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-ink-secondary">
              {experiment.learningObjectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </section>

          <section className="lab-glass rounded-xl p-5">
            <div className="flex items-center gap-2 text-accent">
              <BookOpen className="h-4 w-4" />
              <h2 className="text-base font-semibold text-ink">Theory</h2>
            </div>
            <TheoryNotes sections={experiment.theory} />
          </section>
        </div>
      )}

      {/* Section 2: Pretest (kept mounted so answers and submitted score persist across tab switches) */}
      <section
        className={
          activeTab === 'pretest'
            ? 'lab-glass rounded-xl p-5'
            : 'hidden'
        }
      >
        <Quiz
          title="Pretest — Diagnostic Check"
          questions={experiment.pretest}
          onSubmitted={(score, total) => onRecordQuizScore('pretest', score, total)}
        />
      </section>

      {/* Section 3: Central Interactive Simulation */}
      <section ref={simSectionRef} tabIndex={-1} aria-label="Interactive simulation" hidden={activeTab !== 'simulation'}
        className="lab-glass lab-panel scroll-mt-16 p-3 sm:p-5">
        <Simulation onComplete={onMarkComplete} launchRequest={launchRequest} isActive={activeTab === 'simulation'} />
      </section>

      {/* Section 4: Procedure & Observations */}
      {activeTab === 'procedure-observations' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="lab-glass rounded-xl p-5">
            <div className="flex items-center gap-2 text-accent">
              <ClipboardCheck className="h-4 w-4" />
              <h2 className="text-base font-semibold text-ink">Procedure</h2>
            </div>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-ink-secondary">
              {experiment.procedure.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="lab-glass rounded-xl p-5">
            <div className="flex items-center gap-2 text-accent">
              <CheckCircle2 className="h-4 w-4" />
              <h2 className="text-base font-semibold text-ink">Observations & Results</h2>
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-secondary">
              {experiment.observations.map((obs, idx) => (
                <li key={idx}>{obs}</li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {/* Section 5: Posttest (kept mounted so answers and submitted score persist across tab switches) */}
      <section
        className={
          activeTab === 'posttest'
            ? 'lab-glass rounded-xl p-5'
            : 'hidden'
        }
      >
        <Quiz
          title="Posttest — Concept Verification"
          questions={experiment.posttest}
          onSubmitted={(score, total) => {
            onRecordQuizScore('posttest', score, total);
            onMarkComplete();
          }}
        />
      </section>

      {/* University Question Bank (always visible as readable titles, never hidden behind another tab) */}
      {experiment.questionBank && experiment.questionBank.length > 0 && (
        <div ref={questionsRef} tabIndex={-1} className="scroll-mt-16">
          <button type="button" onClick={() => showSimulation()}
            className="mb-2 inline-flex items-center gap-1.5 py-2 text-sm font-medium text-accent hover:underline">
            <ArrowUp className="h-4 w-4" /> Back to simulation
          </button>
          <QuestionBank groups={experiment.questionBank} onLaunchExample={showSimulation} />
        </div>
      )}
    </div>
  );
}

export function TheoryNotes({ sections }: { sections: ExperimentDefinition['theory'] }) {
  return (
    <div className="mt-3 space-y-4">
      {sections.map((sec, idx) => (
        <div key={idx} className="rounded-lg border border-border-subtle bg-canvas p-4">
          <h3 className="text-sm font-semibold text-ink">{sec.heading}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{sec.body}</p>
          {sec.bullets && sec.bullets.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ink-secondary sm:text-sm">
              {sec.bullets.map((b, bIdx) => (
                <li key={bIdx}>{b}</li>
              ))}
            </ul>
          )}
          {sec.formalBlock && (
            <pre className="mt-2.5 whitespace-pre-wrap [overflow-wrap:anywhere] rounded-md border border-border-subtle bg-surface p-3 font-mono text-xs text-ink">
              {sec.formalBlock}
            </pre>
          )}
        </div>
      ))}
    </div>
  );
}
