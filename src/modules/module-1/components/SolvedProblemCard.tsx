import { checkSource } from '../data/solved';
import { useMemo, useState } from 'react';
import { Alert, Badge, Button, Card, Table, Tabs, type TableColumn } from '../ui';
import { EPSILON } from '../automaton';
import type { SolvedExample } from '../data/solved';
import {
  generateDivisibilityDfa,
  minimizeByPartition,
  minimizeByTableFilling,
  runAutomaton,
  subsetConstruction,
  type DivisibilityDerivationRow,
  type SubsetConstructionRow,
} from '../engine';
import { AutomatonDiagram } from './AutomatonDiagram';
import { TransitionTable } from './TransitionTable';
import { TransitionWalkthrough } from './TransitionWalkthrough';

export interface SolvedProblemCardProps {
  example: SolvedExample;
  staggerIndex?: number;
}

export function SolvedProblemCard({
  example,
  staggerIndex = 0,
}: SolvedProblemCardProps) {
  const [runId, setRunId] = useState(0);
  const [activeInput, setActiveInput] = useState<string>(
    example.verifyStrings[0]?.input ?? ''
  );
  const [modK, setModK] = useState<number>(example.id === 'ex-18' ? 5 : 3);
  const [showAdditional, setShowAdditional] = useState<boolean>(
    example.automaton === null
  );

  // Live engine verification for every verify button
  const verifyEvaluations = useMemo(() => {
    if (!example.automaton) return [];
    return example.verifyStrings.map((v) => {
      const sim = runAutomaton(example.automaton!, v.input);
      const liveVerdict: 'ACCEPT' | 'REJECT' = sim.accepted ? 'ACCEPT' : 'REJECT';
      const source = checkSource(example.id, v.input);
      const expected = source === 'Sample list' ? 'ACCEPT' : v.notesVerdict;
      const agrees = liveVerdict === expected;
      return { ...v, source, expected, liveVerdict, agrees };
    });
  }, [example]);

  // Special derivations per example type
  const modKData = useMemo(() => {
    if (example.id !== 'ex-17' && example.id !== 'ex-18') return null;
    return generateDivisibilityDfa(example.id === 'ex-17' ? 3 : modK);
  }, [example.id, modK]);

  const subsetData = useMemo(() => {
    if (example.group !== 'nfa-to-dfa' || !example.automaton) return null;
    return subsetConstruction(example.automaton, { includeDeadState: true });
  }, [example]);

  const minData = useMemo(() => {
    if (example.group !== 'minimization' || !example.automaton) return null;
    return {
      partition: minimizeByPartition(example.automaton),
      tableFilling: minimizeByTableFilling(example.automaton),
    };
  }, [example]);

  const divColumns: TableColumn<DivisibilityDerivationRow>[] = [
    { key: 'state', header: 'State', mono: true, render: (r) => r.currentState },
    { key: 'rem', header: 'i', mono: true, render: (r) => r.currentRemainder },
    { key: 'bit', header: 'Input d', mono: true, render: (r) => r.bit },
    { key: 'formula', header: 'j = (2i + d) mod k', mono: true, render: (r) => r.formula },
    { key: 'next', header: 'Next State', mono: true, render: (r) => r.nextState },
  ];

  const subsetColumns: TableColumn<SubsetConstructionRow>[] = useMemo(() => {
    if (!example.automaton || !subsetData) return [];
    return [
      {
        key: 'name',
        header: 'DFA Subset State',
        mono: true,
        render: (r) => (
          <span className="inline-flex items-center gap-1">
            {r.isStart && <span className="text-accent font-bold">→</span>}
            {r.isFinal && <span className="text-accept font-bold">*</span>}
            <span className="font-semibold">{r.subsetName}</span>
          </span>
        ),
      },
      ...example.automaton.alphabet.map((sym) => ({
        key: `s-${sym}`,
        header: subsetData.hasEpsilon ? `ε-cl(δ(S,${sym}))` : `δ(S,${sym})`,
        mono: true,
        render: (r: SubsetConstructionRow) => r.transitions[sym]?.targetName ?? '—',
      })),
      {
        key: 'final',
        header: 'Final?',
        align: 'center',
        render: (r) =>
          r.isFinal ? <Badge tone="accept">Final</Badge> : <span className="text-text-muted">—</span>,
      },
    ];
  }, [example.automaton, subsetData]);

  return (
    <Card
      id={example.id}
      staggerIndex={staggerIndex}
      title={`${example.numberLabel}: ${example.title}`}
      subtitle={`Class Notes (${example.notesPages}) · ${example.languageDescription}`}
      headerAction={
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="accent">{example.notesPages}</Badge>
          {example.flaggedInNotes && <Badge tone="warn">Flagged in notes</Badge>}
          {example.automaton === null && (
            <Badge tone="pink">Solution not in notes</Badge>
          )}
        </div>
      }
    >
      <div className="space-y-4 text-sm">
        {/* Problem Statement & Given Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-7 rounded-[var(--radius-md)] border border-subtle bg-elevated p-3 space-y-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Problem Statement
              </span>
              <p className="mt-0.5 text-primary font-medium">{example.problemStatement}</p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs pt-1">
              <div>
                <span className="font-semibold text-accept">In L: </span>
                <span className="font-mono text-secondary">
                  {example.samplesInL.join(', ')}
                </span>
              </div>
              <div>
                <span className="font-semibold text-reject">Not in L: </span>
                <span className="font-mono text-secondary">
                  {example.samplesNotInL.join(', ')}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-[var(--radius-md)] border border-subtle bg-elevated p-3 space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Given Info & Transition Rules
            </span>
            <p className="font-mono text-xs text-primary">{example.givenInfo}</p>
            <ul className="space-y-0.5 font-mono text-xs text-secondary">
              {example.transitionRules.map((rule, i) => (
                <li key={i}>• {rule}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Flagged in notes box */}
        {example.flaggedInNotes && (
          <Alert tone="warn" title="Flagged in Notes">
            {example.flaggedInNotes}
          </Alert>
        )}

        {/* Verify buttons (Notes Expected vs Live Engine Verdict) */}
        {verifyEvaluations.length > 0 && (
          <div className="rounded-[var(--radius-md)] border border-subtle bg-elevated p-3 space-y-2">
            <div className="text-xs font-semibold text-secondary">
              Verify a word · Compare the source with the live machine
            </div>
            <div className="flex flex-wrap gap-2">
              {verifyEvaluations.map((v, idx) => {
                const label = v.label ?? (v.input === '' ? EPSILON : v.input);
                const selected = activeInput === v.input;
                return (
                  <button
                    key={`${v.input}-${idx}`}
                    type="button"
                    onClick={() => { setActiveInput(v.input); setRunId(n => n+1); }}
                    title={v.note}
                    className={`inline-flex flex-wrap items-center gap-2 rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-mono transition-all cursor-pointer ${
                      selected
                        ? 'border-accent bg-accent-soft text-primary ring-1 ring-accent/40'
                        : 'border-subtle bg-surface text-primary hover:bg-muted'
                    }`}
                  >
                    <span className="font-bold">"{label}"</span>
                    <span className="text-[11px] font-sans text-text-muted">
                      {v.source}:{' '}
                      <strong
                        className={
                          v.expected === 'ACCEPT' ? 'text-accept' : 'text-reject'
                        }
                      >
                        {v.expected}
                      </strong>
                    </span>
                    <span className="text-[11px] font-sans text-text-muted">
                      Live:{' '}
                      <strong
                        className={
                          v.liveVerdict === 'ACCEPT' ? 'text-accept' : 'text-reject'
                        }
                      >
                        {v.liveVerdict}
                      </strong>
                    </span>
                    <span
                      className={`font-sans font-bold ${
                        v.agrees ? 'text-accept' : 'text-warn'
                      }`}
                      aria-label={v.agrees ? 'Verdicts agree' : 'Verdicts differ'}
                    >
                      {v.agrees ? '✓' : '⚠'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Interactive Machine Simulator */}
        {example.automaton && (
          <TransitionWalkthrough
            key={runId}
            automaton={example.automaton}
            defaultInput={activeInput}

          />
        )}

        {/* Mod-k Derivation Table & Generator (Ex 17 & 18) */}
        {modKData && (
          <div className="rounded-[var(--radius-md)] border border-subtle bg-elevated p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-primary">
                  Mod-{modKData.k} Derivation Table:{' '}
                  <code className="font-mono text-accent">j = (2i + d) mod {modKData.k}</code>
                </span>
                {example.id === 'ex-18' && (
                  <Badge tone="pink" className="ml-2">
                    Additional Learning Content: k = 2..9 Generator
                  </Badge>
                )}
              </div>
              {example.id === 'ex-18' && (
                <div className="flex items-center gap-2">
                  <label htmlFor="modk-select" className="text-xs font-semibold text-secondary">
                    Generator k:
                  </label>
                  <select
                    id="modk-select"
                    value={modK}
                    onChange={(e) => setModK(Number(e.target.value))}
                    className="rounded-[var(--radius-sm)] border border-strong bg-surface px-2 py-1 font-mono text-xs text-primary"
                  >
                    {[2, 3, 4, 5, 6, 7, 8, 9].map((kVal) => (
                      <option key={kVal} value={kVal}>
                        k = {kVal}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <Table
              columns={divColumns}
              rows={modKData.derivationRows}
              rowKey={(r) => `${r.currentState}-${r.bit}`}
              compact
            />

            {example.id === 'ex-18' && modK !== 5 && (
              <div className="space-y-2 pt-2">
                <div className="text-xs font-semibold text-accent">
                  Generated Binary Divisible-by-{modK} DFA ({modK} states, F = {'{q0}'})
                </div>
                <TransitionWalkthrough
                  key={`gen-div-${modK}`}
                  automaton={modKData.automaton}
                  defaultInput={modK.toString(2)}

                  quickInputs={[
                    { value: modK.toString(2), expected: 'ACCEPT' },
                    { value: (modK + 1).toString(2), expected: 'REJECT' },
                  ]}
                />
              </div>
            )}
          </div>
        )}

        {/* Subset Construction Output (Ex 28-32) */}
        {subsetData && (
          <div className="rounded-[var(--radius-md)] border border-subtle bg-elevated p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-semibold text-primary">
                Subset Construction Derivation ({subsetData.dfa.states.length} DFA states)
              </h4>
              <Badge tone="teal">Start = {subsetData.startName}</Badge>
            </div>
            {subsetData.hasEpsilon && (
              <div className="flex flex-wrap gap-2 font-mono text-xs">
                {Object.entries(subsetData.epsilonClosures).map(([st, clos]) => (
                  <span
                    key={st}
                    className="rounded border border-subtle bg-surface px-2 py-0.5"
                  >
                    ε-cl({st}) = {`{${clos.join(',')}}`}
                  </span>
                ))}
              </div>
            )}
            <Table
              columns={subsetColumns}
              rows={subsetData.rows}
              rowKey={(r) => r.subsetKey}
              compact
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div>
                <div className="text-xs font-semibold text-secondary mb-1">
                  Converted DFA Diagram
                </div>
                <AutomatonDiagram automaton={subsetData.dfa} showFullMachine />
              </div>
              <div>
                <div className="text-xs font-semibold text-secondary mb-1">
                  Converted DFA Transition Table
                </div>
                <TransitionTable automaton={subsetData.dfa} compact />
              </div>
            </div>
          </div>
        )}

        {/* Minimization Output (Ex 33-35) */}
        {minData && (
          <div className="rounded-[var(--radius-md)] border border-subtle bg-elevated p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-semibold text-primary">
                Minimization Derivation ({example.automaton?.states.length} →{' '}
                {minData.partition.minimalDfa.states.length} states)
              </h4>
              <Badge tone="accept">
                Minimal States: {minData.partition.minimalDfa.states.length}
              </Badge>
            </div>

            <Tabs
              items={[
                {
                  id: 'part',
                  label: 'Partition Refinement Rounds',
                  content: (
                    <div className="space-y-2">
                      {minData.partition.rounds.map((r) => (
                        <div
                          key={r.round}
                          className="rounded border border-subtle bg-surface p-2.5 text-xs space-y-1"
                        >
                          <div className="flex flex-wrap justify-between gap-2 font-semibold">
                            <span>{r.equivalenceLabel}</span>
                            <span className="font-mono text-accent">
                              {`{ ${r.classes.map((c) => `[${c.join(',')}]`).join(', ')} }`}
                            </span>
                          </div>
                          {r.splits.map((s, idx) => (
                            <div key={idx} className="text-text-muted">
                              • {s.reason}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  ),
                },
                {
                  id: 'table',
                  label: 'Table-Filling Grid',
                  content: (
                    <div className="space-y-2">
                      <div className="overflow-x-auto rounded border border-subtle bg-surface p-2">
                        <table className="border-collapse font-mono text-xs">
                          <thead>
                            <tr>
                              <th className="p-1.5 text-text-muted">Pair</th>
                              {minData.tableFilling.reachableStates
                                .slice(0, -1)
                                .map((c) => (
                                  <th key={c} className="p-1.5 text-center border-b border-subtle">
                                    {c}
                                  </th>
                                ))}
                            </tr>
                          </thead>
                          <tbody>
                            {minData.tableFilling.reachableStates
                              .slice(1)
                              .map((rowSt, idx) => (
                                <tr key={rowSt}>
                                  <th className="p-1.5 text-left border-r border-subtle">
                                    {rowSt}
                                  </th>
                                  {minData.tableFilling.reachableStates
                                    .slice(0, -1)
                                    .map((colSt, colIdx) => {
                                      if (colIdx >= idx + 1) {
                                        return <td key={colSt} className="p-1.5 bg-muted/30" />;
                                      }
                                      const mark = minData.tableFilling.marks.find(
                                        (m) =>
                                          (m.pair[0] === rowSt && m.pair[1] === colSt) ||
                                          (m.pair[0] === colSt && m.pair[1] === rowSt)
                                      );
                                      return (
                                        <td
                                          key={colSt}
                                          title={mark?.reason ?? 'Equivalent'}
                                          className={`border border-subtle p-1.5 text-center ${
                                            mark
                                              ? 'bg-reject-bg text-reject'
                                              : 'bg-accept-bg text-accept font-bold'
                                          }`}
                                        >
                                          {mark ? `✕ R${mark.round}` : '≡'}
                                        </td>
                                      );
                                    })}
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="font-mono text-xs text-secondary">
                        Unmarked pairs:{' '}
                        {minData.tableFilling.unmarkedPairs
                          .map(([a, b]) => `(${a},${b})`)
                          .join(', ') || 'None'}
                      </div>
                    </div>
                  ),
                },
              ]}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div>
                <div className="text-xs font-semibold text-secondary mb-1">
                  Minimal DFA Diagram
                </div>
                <AutomatonDiagram automaton={minData.partition.minimalDfa} showFullMachine />
              </div>
              <div>
                <div className="text-xs font-semibold text-secondary mb-1">
                  Minimal DFA Transition Table
                </div>
                <TransitionTable automaton={minData.partition.minimalDfa} compact />
              </div>
            </div>
          </div>
        )}

        {/* Step-by-step explanation, Final Answer, Exam Points */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-[var(--radius-md)] border border-subtle bg-elevated p-3 space-y-1.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Step-by-Step Explanation
            </div>
            <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm text-secondary">
              {example.stepByStepExplanation.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ol>
          </div>

          <div className="rounded-[var(--radius-md)] border border-subtle bg-elevated p-3 space-y-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Final Answer
              </div>
              <p className="mt-0.5 font-mono text-xs sm:text-sm text-primary font-semibold">
                {example.finalAnswer}
              </p>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-amber">
                Important Exam Points
              </div>
              <ul className="mt-0.5 list-disc list-inside space-y-0.5 text-xs sm:text-sm text-secondary">
                {example.examPoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Additional Learning Content alternative if present */}
        {example.additionalAlternative && (
          <div className="rounded-[var(--radius-md)] border border-pink/35 bg-pink-soft/30 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="pink">Additional Learning Content</Badge>
                <span className="font-semibold text-primary text-sm">
                  {example.additionalAlternative.label}
                </span>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowAdditional((s) => !s)}
              >
                {showAdditional ? 'Hide Additional Machine' : 'Load Additional Machine'}
              </Button>
            </div>
            <p className="text-xs sm:text-sm text-secondary">
              {example.additionalAlternative.description}
            </p>
            {showAdditional && (
              <TransitionWalkthrough
                automaton={example.additionalAlternative.automaton}
                defaultInput={example.additionalAlternative.verifyStrings[0]?.input ?? ''}

                quickInputs={example.additionalAlternative.verifyStrings.map((v) => ({
                  value: v.input,
                  label: v.label,
                  expected: v.notesVerdict,
                }))}
              />
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
