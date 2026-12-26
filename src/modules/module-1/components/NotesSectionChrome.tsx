import { useState } from 'react';
import { Badge, Button, Card, PageHeader } from '../ui';
import {
  NOTES_PRACTICE_QUESTIONS,
  NOTES_THEORY_CARDS,
  SOLVED_EXAMPLES,
  type NotesGroup,
} from '../data/solved';
import { SolvedProblemCard } from './SolvedProblemCard';
import { TransitionWalkthrough } from './TransitionWalkthrough';

export interface NotesSectionPageProps {
  group: NotesGroup;
  title: string;
  subtitle: string;
  badgeText: string;
}

export function NotesSectionPage({
  group,
  title,
  subtitle,
  badgeText,
}: NotesSectionPageProps) {
  const examples = SOLVED_EXAMPLES.filter((e) => e.group === group);
  const theoryCards = NOTES_THEORY_CARDS.filter((t) => t.group === group);
  const practiceQuestions = NOTES_PRACTICE_QUESTIONS.filter((p) => p.group === group);

  const [revealedPractice, setRevealedPractice] = useState<Record<string, boolean>>({});

  return (
    <div className="animate-page-enter space-y-6">
      <PageHeader
        moduleLabel="Module 1 · Class Notes"
        title={title}
        subtitle={subtitle}
        badgeText={badgeText}
      />

      {/* Theory Cards */}
      {theoryCards.map((tc, idx) => (
        <Card
          key={tc.id}
          title={`Theory Summary: ${tc.title}`}
          subtitle={tc.exampleSummary}
          staggerIndex={idx + 1}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <p className="text-primary font-medium">{tc.definition}</p>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Key Rules & Properties
                </span>
                <ul className="mt-1 list-disc list-inside space-y-1 text-secondary">
                  {tc.rules.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="space-y-2">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Formulas & Notation
                </span>
                <ul className="mt-1 space-y-1 font-mono text-xs text-accent">
                  {tc.formulas.map((f, i) => (
                    <li key={i} className="rounded bg-muted px-2 py-1">
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-amber">
                  Exam Points
                </span>
                <ul className="mt-1 list-disc list-inside space-y-1 text-secondary text-xs sm:text-sm">
                  {tc.examPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Card>
      ))}

      {/* Quick jump pills */}
      <Card title={`Solved Examples (${examples.length})`} staggerIndex={2}>
        <div className="flex flex-wrap gap-1.5">
          {examples.map((ex) => (
            <a
              key={ex.id}
              href={`#${ex.id}`}
              className="inline-flex items-center gap-1 rounded-full border border-subtle bg-elevated px-2.5 py-1 text-xs font-medium text-primary hover:border-accent hover:text-accent transition-colors"
            >
              <span className="font-mono font-bold text-accent">{ex.numberLabel}</span>
              <span className="truncate max-w-44">{ex.title}</span>
              {ex.flaggedInNotes && (
                <span className="text-warn font-bold" title="Flagged in notes">
                  ⚠
                </span>
              )}
            </a>
          ))}
        </div>
      </Card>

      {/* Solved Example Cards (all data-driven) */}
      <div className="space-y-5">
        {examples.map((ex, idx) => (
          <SolvedProblemCard key={ex.id} example={ex} staggerIndex={idx % 6} />
        ))}
      </div>

      {/* Practice Questions (Additional Learning Content with hidden solutions) */}
      {practiceQuestions.length > 0 && (
        <Card
          title="Practice Questions (Self-Check)"
          subtitle="Try solving each question first, then reveal the interactive automaton solution."
          headerAction={<Badge tone="pink">Additional Learning Content</Badge>}
        >
          <div className="space-y-4">
            {practiceQuestions.map((pq) => {
              const isOpen = !!revealedPractice[pq.id];
              return (
                <div
                  key={pq.id}
                  className="rounded-[var(--radius-md)] border border-subtle bg-elevated p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-primary">{pq.title}</h3>
                      <p className="mt-1 text-sm text-secondary">{pq.prompt}</p>
                      <p className="mt-1 text-xs text-text-muted">
                        <strong>Hint:</strong> {pq.hint}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={isOpen ? 'secondary' : 'primary'}
                      onClick={() =>
                        setRevealedPractice((prev) => ({
                          ...prev,
                          [pq.id]: !prev[pq.id],
                        }))
                      }
                    >
                      {isOpen ? 'Hide Solution' : 'Reveal Interactive Solution'}
                    </Button>
                  </div>

                  {isOpen && (
                    <div className="space-y-3 border-t border-subtle pt-3">
                      <p className="text-xs sm:text-sm font-medium text-accept">
                        Solution: {pq.solutionSummary}
                      </p>
                      <TransitionWalkthrough
                        automaton={pq.automaton}
                        defaultInput={pq.sampleInputs[0]?.input ?? ''}

                        quickInputs={pq.sampleInputs.map((s) => ({
                          value: s.input,
                          label: s.label,
                          expected: s.notesVerdict,
                        }))}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
