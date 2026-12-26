import type { Focus } from '../engine/minimizationSteps';
import { EPSILON, type Automaton, type SimulationStep } from '../automaton';
import { getTransitionTargets } from '../engine';

export interface TransitionTableProps {
  automaton: Automaton;
  currentStep?: SimulationStep;
  compact?: boolean;
  focus?: Focus;
  partial?: boolean;
  freeEdges?: {from:string;to:string}[];
}

export function TransitionTable({
  automaton,
  currentStep,
  compact = false, focus, freeEdges, partial = false,
}: TransitionTableProps) {
  const columns =
    automaton.kind === 'ENFA'
      ? [...automaton.alphabet, EPSILON]
      : [...automaton.alphabet];

  const freeSources=new Set((freeEdges??currentStep?.epsilonEdges??[]).map(e=>e.from));
  const finalSet = new Set(automaton.finals);
  const activeSet = new Set(focus?.to ?? currentStep?.currentStates ?? []);
  const prevSet = new Set(focus?.from ?? currentStep?.previousStates ?? []);
  const activeSymbol = focus?.symbol ?? currentStep?.symbolRead ?? null;

  return (
    <div role="region" aria-label="Transition table" tabIndex={0} className="w-full overflow-x-auto rounded-[var(--radius-md)] border border-subtle bg-surface">
      <table className="w-full border-collapse text-left text-sm font-mono">
        <caption className="sr-only">
          Transition table for {automaton.name ?? automaton.kind}
        </caption>
        <thead className="bg-elevated text-secondary">
          <tr>
            <th
              scope="col"
              className={`border-b border-subtle font-semibold ${
                compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
              }`}
            >
              State
            </th>
            {columns.map((sym) => (
              <th
                key={sym}
                scope="col"
                className={`border-b border-subtle text-center font-semibold ${
                  compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
                } ${(activeSymbol === sym || (sym===EPSILON && freeSources.size>0)) ? 'bg-accent-soft text-accent' : ''}`}
              >
                {sym}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-subtle">
          {automaton.states.map((state) => {
            const isStart = state === automaton.start;
            const isFinal = finalSet.has(state);
            const isActive = activeSet.has(state);
            const wasSource = (prevSet.has(state) && activeSymbol !== null) || freeSources.has(state);

            const prefix = `${isStart ? '→' : ''}${isFinal ? '*' : ''}`;

            return (
              <tr
                key={state}
                className={`transition-colors ${
                  isActive
                    ? 'bg-accent-soft/75'
                    : wasSource
                      ? 'bg-elevated'
                      : 'hover:bg-muted/50'
                }`}
              >
                <th
                  scope="row" data-source={wasSource||undefined}
                  className={`font-semibold whitespace-nowrap text-primary ${
                    compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {prefix && (
                      <span className="text-accent font-bold" aria-hidden="true">
                        {prefix}
                      </span>
                    )}
                    <span>{state}</span>
                  </span>
                </th>
                {columns.map((sym) => {
                  const targets = getTransitionTargets(automaton, state, sym);
                  const isCellActive = (prevSet.has(state) && activeSymbol === sym) || (sym===EPSILON && freeSources.has(state));
                  const cellText =
                    targets.length === 0
                      ? automaton.kind === 'DFA'
                        ? partial ? '…' : '—'
                        : '∅'
                      : automaton.kind === 'DFA'
                        ? targets[0]!
                        : `{${targets.join(', ')}}`;

                  return (
                    <td
                      key={sym}
                      aria-current={isCellActive ? "step" : undefined}
                      className={`text-center whitespace-nowrap ${
                        compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
                      } ${
                        isCellActive
                          ? 'bg-accent-soft text-accent font-bold ring-2 ring-inset ring-accent'
                          : targets.length === 0
                            ? 'text-text-muted'
                            : 'text-primary'
                      }`}
                    >
                      {cellText}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="border-t border-subtle bg-elevated px-3 py-1.5 text-xs text-secondary flex flex-wrap gap-x-3 gap-y-1">
        <span>
          <span className="font-mono font-bold text-accent">→</span> start state
        </span>
        <span>
          <span className="font-mono font-bold text-accent">*</span> accepting (final) state
        </span>
        {partial && <span>… = arrow not drawn yet</span>}
        {!partial && automaton.kind === 'DFA' && automaton.states.some(s => columns.some(c => !getTransitionTargets(automaton, s, c).length)) && (
          <span>
            <span className="font-mono">—</span> implicit dead state
          </span>
        )}
      </div>
    </div>
  );
}
