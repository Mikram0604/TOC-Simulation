import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import type { PlaybackSpeed } from '@/shared/hooks/useStepPlayer';

interface SimulationControlsProps {
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onChangeSpeed: (speed: PlaybackSpeed) => void;
  onJumpTo: (index: number) => void;
  disabled?: boolean;
  playLabel?: string;
}

const SPEED_OPTIONS: PlaybackSpeed[] = [0.5, 1, 2, 4];

export function SimulationControls({
  stepIndex,
  totalSteps,
  isPlaying,
  speed,
  onPrev,
  onNext,
  onTogglePlay,
  onReset,
  onChangeSpeed,
  onJumpTo,
  disabled = false,
  playLabel = 'Run',
}: SimulationControlsProps) {
  const maxIndex = Math.max(0, totalSteps - 1);
  const canStepBack = !disabled && stepIndex > 0;
  const canStepForward = !disabled && stepIndex < maxIndex;

  const secondary = 'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:text-sm';

  return (
    <div className="lab-player space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={onTogglePlay} disabled={disabled || maxIndex === 0}
            className="inline-flex min-h-10 min-w-20 items-center justify-center gap-1.5 rounded-lg bg-accent px-2 text-xs sm:gap-2 sm:px-3 sm:text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-24">
            {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
            <span className="grid">
              <span aria-hidden="true" className="invisible col-start-1 row-start-1">{playLabel}</span>
              <span className="col-start-1 row-start-1">{isPlaying ? 'Pause' : stepIndex >= maxIndex && maxIndex > 0 ? 'Replay' : playLabel}</span>
            </span>
          </button>
          <button type="button" onClick={onPrev} disabled={!canStepBack}
            className={secondary} title="Previous step" aria-label="Previous step">
            <SkipBack className="hidden h-4 w-4 sm:block" /> Back
          </button>
          <button type="button" onClick={onNext} disabled={!canStepForward}
            className={secondary} aria-label="Next step" title="Next step">
            Next step <SkipForward className="hidden h-4 w-4 sm:block" />
          </button>
          <button type="button" onClick={onReset} disabled={disabled || totalSteps === 0}
            className={secondary} title="Reset to step 0" aria-label="Reset">
            <RotateCcw className="hidden h-4 w-4 sm:block" /> Reset
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-muted">Speed</span>
          <div role="group" aria-label="Playback speed" className="inline-flex rounded-lg bg-elevated p-1">
            {SPEED_OPTIONS.map(opt => (
              <button key={opt} type="button" aria-pressed={speed === opt} onClick={() => onChangeSpeed(opt)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium ${
                  speed === opt ? 'bg-surface font-semibold text-accent shadow-sm' : 'text-ink-secondary hover:text-accent'
                }`}>
                {opt}x
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="shrink-0 text-xs font-medium tabular-nums text-ink-secondary">
          Step {totalSteps === 0 ? 0 : stepIndex} of {maxIndex}
        </span>
        <input type="range" min={0} max={maxIndex} value={stepIndex} disabled={disabled || maxIndex === 0}
          onChange={(e) => onJumpTo(Number(e.target.value))}
          aria-label="Simulation step timeline"
          aria-valuetext={totalSteps === 0 ? 'No steps available' : `Step ${stepIndex} of ${maxIndex}`}
          className="h-5 min-w-0 flex-1 cursor-pointer accent-accent disabled:cursor-not-allowed" />
      </div>
    </div>
  );
}
