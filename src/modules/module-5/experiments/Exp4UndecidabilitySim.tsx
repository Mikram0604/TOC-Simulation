import {
  AlertTriangle,
  CheckCircle2,
  Infinity as InfinityIcon,
  Play,
  Plus,
  Puzzle,
  RotateCcw,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { SimulationControls } from '@/components/SimulationControls';
import { useStepPlayer } from '@/shared/hooks/useStepPlayer';
import type { SimulationComponentProps } from '@/shared/types';
import {
  boundedSearchPCP,
  buildPCPWalkthrough,
  LANGUAGE_CLASSIFICATIONS,
  PCP_PRESETS,
  type PCPDomino,
} from '../engine/undecidability';

type UndecidabilityTab = 'pcp' | 'halting';

export function Exp4UndecidabilitySim({
  onComplete,
  launchRequest,
}: SimulationComponentProps) {
  const [tab, setTab] = useState<UndecidabilityTab>('pcp');

  /* --- 1. PCP Workbench State --- */
  const [selectedPcpId, setSelectedPcpId] = useState(PCP_PRESETS[0].id);
  const [dominoes, setDominoes] = useState<PCPDomino[]>(() =>
    PCP_PRESETS[0].dominoes.map((d) => ({ ...d })),
  );
  const [sequence, setSequence] = useState<number[]>(() => [...PCP_PRESETS[0].demoSequence]);
  const [searchResult, setSearchResult] = useState<ReturnType<typeof boundedSearchPCP> | null>(null);
  const [newTop, setNewTop] = useState('');
  const [newBottom, setNewBottom] = useState('');
  const [pendingAction, setPendingAction] = useState<'play' | 'end' | null>(null);

  const selectedPreset = PCP_PRESETS.find((p) => p.id === selectedPcpId);

  const walkthroughSteps = useMemo(
    () => buildPCPWalkthrough(dominoes, sequence),
    [dominoes, sequence],
  );

  const pcpPlayer = useStepPlayer({
    totalSteps: walkthroughSteps.length,
    baseIntervalMs: 850,
    onReachEnd: onComplete,
  });

  const currentStep = walkthroughSteps[Math.min(pcpPlayer.stepIndex, walkthroughSteps.length - 1)];

  // Wait for the new sequence length before seeking. The old player clamps
  // jumps to the previous timeline, which would hide the last manual move.
  useLayoutEffect(() => {
    if (!pendingAction) return;
    setPendingAction(null);
    if (pendingAction === 'play') {
      pcpPlayer.reset();
      pcpPlayer.play();
    } else {
      pcpPlayer.jumpTo(sequence.length);
    }
  }, [pendingAction, sequence.length, pcpPlayer.reset, pcpPlayer.play, pcpPlayer.jumpTo]);

  const loadSequence = (next: number[], action: 'play' | 'end') => {
    setSequence(next);
    setPendingAction(action);
  };

  // Handle Question Bank launch requests
  useEffect(() => {
    if (!launchRequest) return;
    if (launchRequest.mode === 'pcp' || launchRequest.mode === 'halting') {
      pcpPlayer.pause();
      setTab(launchRequest.mode);
    }
    if (launchRequest.presetId) {
      const found = PCP_PRESETS.find((p) => p.id === launchRequest.presetId);
      if (found) {
        setSelectedPcpId(found.id);
        setDominoes(found.dominoes.map((d) => ({ ...d })));
        const targetSeq = launchRequest.sequence ?? found.demoSequence;
        setSearchResult(null);
        loadSequence([...targetSeq], launchRequest.autoPlay ? 'play' : 'end');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launchRequest?.nonce]);

  const handleSelectPcpPreset = (id: string) => {
    const found = PCP_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setSelectedPcpId(id);
    setDominoes(found.dominoes.map((d) => ({ ...d })));
    setSequence([...found.demoSequence]);
    setSearchResult(null);
    pcpPlayer.reset();
  };

  const handleRunBoundedSearch = () => {
    const res = boundedSearchPCP(dominoes, 10, 4000);
    pcpPlayer.pause();
    setSearchResult(res);
    if (res.sequence) loadSequence(res.sequence, 'end');
  };

  const handleAddDomino = () => {
    if (!newTop.trim() || !newBottom.trim()) return;
    setSelectedPcpId('custom');
    pcpPlayer.pause();
    setSequence(currentStep.sequence);
    setDominoes((prev) => [
      ...prev,
      { index: prev.length + 1, top: newTop.trim(), bottom: newBottom.trim() },
    ]);
    setNewTop('');
    setNewBottom('');
    setSearchResult(null);
  };

  const handleAppendDomino = (dominoIndex: number) => {
    setSearchResult(null);
    loadSequence([...currentStep.sequence, dominoIndex], 'end');
  };

  const isAtFinalStep =
    walkthroughSteps.length > 0 && pcpPlayer.stepIndex === walkthroughSteps.length - 1;

  // Compute slice indices for newly added characters in the active walkthrough step
  const prevTopLen =
    currentStep.stepNumber > 0
      ? currentStep.topString.length - currentStep.addedTop.length
      : 0;
  const prevBottomLen =
    currentStep.stepNumber > 0
      ? currentStep.bottomString.length - currentStep.addedBottom.length
      : 0;

  /* --- 2. Halting Problem Contradiction Explorer --- */
  const [hmGuess, setHmGuess] = useState<'YES' | 'NO'>('YES');

  return (
    <div className="space-y-4 [overflow-wrap:anywhere]">
      {/* Mode selector */}
      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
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
          onClick={() => { pcpPlayer.pause(); setTab('halting'); }}
          className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
            tab === 'halting'
              ? 'border-accent bg-accent-soft text-ink'
              : 'border-border-subtle bg-canvas text-ink-secondary hover:bg-elevated'
          }`}
        >
          <InfinityIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div>
            <div className="text-xs font-bold text-ink">2. Halting Problem &amp; Decidability</div>
            <div className="text-[11px] text-ink-muted">HM(P,I) &amp; IM(P) Proof · Decidable vs RE</div>
          </div>
        </button>
      </div>

      {/* TAB 1: PCP Workbench */}
      {tab === 'pcp' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-6">
              <label className="mb-1 block text-xs font-semibold text-ink-secondary">
                Select PCP Instance (Course Notes)
              </label>
              <select
                aria-label="Select PCP Instance"
                value={selectedPcpId}
                onChange={(e) => handleSelectPcpPreset(e.target.value)}
                className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-ink"
              >
                {!selectedPreset && <option value="custom">Custom dominoes</option>}
                {PCP_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {selectedPreset && (
                <p className="mt-1 text-xs text-ink-muted">
                  <strong>{selectedPreset.source}:</strong> {selectedPreset.note}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-end gap-2 md:col-span-6">
              {selectedPreset && <button
                type="button"
                onClick={() => {
                  setSearchResult(null);
                  loadSequence([...selectedPreset.demoSequence], 'play');
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg hover:bg-accent-hover"
              >
                <Play className="h-3.5 w-3.5" />
                {!selectedPreset.hasKnownSolution
                  ? 'Play Sample Attempt'
                  : 'Play Solution Demo'}
              </button>}
              <button
                type="button"
                onClick={handleRunBoundedSearch}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-border-strong bg-surface px-3 py-2 text-xs font-semibold text-ink-secondary hover:bg-elevated"
              >
                <Search className="h-3.5 w-3.5" />
                Bounded Search (depth ≤ 10)
              </button>
              <button
                type="button"
                onClick={() => {
                  pcpPlayer.reset();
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

          {/* Step-by-Step Domino Demonstration Controls */}
          <SimulationControls
            stepIndex={pcpPlayer.stepIndex}
            totalSteps={walkthroughSteps.length}
            isPlaying={pcpPlayer.isPlaying}
            speed={pcpPlayer.speed}
            onPrev={pcpPlayer.prev}
            onNext={pcpPlayer.next}
            onTogglePlay={pcpPlayer.togglePlay}
            onReset={pcpPlayer.reset}
            onChangeSpeed={pcpPlayer.setSpeed}
            onJumpTo={pcpPlayer.jumpTo}
          />

          {/* Clickable Domino Tiles */}
          <div className="rounded-lg border border-border-subtle bg-canvas p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Click a Domino (Aᵢ / Bᵢ) to Append to Sequence
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  type="text"
                  placeholder="Top Aᵢ"
                  value={newTop}
                  onChange={(e) => setNewTop(e.target.value)}
                  className="w-20 rounded border border-border-strong bg-surface px-2 py-1 font-mono text-xs"
                />
                <input
                  type="text"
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
              {dominoes.map((d) => {
                const isActiveDomino = currentStep.selectedDominoIndex === d.index;
                return (
                  <div key={d.index} className="relative flex max-w-full flex-col items-center">
                    <button
                      type="button"
                      onClick={() => handleAppendDomino(d.index)}
                      className={`flex min-w-[78px] max-w-full flex-col rounded-lg border font-mono text-sm shadow-xs transition ${
                        isActiveDomino
                          ? 'border-accent bg-accent-soft ring-2 ring-accent/40'
                          : 'border-border-strong bg-surface hover:border-accent hover:ring-2 hover:ring-accent/20'
                      }`}
                    >
                      <span
                        className={`px-3 py-0.5 text-[10px] font-semibold ${
                          isActiveDomino
                            ? 'bg-accent text-accent-fg'
                            : 'bg-elevated text-ink-muted'
                        }`}
                      >
                        Domino {d.index}
                        {isActiveDomino ? ' ★' : ''}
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
                          setSelectedPcpId('custom');
                          setDominoes((prev) =>
                            prev
                              .filter((item) => item.index !== d.index)
                              .map((item, idx) => ({ ...item, index: idx + 1 })),
                          );
                          setSequence([]);
                          setSearchResult(null);
                          pcpPlayer.reset();
                        }}
                        title="Remove domino"
                        aria-label={`Remove domino ${d.index}`}
                        className="mt-1 inline-flex rounded p-1 text-ink-muted hover:text-reject"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Current Sequence & Live Top/Bottom Construction */}
          <div className="space-y-3 rounded-lg border border-border-subtle bg-surface p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1 text-xs font-semibold text-ink-secondary">
                <div>
                  Selected Domino Sequence:{' '}
                  <span className="font-mono text-ink">
                    {currentStep.sequence.length > 0
                      ? currentStep.sequence.join(', ')
                      : '(empty — click a domino to start)'}
                  </span>
                  {sequence.length > currentStep.sequence.length && (
                    <span className="ml-2 font-mono text-[11px] text-ink-muted">
                      (Full target: {sequence.join(', ')})
                    </span>
                  )}
                </div>
                {currentStep.selectedDominoIndex !== null && (
                  <div className="font-mono text-[11px] text-accent">
                    Step {currentStep.stepNumber}: Selected Domino {currentStep.selectedDominoIndex}{' '}
                    [Top: "{currentStep.addedTop}" | Bottom: "{currentStep.addedBottom}"]
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {currentStep.sequence.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchResult(null);
                      loadSequence(currentStep.sequence.slice(0, -1), 'end');
                    }}
                    className="rounded border border-border-subtle px-2 py-0.5 text-xs text-ink-secondary hover:bg-elevated"
                  >
                    Undo Last
                  </button>
                )}
                {currentStep.isMatch ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accept-soft px-3 py-1 text-xs font-bold text-accept">
                    <CheckCircle2 className="h-4 w-4" /> EXACT MATCH!
                  </span>
                ) : currentStep.sequence.length === 0 ? (
                  <span className="rounded-full bg-elevated px-3 py-1 text-xs text-ink-muted">
                    Awaiting selection
                  </span>
                ) : currentStep.isValidPrefix ? (
                  <span className="rounded-full bg-running-soft px-3 py-1 text-xs font-semibold text-running">
                    Valid Prefix ({currentStep.commonPrefixLength} chars match)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-reject-soft px-3 py-1 text-xs font-bold text-reject">
                    <XCircle className="h-4 w-4" /> MISMATCH at index {currentStep.firstMismatchIndex}
                  </span>
                )}
              </div>
            </div>

            {/* TOP STRING & BOTTOM STRING Concatenation Readout */}
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-md border border-border-subtle bg-canvas px-3 py-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  TOP STRING (A)
                </div>
                <div className="mt-0.5 break-all font-mono text-sm font-semibold text-ink">
                  {currentStep.topString || 'ε (empty)'}
                </div>
              </div>
              <div className="rounded-md border border-border-subtle bg-canvas px-3 py-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  BOTTOM STRING (B)
                </div>
                <div className="mt-0.5 break-all font-mono text-sm font-semibold text-ink">
                  {currentStep.bottomString || 'ε (empty)'}
                </div>
              </div>
            </div>

            {/* Keep each pair together across line breaks. */}
            {currentStep.sequence.length > 0 && (
              <div className="rounded border border-border-subtle bg-canvas p-3">
                <p className="mb-2 text-xs text-ink-secondary">
                  A above B · Green pairs match · Blue outlines show the latest tile
                </p>
                <div className="flex flex-wrap gap-x-1 gap-y-3 font-mono">
                  {Array.from({ length: Math.max(currentStep.topString.length, currentStep.bottomString.length) }, (_, idx) => {
                    const top = currentStep.topString[idx];
                    const bottom = currentStep.bottomString[idx];
                    const color = !top || !bottom ? 'bg-elevated text-ink'
                      : top === bottom ? 'bg-accept-soft text-accept' : 'bg-reject-soft text-reject';
                    return (
                      <div key={idx} className="flex flex-col gap-1">
                        <span className="text-center text-[10px] text-ink-muted">{idx}</span>
                        {[top, bottom].map((ch, row) => (
                          <span
                            key={row}
                            className={`flex h-7 min-w-6 items-center justify-center rounded text-xs font-semibold ${color} ${
                              ch && idx >= (row === 0 ? prevTopLen : prevBottomLen) ? 'ring-1 ring-accent' : ''
                            }`}
                          >
                            {ch ?? '·'}
                          </span>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step Operation Explanation */}
            <div className="rounded-md border border-border-subtle bg-elevated/50 p-3 text-xs text-ink-secondary">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-ink">
                  Step {currentStep.stepNumber} Operation Explanation
                </strong>
                <span className="font-mono text-[11px] text-ink-muted">
                  Matching prefix characters: {currentStep.commonPrefixLength}
                </span>
              </div>
              <p className="mt-1 text-sm text-ink">{currentStep.explanation}</p>
              {isAtFinalStep && currentStep.sequence.length > 0 && !currentStep.isMatch && (
                <p className="mt-1.5 font-medium text-reject">
                  Result: The selected domino sequence does NOT produce a valid PCP match.
                </p>
              )}
            </div>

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

            {/* Undecidability Distinction Note */}
            <div className="rounded-md border border-border-subtle bg-canvas px-3 py-2 text-xs text-ink-secondary">
              <strong className="text-ink">Instance Verification vs. Undecidability:</strong>{' '}
              One nonempty match proves this instance has a solution. A failed sequence or a
              search that stops at a limit leaves the question open unless there is a separate proof.
              General PCP is <strong>undecidable</strong>. No algorithm always halts and answers
              correctly for every possible set of dominoes.
            </div>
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

          {/* Language classification */}
          <div className="space-y-2.5 pt-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Decidable and Recursively Enumerable Languages
            </h4>
            <p className="text-sm text-ink-secondary">
              Every decidable language is recursively enumerable (RE). Some RE languages,
              including the universal language and PCP, are undecidable.
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              {LANGUAGE_CLASSIFICATIONS.map((item) => {
                const badgeStyle =
                  item.category === 'decidable'
                    ? 'bg-accept-soft text-accept border-accept/30'
                    : 'bg-warn-soft text-warn border-warn/30';
                const categoryLabel =
                  item.category === 'decidable'
                    ? 'Decidable (Recursive)'
                    : 'RE, Undecidable';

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
        </div>
      )}
    </div>
  );
}
