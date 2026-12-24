import { BookOpen, CheckCircle2, ChevronDown, ChevronRight, FileQuestion, Play } from 'lucide-react';
import { useState } from 'react';
import type { QuestionBankGroup, QuestionBankLaunchConfig } from '@/shared/types';

interface QuestionBankProps {
  groups: QuestionBankGroup[];
  onLaunchExample?: (config: QuestionBankLaunchConfig) => void;
}

export function QuestionBank({ groups, onLaunchExample }: QuestionBankProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  if (groups.length === 0) return null;

  const allIds = groups.flatMap((g) => g.questions.map((q) => q.id));
  const anyExpanded = allIds.some((id) => expandedIds[id]);

  const toggleQuestion = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAll = () => {
    if (anyExpanded) {
      setExpandedIds({});
    } else {
      const next: Record<string, boolean> = {};
      for (const id of allIds) next[id] = true;
      setExpandedIds(next);
    }
  };

  return (
    <section
      aria-label="University Syllabus Question Bank"
      className="[overflow-wrap:anywhere] rounded-xl border border-border-subtle bg-surface p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2">
          <FileQuestion className="h-4 w-4 text-accent" />
          <div>
            <h2 className="text-base font-semibold text-ink">
              University Question Bank &amp; Worked Solutions
            </h2>
            <p className="text-xs text-ink-muted">
              Click any question title below to expand the complete statement, step-by-step solution, and final answer.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleAll}
          className="rounded-md border border-border-strong bg-canvas px-2.5 py-1 text-xs font-medium text-ink-secondary hover:bg-elevated hover:text-ink"
        >
          {anyExpanded ? 'Collapse All' : 'Expand All'}
        </button>
      </div>

      <div className="space-y-5">
        {groups.map((group) => (
          <div key={group.id} className="space-y-2.5">
            <div>
              <h3 className="text-sm font-bold text-ink">{group.heading}</h3>
              {group.description && (
                <p className="mt-0.5 text-xs text-ink-muted">{group.description}</p>
              )}
            </div>

            <div className="space-y-2">
              {group.questions.map((item) => {
                const isOpen = Boolean(expandedIds[item.id]);

                return (
                  <div
                    key={item.id}
                    className={`rounded-lg border transition-colors ${
                      isOpen
                        ? 'border-accent/50 bg-canvas'
                        : 'border-border-subtle bg-canvas/60 hover:border-border-strong'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleQuestion(item.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-start justify-between gap-3 px-3.5 py-3 text-left"
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        {isOpen ? (
                          <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                        ) : (
                          <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-accent-soft px-1.5 py-0.5 font-mono text-[11px] font-bold text-accent">
                              {item.questionNumber}
                            </span>
                            {item.marks && (
                              <span className="rounded bg-elevated px-1.5 py-0.5 text-[11px] font-medium text-ink-secondary">
                                {item.marks}
                              </span>
                            )}
                            {item.examSessions && item.examSessions.length > 0 && (
                              <span className="text-[11px] text-ink-muted">
                                {item.examSessions.join(' · ')}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-sm font-semibold text-ink">
                            {item.title}
                          </div>
                        </div>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="space-y-3 border-t border-border-subtle bg-surface px-4 py-3.5 text-sm">
                        {/* Complete Question Statement */}
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            Question Statement
                          </div>
                          <p className="mt-1 font-medium text-ink">{item.questionStatement}</p>
                        </div>

                        {item.isPlaceholder ? (
                          <div className="rounded-md border border-warn/40 bg-warn-soft p-3 text-xs text-warn">
                            <strong>Worked Solution Pending:</strong> A complete worked solution has not yet been provided for this question in the reference material.
                          </div>
                        ) : (
                          <>
                            {/* Step-by-Step Worked Solution */}
                            <div>
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                                <BookOpen className="h-3.5 w-3.5 text-accent" />
                                Worked Solution &amp; Explanation
                              </div>
                              <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                                {item.solutionSteps.map((step, idx) => (
                                  <li key={idx}>{step}</li>
                                ))}
                              </ol>
                            </div>

                            {item.formalSolution && (
                              <pre className="whitespace-pre-wrap [overflow-wrap:anywhere] rounded-md border border-border-subtle bg-canvas p-3 font-mono text-xs text-ink">
                                {item.formalSolution}
                              </pre>
                            )}

                            {item.diagramOrTable && (
                              <div>
                                <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                                  Transition Table / Computational Trace / Diagram
                                </div>
                                <pre className="whitespace-pre-wrap [overflow-wrap:anywhere] rounded-md border border-border-subtle bg-canvas p-3 font-mono text-xs text-ink">
                                  {item.diagramOrTable}
                                </pre>
                              </div>
                            )}

                            {/* Final Answer */}
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-accept/30 bg-accept-soft px-3 py-2">
                              <div className="flex items-start gap-2 text-xs text-accept sm:text-sm">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                                <div>
                                  <strong>Final Answer:</strong> {item.finalAnswer}
                                </div>
                              </div>

                              {item.launchConfig && onLaunchExample && (
                                <button
                                  type="button"
                                  onClick={() => onLaunchExample(item.launchConfig!)}
                                  className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg hover:bg-accent-hover"
                                >
                                  <Play className="h-3.5 w-3.5" />
                                  {item.launchConfig.autoPlay ? 'Play in Simulator' : 'Open in Simulator'}
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
