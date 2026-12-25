import { AlertTriangle, CheckCircle2, Cpu, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SimulationControls } from '@/components/SimulationControls';
import { useStepPlayer } from '@/shared/hooks/useStepPlayer';
import type { SimulationComponentProps } from '@/shared/types';
import { TapeView } from '../components/TapeView';
import { runTechniqueDemo, TECHNIQUE_DEMOS } from '../engine/programmingTechniques';

export function Exp2ProgrammingTechniquesSim({ onComplete }: SimulationComponentProps) {
  const [selectedId, setSelectedId] = useState(TECHNIQUE_DEMOS[0].id);
  const [showAllHistory, setShowAllHistory] = useState(false);
  const demo = TECHNIQUE_DEMOS.find((d) => d.id === selectedId) ?? TECHNIQUE_DEMOS[0];
  const [inputString, setInputString] = useState(demo.machine.defaultInput);

  const result = useMemo(() => runTechniqueDemo(demo, inputString), [demo, inputString]);

  const player = useStepPlayer({
    totalSteps: result.steps.length,
    onReachEnd: onComplete,
  });

  const handleSelectDemo = (id: typeof selectedId) => {
    const next = TECHNIQUE_DEMOS.find((d) => d.id === id) ?? TECHNIQUE_DEMOS[0];
    setSelectedId(id);
    setInputString(next.machine.defaultInput);
    setShowAllHistory(false);
    player.reset();
  };

  const currentStep = result.steps[player.stepIndex];
  const currentAnnotation = result.annotations[player.stepIndex];
  const isAtFinalStep =
    result.steps.length > 0 && player.stepIndex === result.steps.length - 1;

  const HISTORY_WINDOW = 40;
  const totalHistory = result.steps.length;
  const historyStart = showAllHistory
    ? 0
    : Math.max(0, player.stepIndex - HISTORY_WINDOW);
  const historyEnd = showAllHistory
    ? totalHistory
    : Math.min(totalHistory, player.stepIndex + HISTORY_WINDOW + 1);
  const visibleHistory = result.steps.slice(historyStart, historyEnd);

  return (
    <div className="space-y-4">
      {/* Technique selector tabs */}
      <div
        role="tablist"
        aria-label="Turing machine programming techniques"
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4"
      >
        {TECHNIQUE_DEMOS.map((item) => {
          const active = item.id === demo.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectDemo(item.id)}
              className={`rounded-lg border p-3 text-left transition-colors ${
                active
                  ? 'border-accent bg-accent-soft text-ink'
                  : 'border-border-subtle bg-canvas text-ink-secondary hover:bg-elevated'
              }`}
            >
              <div className={`text-xs font-bold ${active ? 'text-accent' : 'text-ink'}`}>
                {item.title}
              </div>
              <div className="mt-1 font-mono text-[11px] text-ink-muted">{item.syllabusTag}</div>
            </button>
          );
        })}
      </div>

      {/* Technique explanation card */}
      <div className="rounded-lg border border-border-subtle bg-elevated/50 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">{demo.machine.name}</h3>
          <span className="font-mono text-xs text-accent">{demo.machine.languageLabel}</span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-ink-secondary sm:text-sm">
          {demo.conceptSummary}
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ink-secondary">
          {demo.howItWorks.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </div>

      {/* Input box & sample chips */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-[220px] flex-1">
          <label htmlFor="m5-exp2-input" className="mb-1 block text-xs font-semibold text-ink-secondary">
            Test Input String (Σ = {'{'}
            {demo.machine.inputAlphabet.join(', ')}
            {'}'})
          </label>
          <input
            id="m5-exp2-input"
            type="text"
            value={inputString}
            onChange={(e) => {
              setInputString(e.target.value);
              player.reset();
            }}
            className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {demo.machine.sampleInputs.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setInputString(s.value);
                player.reset();
              }}
              className={`rounded border px-2.5 py-1 font-mono text-xs transition-colors ${
                inputString === s.value
                  ? 'border-accent bg-accent-soft text-accent font-semibold'
                  : 'border-border-subtle bg-surface text-ink-secondary hover:bg-elevated'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {result.outcome === 'error' && (
        <div className="flex items-start gap-2 rounded-lg border border-reject/40 bg-reject-soft p-3 text-sm text-reject">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{result.errorMessage}</span>
        </div>
      )}

      <SimulationControls
        stepIndex={player.stepIndex}
        totalSteps={result.steps.length}
        isPlaying={player.isPlaying}
        speed={player.speed}
        onPrev={player.prev}
        onNext={player.next}
        onTogglePlay={player.togglePlay}
        onReset={player.reset}
        onChangeSpeed={player.setSpeed}
        onJumpTo={player.jumpTo}
        disabled={result.outcome === 'error'}
      />

      {currentStep && currentAnnotation && (
        <div className="space-y-3">
          <TapeView
            label={demo.id === 'multi-track' ? 'Two-Track Encoded Tape (Track 1: Bits | Track 2: Flags)' : 'TM Tape'}
            tape={currentStep.tape}
            headIndex={currentStep.headIndex}
            currentState={currentStep.state}
            blankSymbol={demo.machine.blankSymbol}
            twoTrackMode={demo.id === 'multi-track'}
          />

          {/* Technique-specific Memory & Operation Panel */}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-border-subtle bg-surface p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent">
                <Cpu className="h-3.5 w-3.5" />
                {currentAnnotation.operationType}
              </div>
              <p className="mt-1 font-mono text-xs text-ink sm:text-sm">
                {currentAnnotation.memoryLabel}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface p-3">
              <div className="min-w-0">
                <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Operation Detail
                </div>
                <p className="mt-0.5 text-xs text-ink-secondary sm:text-sm">
                  {currentStep.explanation}
                </p>
              </div>
              {isAtFinalStep && result.outcome === 'accepted' && (
                <CheckCircle2 className="h-6 w-6 shrink-0 text-accept" />
              )}
              {isAtFinalStep && result.outcome === 'rejected' && (
                <XCircle className="h-6 w-6 shrink-0 text-reject" />
              )}
              {isAtFinalStep && result.outcome === 'step_limit' && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-warn bg-warn-soft px-2.5 py-0.5 text-xs font-bold text-warn">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  STEP LIMIT
                </span>
              )}
            </div>
          </div>

          {/* Execution history */}
          <div className="rounded-lg border border-border-subtle bg-canvas p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Operation History
                {!showAllHistory && totalHistory > visibleHistory.length
                  ? ` (showing steps ${historyStart}–${historyEnd - 1} of ${totalHistory - 1})`
                  : ''}
              </h4>
              {totalHistory > HISTORY_WINDOW * 2 + 1 && (
                <button
                  type="button"
                  onClick={() => setShowAllHistory((v) => !v)}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  {showAllHistory ? 'Show window around current step' : `Show all (${totalHistory})`}
                </button>
              )}
            </div>
            <div className="max-h-40 space-y-1 overflow-y-auto">
              {visibleHistory.map((s, offset) => {
                const idx = historyStart + offset;
                return (
                <button
                  key={s.stepNumber}
                  type="button"
                  onClick={() => player.jumpTo(idx)}
                  className={`flex w-full items-center justify-between gap-2 rounded px-2.5 py-1 text-left text-xs transition-colors ${
                    idx === player.stepIndex
                      ? 'bg-accent text-accent-fg font-medium'
                      : 'bg-surface text-ink-secondary hover:bg-elevated'
                  }`}
                >
                  <span className="truncate">
                    #{s.stepNumber} [{result.annotations[idx].operationType}]: {s.explanation}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] opacity-80">
                    {s.instantaneousDescription}
                  </span>
                </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
