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
}: SimulationControlsProps) {
  const maxIndex = Math.max(0, totalSteps - 1);
  const canStepBack = !disabled && stepIndex > 0;
  const canStepForward = !disabled && stepIndex < maxIndex;

  return (
    <div className="rounded-lg border border-border-subtle bg-elevated/70 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onReset}
            disabled={disabled || totalSteps === 0}
            aria-label="Reset simulation to step 0"
            className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            title="Reset to step 0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onPrev}
            disabled={!canStepBack}
            aria-label="Previous step"
            className="inline-flex items-center gap-1 rounded-md border border-border-strong bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            title="Previous step"
          >
            <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            disabled={disabled || maxIndex === 0}
            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{stepIndex >= maxIndex && maxIndex > 0 ? 'Replay' : 'Run'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!canStepForward}
            aria-label="Next step"
            className="inline-flex items-center gap-1 rounded-md border border-border-strong bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            title="Next step"
          >
            <span className="hidden sm:inline">Next</span>
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-ink-muted">Speed:</span>
          <div
            role="group"
            aria-label="Playback speed"
            className="inline-flex rounded-md border border-border-strong bg-surface p-0.5"
          >
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                aria-pressed={speed === opt}
                onClick={() => onChangeSpeed(opt)}
                className={`rounded px-2 py-0.5 font-mono text-xs transition-colors ${
                  speed === opt
                    ? 'bg-accent font-semibold text-accent-fg'
                    : 'text-ink-secondary hover:bg-elevated'
                }`}
              >
                {opt}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline scrubber */}
      <div className="mt-2.5 flex items-center gap-3">
        <input
          type="range"
          min={0}
          max={maxIndex}
          value={stepIndex}
          disabled={disabled || maxIndex === 0}
          onChange={(e) => onJumpTo(Number(e.target.value))}
          aria-label="Simulation step timeline"
          aria-valuetext={totalSteps === 0 ? 'No steps available' : `Step ${stepIndex} of ${maxIndex}`}
          className="h-1.5 min-w-0 flex-1 cursor-pointer accent-accent disabled:cursor-not-allowed"
        />
        <span className="shrink-0 font-mono text-xs text-ink-secondary">
          Step {totalSteps === 0 ? 0 : stepIndex} / {maxIndex}
        </span>
      </div>
    </div>
  );
}
