import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FlaskConical,
  History,
  Layers,
  Lock,
  RotateCcw,
} from 'lucide-react';
import { useState } from 'react';
import type { LabRoute } from '@/app/router';
import type { ModuleDefinition, ModuleId, RecentExperimentEntry } from '@/shared/types';

interface DashboardProps {
  modules: ModuleDefinition[];
  recentExperiments: RecentExperimentEntry[];
  completedCount: number;
  totalExperimentsCount: number;
  hasProgressData: boolean;
  storageError: string | null;
  isCompleted: (moduleId: ModuleId, experimentId: string) => boolean;
  onResetProgress: () => void;
  onNavigate: (route: LabRoute) => void;
}

export function Dashboard({
  modules,
  recentExperiments,
  completedCount,
  totalExperimentsCount,
  hasProgressData,
  storageError,
  isCompleted,
  onResetProgress,
  onNavigate,
}: DashboardProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const progressPercent =
    totalExperimentsCount > 0
      ? Math.min(100, Math.max(0, Math.round((completedCount / totalExperimentsCount) * 100)))
      : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {storageError && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-warn/40 bg-warn-soft px-4 py-3 text-xs text-warn"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Progress could not be saved in browser storage ({storageError}). Changes will remain
            available only for this session.
          </span>
        </div>
      )}

      {/* Hero / Introduction */}
      <section className="rounded-xl border border-border-subtle bg-surface p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-3xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-accent-soft px-3 py-0.5 text-xs font-semibold text-accent">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              Interactive Virtual Laboratory
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Theory of Computation — Virtual Lab
            </h1>
            <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
              An interactive simulation laboratory for Theory of Computation. Step through formal
              machine executions, inspect tape and state transitions, test custom inputs, and
              verify results against textbook definitions.
            </p>
          </div>

          {/* Overall Progress Card */}
          <div className="min-w-[230px] rounded-lg border border-border-subtle bg-canvas p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary">
              <span>Lab Completion</span>
              <span className="font-mono text-ink">{progressPercent}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Overall lab completion"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              {completedCount} of {totalExperimentsCount} available experiments completed
            </p>
            {hasProgressData && (
              <div className="mt-3 border-t border-border-subtle pt-2.5">
                {!confirmingReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted hover:text-reject"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Reset progress
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="text-ink-secondary">Clear saved data?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmingReset(false);
                      }}
                      className="rounded bg-reject px-2 py-0.5 font-semibold text-accent-fg hover:opacity-90"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingReset(false)}
                      className="rounded border border-border-strong bg-surface px-2 py-0.5 font-medium text-ink-secondary hover:bg-elevated"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recently Accessed Experiments */}
      {recentExperiments.length > 0 && (
        <section className="rounded-xl border border-border-subtle bg-surface p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <History className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-ink">Recently Accessed Experiments</h2>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {recentExperiments.map((entry) => (
              <button
                key={`${entry.moduleId}:${entry.experimentId}`}
                type="button"
                onClick={() =>
                  onNavigate({
                    kind: 'experiment',
                    moduleId: entry.moduleId,
                    experimentId: entry.experimentId,
                  })
                }
                className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-canvas px-3 py-2.5 text-left transition-colors hover:border-accent hover:bg-elevated"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-ink-muted">{entry.moduleTitle}</div>
                  <div className="text-xs font-semibold text-ink">{entry.title}</div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Five Module Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-accent" />
            <h2 className="text-base font-semibold text-ink">Course Syllabus Modules</h2>
          </div>
          <span className="text-xs text-ink-muted">5 Syllabus Modules</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {modules.map((mod) => {
            const modCompleted = mod.experiments.filter((exp) =>
              isCompleted(mod.id, exp.id),
            ).length;
            const isReady = mod.status === 'implemented';
            const cardTitle = isReady ? mod.title : `Module ${mod.number}`;
            const cardDescription = isReady
              ? mod.description
              : `Syllabus topics and interactive experiments for Module ${mod.number} are coming soon.`;

            return (
              <article
                key={mod.id}
                className={`flex flex-col justify-between rounded-xl border bg-surface p-5 transition-colors ${
                  isReady ? 'border-border-strong' : 'border-border-subtle'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
                      Module {mod.number}
                    </span>
                    <div className="flex items-center gap-2">
                      {mod.syllabusHours !== undefined && mod.syllabusHours > 0 && (
                        <span className="inline-flex items-center gap-1 rounded bg-elevated px-2 py-0.5 text-[11px] text-ink-secondary">
                          <Clock className="h-3 w-3" />
                          {mod.syllabusHours} Hours
                        </span>
                      )}
                      {isReady ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accept-soft px-2.5 py-0.5 text-[11px] font-semibold text-accept">
                          <CheckCircle2 className="h-3 w-3" />
                          Active ({modCompleted}/{mod.experiments.length})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-elevated px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
                          <Lock className="h-3 w-3" />
                          Coming Soon
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-2 text-lg font-bold text-ink">{cardTitle}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                    {cardDescription}
                  </p>

                  {mod.textbookSections && mod.textbookSections.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5 text-ink-muted" />
                      <span className="text-[11px] font-medium text-ink-muted">Textbook Sec:</span>
                      {mod.textbookSections.map((sec) => (
                        <span
                          key={sec}
                          className="rounded border border-border-subtle bg-canvas px-1.5 py-0.5 font-mono text-[11px] text-ink-secondary"
                        >
                          {sec}
                        </span>
                      ))}
                    </div>
                  )}

                  {mod.experiments.length > 0 && (
                    <div className="mt-4 space-y-1.5 border-t border-border-subtle pt-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                        Experiments
                      </div>
                      {mod.experiments.map((exp) => {
                        const done = isCompleted(mod.id, exp.id);
                        return (
                          <button
                            key={exp.id}
                            type="button"
                            onClick={() =>
                              onNavigate({
                                kind: 'experiment',
                                moduleId: mod.id,
                                experimentId: exp.id,
                              })
                            }
                            className="flex w-full items-center justify-between gap-2 rounded-md border border-border-subtle bg-canvas px-3 py-2 text-left text-xs transition-colors hover:border-accent hover:bg-accent-soft/40"
                          >
                            <span className="flex min-w-0 items-center gap-2 font-medium text-ink">
                              {done ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-accept" />
                              ) : (
                                <FlaskConical className="h-3.5 w-3.5 shrink-0 text-accent" />
                              )}
                              <span>
                                Exp {exp.number}: {exp.title}
                              </span>
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                  <span className="text-[11px] text-ink-muted">
                    Owner: <strong className="text-ink-secondary">{mod.owner ?? 'Unassigned'}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate({ kind: 'module', moduleId: mod.id })}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isReady
                        ? 'bg-accent text-accent-fg hover:bg-accent-hover'
                        : 'border border-border-strong bg-canvas text-ink-secondary hover:bg-elevated'
                    }`}
                  >
                    <span>{isReady ? 'Open Module' : 'View Module'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
