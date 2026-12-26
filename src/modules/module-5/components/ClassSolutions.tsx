import type { QuestionBankLaunchConfig } from '@/shared/types';
import { runTuringMachine, TM_PRESETS, type TMDefinition } from '../engine/turingMachine';
import { evaluatePCPSequence, PCP_PRESETS, type PCPInstance } from '../engine/undecidability';
import { StateDiagram } from './StateTransitionView';

type ExampleProps = { config: QuestionBankLaunchConfig };

function stateLabel(state: string) {
  return state.replace(/\d/g, n => '₀₁₂₃₄₅₆₇₈₉'[Number(n)]);
}

function TransitionMatrix({ machine }: { machine: TMDefinition }) {
  const symbols = machine.tapeAlphabet;
  const table = (columns: string[]) => (
    <table className="w-full table-fixed border-collapse text-center font-mono text-[11px] sm:text-xs">
      <thead>
        <tr className="bg-accent-soft text-accent">
          <th scope="col" className="w-8 border border-border-subtle py-2 sm:w-12">δ</th>
          {columns.map(symbol => <th scope="col" key={symbol} className="border border-border-subtle">{symbol}</th>)}
        </tr>
      </thead>
      <tbody>
        {machine.states.map(state => (
          <tr key={state}>
            <th scope="row" className="border border-border-subtle bg-canvas py-2">{stateLabel(state)}</th>
            {columns.map(symbol => {
              const rule = machine.transitions.find(r => r.fromState === state && r.readSymbol === symbol);
              return (
                <td key={symbol} className="border border-border-subtle py-1">
                  {rule ? `(${stateLabel(rule.nextState)},${rule.writeSymbol},${rule.move})` : '—'}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
  return (
    <>
      <div className="hidden md:block">{table(symbols)}</div>
      <div className="space-y-2 md:hidden">
        {Array.from({ length: Math.ceil(symbols.length / 3) }, (_, i) =>
          <div key={i}>{table(symbols.slice(3 * i, 3 * i + 3))}</div>)}
      </div>
    </>
  );
}

export function TMClassSolution({ config }: ExampleProps) {
  const machine = TM_PRESETS.find(preset => preset.id === config.presetId);
  if (!machine) return null;
  const input = config.input ?? machine.defaultInput;
  const { steps } = runTuringMachine(machine, input);
  const initial = steps[0];
  return (
    <section aria-label="Worked construction" className="min-w-0 space-y-4 text-sm">
      <div>
        <h4 className="font-semibold">Initial tape · w = {input || 'ε'}</h4>
        <div className="mt-2 flex flex-wrap items-center gap-y-1 font-mono">
          {initial.tape.map((cell, i) => (
            <span key={i} className={`flex h-9 min-w-5 flex-1 items-center justify-center border border-border-strong sm:max-w-12 ${
              i === initial.headIndex ? 'm5-head-cell' : 'bg-surface'
            }`}>{cell}</span>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-secondary">The head starts on the amber cell in state q₀. B denotes a blank.</p>
      </div>
      <div>
        <h4 className="font-semibold">Machine definition</h4>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 rounded-lg bg-canvas p-3 font-mono text-xs">
          <span className="w-full">M = (Q, Σ, Γ, δ, q₀, B, F)</span>
          <span>Q = {'{'}{machine.states.map(stateLabel).join(', ')}{'}'}</span>
          <span>Σ = {'{'}{machine.inputAlphabet.join(', ')}{'}'}</span>
          <span>Γ = {'{'}{machine.tapeAlphabet.join(', ')}{'}'}</span>
          <span>F = {'{'}{machine.acceptStates.map(stateLabel).join(', ')}{'}'}</span>
        </div>
      </div>
      <div>
        <h4 className="font-semibold">Transition function</h4>
        <p className="my-1 text-xs text-ink-secondary">δ(current state, read) = (next state, write, move)</p>
        <div className="grid gap-x-2 gap-y-1 font-mono text-xs sm:grid-cols-2 xl:grid-cols-3">
          {machine.transitions.map(rule => (
            <span key={rule.fromState + rule.readSymbol}>
              δ({stateLabel(rule.fromState)}, {rule.readSymbol}) = ({stateLabel(rule.nextState)}, {rule.writeSymbol}, {rule.move})
            </span>
          ))}
        </div>
      </div>
      <div>
        <h4 className="mb-2 font-semibold">Transition table</h4>
        <TransitionMatrix machine={machine} />
        <p className="mt-2 text-xs text-ink-secondary">A dash means there is no move. The machine rejects if it stops outside F.</p>
      </div>
      <StateDiagram machine={machine} currentState={machine.startState} appliedTransition={null} />
      <div>
        <h4 className="font-semibold">Verification · {input || 'ε'} · {steps.length - 1} moves</h4>
        <p className="my-2 text-xs text-ink-secondary">Read each entry as (state, tape, last move). The underline marks the head. Each ⊢ represents one move.</p>
        <ol className="flex flex-wrap gap-x-2 gap-y-2 rounded-lg bg-canvas p-3 font-mono text-xs leading-6">
          {steps.map(step => (
            <li key={step.stepNumber}>
              {step.stepNumber > 0 && <span className="mr-2 text-ink-muted">⊢</span>}
              ({stateLabel(step.state)}, {step.tape.slice(0, step.headIndex).join('')}
              <strong className="text-accent underline decoration-2 underline-offset-4">{step.tape[step.headIndex]}</strong>
              {step.tape.slice(step.headIndex + 1).join('')}, {step.appliedTransition?.move ?? '–'})
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function DominoRow({ instance, sequence }: { instance: PCPInstance; sequence: number[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {sequence.map((index, position) => {
        const tile = instance.dominoes.find(d => d.index === index)!;
        return (
          <div key={position} className="min-w-12 text-center font-mono text-xs">
            <span className="font-semibold text-accent">{index}</span>
            <div className="mt-1 divide-y divide-border-strong rounded-md border border-border-strong bg-surface">
              <div className="px-2 py-1">{tile.top}</div>
              <div className="px-2 py-1">{tile.bottom}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function PCPClassSolution({ config }: ExampleProps) {
  const instance = PCP_PRESETS.find(preset => preset.id === config.presetId);
  if (!instance || !config.sequence) return null;
  const sequences = instance.id === 'pcp-notes-q4' ? [[1, 3, 2, 2, 1], config.sequence] : [config.sequence];
  return (
    <section aria-label="Domino verification" className="space-y-3 text-sm">
      <h4 className="font-semibold">Number the dominoes</h4>
      <DominoRow instance={instance} sequence={instance.dominoes.map(tile => tile.index)} />
      {sequences.map(sequence => {
        const result = evaluatePCPSequence(instance.dominoes, sequence);
        return (
          <div key={sequence.join(',')} className="space-y-2 rounded-lg bg-canvas p-3">
            <h4 className="font-semibold">{result.isMatch ? 'Matching sequence' : 'Unsuccessful attempt'} · ({sequence.join(', ')})</h4>
            <DominoRow instance={instance} sequence={sequence} />
            <div className="font-mono text-xs leading-5">
              <p>Top = {result.topString}</p>
              <p>Bottom = {result.bottomString}</p>
            </div>
            <p className={result.isMatch ? 'text-accept' : 'text-ink-secondary'}>
              {result.isMatch ? 'Both strings are equal. This sequence solves the instance.'
                : 'The strings differ. This attempt alone cannot prove that there is no solution.'}
            </p>
          </div>
        );
      })}
    </section>
  );
}
