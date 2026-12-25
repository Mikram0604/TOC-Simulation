import { ArrowDown } from 'lucide-react';

interface TapeViewProps {
  label?: string;
  tape: string[];
  headIndex: number;
  currentState: string;
  blankSymbol?: string;
  boundedMarkers?: boolean;
}

export function TapeView({
  label = 'Tape',
  tape,
  headIndex,
  currentState,
  blankSymbol = 'B',
  boundedMarkers = false,
}: TapeViewProps) {
  return (
    <div className="min-w-0 rounded-lg border border-border-subtle bg-canvas p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          {label}
        </span>
        <span className="font-mono text-xs text-ink-secondary">
          Head @ cell {headIndex} · State: <strong className="text-accent">{currentState}</strong>
        </span>
      </div>

      <div className="flex flex-wrap items-end gap-x-1 gap-y-2 py-1">
        {tape.map((cell, idx) => {
          const isHead = idx === headIndex;
          const isBoundary = boundedMarkers && (cell === '¢' || cell === '$');
          const isBlank = cell === blankSymbol;

          return (
            <div key={idx} className="flex flex-col items-center">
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
            </div>
          );
        })}
      </div>
    </div>
  );
}
