import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SimulationControls } from '@/components/SimulationControls';
import { useStepPlayer } from '@/shared/hooks/useStepPlayer';
import type { SimulationComponentProps } from '@/shared/types';
import { StateTransitionView } from '../components/StateTransitionView';
import { TapeView } from '../components/TapeView';
import { MAX_INPUT_LENGTH, runTuringMachine, TM_PRESETS } from '../engine/turingMachine';

export function Exp1TuringMachineSim({
  onComplete,
  launchRequest,
}: SimulationComponentProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(TM_PRESETS[0].id);
  const [inputString, setInputString] = useState<string>(TM_PRESETS[0].defaultInput);
  const [pendingAutoPlay, setPendingAutoPlay] = useState(false);

  const activeMachine = useMemo(
    () => TM_PRESETS.find((p) => p.id === selectedPresetId) ?? TM_PRESETS[0],
    [selectedPresetId],
  );

  const runResult = useMemo(
    () => runTuringMachine(activeMachine, inputString, 2000),
    [activeMachine, inputString],
  );

  const player = useStepPlayer({
    totalSteps: runResult.steps.length,
    onReachEnd: runResult.outcome === 'step_limit' ? undefined : onComplete,
  });

  const handleSelectPreset = (presetId: string) => {
    const found = TM_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPresetId(found.id);
    setInputString(found.defaultInput);
    player.reset();
  };

  useEffect(() => {
    if (pendingAutoPlay && runResult.steps.length > 1) {
      setPendingAutoPlay(false);
      player.reset();
      player.play();
    }
  }, [pendingAutoPlay, runResult.steps.length, player]);

  useEffect(() => {
    if (!launchRequest?.presetId) return;
    const found = TM_PRESETS.find((p) => p.id === launchRequest.presetId);
    if (!found) return;
    setSelectedPresetId(found.id);
    setInputString(launchRequest.input ?? found.defaultInput);
    if (launchRequest.autoPlay) {
      setPendingAutoPlay(true);
    } else {
      player.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launchRequest?.nonce]);

  const currentStep = runResult.steps[player.stepIndex];

  const handleInputChange = (val: string) => {
    setInputString(val);
    player.reset();
  };

  const isAtFinalStep =
    runResult.steps.length > 0 && player.stepIndex === runResult.steps.length - 1;

  return (
    <div className="space-y-4">
      {/* Top configuration row */}
      <div className="grid gap-3 md:grid-cols-12">
        <div className="md:col-span-6">
          <label
            htmlFor="tm-preset-select"
            className="mb-1 block text-xs font-semibold text-ink-secondary"
          >
            Select Syllabus Machine Preset
          </label>
          <select
            id="tm-preset-select"
            value={selectedPresetId}
            onChange={(e) => handleSelectPreset(e.target.value)}
            className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
          >
            {TM_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-ink-muted">{activeMachine.syllabusSource}</p>
        </div>

        <div className="md:col-span-6">
          <label
            htmlFor="tm-input-string"
            className="mb-1 block text-xs font-semibold text-ink-secondary"
          >
            Input Tape String (Σ = {'{'}
            {activeMachine.inputAlphabet.join(', ')}
            {'}'}, up to {MAX_INPUT_LENGTH} symbols)
          </label>
          <input
            id="tm-input-string"
            type="text"
            value={inputString}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder="Enter input string (empty for ε)"
            className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
          />
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {activeMachine.sampleInputs.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => handleInputChange(sample.value)}
                className={`rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                  inputString === sample.value
                    ? 'border-accent bg-accent-soft font-semibold text-accent'
                    : 'border-border-subtle bg-elevated text-ink-secondary hover:bg-muted'
                }`}
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Read-only Formal 7-Tuple Definition Bar */}
      <div className="break-words rounded-lg border border-border-subtle bg-elevated/50 px-3 py-2 font-mono text-xs text-ink-secondary">
        <strong className="text-ink">M = (Q, Σ, Γ, δ, q₀, B, F):</strong>{' '}
        Q={'{'}
        {activeMachine.states.join(', ')}
        {'}'} · Σ={'{'}
        {activeMachine.inputAlphabet.join(', ')}
        {'}'} · Γ={'{'}
        {activeMachine.tapeAlphabet.join(', ')}
        {'}'} · q₀={activeMachine.startState} · B={activeMachine.blankSymbol} · F={'{'}
        {activeMachine.acceptStates.join(', ')}
        {'}'}
      </div>

      {/* Error banner for invalid input symbols */}
      {runResult.outcome === 'error' && (
        <div className="flex items-start gap-2 rounded-lg border border-reject/40 bg-reject-soft p-3 text-sm text-reject">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <strong>Invalid Input:</strong> {runResult.errorMessage}
          </div>
        </div>
      )}

      {/* Simulation Controls */}
      <SimulationControls
        stepIndex={player.stepIndex}
        totalSteps={runResult.steps.length}
        isPlaying={player.isPlaying}
        speed={player.speed}
        onPrev={player.prev}
        onNext={player.next}
        onTogglePlay={player.togglePlay}
        onReset={player.reset}
        onChangeSpeed={player.setSpeed}
        onJumpTo={player.jumpTo}
        disabled={runResult.outcome === 'error'}
      />

      {/* Live Tape, Outcome & Plain-English Step Narration */}
      {currentStep && (
        <div className="space-y-3">
          <TapeView
            label="Turing Machine Tape"
            tape={currentStep.tape}
            headIndex={currentStep.headIndex}
            currentState={currentStep.state}
            blankSymbol={activeMachine.blankSymbol}
          />

          {/* Step explanation & final outcome badge */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface p-3">
            <div className="min-w-0 flex-auto basis-64 space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Step {currentStep.stepNumber} Explanation
              </div>
              <p className="text-sm text-ink">{currentStep.explanation}</p>
            </div>

            <div className="shrink-0">
              {isAtFinalStep && runResult.outcome === 'accepted' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accept bg-accept-soft px-3 py-1 text-xs font-bold text-accept">
                  <CheckCircle2 className="h-4 w-4" />
                  ACCEPTED
                </span>
              )}
              {isAtFinalStep && runResult.outcome === 'rejected' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-reject bg-reject-soft px-3 py-1 text-xs font-bold text-reject">
                  <XCircle className="h-4 w-4" />
                  REJECTED
                </span>
              )}
              {isAtFinalStep && runResult.outcome === 'step_limit' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-warn bg-warn-soft px-3 py-1 text-xs font-bold text-warn">
                  <AlertTriangle className="h-4 w-4" />
                  STEP LIMIT (2000)
                </span>
              )}
              {!isAtFinalStep && (
                <span className="inline-flex items-center rounded-full border border-running bg-running-soft px-3 py-1 text-xs font-semibold text-running">
                  RUNNING ({currentStep.state})
                </span>
              )}
            </div>
          </div>

          {/* Read-only State Diagram + Transition Table */}
          <StateTransitionView
            machine={activeMachine}
            currentState={currentStep.state}
            appliedTransition={currentStep.appliedTransition}
          />

          {/* Exam-style Instantaneous Description (⊢) Trace History */}
          <div className="rounded-lg border border-border-subtle bg-canvas p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Instantaneous Description (⊢) Move History (click any step to inspect)
              </h4>
              <span className="font-mono text-xs text-ink-muted">
                Total moves: {Math.max(0, runResult.steps.length - 1)}
              </span>
            </div>
            <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
              {runResult.steps.map((step, idx) => (
                <button
                  key={step.stepNumber}
                  type="button"
                  onClick={() => player.jumpTo(idx)}
                  className={`max-w-full break-all rounded border px-2 py-1 text-left font-mono text-xs transition-colors ${
                    idx === player.stepIndex
                      ? 'border-accent bg-accent font-semibold text-accent-fg'
                      : 'border-border-subtle bg-surface text-ink-secondary hover:bg-elevated'
                  }`}
                >
                  {idx > 0 ? '⊢ ' : ''}
                  {step.instantaneousDescription}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
