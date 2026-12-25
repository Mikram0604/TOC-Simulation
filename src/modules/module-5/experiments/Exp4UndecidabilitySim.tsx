import {
  AlertTriangle,
  CheckCircle2,
  Infinity as InfinityIcon,
  Plus,
  Puzzle,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { SimulationComponentProps } from '@/shared/types';
import {
  boundedSearchPCP,
  evaluatePCPSequence,
  LANGUAGE_CLASSIFICATIONS,
  PCP_PRESETS,
  type PCPDomino,
} from '../engine/undecidability';

type UndecidabilityTab = 'pcp' | 'halting' | 'diagonalization';

export function Exp4UndecidabilitySim({ onComplete }: SimulationComponentProps) {
  const [tab, setTab] = useState<UndecidabilityTab>('pcp');

  /* --- 1. PCP Workbench State --- */
  const [selectedPcpId, setSelectedPcpId] = useState(PCP_PRESETS[0].id);
  const [dominoes, setDominoes] = useState<PCPDomino[]>(() =>
    PCP_PRESETS[0].dominoes.map((d) => ({ ...d })),
  );
  const [sequence, setSequence] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [searchResult, setSearchResult] = useState<ReturnType<typeof boundedSearchPCP> | null>(null);
  const [newTop, setNewTop] = useState('');
  const [newBottom, setNewBottom] = useState('');

  const selectedPreset = PCP_PRESETS.find((p) => p.id === selectedPcpId);
  const pcpEval = useMemo(() => evaluatePCPSequence(dominoes, sequence), [dominoes, sequence]);

  const handleSelectPcpPreset = (id: string) => {
    const found = PCP_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setSelectedPcpId(id);
    setDominoes(found.dominoes.map((d) => ({ ...d })));
    setSequence([]);
    setShowHint(false);
    setSearchResult(null);
  };

  const handleRunBoundedSearch = () => {
    const res = boundedSearchPCP(dominoes, 10, 4000);
    setSearchResult(res);
    if (res.found && res.sequence) {
      setSequence(res.sequence);
    }
    onComplete?.();
  };

  const handleAddDomino = () => {
    if (!newTop.trim() || !newBottom.trim()) return;
    setDominoes((prev) => [
      ...prev,
      { index: prev.length + 1, top: newTop.trim(), bottom: newBottom.trim() },
    ]);
    setNewTop('');
    setNewBottom('');
    setSearchResult(null);
  };

  /* --- 2. Halting Problem Contradiction Explorer --- */
  const [hmGuess, setHmGuess] = useState<'YES' | 'NO'>('YES');

  /* --- 3. Diagonalization Matrix (M_i on w_j) --- */
  const [matrix, setMatrix] = useState<number[][]>([
    [1, 0, 1, 0, 1],
    [0, 1, 1, 0, 0],
    [1, 1, 0, 1, 0],
    [0, 0, 1, 1, 1],
    [1, 0, 0, 1, 0],
  ]);

  const toggleMatrixCell = (r: number, c: number) => {
    setMatrix((prev) =>
      prev.map((row, rIdx) =>
        rIdx === r ? row.map((val, cIdx) => (cIdx === c ? (val === 1 ? 0 : 1) : val)) : row,
      ),
    );
    onComplete?.();
  };

  const ldRow = matrix.map((row, idx) => (row[idx] === 1 ? 0 : 1));

  return (
    <div className="space-y-4">
      {/* Mode selector */}
      <div
        role="tablist"
        aria-label="Undecidability exploration topics"
        className="grid gap-2 sm:grid-cols-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'pcp'}
          onClick={() => setTab('pcp')}
          className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
            tab === 'pcp'
              ? 'border-accent bg-accent-soft text-ink'
              : 'border-border-subtle bg-canvas text-ink-secondary hover:bg-elevated'
          }`}
        >
          <Puzzle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div>
            <div className="text-xs font-bold text-ink">1. Post Correspondence Problem</div>
            <div className="text-[11px] text-ink-muted">Interactive Dominoes &amp; PCP Examples</div>
          </div>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'halting'}
          onClick={() => setTab('halting')}
          className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
            tab === 'halting'
              ? 'border-accent bg-accent-soft text-ink'
              : 'border-border-subtle bg-canvas text-ink-secondary hover:bg-elevated'
          }`}
        >
          <InfinityIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div>
            <div className="text-xs font-bold text-ink">2. Halting Problem Proof</div>
            <div className="text-[11px] text-ink-muted">HM(P,I) & IM(P) Contradiction</div>
          </div>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'diagonalization'}
          onClick={() => setTab('diagonalization')}
          className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
            tab === 'diagonalization'
              ? 'border-accent bg-accent-soft text-ink'
              : 'border-border-subtle bg-canvas text-ink-secondary hover:bg-elevated'
          }`}
        >
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div>
            <div className="text-xs font-bold text-ink">3. Non-RE & Diagonalization (L_d)</div>
            <div className="text-[11px] text-ink-muted">Decidable vs RE vs Non-RE</div>
          </div>
        </button>
      </div>

      {/* TAB 1: PCP Workbench */}
      {tab === 'pcp' && (
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-8">
              <label htmlFor="m5-exp4-pcp-preset" className="mb-1 block text-xs font-semibold text-ink-secondary">
                Select PCP Instance (from Syllabus Question Bank)
              </label>
              <select
                id="m5-exp4-pcp-preset"
                value={selectedPcpId}
                onChange={(e) => handleSelectPcpPreset(e.target.value)}
                className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-ink"
              >
                {PCP_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {selectedPreset && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="font-medium text-accent hover:underline"
                  >
                    {showHint ? 'Hide Hint / Solution' : 'Show Hint / Solution'}
                  </button>
                  {showHint && (
                    <span>
                      <strong>{selectedPreset.source}:</strong> {selectedPreset.note}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-end gap-2 md:col-span-4">
              <button
                type="button"
                onClick={handleRunBoundedSearch}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-accent px-3 py-2 text-xs font-semibold text-accent-fg hover:bg-accent-hover"
              >
                <Search className="h-3.5 w-3.5" />
                Bounded Search (depth ≤ 10)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSequence([]);
                  setSearchResult(null);
                }}
                className="inline-flex items-center gap-1 rounded-md border border-border-strong bg-surface px-3 py-2 text-xs font-medium text-ink-secondary hover:bg-elevated"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          {/* Clickable Domino Tiles */}
          <div className="rounded-lg border border-border-subtle bg-canvas p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Click a Domino (Aᵢ / Bᵢ) to Append to Sequence
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  aria-label="New domino top string"
                  placeholder="Top Aᵢ"
                  value={newTop}
                  onChange={(e) => setNewTop(e.target.value)}
                  className="w-20 rounded border border-border-strong bg-surface px-2 py-1 font-mono text-xs"
                />
                <input
                  type="text"
                  aria-label="New domino bottom string"
                  placeholder="Bottom Bᵢ"
                  value={newBottom}
                  onChange={(e) => setNewBottom(e.target.value)}
                  className="w-20 rounded border border-border-strong bg-surface px-2 py-1 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddDomino}
                  className="inline-flex items-center gap-1 rounded border border-border-strong bg-surface px-2 py-1 text-xs font-medium hover:bg-elevated"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {dominoes.map((d) => (
                <div key={d.index} className="group relative flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setSequence((prev) => [...prev, d.index]);
                      onComplete?.();
                    }}
                    className="flex min-w-[72px] flex-col overflow-hidden rounded-lg border border-border-strong bg-surface font-mono text-sm shadow-xs transition hover:border-accent hover:ring-2 hover:ring-accent/20"
                  >
                    <span className="bg-elevated px-3 py-0.5 text-[10px] font-semibold text-ink-muted">
                      Domino {d.index}
                    </span>
                    <span className="border-b border-border-subtle px-3 py-1.5 font-bold text-ink">
                      {d.top}
                    </span>
                    <span className="px-3 py-1.5 text-ink-secondary">{d.bottom}</span>
                  </button>
                  {dominoes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setDominoes((prev) =>
                          prev
                            .filter((item) => item.index !== d.index)
                            .map((item, idx) => ({ ...item, index: idx + 1 })),
                        );
                        setSequence([]);
                        setSearchResult(null);
                      }}
                      title="Remove domino"
                      aria-label={`Remove domino ${d.index}`}
                      className="mt-1 inline-flex text-[10px] text-ink-muted opacity-70 transition-opacity hover:text-reject focus:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Current Sequence & Alignment Comparison */}
          <div className="rounded-lg border border-border-subtle bg-surface p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-ink-secondary">
                Selected Sequence:{' '}
                <span className="font-mono text-ink">
                  {sequence.length > 0 ? sequence.join(', ') : '(empty — click dominoes above)'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {sequence.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSequence((prev) => prev.slice(0, -1))}
                    className="rounded border border-border-subtle px-2 py-0.5 text-xs text-ink-secondary hover:bg-elevated"
                  >
                    Undo Last
                  </button>
                )}
                {pcpEval.isMatch ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accept-soft px-3 py-1 text-xs font-bold text-accept">
                    <CheckCircle2 className="h-4 w-4" /> EXACT MATCH!
                  </span>
                ) : sequence.length === 0 ? (
                  <span className="rounded-full bg-elevated px-3 py-1 text-xs text-ink-muted">
                    Awaiting selection
                  </span>
                ) : pcpEval.isValidPrefix ? (
                  <span className="rounded-full bg-running-soft px-3 py-1 text-xs font-semibold text-running">
                    Valid Prefix ({pcpEval.commonPrefixLength} chars match so far)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-reject-soft px-3 py-1 text-xs font-bold text-reject">
                    <XCircle className="h-4 w-4" /> MISMATCH at index {pcpEval.firstMismatchIndex}
                  </span>
                )}
              </div>
            </div>

            {/* Character-by-character alignment */}
            {sequence.length > 0 && (
              <div className="overflow-x-auto rounded border border-border-subtle bg-canvas p-3 font-mono text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-xs font-semibold text-ink-muted">Top A:</span>
                  <div className="flex gap-0.5">
                    {pcpEval.topString.split('').map((ch, idx) => {
                      const matches =
                        idx < pcpEval.bottomString.length && pcpEval.bottomString[idx] === ch;
                      const mismatch = idx === pcpEval.firstMismatchIndex;
                      return (
                        <span
                          key={idx}
                          className={`inline-flex h-7 w-6 items-center justify-center rounded text-xs ${
                            mismatch
                              ? 'bg-reject-soft text-reject font-bold ring-1 ring-reject'
                              : matches
                                ? 'bg-accept-soft text-accept font-semibold'
                                : 'bg-elevated text-ink'
                          }`}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="w-16 shrink-0 text-xs font-semibold text-ink-muted">Bot B:</span>
                  <div className="flex gap-0.5">
                    {pcpEval.bottomString.split('').map((ch, idx) => {
                      const matches =
                        idx < pcpEval.topString.length && pcpEval.topString[idx] === ch;
                      const mismatch = idx === pcpEval.firstMismatchIndex;
                      return (
                        <span
                          key={idx}
                          className={`inline-flex h-7 w-6 items-center justify-center rounded text-xs ${
                            mismatch
                              ? 'bg-reject-soft text-reject font-bold ring-1 ring-reject'
                              : matches
                                ? 'bg-accept-soft text-accept font-semibold'
                                : 'bg-elevated text-ink'
                          }`}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {searchResult && (
              <div
                className={`rounded-md border p-3 text-xs ${
                  searchResult.found
                    ? 'border-accept/40 bg-accept-soft text-accept'
                    : 'border-warn/40 bg-warn-soft text-warn'
                }`}
              >
                <strong>Bounded BFS Search Result:</strong> {searchResult.explanation}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Halting Problem Contradiction Explorer */}
      {tab === 'halting' && (
        <div className="space-y-4">
          <div className="rounded-lg border border-border-subtle bg-elevated/50 p-4 text-sm text-ink-secondary">
            <strong className="text-ink">Proof by Contradiction (June/July 2025, June/July 2026):</strong> Suppose a hypothetical Turing Machine{' '}
            <span className="font-mono font-semibold text-ink">HM(P, I)</span> decides the Halting Problem for every program{' '}
            <span className="font-mono">P</span> and input <span className="font-mono">I</span>. We construct an Inverted Machine{' '}
            <span className="font-mono font-semibold text-ink">IM(P)</span> that runs{' '}
            <span className="font-mono">HM(P, P)</span> and intentionally does the <em>opposite</em>. Now feed{' '}
            <span className="font-mono font-semibold text-accent">IM</span> into itself: what does{' '}
            <span className="font-mono">HM(IM, IM)</span> output?
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-ink-secondary">
              Choose what hypothetical HM(IM, IM) predicts:
            </span>
            <button
              type="button"
              onClick={() => {
                setHmGuess('YES');
                onComplete?.();
              }}
              className={`rounded-md border px-3 py-1.5 font-mono text-xs font-semibold ${
                hmGuess === 'YES'
                  ? 'border-accent bg-accent text-accent-fg'
                  : 'border-border-strong bg-surface text-ink-secondary'
              }`}
            >
              Case 1: HM(IM, IM) = YES (predicts IM halts)
            </button>
            <button
              type="button"
              onClick={() => {
                setHmGuess('NO');
                onComplete?.();
              }}
              className={`rounded-md border px-3 py-1.5 font-mono text-xs font-semibold ${
                hmGuess === 'NO'
                  ? 'border-accent bg-accent text-accent-fg'
                  : 'border-border-strong bg-surface text-ink-secondary'
              }`}
            >
              Case 2: HM(IM, IM) = NO (predicts IM loops)
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-border-subtle bg-canvas p-4">
              <div className="text-xs font-semibold uppercase text-ink-muted">
                Step 1 · HM(IM, IM) Outputs
              </div>
              <div className="mt-2 font-mono text-lg font-bold text-accent">
                {hmGuess === 'YES' ? 'YES (Halts)' : 'NO (Loops Forever)'}
              </div>
              <p className="mt-1 text-xs text-ink-secondary">
                {hmGuess === 'YES'
                  ? 'HM claims that IM(IM) will halt in finite steps.'
                  : 'HM claims that IM(IM) will run forever without halting.'}
              </p>
            </div>

            <div className="rounded-lg border border-border-subtle bg-canvas p-4">
              <div className="text-xs font-semibold uppercase text-ink-muted">
                Step 2 · IM(IM) Executes Opposite
              </div>
              <div className="mt-2 font-mono text-lg font-bold text-ink">
                {hmGuess === 'YES' ? 'Loops Forever ↻' : 'Halts Immediately ■'}
              </div>
              <p className="mt-1 text-xs text-ink-secondary">
                {hmGuess === 'YES'
                  ? 'By definition of IM, seeing YES causes IM to enter an infinite loop.'
                  : 'By definition of IM, seeing NO causes IM to halt immediately.'}
              </p>
            </div>

            <div className="rounded-lg border border-reject/50 bg-reject-soft p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-reject">
                <AlertTriangle className="h-4 w-4" />
                Step 3 · Contradiction!
              </div>
              <p className="mt-2 text-xs leading-relaxed text-reject">
                {hmGuess === 'YES'
                  ? 'HM predicted IM(IM) halts, yet IM(IM) actually loops forever!'
                  : 'HM predicted IM(IM) loops forever, yet IM(IM) actually halts!'}
                {' '}Therefore, no total decider HM(P, I) can exist.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Diagonalization & Language Hierarchy */}
      {tab === 'diagonalization' && (
        <div className="space-y-4">
          <div className="rounded-lg border border-border-subtle bg-canvas p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-ink">
                Cantor Diagonalization Proof: L_d is Not Recursively Enumerable (Hopcroft 9.1)
              </h4>
              <span className="text-xs text-ink-muted">
                Click any cell (Mᵢ, wⱼ) to flip Accept (1) / Non-Accept (0)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-center font-mono text-xs">
                <thead>
                  <tr className="bg-elevated text-ink-secondary">
                    <th className="border border-border-subtle px-2 py-1.5 text-left">TM \ String</th>
                    {matrix[0].map((_, c) => (
                      <th key={c} className="border border-border-subtle px-2 py-1.5">
                        w{c + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matrix.map((row, r) => (
                    <tr key={r}>
                      <td className="border border-border-subtle bg-elevated/50 px-2 py-1.5 text-left font-semibold text-ink">
                        M{r + 1}
                      </td>
                      {row.map((val, c) => {
                        const isDiag = r === c;
                        return (
                          <td key={c} className="border border-border-subtle p-1">
                            <button
                              type="button"
                              aria-label={`M${r + 1} on w${c + 1}: currently ${val === 1 ? 'accepts (1)' : 'does not accept (0)'}, toggle`}
                              onClick={() => toggleMatrixCell(r, c)}
                              className={`h-7 w-full rounded font-bold transition-colors ${
                                isDiag
                                  ? 'bg-accent text-accent-fg ring-2 ring-accent/40'
                                  : val === 1
                                    ? 'bg-accept-soft text-accept hover:opacity-80'
                                    : 'bg-elevated text-ink-muted hover:bg-muted'
                              }`}
                            >
                              {val}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr className="bg-warn-soft font-bold text-warn">
                    <td className="border border-border-subtle px-2 py-1.5 text-left">
                      L_d (Flipped Diag)
                    </td>
                    {ldRow.map((val, idx) => (
                      <td key={idx} className="border border-border-subtle px-2 py-1.5">
                        {val} ≠ M{idx + 1}(w{idx + 1})
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-ink-secondary">
              Because <span className="font-mono font-semibold text-ink">L_d</span> differs from every machine{' '}
              <span className="font-mono">Mᵢ</span> on input <span className="font-mono">wᵢ</span>,{' '}
              <span className="font-mono">L_d</span> cannot equal <span className="font-mono">L(Mᵢ)</span> for any TM!
            </p>
          </div>

          {/* Language Classification Reference Cards */}
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {LANGUAGE_CLASSIFICATIONS.map((item) => {
              const badgeStyle =
                item.category === 'decidable'
                  ? 'bg-accept-soft text-accept border-accept/30'
                  : item.category === 're-undecidable'
                    ? 'bg-warn-soft text-warn border-warn/30'
                    : 'bg-reject-soft text-reject border-reject/30';
              const categoryLabel =
                item.category === 'decidable'
                  ? 'Decidable (Recursive)'
                  : item.category === 're-undecidable'
                    ? 'RE, Undecidable'
                    : 'Not RE';

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-lg border border-border-subtle bg-surface p-3.5"
                >
                  <div>
                    <span className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeStyle}`}>
                      {categoryLabel}
                    </span>
                    <h5 className="mt-2 text-sm font-semibold text-ink">{item.name}</h5>
                    <div className="mt-0.5 font-mono text-xs text-accent">{item.notation}</div>
                    <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                      {item.explanation}
                    </p>
                  </div>
                  <div className="mt-3 space-y-1 border-t border-border-subtle pt-2 text-[11px] text-ink-muted">
                    <div>
                      <strong>w ∈ L:</strong> {item.tmBehaviorOnIn}
                    </div>
                    <div>
                      <strong>w ∉ L:</strong> {item.tmBehaviorOnOut}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
