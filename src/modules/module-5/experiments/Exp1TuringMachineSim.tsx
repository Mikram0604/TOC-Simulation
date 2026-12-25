import { AlertTriangle, CheckCircle2, Edit3, Plus, Trash2, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SimulationControls } from '@/components/SimulationControls';
import { useStepPlayer } from '@/shared/hooks/useStepPlayer';
import type { SimulationComponentProps } from '@/shared/types';
import { StateTransitionView } from '../components/StateTransitionView';
import { TapeView } from '../components/TapeView';
import {
  runTuringMachine,
  TM_PRESETS,
  type HeadDirection,
  type TMDefinition,
  type TMTransition,
} from '../engine/turingMachine';

export function Exp1TuringMachineSim({ onComplete }: SimulationComponentProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(TM_PRESETS[0].id);
  const [customMachine, setCustomMachine] = useState<TMDefinition>(() => ({
    ...TM_PRESETS[0],
    transitions: TM_PRESETS[0].transitions.map((t) => ({ ...t })),
  }));
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [inputString, setInputString] = useState<string>(TM_PRESETS[0].defaultInput);

  // Rule editor form state
  const [newRule, setNewRule] = useState<TMTransition>({
    fromState: 'q0',
    readSymbol: '0',
    nextState: 'q1',
    writeSymbol: 'X',
    move: 'R',
  });

  const runResult = useMemo(
    () => runTuringMachine(customMachine, inputString, 2000),
    [customMachine, inputString],
  );

  const player = useStepPlayer({
    totalSteps: runResult.steps.length,
    onReachEnd: onComplete,
  });

  const handleSelectPreset = (presetId: string) => {
    const found = TM_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPresetId(found.id);
    setCustomMachine({
      ...found,
      states: [...found.states],
      inputAlphabet: [...found.inputAlphabet],
      tapeAlphabet: [...found.tapeAlphabet],
      acceptStates: [...found.acceptStates],
      transitions: found.transitions.map((t) => ({ ...t })),
    });
    setInputString(found.defaultInput);
    setEditorError(null);
    setShowAllHistory(false);
    player.reset();
  };

  const currentStep = runResult.steps[player.stepIndex];

  const handleInputChange = (val: string) => {
    setInputString(val);
    setShowAllHistory(false);
    player.reset();
  };

  const existingRuleConflict = customMachine.transitions.some(
    (t) =>
      t.fromState === newRule.fromState.trim() &&
      t.readSymbol === newRule.readSymbol.trim(),
  );

  const handleAddRule = () => {
    const fromState = newRule.fromState.trim();
    const readSymbol = newRule.readSymbol.trim();
    const nextState = newRule.nextState.trim();
    const writeSymbol = newRule.writeSymbol.trim();

    if (!fromState || !readSymbol || !nextState || !writeSymbol) {
      setEditorError('State, Read, Next State, and Write are all required.');
      return;
    }
    if (
      fromState.includes('\u0000') ||
      nextState.includes('\u0000') ||
      readSymbol.includes('\u0000') ||
      writeSymbol.includes('\u0000')
    ) {
      setEditorError('Invalid control character in transition rule.');
      return;
    }
    if (readSymbol.length !== 1 || writeSymbol.length !== 1) {
      setEditorError('Read and Write symbols must each be exactly 1 character to keep IDs unambiguous.');
      return;
    }

    setEditorError(null);
    setCustomMachine((prev) => {
      const states = Array.from(new Set([...prev.states, fromState, nextState]));
      const tapeAlphabet = Array.from(new Set([...prev.tapeAlphabet, readSymbol, writeSymbol]));
      const filtered = prev.transitions.filter(
        (t) => !(t.fromState === fromState && t.readSymbol === readSymbol),
      );
      return {
        ...prev,
        states,
        tapeAlphabet,
        transitions: [
          ...filtered,
          {
            fromState,
            readSymbol,
            nextState,
            writeSymbol,
            move: newRule.move,
          },
        ],
      };
    });
    player.reset();
  };

  const handleDeleteRule = (idx: number) => {
    setCustomMachine((prev) => ({
      ...prev,
      transitions: prev.transitions.filter((_, i) => i !== idx),
    }));
    player.reset();
  };

  const HISTORY_WINDOW = 40;
  const totalHistory = runResult.steps.length;
  const historyStart = showAllHistory
    ? 0
    : Math.max(0, player.stepIndex - HISTORY_WINDOW);
  const historyEnd = showAllHistory
    ? totalHistory
    : Math.min(totalHistory, player.stepIndex + HISTORY_WINDOW + 1);
  const visibleHistory = runResult.steps.slice(historyStart, historyEnd);

  const isAtFinalStep =
    runResult.steps.length > 0 && player.stepIndex === runResult.steps.length - 1;

  return (
    <div className="space-y-4">
      {/* Top configuration row */}
      <div className="grid gap-3 md:grid-cols-12">
        <div className="md:col-span-6">
          <label htmlFor="m5-exp1-preset" className="mb-1 block text-xs font-semibold text-ink-secondary">
            Select Syllabus Machine Preset
          </label>
          <select
            id="m5-exp1-preset"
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
          <p className="mt-1 text-xs text-ink-muted">{customMachine.syllabusSource}</p>
        </div>

        <div className="md:col-span-6">
          <label htmlFor="m5-exp1-input" className="mb-1 block text-xs font-semibold text-ink-secondary">
            Input Tape String (Σ = {'{'}
            {customMachine.inputAlphabet.join(', ')}
            {'}'})
          </label>
          <div className="flex gap-2">
            <input
              id="m5-exp1-input"
              type="text"
              value={inputString}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="Enter input string (empty for ε)"
              className="flex-1 rounded-md border border-border-strong bg-surface px-3 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setEditorOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                editorOpen
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-border-strong bg-surface text-ink-secondary hover:bg-elevated'
              }`}
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{editorOpen ? 'Hide Editor' : 'Edit Rules'}</span>
            </button>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {customMachine.sampleInputs.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => handleInputChange(sample.value)}
                className={`rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                  inputString === sample.value
                    ? 'border-accent bg-accent-soft text-accent font-semibold'
                    : 'border-border-subtle bg-elevated text-ink-secondary hover:bg-muted'
                }`}
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Formal 7-Tuple Definition Bar */}
      <div className="rounded-lg border border-border-subtle bg-elevated/50 px-3 py-2 font-mono text-xs text-ink-secondary">
        <strong className="text-ink">M = (Q, Σ, Γ, δ, q₀, B, F):</strong>{' '}
        Q={'{'}
        {customMachine.states.join(', ')}
        {'}'} · Σ={'{'}
        {customMachine.inputAlphabet.join(', ')}
        {'}'} · Γ={'{'}
        {customMachine.tapeAlphabet.join(', ')}
        {'}'} · q₀={customMachine.startState} · B={customMachine.blankSymbol} · F={'{'}
        {customMachine.acceptStates.join(', ')}
        {'}'}
      </div>

      {/* Optional Transition & State Editor */}
      {editorOpen && (
        <div className="space-y-3 rounded-lg border border-border-strong bg-elevated/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-ink">
              Interactive State & Transition Rule Editor
            </h4>
            <button
              type="button"
              onClick={() => handleSelectPreset(selectedPresetId)}
              className="text-xs font-medium text-accent hover:underline"
            >
              Reset Machine to Preset
            </button>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <div>
              <label htmlFor="m5-exp1-sigma" className="mb-1 block text-[11px] font-medium text-ink-muted">
                Input Alphabet Σ (comma-sep)
              </label>
              <input
                id="m5-exp1-sigma"
                type="text"
                value={customMachine.inputAlphabet.join(',')}
                onChange={(e) => {
                  const arr = e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter((s) => s.length === 1 && !s.includes('\u0000'));
                  setCustomMachine((prev) => ({
                    ...prev,
                    inputAlphabet: arr,
                    tapeAlphabet: Array.from(new Set([...arr, ...prev.tapeAlphabet])),
                  }));
                  player.reset();
                }}
                className="w-full rounded border border-border-strong bg-surface px-2 py-1 font-mono text-xs"
              />
            </div>
            <div>
              <label htmlFor="m5-exp1-q0" className="mb-1 block text-[11px] font-medium text-ink-muted">
                Start State q₀
              </label>
              <input
                id="m5-exp1-q0"
                type="text"
                value={customMachine.startState}
                onChange={(e) => {
                  const nextStart = e.target.value.trim().replace(/\u0000/g, '') || 'q0';
                  setCustomMachine((prev) => ({
                    ...prev,
                    startState: nextStart,
                    states: Array.from(new Set([...prev.states, nextStart])),
                  }));
                  player.reset();
                }}
                className="w-full rounded border border-border-strong bg-surface px-2 py-1 font-mono text-xs"
              />
            </div>
            <div>
              <label htmlFor="m5-exp1-accept" className="mb-1 block text-[11px] font-medium text-ink-muted">
                Accept States F (comma-sep)
              </label>
              <input
                id="m5-exp1-accept"
                type="text"
                value={customMachine.acceptStates.join(',')}
                onChange={(e) => {
                  const arr = e.target.value
                    .split(',')
                    .map((s) => s.trim().replace(/\u0000/g, ''))
                    .filter(Boolean);
                  setCustomMachine((prev) => ({
                    ...prev,
                    acceptStates: arr,
                    states: Array.from(new Set([...prev.states, ...arr])),
                  }));
                  player.reset();
                }}
                className="w-full rounded border border-border-strong bg-surface px-2 py-1 font-mono text-xs"
              />
            </div>
          </div>

          {/* Add/Update transition row */}
          <div className="flex flex-wrap items-end gap-2 border-t border-border-subtle pt-3">
            <div>
              <label htmlFor="m5-rule-from" className="block text-[11px] text-ink-muted">State</label>
              <input
                id="m5-rule-from"
                type="text"
                value={newRule.fromState}
                onChange={(e) => setNewRule((r) => ({ ...r, fromState: e.target.value }))}
                className="w-16 rounded border border-border-strong bg-surface px-2 py-1 font-mono text-xs"
              />
            </div>
            <div>
              <label htmlFor="m5-rule-read" className="block text-[11px] text-ink-muted">Read</label>
              <input
                id="m5-rule-read"
                type="text"
                maxLength={1}
                value={newRule.readSymbol}
                onChange={(e) => setNewRule((r) => ({ ...r, readSymbol: e.target.value }))}
                className="w-14 rounded border border-border-strong bg-surface px-2 py-1 font-mono text-xs"
              />
            </div>
            <div>
              <label htmlFor="m5-rule-next" className="block text-[11px] text-ink-muted">Next State</label>
              <input
                id="m5-rule-next"
                type="text"
                value={newRule.nextState}
                onChange={(e) => setNewRule((r) => ({ ...r, nextState: e.target.value }))}
                className="w-20 rounded border border-border-strong bg-surface px-2 py-1 font-mono text-xs"
              />
            </div>
            <div>
              <label htmlFor="m5-rule-write" className="block text-[11px] text-ink-muted">Write</label>
              <input
                id="m5-rule-write"
                type="text"
                maxLength={1}
                value={newRule.writeSymbol}
                onChange={(e) => setNewRule((r) => ({ ...r, writeSymbol: e.target.value }))}
                className="w-14 rounded border border-border-strong bg-surface px-2 py-1 font-mono text-xs"
              />
            </div>
            <div>
              <label htmlFor="m5-rule-move" className="block text-[11px] text-ink-muted">Move</label>
              <select
                id="m5-rule-move"
                value={newRule.move}
                onChange={(e) => setNewRule((r) => ({ ...r, move: e.target.value as HeadDirection }))}
                className="rounded border border-border-strong bg-surface px-2 py-1 font-mono text-xs"
              >
                <option value="L">L</option>
                <option value="R">R</option>
                <option value="S">S</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleAddRule}
              className="inline-flex items-center gap-1 rounded bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg hover:bg-accent-hover"
            >
              <Plus className="h-3.5 w-3.5" />
              {existingRuleConflict ? 'Overwrite δ' : 'Add δ'}
            </button>
          </div>
          {existingRuleConflict && !editorError && (
            <p className="text-[11px] text-warn">
              A rule for δ({newRule.fromState.trim()}, {newRule.readSymbol.trim()}) already exists and will be overwritten.
            </p>
          )}
          {editorError && (
            <p role="alert" className="text-[11px] font-medium text-reject">
              {editorError}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5">
            {customMachine.transitions.map((t, idx) => (
              <span
                key={`${t.fromState}-${t.readSymbol}-${idx}`}
                className="inline-flex items-center gap-1 rounded border border-border-subtle bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-secondary"
              >
                δ({t.fromState},{t.readSymbol})=({t.nextState},{t.writeSymbol},{t.move})
                <button
                  type="button"
                  onClick={() => handleDeleteRule(idx)}
                  aria-label={`Delete rule δ(${t.fromState}, ${t.readSymbol})`}
                  className="ml-0.5 text-ink-muted hover:text-reject"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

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
            blankSymbol={customMachine.blankSymbol}
          />

          {/* Step explanation & final outcome badge */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface p-3">
            <div className="min-w-0 flex-1 space-y-1">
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

          {/* State Diagram + Transition Table */}
          <StateTransitionView
            machine={customMachine}
            currentState={currentStep.state}
            appliedTransition={currentStep.appliedTransition}
          />

          {/* Exam-style Instantaneous Description (⊢) Trace History */}
          <div className="rounded-lg border border-border-subtle bg-canvas p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Instantaneous Description (⊢) Move History (click any step to inspect)
                {!showAllHistory && totalHistory > visibleHistory.length
                  ? ` — showing steps ${historyStart}–${historyEnd - 1}`
                  : ''}
              </h4>
              <div className="flex items-center gap-3">
                {totalHistory > HISTORY_WINDOW * 2 + 1 && (
                  <button
                    type="button"
                    onClick={() => setShowAllHistory((v) => !v)}
                    className="text-xs font-medium text-accent hover:underline"
                  >
                    {showAllHistory ? 'Show window' : `Show all (${totalHistory})`}
                  </button>
                )}
                <span className="font-mono text-xs text-ink-muted">
                  Total moves: {Math.max(0, runResult.steps.length - 1)}
                </span>
              </div>
            </div>
            <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto">
              {visibleHistory.map((step, offset) => {
                const idx = historyStart + offset;
                return (
                  <button
                    key={step.stepNumber}
                    type="button"
                    onClick={() => player.jumpTo(idx)}
                    className={`rounded border px-2 py-1 font-mono text-xs transition-colors ${
                      idx === player.stepIndex
                        ? 'border-accent bg-accent text-accent-fg font-semibold'
                        : 'border-border-subtle bg-surface text-ink-secondary hover:bg-elevated'
                    }`}
                  >
                    {idx > 0 ? '⊢ ' : ''}
                    {step.instantaneousDescription}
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
