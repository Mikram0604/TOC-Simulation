import { ArrowDown, ScanLine } from 'lucide-react';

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
    <div className="m5-tape min-w-0 rounded-xl border border-border-subtle bg-canvas px-2 py-3 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-secondary sm:text-sm">
        <span className="inline-flex items-center gap-2 font-semibold text-ink">
          <ScanLine className="h-4 w-4 shrink-0 text-accent" /> {label}
        </span>
        <span>State <strong className="font-mono text-accent">{currentState}</strong> · Cell {headIndex}</span>
      </div>
      <ol aria-label={label} className="flex flex-wrap justify-center gap-x-1 gap-y-2 pb-1 pt-2 sm:gap-x-1.5">
        {tape.map((cell, idx) => {
          const isHead = idx === headIndex;
          const isBoundary = boundedMarkers && (cell === '¢' || cell === '$');
          const isBlank = cell === blankSymbol;
          return (
            <li key={idx} aria-current={isHead ? 'step' : undefined}
              aria-label={`Cell ${idx}, ${isBlank ? 'blank' : cell}${isHead ? ', under the head' : ''}`}
              className="flex flex-col items-center gap-1">
              <span className="flex h-5 items-center text-xs tabular-nums text-ink-muted">
                {isHead ? (
                  <span className="flex flex-col items-center text-[10px] font-semibold leading-none text-accent">
                    Head <ArrowDown className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                ) : idx}
              </span>
              <span className={`m5-cell flex h-11 w-9 items-center justify-center rounded-lg border font-mono text-lg font-semibold sm:h-14 sm:w-14 sm:text-xl ${
                isHead ? 'border-accent bg-accent text-accent-fg shadow-sm'
                  : isBoundary ? 'border-warn bg-warn-soft text-warn'
                  : isBlank ? 'border-dashed border-border-strong text-ink-muted'
                  : 'border-border-strong bg-surface text-ink'
              }`}>
                {cell}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
