import { SimulationPage } from '../components/SimulationPage';
import { useMemo, useState } from 'react';
import { Badge, Button, Card } from '../ui';
import { TransitionWalkthrough } from '../components';
import { STRUCTURE_MACHINES } from '../data/presets';

export function StructurePage() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [complementMode, setComplementMode] = useState(false);

  const baseMachine = STRUCTURE_MACHINES[selectedIndex] ?? STRUCTURE_MACHINES[0]!;

  const activeMachine = useMemo(() => {
    if (!complementMode) return baseMachine;
    const fSet = new Set(baseMachine.finals);
    return {
      ...baseMachine,
      name: `${baseMachine.name} (Complement L̄)`,
      finals: baseMachine.states.filter((s) => !fSet.has(s)),
    };
  }, [baseMachine, complementMode]);
  return (
    <SimulationPage
      title="Explore a state diagram"
      hint="Choose a rule and try a word. Swap the final states to reverse which words pass."
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-subtle bg-elevated p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-secondary">Choose Machine:</span>
            {STRUCTURE_MACHINES.map((m, i) => (
              <Button
                key={m.id}
                size="sm"
                variant={selectedIndex === i ? 'primary' : 'outline'}
                onClick={() => setSelectedIndex(i)}
              >
                {m.name}
              </Button>
            ))}
          </div>

          <Button
            size="sm"
            variant={complementMode ? 'secondary' : 'outline'}
            onClick={() => setComplementMode((c) => !c)}
          >
            {complementMode ? 'Restore original rule' : 'Swap final states'}
          </Button>
        </div>

        <details className="space-y-2"><summary className="cursor-pointer font-medium text-accent">See the five parts of this machine</summary>
        {/* 5-Tuple live breakdown */}
        <Card title="Formal 5-Tuple M = (Q, Σ, δ, q₀, F)" padded className="bg-elevated">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 font-mono text-xs sm:text-sm">
            <div className="rounded-[var(--radius-sm)] border border-subtle bg-surface p-2.5">
              <div className="text-[11px] font-sans font-semibold text-text-muted">Q (States)</div>
              <div className="mt-1 text-primary">{`{${activeMachine.states.join(', ')}}`}</div>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-subtle bg-surface p-2.5">
              <div className="text-[11px] font-sans font-semibold text-text-muted">Σ (Alphabet)</div>
              <div className="mt-1 text-primary">{`{${activeMachine.alphabet.join(', ')}}`}</div>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-subtle bg-surface p-2.5">
              <div className="text-[11px] font-sans font-semibold text-text-muted">q₀ (Start State)</div>
              <div className="mt-1 text-accent font-bold">{activeMachine.start}</div>
            </div>
            <div className="rounded-[var(--radius-sm)] border border-subtle bg-surface p-2.5">
              <div className="text-[11px] font-sans font-semibold text-text-muted">F (Accepting)</div>
              <div className="mt-1 text-accept font-bold">
                {activeMachine.finals.length > 0
                  ? `{${activeMachine.finals.join(', ')}}`
                  : '∅'}
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Badge tone={complementMode ? 'pink' : 'teal'}>
              {complementMode ? 'Complement Language L̄' : 'Original Language L'}
            </Badge>
            <Badge tone="neutral">
              {activeMachine.transitions.length} transition entries in δ
            </Badge>
          </div>
        </Card>
        </details>

        <TransitionWalkthrough
          automaton={activeMachine}
          defaultInput={['0011','aba','01001'][selectedIndex]}

          quickInputs={
            selectedIndex === 0
              ? [
                  { value: '0011' },
                  { value: '10' },
                  { value: '111' },
                ]
              : selectedIndex === 1
                ? [{ value: 'aba' }, { value: 'abb' }]
                : [{ value: '01001' }, { value: '0010' }]
          }
        />
      </div>
    </SimulationPage>
  );
}
