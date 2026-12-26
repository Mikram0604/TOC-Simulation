import { useState } from 'react';
import { AlertTriangle, ArrowRight, History, Lock, Play, RotateCcw } from 'lucide-react';
import { ExperimentList } from './ModulePage';
import type { LabRoute } from '@/app/router';
import type { ModuleDefinition, ModuleId, RecentExperimentEntry } from '@/shared/types';

interface DashboardProps {
  modules: ModuleDefinition[];
  recentExperiments: RecentExperimentEntry[];
  completedCount: number;
  totalExperimentsCount: number;
  hasProgressData: boolean;
  storageError: string | null;
  onResetProgress: () => void;
  isCompleted: (moduleId: ModuleId, experimentId: string) => boolean;
  onNavigate: (route: LabRoute) => void;
}

export function Dashboard({
  modules,
  recentExperiments,
  completedCount,
  totalExperimentsCount,
  hasProgressData,
  storageError,
  onResetProgress,
  isCompleted,
  onNavigate,
}: DashboardProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const progressPercent = totalExperimentsCount ? Math.round(100 * completedCount / totalExperimentsCount) : 0;
  const ready = modules.filter(m => m.status === 'implemented' && m.experiments.length);
  const upcoming = modules.filter(m => m.status === 'placeholder');
  const labs = ready.flatMap(m => m.experiments.map(exp => ({ moduleId: m.id, experimentId: exp.id })));
  const next = labs.find(lab => !isCompleted(lab.moduleId, lab.experimentId)) ?? labs[0];

  return (
    <div className="mx-auto max-w-[1140px] space-y-8">
      {storageError && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-warn/40 bg-warn-soft px-4 py-3 text-xs text-warn"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Progress could not be saved in browser storage ({storageError}). Changes will remain
            available only for this session.
          </span>
        </div>
      )}
      <section className="lab-glass lab-panel flex items-center justify-between gap-4 p-6 sm:p-8 lg:px-10">
        <div className="min-w-0">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[.16em] text-ink-secondary">Virtual laboratory</p>
          <h1 className="lab-title">Theory of Computation</h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-secondary sm:text-base">
            {next?.moduleId === 'module-5' && next.experimentId === 'exp-1-turing-machine'
              ? 'Does 0011 have a group of 0s followed by just as many 1s? Watch a machine check one pair at a time.'
              : 'Choose an experiment, try an input and follow each decision the machine makes.'}
          </p>
          {next && (
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => onNavigate({ kind: 'experiment', ...next })}
                className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover">
                <Play className="h-4 w-4 fill-current" />
                {completedCount === totalExperimentsCount ? 'Review first lab' : completedCount ? 'Start next lab' : 'Start first lab'}
              </button>
              <div className="text-sm font-medium text-ink-secondary">
                {completedCount} of {totalExperimentsCount} labs complete
                <div role="progressbar" aria-label="Overall lab completion"
                  aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}
                  className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>
            </div>
          )}
          {hasProgressData && (
            <div className="mt-3 border-t border-border-subtle pt-2.5">
              {!confirmingReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-reject"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Reset progress
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-ink-secondary">Clear saved data?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmingReset(false);
                    }}
                    className="rounded bg-reject px-2 py-0.5 font-semibold text-accent-fg hover:opacity-90"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="rounded border border-border-strong bg-surface px-2 py-0.5 font-medium text-ink-secondary hover:bg-elevated"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        <TapeIllustration />
      </section>

      {ready.map(mod => (
        <section key={mod.id} className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[.16em] text-ink-secondary">Module {mod.number}</p>
              <h2 className="text-2xl font-semibold leading-tight tracking-tight sm:text-[1.75rem]">{mod.title}</h2>
            </div>
            <button type="button" onClick={() => onNavigate({ kind: 'module', moduleId: mod.id })}
              className="lab-glass inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold">
              {mod.id === 'module-5' ? 'Module theory' : 'Module overview'} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <ExperimentList module={mod} onNavigate={onNavigate} isCompleted={isCompleted} />
        </section>
      ))}

      {recentExperiments.length > 0 && (
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <History className="h-4 w-4 text-ink-muted" /> Recently opened
          </h2>
          <div className="flex flex-wrap gap-2">
            {recentExperiments.map(entry => (
              <button key={entry.moduleId + entry.experimentId} type="button"
                onClick={() => onNavigate({ kind: 'experiment', moduleId: entry.moduleId, experimentId: entry.experimentId })}
                className="lab-glass rounded-xl px-4 py-3 text-left text-sm font-medium text-ink-secondary hover:text-ink">
                {entry.moduleTitle} · {entry.title}
              </button>
            ))}
          </div>
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="grid grid-cols-2 items-center gap-2 border-t border-border-subtle pt-4 text-sm text-ink-secondary sm:flex sm:flex-wrap sm:gap-4">
          <h2 className="col-span-2 mr-1 font-semibold text-ink">Coming soon</h2>
          {upcoming.map(mod => (
            <button type="button" key={mod.id} onClick={() => onNavigate({ kind: 'module', moduleId: mod.id })}
              className="flex min-h-10 items-center gap-2 rounded-full px-3 py-2 hover:bg-surface hover:text-ink">
              <Lock className="h-3.5 w-3.5" /> Module {mod.number}
            </button>
          ))}
        </section>
      )}
    </div>
  );
}

// First move of the paired-symbol machine with input 0011.
function TapeIllustration() {
  return (
    <svg viewBox="0 0 354 192" aria-hidden="true" className="hidden w-[38%] max-w-[410px] shrink-0 font-mono md:block">
      <defs>
        <linearGradient id="tile" x1="0" y1="0" x2=".3" y2="1">
          <stop stopColor="white" />
          <stop offset=".72" stopColor="#eae7e5" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <linearGradient id="tape-head" x1="0" y1="0" x2=".6" y2="1">
          <stop stopColor="#ffe79c" />
          <stop offset=".6" stopColor="#ffbf48" />
          <stop offset="1" stopColor="#ffdd87" />
        </linearGradient>
        <pattern id="lab-dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" className="fill-accent opacity-10" />
        </pattern>
      </defs>
      <rect width="354" height="192" fill="url(#lab-dots)" />
      <g className="stroke-accent" strokeWidth="2" fill="none">
        <path d="M80 48 H119 m-6 -5 6 5 -6 5 M151 69 V97 m-5 -5 5 5 5 -5" />
        <path d="M169 48 H265 Q280 48 280 63 V82" strokeDasharray="4 5" opacity=".4" />
      </g>
      <circle cx="54" cy="48" r="22" className="stroke-accent fill-surface" strokeWidth="2" />
      <circle cx="151" cy="48" r="22" className="fill-accent" />
      <g textAnchor="middle" fontSize="17" fontWeight="600">
        <text x="54" y="54" className="fill-accent">q₀</text>
        <text x="151" y="54" className="fill-surface">q₁</text>
        {['B', 'X', '0', '1', '1', 'B'].map((symbol, index) => (
          <g key={index} className="drop-shadow-md" transform={`translate(${23 + index * 52} 104)`}>
            <rect width="48" height="54" rx="10" fill={index === 2 ? 'url(#tape-head)' : 'url(#tile)'}
              stroke={index === 2 ? '#c27906' : '#b9b5b1'} />
            <rect x="1.5" y="1.5" width="45" height="51" rx="9" fill="none" stroke="white" opacity=".85" />
            <text x="24" y="34" fontSize="21" className={symbol === 'B' ? 'fill-ink-muted' : index < 3 ? 'fill-accent' : 'fill-ink'}>{symbol}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}
