import { ArrowDown } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface TapeViewProps {
  label?: string;
  tape: string[];
  headIndex: number;
  currentState: string;
  blankSymbol?: string;
  twoTrackMode?: boolean;
  boundedMarkers?: boolean;
}

export function TapeView({
  label = 'Tape',
  tape,
  headIndex,
  currentState,
  blankSymbol = 'B',
  twoTrackMode = false,
  boundedMarkers = false,
}: TapeViewProps) {
  const headRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = headRef.current;
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [headIndex, tape.length]);

  return (
    <div
      className="rounded-lg border border-border-subtle bg-canvas p-3"
      role="region"
      aria-label={`${label}, head at cell ${headIndex}, state ${currentState}`}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          {label}
        </span>
        <span className="font-mono text-xs text-ink-secondary">
          Head @ cell {headIndex} · State: <strong className="text-accent">{currentState}</strong>
        </span>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-flex min-w-full items-end gap-1 px-1">
          {tape.map((cell, idx) => {
            const isHead = idx === headIndex;
            const isBoundary = boundedMarkers && (cell === '¢' || cell === '$');
            const isBlank = cell === blankSymbol;

            // In 2-track mode, split e.g. "0*" into track1="0", track2="*"
            const track1 = twoTrackMode && cell.length === 2 ? cell[0] : cell;
            const track2 = twoTrackMode && cell.length === 2 ? cell[1] : isBlank ? ' ' : '·';

            return (
              <div key={idx} ref={isHead ? headRef : null} className="flex flex-col items-center">
                {/* Head indicator */}
                <div className="mb-1 flex h-6 items-center justify-center">
                  {isHead ? (
                    <span className="inline-flex items-center gap-0.5 rounded bg-accent px-1.5 py-0.5 font-mono text-[10px] font-bold text-accent-fg">
                      {currentState}
                      <ArrowDown className="h-3 w-3" />
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] text-ink-muted">{idx}</span>
                  )}
                </div>

                {/* Tape cell */}
                {twoTrackMode ? (
                  <div
                    className={`flex w-10 flex-col overflow-hidden rounded border font-mono text-sm transition-colors ${
                      isHead
                        ? 'border-accent bg-accent-soft text-accent font-bold ring-2 ring-accent/30'
                        : isBlank
                          ? 'border-border-subtle bg-elevated/60 text-ink-muted'
                          : 'border-border-strong bg-surface text-ink'
                    }`}
                  >
                    <div className="flex h-7 items-center justify-center border-b border-border-subtle">
                      {track1}
                    </div>
                    <div className="flex h-6 items-center justify-center bg-elevated/50 text-xs text-ink-secondary">
                      {track2}
                    </div>
                  </div>
                ) : (
                  <div
                    className={`flex h-11 w-10 items-center justify-center rounded border font-mono text-sm transition-colors ${
                      isHead
                        ? 'border-accent bg-accent-soft text-accent font-bold ring-2 ring-accent/30'
                        : isBoundary
                          ? 'border-warn bg-warn-soft text-warn font-bold'
                          : isBlank
                            ? 'border-border-subtle bg-elevated/60 text-ink-muted'
                            : 'border-border-strong bg-surface text-ink font-medium'
                    }`}
                  >
                    {cell}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
