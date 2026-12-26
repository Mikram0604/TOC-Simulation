import {finalNames} from '../finalNames';
import { SimulationPage } from '../components/SimulationPage';
import { useMemo, useState } from 'react';
import { Badge, Card, Table, type TableColumn } from '../ui';
import { AutomatonDiagram, AutomatonEditor, TransitionWalkthrough } from '../components';
import { CONVERSION_PRESETS } from '../data/presets';
import { buildAutomaton, subsetConstruction, type SubsetConstructionRow } from '../engine';
import type { AutomatonDraft } from '../automaton';

export function NfaToDfaPage() {
  const [selectedPresetId, setSelectedPresetId] = useState(CONVERSION_PRESETS[0]!.id);
  const [draft, setDraft] = useState<AutomatonDraft>(CONVERSION_PRESETS[0]!.draft);
  const [includeDeadState, setIncludeDeadState] = useState(true);

  const handleSelectPreset = (id: string) => {
    const found = CONVERSION_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setSelectedPresetId(id);
    setDraft(found.draft);
  };

  const { automaton, validation } = useMemo(() => buildAutomaton(draft), [draft]);

  const conversion = useMemo(() => {
    if (!validation.valid || automaton.states.length > 8) return null;
    return subsetConstruction(automaton, { includeDeadState });
  }, [automaton, validation.valid, includeDeadState]);

  const names = useMemo(() => conversion ? finalNames(conversion.dfa) : undefined, [conversion]);
  const subsetColumns: TableColumn<SubsetConstructionRow>[] = useMemo(() => {
    const base: TableColumn<SubsetConstructionRow>[] = [
      {
        key: 'subset',
        header: 'DFA State (Subset)',
        mono: true,
        render: (r) => (
          <span className="inline-flex items-center gap-1.5">
            {r.isStart && <span className="text-accent font-bold">→</span>}
            {r.isFinal && <span className="text-accept font-bold">*</span>}
            <span className="font-semibold">{names?.name(r.subsetName)}</span>
            <span className="text-[11px] text-text-muted">
              ({r.states.length === 0 ? '∅' : `{${r.states.join(',')}}`})
            </span>
          </span>
        ),
      },
      ...automaton.alphabet.map((sym) => ({
        key: `sym-${sym}`,
        header: conversion?.hasEpsilon ? `ε-cl(δ(S, ${sym}))` : `δ(S, ${sym})`,
        mono: true,
        render: (r: SubsetConstructionRow) => {
          const cell = r.transitions[sym];
          if (!cell) return '—';
          if (conversion?.hasEpsilon) {
            const moveFmt =
              cell.moveStates.length === 0 ? '∅' : `{${cell.moveStates.join(',')}}`;
            return (
              <span>
                <span className="font-semibold text-primary">{names?.name(cell.targetName)}</span>{' '}
                <span className="text-[11px] text-text-muted">(move: {moveFmt})</span>
              </span>
            );
          }
          return names?.name(cell.targetName);
        },
      })),
      {
        key: 'final',
        header: 'Final?',
        align: 'center',
        render: (r) =>
          r.isFinal ? (
            <Badge tone="accept">Yes</Badge>
          ) : (
            <span className="text-xs text-text-muted">No</span>
          ),
      },
    ];
    return base;
  }, [automaton.alphabet, conversion?.hasEpsilon,names]);
  return (
    <SimulationPage
      title="Convert an NFA to a DFA"
      hint="Choose an example. Each circle in the new diagram represents a group of possible states in the original."
    >
      <div className="space-y-5">
        <Card title="Choose a starting machine" padded className="bg-elevated">
          <AutomatonEditor
            draft={draft}
            validation={validation}
            onChange={setDraft}
            presets={CONVERSION_PRESETS}
            selectedPresetId={selectedPresetId}
            onSelectPreset={handleSelectPreset}
          />
          <div className="mt-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-secondary cursor-pointer">
              <input
                type="checkbox"
                checked={includeDeadState}
                onChange={(e) => setIncludeDeadState(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              Include explicit dead state ∅ when a move is empty
            </label>
          </div>
        </Card>

        {automaton.states.length > 8 && <p role="alert" className="text-warn">Use at most 8 states in this interactive conversion. Each additional state can double the number of rows.</p>}
        {conversion && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card title="Original NFA" padded className="bg-elevated">
                <AutomatonDiagram names={finalNames(automaton)} automaton={automaton} showFullMachine />
              </Card>
              <Card title="New DFA" padded className="bg-elevated">
                <AutomatonDiagram names={names} automaton={conversion.dfa} conversionFor={conversion.dfa} showFullMachine />
              </Card>
            </div>

            <Card title="Try the new machine" padded className="bg-elevated">
              <TransitionWalkthrough conversion
                automaton={conversion.dfa}

                defaultInput={CONVERSION_PRESETS.find(p => p.id === selectedPresetId)?.sampleInputs?.[0]?.value ?? ''}
                quickInputs={
                  CONVERSION_PRESETS.find((p) => p.id === selectedPresetId)?.sampleInputs ?? []
                }
              />
            </Card>
            <details className="space-y-3"><summary className="cursor-pointer text-accent font-semibold">See how the new states were built</summary>
            {conversion.hasEpsilon && (
              <Card title="2. Computed ε-Closures" padded className="bg-elevated">
                <div className="flex flex-wrap gap-2 font-mono text-xs">
                  {automaton.states.map((s) => (
                    <span
                      key={s}
                      className="rounded-[var(--radius-sm)] border border-subtle bg-surface px-2.5 py-1 text-primary"
                    >
                      ε-cl({s}) = {`{${(conversion.epsilonClosures[s] ?? []).join(', ')}}`}
                    </span>
                  ))}
                </div>
              </Card>
            )}

            <Card
              title={`${conversion.hasEpsilon ? '3' : '2'}. Subset Construction Table`}
              subtitle={`Start subset: ${names?.name(conversion.startName)} · Reachable DFA states: ${conversion.dfa.states.length}`}
              padded
              className="bg-elevated"
            >
              <Table
                columns={subsetColumns}
                rows={conversion.rows}
                rowKey={(r) => r.subsetKey}
                compact
              />
            </Card>

            </details>
          </>
        )}
      </div>
    </SimulationPage>
  );
}
