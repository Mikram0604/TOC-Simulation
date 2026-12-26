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
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { QuestionBank } from '@/components/QuestionBank';
import { Quiz } from '@/components/Quiz';
import type {
  ExperimentDefinition,
  ModuleDefinition,
  QuestionBankLaunchConfig,
  SimulationLaunchRequest,
} from '@/shared/types';

interface QuizScoreSummary {
  score: number;
  total: number;
}

interface ExperimentLayoutProps {
  module: ModuleDefinition;
  experiment: ExperimentDefinition;
  isCompleted: boolean;
  pretestScore?: QuizScoreSummary;
  posttestScore?: QuizScoreSummary;
  onMarkComplete: () => void;
  onToggleComplete?: () => void;
  onRecordQuizScore: (quizType: 'pretest' | 'posttest', score: number, total: number) => void;
  onBackToModule: () => void;
}

type ExperimentSectionId =
  | 'simulation'
  | 'aim-theory'
  | 'pretest'
  | 'procedure-observations'
  | 'posttest';

const TAB_BASE: { id: ExperimentSectionId; label: string }[] = [
  { id: 'aim-theory', label: 'Aim, Theory & Objectives' },
  { id: 'pretest', label: 'Pretest' },
  { id: 'simulation', label: 'Interactive Simulation' },
  { id: 'procedure-observations', label: 'Procedure & Observations' },
  { id: 'posttest', label: 'Posttest' },
];

const POSTTEST_PASS_RATIO = 0.5;

export function ExperimentLayout({
  module,
  experiment,
  isCompleted,
  pretestScore,
  posttestScore,
  onMarkComplete,
  onToggleComplete,
  onRecordQuizScore,
  onBackToModule,
}: ExperimentLayoutProps) {
  const hasAim = Boolean(experiment.aim?.trim());
  const hasObjectives = Boolean(experiment.learningObjectives && experiment.learningObjectives.length > 0);
  const hasTheory = Boolean(experiment.theory && experiment.theory.length > 0);
  const hasAimTheory = hasAim || hasObjectives || hasTheory;

  const hasProcedure = Boolean(experiment.procedure && experiment.procedure.length > 0);
  const hasObservations = Boolean(experiment.observations && experiment.observations.length > 0);
  const hasProcedureObs = hasProcedure || hasObservations;

  const showQuizzes = module.id !== 'module-1';
  const visibleTabs = useMemo(() => {
    const filtered = TAB_BASE.filter((tab) => {
      if (tab.id === 'pretest' || tab.id === 'posttest') return showQuizzes;
      if (tab.id === 'aim-theory') return hasAimTheory;
      if (tab.id === 'procedure-observations') return hasProcedureObs;
      return true;
    });
    return filtered.map((tab, idx) => ({
      id: tab.id,
      label: `${idx + 1}. ${tab.label}`,
    }));
  }, [hasAimTheory, hasProcedureObs, showQuizzes]);

  const [activeTab, setActiveTab] = useState<ExperimentSectionId>('simulation');
  const currentTab: ExperimentSectionId = visibleTabs.some((t) => t.id === activeTab)
    ? activeTab
    : 'simulation';
  const [launchRequest, setLaunchRequest] = useState<SimulationLaunchRequest | null>(null);
  const simSectionRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const Simulation = experiment.SimulationComponent;

  useEffect(() => {
    if (!visibleTabs.some((t) => t.id === activeTab)) {
      setActiveTab('simulation');
    }
  }, [activeTab, visibleTabs]);

  const handleLaunchExample = (config: QuestionBankLaunchConfig) => {
    setActiveTab('simulation');
    setLaunchRequest({ ...config, nonce: Date.now() });
    window.setTimeout(() => {
      simSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = visibleTabs.findIndex((t) => t.id === currentTab);
    if (currentIndex === -1) return;

    let nextIndex = -1;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % visibleTabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + visibleTabs.length) % visibleTabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = visibleTabs.length - 1;
    }

    if (nextIndex >= 0) {
      event.preventDefault();
      const target = visibleTabs[nextIndex];
      setLaunchRequest(null);
      setActiveTab(target.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="mx-auto max-w-[1140px] min-w-0 space-y-5 [overflow-wrap:anywhere]">
      {/* Header banner */}
      <div className="lab-print-hidden lab-glass rounded-2xl p-4 sm:p-6">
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

            <h1 className="lab-question-title">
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
              aria-pressed={isCompleted}
              onClick={onToggleComplete ?? onMarkComplete}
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
        <div
          role="tablist"
          aria-label="Experiment sections"
          onKeyDown={handleTabKeyDown}
          className="lab-sections mt-5 flex flex-wrap gap-1.5 border-t border-border-subtle pt-4"
        >
          {visibleTabs.map((tab, index) => {
            const active = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={`exp-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`exp-panel-${tab.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => {
                  setLaunchRequest(null);
                  setActiveTab(tab.id);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  active
                    ? 'bg-surface text-ink font-semibold shadow-sm'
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
      {hasAimTheory && (
        <div
          id="exp-panel-aim-theory"
          role="tabpanel"
          aria-labelledby="exp-tab-aim-theory"
          hidden={currentTab !== 'aim-theory'}
          className="space-y-4"
        >
          {hasAim && (
            <section className="lab-glass rounded-xl p-5">
              <div className="flex items-center gap-2 text-accent">
                <Target className="h-4 w-4" />
                <h2 className="text-base font-semibold text-ink">1. Aim</h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{experiment.aim}</p>
            </section>
          )}

          {hasObjectives && (
            <section className="lab-glass rounded-xl p-5">
              <div className="flex items-center gap-2 text-accent">
                <ListChecks className="h-4 w-4" />
                <h2 className="text-base font-semibold text-ink">2. Learning Objectives</h2>
              </div>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-ink-secondary">
                {(experiment.learningObjectives ?? []).map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            </section>
          )}

          {hasTheory && (
            <section className="lab-glass rounded-xl p-5">
              <div className="flex items-center gap-2 text-accent">
                <BookOpen className="h-4 w-4" />
                <h2 className="text-base font-semibold text-ink">3. Theory</h2>
              </div>
              <TheoryNotes sections={experiment.theory ?? []} />
            </section>
          )}
        </div>
      )}

      {/* Section 2: Pretest (kept mounted so answers and submitted score persist across tab switches) */}
      {showQuizzes && (
        <section
          id="exp-panel-pretest"
          role="tabpanel"
          aria-labelledby="exp-tab-pretest"
          hidden={currentTab !== 'pretest'}
          className="lab-glass rounded-xl p-5"
        >
          <Quiz
            title="Pretest — Diagnostic Check"
            questions={experiment.pretest}
            bestScore={pretestScore}
            onSubmitted={(score, total) => onRecordQuizScore('pretest', score, total)}
          />
        </section>
      )}

      {/* Section 3: Central Interactive Simulation */}
      <section
        ref={simSectionRef}
        id="exp-panel-simulation"
        role="tabpanel"
        aria-labelledby="exp-tab-simulation"
        hidden={currentTab !== 'simulation'}
        className="lab-glass lab-panel scroll-mt-16 p-3 sm:p-5"
      >
        <div className="lab-print-hidden mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-accent" />
            <h2 className="text-base font-semibold text-ink">Interactive Simulation Lab</h2>
          </div>
          {hasAim && <span className="text-xs text-ink-muted">Aim: {experiment.aim}</span>}
        </div>
        <ErrorBoundary title={`Simulation failed to render for ${experiment.title}`}>
          <Simulation onComplete={onMarkComplete} launchRequest={launchRequest} isActive={currentTab === 'simulation'} />
        </ErrorBoundary>
      </section>

      {/* Section 4: Procedure & Observations */}
      {hasProcedureObs && (
        <div
          id="exp-panel-procedure-observations"
          role="tabpanel"
          aria-labelledby="exp-tab-procedure-observations"
          hidden={currentTab !== 'procedure-observations'}
          className="grid gap-4 lg:grid-cols-2"
        >
          {hasProcedure && (
            <section className="lab-glass rounded-xl p-5">
              <div className="flex items-center gap-2 text-accent">
                <ClipboardCheck className="h-4 w-4" />
                <h2 className="text-base font-semibold text-ink">4. Procedure</h2>
              </div>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-ink-secondary">
                {(experiment.procedure ?? []).map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </section>
          )}

          {hasObservations && (
            <section className="lab-glass rounded-xl p-5">
              <div className="flex items-center gap-2 text-accent">
                <CheckCircle2 className="h-4 w-4" />
                <h2 className="text-base font-semibold text-ink">5. Observations & Results</h2>
              </div>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-secondary">
                {(experiment.observations ?? []).map((obs, idx) => (
                  <li key={idx}>{obs}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* Section 5: Posttest (kept mounted so answers and submitted score persist across tab switches) */}
      {showQuizzes && (
        <section
          id="exp-panel-posttest"
          role="tabpanel"
          aria-labelledby="exp-tab-posttest"
          hidden={currentTab !== 'posttest'}
          className="lab-glass rounded-xl p-5"
        >
          <Quiz
            title="Posttest — Concept Verification"
            questions={experiment.posttest}
            bestScore={posttestScore}
            passThreshold={POSTTEST_PASS_RATIO}
            onSubmitted={(score, total) => {
              onRecordQuizScore('posttest', score, total);
              if (total > 0 && score / total >= POSTTEST_PASS_RATIO) {
                onMarkComplete();
              }
            }}
          />
        </section>
      )}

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

export function TheoryNotes({ sections }: { sections: NonNullable<ExperimentDefinition['theory']> }) {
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
