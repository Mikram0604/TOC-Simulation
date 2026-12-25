import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FlaskConical,
  Lock,
} from 'lucide-react';
import type { LabRoute } from '@/app/router';
import type { ModuleDefinition, ModuleId } from '@/shared/types';

interface ModulePageProps {
  module: ModuleDefinition;
  quizScores: Record<string, { score: number; total: number }>;
  isCompleted: (moduleId: ModuleId, experimentId: string) => boolean;
  onNavigate: (route: LabRoute) => void;
}

export function ModulePage({ module, quizScores, isCompleted, onNavigate }: ModulePageProps) {
  const completedInModule = module.experiments.filter((exp) =>
    isCompleted(module.id, exp.id),
  ).length;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-xl border border-border-subtle bg-surface p-5 sm:p-6">
        <button
          type="button"
          onClick={() => onNavigate({ kind: 'dashboard' })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Dashboard
        </button>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
            Module {module.number}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {module.experiments.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accept-soft px-2.5 py-1 text-xs font-semibold text-accept">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {completedInModule}/{module.experiments.length} Done
              </span>
            )}
            {module.syllabusHours !== undefined && module.syllabusHours > 0 && (
              <span className="inline-flex items-center gap-1 rounded bg-elevated px-2.5 py-1 text-xs text-ink-secondary">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {module.syllabusHours} Hours
              </span>
            )}
            <span className="rounded bg-elevated px-2.5 py-1 text-xs text-ink-secondary">
              Owner: <strong>{module.owner ?? 'Unassigned'}</strong>
            </span>
          </div>
        </div>

        <h1 className="mt-2 text-2xl font-bold text-ink">{module.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{module.description}</p>

        {module.textbookSections && module.textbookSections.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4 text-xs">
            <BookOpen className="h-4 w-4 text-accent" aria-hidden="true" />
            <span className="font-semibold text-ink-secondary">Prescribed Textbook Sections:</span>
            {module.textbookSections.map((sec) => (
              <span
                key={sec}
                className="rounded border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-ink"
              >
                {sec}
              </span>
            ))}
          </div>
        )}

        {module.topics.length > 0 && (
          <div className="mt-4 border-t border-border-subtle pt-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Syllabus Coverage
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-secondary">
              {module.topics.map((topic, idx) => (
                <li key={idx}>{topic}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Placeholder / empty state */}
      {module.status === 'placeholder' ? (
        <div className="rounded-xl border border-dashed border-border-strong bg-surface p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-elevated text-ink-muted">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-3 text-lg font-semibold text-ink">
            Module {module.number} Placeholder Page
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-ink-secondary">
            This module slot is reserved for{' '}
            <strong>{module.owner ?? `Module ${module.number} Owner`}</strong>. No syllabus topics or
            experiments have been fabricated here. To integrate this module, implement experiments
            inside{' '}
            <code className="rounded bg-elevated px-1.5 py-0.5 font-mono text-xs text-ink">
              src/modules/{module.id}/index.ts
            </code>{' '}
            following{' '}
            <code className="rounded bg-elevated px-1.5 py-0.5 font-mono text-xs text-ink">
              MODULE_CONTRACT.md
            </code>
            .
          </p>
        </div>
      ) : module.experiments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-strong bg-surface p-8 text-center">
          <h2 className="text-lg font-semibold text-ink">No Experiments Published Yet</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-ink-secondary">
            Module {module.number} is marked implemented but does not currently list any
            experiments.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-ink">
            Interactive Laboratory Experiments ({module.experiments.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {module.experiments.map((exp) => {
              const done = isCompleted(module.id, exp.id);
              const pretest = quizScores[`${module.id}:${exp.id}:pretest`];
              const posttest = quizScores[`${module.id}:${exp.id}:posttest`];
              return (
                <div
                  key={exp.id}
                  className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-accent">
                        Experiment {exp.number}
                      </span>
                      <div className="flex items-center gap-2">
                        {exp.syllabusRefs && exp.syllabusRefs.length > 0 && (
                          <span className="rounded bg-elevated px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                            Sec. {exp.syllabusRefs.join(', ')}
                          </span>
                        )}
                        {done && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-accept-soft px-2 py-0.5 text-[11px] font-semibold text-accept">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Done
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="mt-2 text-base font-bold text-ink">{exp.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                      {exp.subtitle}
                    </p>

                    {(pretest || posttest) && (
                      <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-ink-secondary">
                        {pretest && (
                          <span className="rounded border border-border-subtle bg-canvas px-2 py-0.5 font-mono">
                            Pretest best: {pretest.score}/{pretest.total}
                          </span>
                        )}
                        {posttest && (
                          <span className="rounded border border-border-subtle bg-canvas px-2 py-0.5 font-mono">
                            Posttest best: {posttest.score}/{posttest.total}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      ~{exp.estimatedMinutes} min
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({
                          kind: 'experiment',
                          moduleId: module.id,
                          experimentId: exp.id,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg hover:bg-accent-hover"
                    >
                      <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                      Launch Lab
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
