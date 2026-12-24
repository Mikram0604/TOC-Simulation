import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FlaskConical,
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
  { id: 'aim-theory', label: '1. Aim, Theory & Objectives' },
  { id: 'pretest', label: '2. Pretest' },
  { id: 'simulation', label: '3. Interactive Simulation' },
  { id: 'procedure-observations', label: '4. Procedure & Observations' },
  { id: 'posttest', label: '5. Posttest' },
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
  const Simulation = experiment.SimulationComponent;

  const handleLaunchExample = (config: QuestionBankLaunchConfig) => {
    setActiveTab('simulation');
    setLaunchRequest({ ...config, nonce: Date.now() });
    window.setTimeout(() => {
      simSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  return (
    <div className="min-w-0 space-y-5 [overflow-wrap:anywhere]">
      {/* Header banner */}
      <div className="rounded-xl border border-border-subtle bg-surface p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={onBackToModule}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Module {module.number}: {module.shortTitle}
            </button>

            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Experiment {experiment.number}: {experiment.title}
            </h1>
            <p className="text-sm text-ink-secondary">{experiment.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-elevated px-2.5 py-1 text-xs text-ink-secondary">
              <Clock className="h-3.5 w-3.5" />
              ~{experiment.estimatedMinutes} min
            </span>
            {experiment.syllabusRefs && experiment.syllabusRefs.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-elevated px-2.5 py-1 font-mono text-xs text-ink-secondary">
                Sec. {experiment.syllabusRefs.join(', ')}
              </span>
            )}
            <button
              type="button"
              onClick={onMarkComplete}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-semibold transition-colors ${
                isCompleted
                  ? 'border-accept bg-accept-soft text-accept'
                  : 'border-border-strong bg-surface text-ink-secondary hover:bg-elevated'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isCompleted ? 'Completed' : 'Mark Complete'}
            </button>
          </div>
        </div>

        {/* Section switcher tabs (keeps simulation central & avoids walls of text) */}
        <div className="mt-5 flex flex-wrap gap-1.5 border-t border-border-subtle pt-4">
          {SECTION_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => { setLaunchRequest(null); setActiveTab(tab.id); }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  active
                    ? 'bg-accent text-accent-fg'
                    : 'border border-border-subtle bg-canvas text-ink-secondary hover:bg-elevated hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 1: Aim, Theory & Learning Objectives */}
      {activeTab === 'aim-theory' && (
        <div className="space-y-4">
          <section className="rounded-xl border border-border-subtle bg-surface p-5">
            <div className="flex items-center gap-2 text-accent">
              <Target className="h-4 w-4" />
              <h2 className="text-base font-semibold text-ink">1. Aim</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{experiment.aim}</p>
          </section>

          <section className="rounded-xl border border-border-subtle bg-surface p-5">
            <div className="flex items-center gap-2 text-accent">
              <ListChecks className="h-4 w-4" />
              <h2 className="text-base font-semibold text-ink">2. Learning Objectives</h2>
            </div>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-ink-secondary">
              {experiment.learningObjectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-border-subtle bg-surface p-5">
            <div className="flex items-center gap-2 text-accent">
              <BookOpen className="h-4 w-4" />
              <h2 className="text-base font-semibold text-ink">3. Theory</h2>
            </div>
            <div className="mt-3 space-y-4">
              {experiment.theory.map((sec, idx) => (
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
          </section>
        </div>
      )}

      {/* Section 2: Pretest (kept mounted so answers and submitted score persist across tab switches) */}
      <section
        className={
          activeTab === 'pretest'
            ? 'rounded-xl border border-border-subtle bg-surface p-5'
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
      {activeTab === 'simulation' && (
        <section
          ref={simSectionRef}
          className="scroll-mt-16 rounded-xl border border-border-subtle bg-surface p-4 sm:p-5"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-accent" />
              <h2 className="text-base font-semibold text-ink">Interactive Simulation Lab</h2>
            </div>
            <span className="text-xs text-ink-muted">
              Aim: {experiment.aim}
            </span>
          </div>
          <Simulation onComplete={onMarkComplete} launchRequest={launchRequest} />
        </section>
      )}

      {/* Section 4: Procedure & Observations */}
      {activeTab === 'procedure-observations' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-xl border border-border-subtle bg-surface p-5">
            <div className="flex items-center gap-2 text-accent">
              <ClipboardCheck className="h-4 w-4" />
              <h2 className="text-base font-semibold text-ink">6. Procedure</h2>
            </div>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-ink-secondary">
              {experiment.procedure.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="rounded-xl border border-border-subtle bg-surface p-5">
            <div className="flex items-center gap-2 text-accent">
              <CheckCircle2 className="h-4 w-4" />
              <h2 className="text-base font-semibold text-ink">7. Observations & Results</h2>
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
            ? 'rounded-xl border border-border-subtle bg-surface p-5'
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
        <QuestionBank
          groups={experiment.questionBank}
          onLaunchExample={handleLaunchExample}
        />
      )}
    </div>
  );
}
