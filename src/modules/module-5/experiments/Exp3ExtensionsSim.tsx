import { AlertTriangle, CheckCircle2, GitBranch, Layers, ShieldCheck, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SimulationControls } from '@/components/SimulationControls';
import { useStepPlayer } from '@/shared/hooks/useStepPlayer';
import type { SimulationComponentProps } from '@/shared/types';
import { TapeView } from '../components/TapeView';
import { runLBAanbncn, runNTMContainsAba, runTwoTape0n1n } from '../engine/extensions';

type ExtensionMode = 'multitape' | 'ntm' | 'lba';

export function Exp3ExtensionsSim({
  onComplete,
  launchRequest,
  isActive = true,
  fixedProblem = false,
}: SimulationComponentProps) {
  const [mode, setMode] = useState<ExtensionMode>('multitape');
  const [multiInput, setMultiInput] = useState('000111');
  const [ntmInput, setNtmInput] = useState('aababa');
  const [lbaInput, setLbaInput] = useState('aabbcc');
  const [pendingAutoPlayMode, setPendingAutoPlayMode] = useState<ExtensionMode | null>(null);

  /* --- 1. Multi-Tape TM --- */
  const multiResult = useMemo(() => runTwoTape0n1n(multiInput), [multiInput]);
  const multiPlayer = useStepPlayer({
    totalSteps: multiResult.steps.length,
    onReachEnd: onComplete,
  });
  const multiStep = multiResult.steps[multiPlayer.stepIndex];
  const multiAtEnd =
    multiResult.steps.length > 0 && multiPlayer.stepIndex === multiResult.steps.length - 1;

  /* --- 2. NTM --- */
  const ntmResult = useMemo(() => runNTMContainsAba(ntmInput), [ntmInput]);
  const ntmPlayer = useStepPlayer({
    totalSteps: ntmResult.maxDepth + 1,
    baseIntervalMs: 750,
    onReachEnd: onComplete,
  });
  const [showAllDepths, setShowAllDepths] = useState(false);
  const visibleNodes = ntmResult.nodes.filter(node => showAllDepths || node.depth <= ntmPlayer.stepIndex);
  const ntmDecided = showAllDepths || ntmPlayer.stepIndex === ntmResult.maxDepth
    || visibleNodes.some(node => node.status === 'accepted');

  /* --- 3. LBA --- */
  const lbaResult = useMemo(() => runLBAanbncn(lbaInput), [lbaInput]);
  const lbaPlayer = useStepPlayer({
    totalSteps: lbaResult.steps.length,
    onReachEnd: onComplete,
  });
  const lbaStep = lbaResult.steps[lbaPlayer.stepIndex];
  const lbaAtEnd =
    lbaResult.steps.length > 0 && lbaPlayer.stepIndex === lbaResult.steps.length - 1;

  useEffect(() => {
    if (!isActive) {
      multiPlayer.pause();
      ntmPlayer.pause();
      lbaPlayer.pause();
    }
  }, [isActive, multiPlayer.pause, ntmPlayer.pause, lbaPlayer.pause]);

  useEffect(() => {
    if (mode !== 'ntm') ntmPlayer.pause();
    if (mode !== 'multitape') multiPlayer.pause();
    if (mode !== 'lba') lbaPlayer.pause();
  }, [mode, ntmPlayer.pause, multiPlayer.pause, lbaPlayer.pause]);

  useEffect(() => {
    if (pendingAutoPlayMode === 'multitape' && multiResult.steps.length > 1) {
      setPendingAutoPlayMode(null);
      multiPlayer.reset();
      multiPlayer.play();
    } else if (pendingAutoPlayMode === 'ntm' && ntmResult.maxDepth > 0) {
      setPendingAutoPlayMode(null);
      setShowAllDepths(false);
      ntmPlayer.reset();
      ntmPlayer.play();
    } else if (pendingAutoPlayMode === 'lba' && lbaResult.steps.length > 1) {
      setPendingAutoPlayMode(null);
      lbaPlayer.reset();
      lbaPlayer.play();
    }
  }, [
    pendingAutoPlayMode,
    multiResult.steps.length,
    ntmResult.maxDepth,
    lbaResult.steps.length,
    multiPlayer,
    ntmPlayer,
    lbaPlayer,
  ]);

  useEffect(() => {
    if (!launchRequest?.mode) return;
    const targetMode = launchRequest.mode as ExtensionMode;
    if (targetMode !== 'multitape' && targetMode !== 'ntm' && targetMode !== 'lba') return;
    setMode(targetMode);
    // A link from theory selects a model without replacing a student's input.
    if (launchRequest.input === undefined && !launchRequest.autoPlay) return;
    if (targetMode === 'multitape') {
      setMultiInput(launchRequest.input ?? '000111');
    } else if (targetMode === 'ntm') {
      setNtmInput(launchRequest.input ?? 'aababa');
      setShowAllDepths(false);
    } else if (targetMode === 'lba') {
      setLbaInput(launchRequest.input ?? 'aabbcc');
    }
    if (launchRequest.autoPlay) {
      setPendingAutoPlayMode(targetMode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launchRequest?.nonce]);

  return (
    <div className="space-y-4">
      {!fixedProblem && (
        <div className="grid gap-2 sm:grid-cols-3">
          <button
            type="button"
            aria-pressed={mode === 'multitape'}
            onClick={() => setMode('multitape')}
            className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
              mode === 'multitape'
                ? 'border-accent bg-accent-soft text-ink'
                : 'border-border-subtle bg-canvas text-ink-secondary hover:bg-elevated'
            }`}
          >
            <Layers className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <div>
              <div className="text-sm font-semibold text-ink">1. Multi-Tape TM</div>
              <div className="text-xs text-ink-muted">Copy and compare symbols</div>
            </div>
          </button>

          <button
            type="button"
            aria-pressed={mode === 'ntm'}
            onClick={() => setMode('ntm')}
            className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
              mode === 'ntm'
                ? 'border-accent bg-accent-soft text-ink'
                : 'border-border-subtle bg-canvas text-ink-secondary hover:bg-elevated'
            }`}
          >
            <GitBranch className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <div>
              <div className="text-sm font-semibold text-ink">2. Non-Deterministic TM</div>
              <div className="text-xs text-ink-muted">Follow more than one path</div>
            </div>
          </button>

          <button
            type="button"
            aria-pressed={mode === 'lba'}
            onClick={() => setMode('lba')}
            className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
              mode === 'lba'
                ? 'border-accent bg-accent-soft text-ink'
                : 'border-border-subtle bg-canvas text-ink-secondary hover:bg-elevated'
            }`}
          >
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <div>
              <div className="text-sm font-semibold text-ink">3. Linear Bounded Automaton</div>
              <div className="text-xs text-ink-muted">Work within a fixed space</div>
            </div>
          </button>
        </div>
      )}

      <p className="text-sm leading-relaxed text-ink-secondary">
        {mode === 'multitape'
          ? 'Choose Next step to copy a 0 onto the second tape. When the first 1 appears, watch the second head turn back to check for a matching 0.'
          : mode === 'ntm'
            ? 'Can you find aba in the input? Each time the machine reads an a, it can start checking for aba or keep looking. Next step shows the next set of choices.'
            : 'Try aabbcc. Each pass marks one a, one b and one c. The head must stay between the two end markers, ¢ and $.'}
      </p>
      {/* Mode 1: Multi-Tape TM */}
      {mode === 'multitape' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-lg border border-border-subtle bg-canvas p-3">
            <div className="min-w-[220px] flex-1">
              <label className="mb-1 block text-sm font-semibold text-ink-secondary">
                Input string · L = {'{'}0ⁿ1ⁿ | n ≥ 1{'}'}
              </label>
              <input
                type="text"
                aria-label="Input string"
                maxLength={30}
                value={multiInput}
                onChange={(e) => {
                  setMultiInput(e.target.value);
                  multiPlayer.reset();
                }}
                className="w-full rounded-md border border-border-strong bg-surface px-3 py-1.5 font-mono text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['000111', '00001111', '00111'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setMultiInput(s);
                    multiPlayer.reset();
                  }}
                  className="rounded border border-border-subtle bg-surface px-2.5 py-1 font-mono text-xs hover:bg-elevated"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {multiResult.outcome === 'error' ? (
            <div className="flex items-center gap-2 rounded-lg border border-reject/40 bg-reject-soft p-3 text-sm text-reject">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {multiResult.errorMessage}
            </div>
          ) : (
            <>
              <SimulationControls
                stepIndex={multiPlayer.stepIndex}
                totalSteps={multiResult.steps.length}
                isPlaying={multiPlayer.isPlaying}
                speed={multiPlayer.speed}
                onPrev={multiPlayer.prev}
                onNext={multiPlayer.next}
                onTogglePlay={multiPlayer.togglePlay}
                onReset={multiPlayer.reset}
                onChangeSpeed={multiPlayer.setSpeed}
                onJumpTo={multiPlayer.jumpTo}
              />

              {multiStep && (
                <div className="space-y-3">
                  <TapeView
                    label="Tape 1 · Input"
                    tape={multiStep.tape1}
                    headIndex={multiStep.head1}
                    currentState={multiStep.state}
                  />
                  <TapeView
                    label="Tape 2 · Copy of the 0s"
                    tape={multiStep.tape2}
                    headIndex={multiStep.head2}
                    currentState={multiStep.state}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-surface p-3">
                    <div>
                      <div className="font-mono text-xs text-accent">{multiStep.ruleLabel}</div>
                      <p className="mt-1 text-sm text-ink">{multiStep.explanation}</p>
                    </div>
                    {multiAtEnd && multiResult.outcome === 'step_limit' && (
                      <span className="text-xs font-semibold text-warn">STEP LIMIT</span>
                    )}
                    {multiAtEnd && multiResult.outcome === 'accepted' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accept-soft px-3 py-1 text-xs font-bold text-accept">
                        <CheckCircle2 className="h-4 w-4" /> ACCEPTED
                      </span>
                    )}
                    {multiAtEnd && multiResult.outcome === 'rejected' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-reject-soft px-3 py-1 text-xs font-bold text-reject">
                        <XCircle className="h-4 w-4" /> REJECTED
                      </span>
                    )}
                  </div>
                </div>
              )}
              {/* Equivalence & Complexity Comparison */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-border-subtle bg-canvas p-3">
                  <div className="text-[11px] font-semibold uppercase text-ink-muted">
                    2-Tape TM Moves
                  </div>
                  <div className="mt-1 font-mono text-xl font-bold text-accent">
                    {Math.max(0, multiResult.steps.length - 1)} steps
                  </div>
                  <div className="text-xs text-ink-muted">Linear O(n) single pass</div>
                </div>
                <div className="rounded-lg border border-border-subtle bg-canvas p-3">
                  <div className="text-[11px] font-semibold uppercase text-ink-muted">
                    Standard 1-Tape TM Moves
                  </div>
                  <div className="mt-1 font-mono text-xl font-bold text-ink">
                    {multiResult.singleTapeStepsCount} steps
                  </div>
                  <div className="text-xs text-ink-muted">Quadratic O(n²) back-and-forth</div>
                </div>
                <div className="rounded-lg border border-border-subtle bg-canvas p-3">
                  <div className="text-[11px] font-semibold uppercase text-ink-muted">
                    Computational Power
                  </div>
                  <div className="mt-1 text-sm font-semibold text-ink">
                    Equivalent (k-Tape ≡ 1-Tape)
                  </div>
                  <div className="text-xs text-ink-muted">
                    Same languages recognized; multi-tape only improves time efficiency.
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Mode 2: Non-Deterministic TM Computation Tree */}
      {mode === 'ntm' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-lg border border-border-subtle bg-canvas p-3">
            <div className="min-w-[220px] flex-1">
              <label className="mb-1 block text-sm font-semibold text-ink-secondary">
                Input string · L = {'{a,b}*aba{a,b}*'}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  aria-label="Input string"
                  maxLength={30}
                  value={ntmInput}
                  onChange={(e) => {
                    setNtmInput(e.target.value);
                    setShowAllDepths(false);
                    ntmPlayer.reset();
                  }}
                  className="min-w-0 flex-1 rounded-md border border-border-strong bg-surface px-3 py-1.5 font-mono text-sm"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['aababa', 'aba', 'aabbb', 'baba'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setNtmInput(s);
                    setShowAllDepths(false);
                    ntmPlayer.reset();
                  }}
                  className="rounded border border-border-subtle bg-surface px-2.5 py-1 font-mono text-xs hover:bg-elevated"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {ntmResult.outcome === 'error' ? (
            <div className="flex items-center gap-2 rounded-lg border border-reject/40 bg-reject-soft p-3 text-sm text-reject">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {ntmResult.errorMessage}
            </div>
          ) : (
            <div className="space-y-3">
              <SimulationControls
                stepIndex={ntmPlayer.stepIndex}
                totalSteps={ntmResult.maxDepth + 1}
                isPlaying={ntmPlayer.isPlaying}
                speed={ntmPlayer.speed}
                onPrev={() => {
                  setShowAllDepths(false);
                  ntmPlayer.prev();
                }}
                onNext={() => {
                  setShowAllDepths(false);
                  ntmPlayer.next();
                }}
                onTogglePlay={() => {
                  setShowAllDepths(false);
                  ntmPlayer.togglePlay();
                }}
                onReset={() => {
                  setShowAllDepths(false);
                  ntmPlayer.reset();
                }}
                onChangeSpeed={ntmPlayer.setSpeed}
                onJumpTo={(idx) => {
                  setShowAllDepths(false);
                  ntmPlayer.jumpTo(idx);
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-surface p-3">
                <div className="text-xs text-ink-secondary">
                  The machine accepts as soon as <strong>one path</strong> reaches{' '}
                  <span className="font-mono font-semibold text-ink">qf</span>. Each step explores one level of the tree. This is called breadth-first search (BFS).
                </div>
                {ntmDecided && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                      ntmResult.outcome === 'accepted'
                        ? 'bg-accept-soft text-accept'
                        : ntmResult.outcome === 'step_limit'
                          ? 'bg-warn-soft text-warn'
                          : 'bg-reject-soft text-reject'
                    }`}
                  >
                    {ntmResult.outcome === 'accepted' ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> ACCEPTED (at least 1 branch accepts)
                      </>
                    ) : ntmResult.outcome === 'step_limit' ? (
                      <>
                        <AlertTriangle className="h-4 w-4" /> Search limit reached
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" /> REJECTED (all branches failed)
                      </>
                    )}
                  </span>
                )}
              </div>

              {/* BFS Depth Filter */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-ink-muted">Show up to level</span>
                <button
                  type="button"
                  onClick={() => { ntmPlayer.pause(); setShowAllDepths(true); }}
                  className={`rounded border px-2.5 py-1 text-xs ${
                    showAllDepths
                      ? 'border-accent bg-accent text-accent-fg'
                      : 'border-border-subtle bg-surface text-ink-secondary'
                  }`}
                >
                  All ({ntmResult.nodes.length})
                </button>
                {Array.from({ length: ntmResult.maxDepth + 1 }, (_, d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setShowAllDepths(false);
                      ntmPlayer.jumpTo(d);
                    }}
                    className={`rounded border px-2.5 py-1 font-mono text-xs ${
                      !showAllDepths && ntmPlayer.stepIndex === d
                        ? 'border-accent bg-accent text-accent-fg'
                        : 'border-border-subtle bg-surface text-ink-secondary'
                    }`}
                  >
                    Depth {d}
                  </button>
                ))}
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {visibleNodes.map((node) => {
                    const isCurrentFrontier = !showAllDepths && node.depth === ntmPlayer.stepIndex;
                    return (
                      <div
                        key={node.id}
                        className={`rounded-lg border p-3 text-xs ${
                          node.status === 'accepted'
                            ? 'border-accept bg-accept-soft'
                            : node.status === 'rejected'
                              ? 'border-reject/40 bg-reject-soft/60'
                              : isCurrentFrontier
                                ? 'border-accent bg-accent-soft/40'
                                : 'border-border-subtle bg-canvas'
                        }`}
                      >
                        <div className="flex items-center justify-between font-mono">
                          <span className="font-bold text-ink">
                            Node {node.id} (Depth {node.depth}) · State {node.state}
                          </span>
                          <span className="uppercase">{node.status}</span>
                        </div>
                        <p className="mt-1 text-ink-secondary">{node.parentId && `From ${node.parentId} · `}{node.transitionNote}</p>
                        <div className="mt-2 font-mono text-[11px] text-ink">
                          Tape: {node.tape.map((c, idx) => (idx === node.headIndex ? `[${c}]` : c)).join(' ')}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mode 3: Linear Bounded Automaton (LBA) */}
      {mode === 'lba' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-lg border border-border-subtle bg-canvas p-3">
            <div className="min-w-[220px] flex-1">
              <label className="mb-1 block text-sm font-semibold text-ink-secondary">
                Input string · L = {'{'}aⁿbⁿcⁿ | n ≥ 1{'}'}
              </label>
              <input
                type="text"
                aria-label="Input string"
                maxLength={30}
                value={lbaInput}
                onChange={(e) => {
                  setLbaInput(e.target.value);
                  lbaPlayer.reset();
                }}
                className="w-full rounded-md border border-border-strong bg-surface px-3 py-1.5 font-mono text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['aabbcc', 'abc', 'aabcc'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setLbaInput(s);
                    lbaPlayer.reset();
                  }}
                  className="rounded border border-border-subtle bg-surface px-2.5 py-1 font-mono text-xs hover:bg-elevated"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {lbaResult.outcome === 'error' ? (
            <div className="flex items-center gap-2 rounded-lg border border-reject/40 bg-reject-soft p-3 text-sm text-reject">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {lbaResult.errorMessage}
            </div>
          ) : (
            <>
              <SimulationControls
                stepIndex={lbaPlayer.stepIndex}
                totalSteps={lbaResult.steps.length}
                isPlaying={lbaPlayer.isPlaying}
                speed={lbaPlayer.speed}
                onPrev={lbaPlayer.prev}
                onNext={lbaPlayer.next}
                onTogglePlay={lbaPlayer.togglePlay}
                onReset={lbaPlayer.reset}
                onChangeSpeed={lbaPlayer.setSpeed}
                onJumpTo={lbaPlayer.jumpTo}
              />

              {lbaStep && (
                <div className="space-y-3">
                  <TapeView
                    label="Bounded tape"
                    tape={lbaStep.tape}
                    headIndex={lbaStep.headIndex}
                    currentState={lbaStep.state}
                    boundedMarkers
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-surface p-3">
                    <p className="text-sm text-ink">{lbaStep.explanation}</p>
                    {lbaAtEnd && lbaResult.outcome === 'step_limit' && (
                      <span className="text-xs font-semibold text-warn">STEP LIMIT</span>
                    )}
                    {lbaAtEnd && lbaResult.outcome === 'accepted' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accept-soft px-3 py-1 text-xs font-bold text-accept">
                        <CheckCircle2 className="h-4 w-4" /> ACCEPTED
                      </span>
                    )}
                    {lbaAtEnd && lbaResult.outcome === 'rejected' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-reject-soft px-3 py-1 text-xs font-bold text-reject">
                        <XCircle className="h-4 w-4" /> REJECTED
                      </span>
                    )}
                  </div>
                </div>
              )}
              <div className="rounded-lg border border-border-subtle bg-canvas p-3 text-xs text-ink-secondary">
                <strong className="text-ink">Decidability Property of LBA:</strong> Because the tape is strictly bounded between{' '}
                <span className="font-mono font-bold text-warn">¢</span> and{' '}
                <span className="font-mono font-bold text-warn">$</span> ({lbaResult.tapeLength} cells), there are at most{' '}
                <span className="font-mono text-ink">{lbaResult.configBoundFormula}</span>. Therefore, membership and halting are <strong>decidable</strong> for LBAs!
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
