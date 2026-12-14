import { BookOpen, ChevronRight, Cpu, Home, Menu } from 'lucide-react';
import type { LabRoute } from '@/app/router';
import type { ExperimentDefinition, ModuleDefinition } from '@/shared/types';

interface NavbarProps {
  onToggleSidebar: () => void;
  onNavigate: (route: LabRoute) => void;
  activeModule?: ModuleDefinition;
  activeExperiment?: ExperimentDefinition;
  completedCount: number;
  totalExperimentsCount: number;
}

export function Navbar({
  onToggleSidebar,
  onNavigate,
  activeModule,
  activeExperiment,
  completedCount,
  totalExperimentsCount,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-border-subtle bg-surface/95 backdrop-blur">
      <div className="flex h-full items-center justify-between gap-3 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink-secondary hover:bg-elevated lg:hidden"
            aria-label="Toggle navigation sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ kind: 'dashboard' })}
            className="flex min-w-0 items-center gap-2 text-left"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent text-accent-fg">
              <Cpu className="h-4 w-4" />
            </span>
            <span className="truncate text-sm font-semibold tracking-tight text-ink sm:text-base">
              TOC Virtual Lab
            </span>
          </button>

          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-xs text-ink-muted md:flex">
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'dashboard' })}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-elevated hover:text-ink"
            >
              <Home className="h-3 w-3" />
              Dashboard
            </button>

            {activeModule && (
              <>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <button
                  type="button"
                  onClick={() => onNavigate({ kind: 'module', moduleId: activeModule.id })}
                  className="truncate rounded px-1.5 py-0.5 hover:bg-elevated hover:text-ink"
                >
                  Module {activeModule.number}
                </button>
              </>
            )}

            {activeExperiment && (
              <>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate font-medium text-ink">
                  Exp {activeExperiment.number}: {activeExperiment.title}
                </span>
              </>
            )}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-md border border-border-subtle bg-elevated px-2.5 py-1 text-xs text-ink-secondary sm:flex">
            <BookOpen className="h-3.5 w-3.5 text-accent" />
            <span>
              Progress:{' '}
              <strong className="font-semibold text-ink">
                {completedCount}/{totalExperimentsCount}
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'dashboard' })}
            className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-elevated hover:text-ink"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Home</span>
          </button>
        </div>
      </div>
    </header>
  );
}
