import { useId } from 'react';
import { Button } from './Button';

export type PlaybackSpeed = 0.5 | 1 | 2 | 4;

export interface SimulationControlsProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  onPrevious: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  onSeek: (stepIndex: number) => void;
  disabled?: boolean;
}

const SPEEDS: PlaybackSpeed[] = [0.5, 1, 2, 4];

export function SimulationControls({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  onPrevious,
  onNext,
  onTogglePlay,
  onReset,
  onSpeedChange,
  onSeek,
  disabled = false,
}: SimulationControlsProps) {
  const speedId = useId();
  const maxIndex = Math.max(0, totalSteps - 1);
  const atStart = currentStep <= 0;
  const atEnd = currentStep >= maxIndex;

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="region"
      aria-label="Simulation playback controls"
    >
      <div className="grid grid-cols-2 w-full gap-2 sm:flex sm:w-auto">
        <Button
          variant="outline"
          size="sm"
          className="min-h-[44px]"
          onClick={onReset}
          disabled={disabled || (atStart && !isPlaying)}
          aria-label="Reset simulation to step 0"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Reset
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="min-h-[44px]"
          onClick={onPrevious}
          disabled={disabled || atStart}
          aria-label="Previous simulation step"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back
        </Button>

        <Button
          variant="primary"
          size="sm"
          className="min-h-[44px] px-4"
          onClick={onTogglePlay}
          disabled={disabled || totalSteps <= 1}
          aria-label={isPlaying ? 'Pause simulation' : atEnd ? 'Replay simulation' : 'Play simulation'}
        >
          {isPlaying ? (
            <>
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
              Pause
            </>
          ) : (
            <>
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              {atEnd ? 'Replay' : 'Play'}
            </>
          )}
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="min-h-[44px]"
          onClick={onNext}
          disabled={disabled || atEnd}
          aria-label="Next simulation step"
        >
          Next
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor={speedId} className="sr-only">
          Playback speed
        </label>
        <select
          id={speedId}
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value) as PlaybackSpeed)}
          aria-label="Playback speed"
          className="min-h-[44px] rounded-[var(--radius-sm)] border border-subtle bg-surface px-2.5 font-mono text-xs sm:text-sm font-semibold text-primary cursor-pointer"
        >
          {SPEEDS.map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-1 min-w-44 items-center gap-2">
        <input
          type="range"
          min={0}
          max={maxIndex}
          value={Math.min(currentStep, maxIndex)}
          disabled={disabled || maxIndex === 0}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Go to step"
          className="min-w-0 h-11 w-full accent-[var(--accent-primary)] cursor-pointer"
        />
        <span className="text-xs sm:text-sm font-mono text-secondary shrink-0">
          Step {totalSteps === 0 ? 0 : currentStep} / {maxIndex}
        </span>
      </div>
    </div>
  );
}
