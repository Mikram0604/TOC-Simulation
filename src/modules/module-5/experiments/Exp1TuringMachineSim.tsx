import { AlertTriangle, CheckCircle2, CircleHelp, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SimulationControls } from '@/components/SimulationControls';
import { useStepPlayer } from '@/shared/hooks/useStepPlayer';
import type { SimulationComponentProps } from '@/shared/types';
import { StateTransitionView } from '../components/StateTransitionView';
import { TapeView } from '../components/TapeView';
import { MAX_INPUT_LENGTH, runTuringMachine, TM_PRESETS, type TMStepSnapshot } from '../engine/turingMachine';

const machineGuide: Record<string, string> = {
  'tm-0n1n': 'One or more 0s, then the same number of 1s. X marks a 0 and Y marks its matching 1.',
  'tm-anbn': 'One or more a’s, then the same number of b’s. X marks an a and Y marks its matching b.',
  'tm-0n1n2n': 'At least one of each symbol, in order and in equal numbers. X, Y and Z mark each group of three.',
  'tm-anbncn': 'Equal groups of a’s, b’s and c’s, in that order. Each group needs at least one letter.',
  'tm-anbncn-ge0': 'Equal groups of a’s, b’s and c’s, in that order. Here the groups can all be empty.',
  'tm-palindrome': 'The input must read the same forwards and backwards. X marks letters checked from opposite ends. A single middle letter is allowed.',
  'tm-contains-001': 'Look for 001 anywhere in the input. The machine stops as soon as it finds those three symbols in a row.',
};

function explainMove(step: TMStepSnapshot) {
  const rule = step.appliedTransition;
  if (!rule) return '';
  const write = rule.writeSymbol === rule.readSymbol
    ? `kept ${rule.readSymbol} unchanged`
    : `replaced ${rule.readSymbol} with ${rule.writeSymbol}`;
  const move = rule.move === 'S' ? 'stayed in place' : rule.move === 'R' ? 'moved right' : 'moved left';
  return `The machine ${write} and ${move}. ${rule.fromState === rule.nextState
    ? `It stayed in state ${rule.nextState}.`
    : `Its state changed from ${rule.fromState} to ${rule.nextState}.`}`;
}

export function Exp1TuringMachineSim({
  onComplete,
  launchRequest,
  isActive = true,
  fixedProblem = false,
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
    if (!isActive) {
      player.pause();
    }
  }, [isActive, player.pause]);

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

  const guide = machineGuide[activeMachine.id];
  const rule = currentStep?.appliedTransition;
  const accepted = currentStep?.outcome === 'accepted';
  const rejected = currentStep?.outcome === 'rejected';
  const capped = currentStep?.outcome === 'step_limit';
  const help = accepted
    ? 'The input follows the rule. The machine reached its accepting state.'
    : rejected
      ? `The input does not follow the rule. State ${currentStep.state} has no move for ${currentStep.tape[currentStep.headIndex]}.`
      : capped
        ? 'The machine stopped at the step limit. We still do not know whether it would accept this input.'
        : '';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        <div>
          {fixedProblem ? <p className="font-mono text-base font-semibold text-accent">{activeMachine.name}</p> : (
            <>
              <label htmlFor="tm-preset-select" className="mb-2 block text-sm font-semibold">Language L</label>
              <select id="tm-preset-select" value={selectedPresetId} onChange={e => handleSelectPreset(e.target.value)}
                className="h-11 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm font-medium">
                {TM_PRESETS.map(preset => (
                  <option key={preset.id} value={preset.id}>{preset.name}</option>
                ))}
              </select>
            </>
          )}
          <p className="mt-2 text-[13px] leading-5 text-ink-secondary">{guide}</p>
        </div>
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
            <label htmlFor="tm-input-string" className="text-sm font-semibold">Input string</label>
            <span id="tm-alphabet" className="text-xs text-ink-muted">Use {activeMachine.inputAlphabet.join(', ')} · Max {MAX_INPUT_LENGTH}</span>
          </div>
          <input id="tm-input-string" type="text" value={inputString} onChange={e => handleInputChange(e.target.value)}
            aria-describedby="tm-alphabet" aria-invalid={runResult.outcome === 'error'} autoComplete="off" spellCheck={false}
            placeholder="Leave blank for empty input"
            className="h-11 w-full rounded-lg border border-border-strong bg-surface px-3 font-mono text-base tracking-wider aria-invalid:border-reject" />
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-ink-muted">Try</span>
            {activeMachine.sampleInputs.map(sample => (
              <button key={sample.label} type="button" title={sample.label}
                onClick={() => handleInputChange(sample.value)} aria-pressed={inputString === sample.value}
                className={`rounded-md border px-2 py-1 font-mono text-xs transition-colors ${
                  inputString === sample.value ? 'border-accent bg-accent-soft font-semibold text-accent'
                    : 'border-border-subtle text-ink-secondary hover:bg-elevated'
                }`}>
                {sample.value || 'ε (empty)'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {runResult.outcome === 'error' && (
        <div role="alert" className="flex items-start gap-2 rounded-lg bg-reject-soft p-4 text-sm text-reject">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div><strong>Invalid Input:</strong> {runResult.errorMessage}</div>
        </div>
      )}

      {currentStep && (
        <TapeView label="Machine tape" tape={currentStep.tape} headIndex={currentStep.headIndex}
          currentState={currentStep.state} blankSymbol={activeMachine.blankSymbol} />
      )}

      <SimulationControls
        stepIndex={player.stepIndex} totalSteps={runResult.steps.length}
        isPlaying={player.isPlaying} speed={player.speed}
        onPrev={player.prev} onNext={player.next} onTogglePlay={player.togglePlay}
        onReset={player.reset} onChangeSpeed={player.setSpeed} onJumpTo={player.jumpTo}
        disabled={runResult.outcome === 'error'}
      />

      {currentStep && (
        <div className="space-y-4">
          <div className={`flex gap-3 rounded-xl p-3.5 text-sm leading-relaxed ${
            accepted ? 'bg-accept-soft' : rejected ? 'bg-reject-soft' : capped ? 'bg-warn-soft' : 'bg-accent-soft'
          }`}>
            {accepted ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accept" />
              : rejected ? <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-reject" />
              : <CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-accent" />}
            <div>
              <strong role="status" className={accepted ? 'text-accept' : rejected ? 'text-reject' : capped ? 'text-warn' : 'text-accent'}>
                {isAtFinalStep ? (accepted ? 'ACCEPTED' : rejected ? 'REJECTED' : 'STEP LIMIT (2000)')
                  : player.isPlaying ? 'Running' : player.stepIndex ? 'Paused' : 'Ready to start'}
              </strong>
              <p className="text-ink-secondary">
                {currentStep.appliedTransition ? explainMove(currentStep) : !isAtFinalStep && (
                  <>The amber cell is where the head reads. B means blank. Choose <strong>Next step</strong> to see one move or <strong>Run</strong> to watch them all.</>
                )}{' '}{help}
              </p>
              {isAtFinalStep && !capped && selectedPresetId === 'tm-0n1n' && inputString === '0011' && (
                <button type="button" className="mt-1 font-semibold text-accent hover:underline" onClick={() => handleInputChange('001')}>
                  Try 001 with one fewer 1 →
                </button>
              )}
            </div>
          </div>
          <details className="rounded-lg border border-border-subtle px-3.5 py-3 text-sm">
            <summary className="cursor-pointer font-medium text-ink-secondary">
              Machine definition <span className="ml-2 font-mono text-xs text-accent">{activeMachine.name}</span>
            </summary>
            <p className="mt-3">{activeMachine.description}</p>
            <p className="my-2 font-mono font-semibold">M = (Q, Σ, Γ, δ, q₀, B, F)</p>
            <dl className="grid grid-cols-1 gap-2 text-[13px] sm:grid-cols-2">
              {[
                ['Q · States', activeMachine.states], ['Σ · Input symbols', activeMachine.inputAlphabet],
                ['Γ · Tape symbols', activeMachine.tapeAlphabet], ['δ · Transition function', 'See the rules below'],
                ['q₀ · Start state', activeMachine.startState], ['B · Blank symbol', activeMachine.blankSymbol],
                ['F · Accepting states', activeMachine.acceptStates],
              ].map(([name, value]) => (
                <div key={String(name)}>
                  <dt className="text-ink-muted">{name}</dt>
                  <dd className="font-mono">{Array.isArray(value) ? `{ ${value.join(', ')} }` : value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-ink-muted">{activeMachine.syllabusSource}</p>
          </details>
          <div>
            <h3 className="font-semibold">How the machine moves</h3>
            <p className="mt-1 text-sm text-ink-secondary">
              Each circle is a state. Follow the blue arrow and highlighted rule after each move. L means left, R means right and S means stay.
            </p>
            {rule && (
              <p className="mt-2 font-mono text-xs text-ink-secondary">
                δ({rule.fromState}, {rule.readSymbol}) = ({rule.nextState}, {rule.writeSymbol}, {rule.move})
              </p>
            )}
          </div>
          <StateTransitionView machine={activeMachine} currentState={currentStep.state}
            appliedTransition={currentStep.appliedTransition} />

          {/* Exam-style Instantaneous Description (⊢) Trace History */}
          <div className="rounded-lg border border-border-subtle bg-canvas p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-ink">
                Move history · Instantaneous descriptions
              </h4>
              <span className="font-mono text-xs text-ink-muted">
                Total moves: {Math.max(0, runResult.steps.length - 1)}
              </span>
            </div>
            <p className="mb-2 text-sm text-ink-secondary">Choose a step to revisit it. The state in brackets sits just before the cell being read.</p>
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
