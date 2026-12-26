import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import type { QuizQuestion } from '@/shared/types';

interface QuizProps {
  title: string;
  questions: QuizQuestion[];
  bestScore?: { score: number; total: number };
  passThreshold?: number;
  onSubmitted?: (score: number, total: number) => void;
}

export function Quiz({ title, questions, bestScore, passThreshold, onSubmitted }: QuizProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) {
    return (
      <div className="rounded-lg border border-border-subtle bg-surface p-4 text-sm text-ink-muted">
        No questions configured for {title}.
      </div>
    );
  }

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const remainingCount = questions.length - answeredCount;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const passed =
    passThreshold === undefined || (questions.length > 0 && correctCount / questions.length >= passThreshold);

  const handleSelect = (questionId: string, optionIndex: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
    onSubmitted?.(correctCount, questions.length);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-accent" aria-hidden="true" />
          <h3 className="text-base font-semibold text-ink">{title}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {bestScore && (
            <span className="rounded-full border border-border-subtle bg-canvas px-2.5 py-0.5 text-xs text-ink-secondary">
              Best: <strong className="font-mono text-ink">{bestScore.score}/{bestScore.total}</strong>
            </span>
          )}
          <div aria-live="polite" aria-atomic="true">
            {submitted ? (
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  passed
                    ? 'border-accept/40 bg-accept-soft text-accept'
                    : 'border-warn/40 bg-warn-soft text-warn'
                }`}
              >
                Score: {correctCount} / {questions.length}
                {passThreshold !== undefined ? (passed ? ' · Passed' : ' · Retry for 50%+') : ''}
              </span>
            ) : (
              <span className="text-xs text-ink-muted">
                Answered {answeredCount} of {questions.length}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => {
          const selected = answers[q.id];
          const isCorrect = selected === q.correctIndex;

          return (
            <fieldset
              key={q.id}
              className="rounded-lg border border-border-subtle bg-surface p-4"
            >
              <legend className="px-1 text-sm font-medium text-ink">
                <span className="mr-1.5 font-mono text-xs text-ink-muted">Q{idx + 1}.</span>
                {q.question}
              </legend>

              <div role="radiogroup" aria-label={`Question ${idx + 1} options`} className="mt-2 space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isChosen = selected === optIdx;
                  const isAnswer = q.correctIndex === optIdx;

                  let styleClass =
                    'border-border-subtle bg-canvas text-ink-secondary hover:bg-elevated';
                  if (submitted) {
                    if (isAnswer) {
                      styleClass = 'border-accept bg-accept-soft text-accept font-medium';
                    } else if (isChosen) {
                      styleClass = 'border-reject bg-reject-soft text-reject';
                    } else {
                      styleClass = 'border-border-subtle bg-canvas text-ink-muted opacity-75';
                    }
                  } else if (isChosen) {
                    styleClass = 'border-accent bg-accent-soft text-accent font-medium';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      role="radio"
                      aria-checked={isChosen}
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`flex w-full items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs transition-colors sm:text-sm ${styleClass}`}
                    >
                      <span>{opt}</span>
                      {submitted && isAnswer && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-accept" aria-label="Correct answer" />
                      )}
                      {submitted && isChosen && !isAnswer && (
                        <XCircle className="h-4 w-4 shrink-0 text-reject" aria-label="Incorrect selection" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-3 rounded-md border px-3 py-2 text-xs ${
                    isCorrect
                      ? 'border-accept/30 bg-accept-soft text-accept'
                      : 'border-border-subtle bg-elevated text-ink-secondary'
                  }`}
                >
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {!submitted ? (
          <>
            <button
              type="button"
              disabled={remainingCount > 0}
              onClick={handleSubmit}
              className="rounded-md bg-accent px-4 py-2 text-xs font-semibold text-accent-fg hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              Submit Answers
            </button>
            {remainingCount > 0 && (
              <span className="text-xs text-ink-muted">
                Answer {remainingCount} more question{remainingCount === 1 ? '' : 's'} to submit.
              </span>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3 py-2 text-xs font-medium text-ink-secondary hover:bg-elevated"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry Quiz
          </button>
        )}
      </div>
    </div>
  );
}
