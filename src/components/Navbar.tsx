import { BookOpen, ChevronRight, Cpu, Home, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import type { LabRoute } from '@/app/router';
import type { ExperimentDefinition, ModuleDefinition } from '@/shared/types';

interface NavbarProps {
  onToggleSidebar: () => void;
  isMobileOpen: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate: (route: LabRoute) => void;
  activeModule?: ModuleDefinition;
  activeExperiment?: ExperimentDefinition;
  completedCount: number;
  totalExperimentsCount: number;
}

export function Navbar({
  onToggleSidebar,
  isMobileOpen,
  isCollapsed,
  onToggleCollapse,
  onNavigate,
  activeModule,
  activeExperiment,
  completedCount,
  totalExperimentsCount,
}: NavbarProps) {
  return (
    <header className="lab-print-hidden sticky top-0 z-30 h-14 border-b border-border-subtle bg-surface/95 backdrop-blur">
      <div className="flex h-full items-center justify-between gap-3 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          {/* Mobile drawer toggle */}
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-expanded={isMobileOpen}
            aria-controls="mobile-lab-sidebar"
            className="lab-menu inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink-secondary transition-colors hover:bg-elevated hover:text-ink md:hidden"
            aria-label={isMobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            title={isMobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Tablet/Desktop collapse toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="lab-collapse hidden h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink-secondary transition-colors hover:bg-elevated hover:text-ink md:inline-flex"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ kind: 'dashboard' })}
            className="lab-brand flex shrink-0 items-center gap-2 text-left"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent text-accent-fg">
              <Cpu className="h-4 w-4" />
            </span>
            <span className="truncate text-sm font-semibold tracking-tight text-ink sm:text-base">
              TOC Virtual Lab
            </span>
          </button>

          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="hidden min-w-0 md:block">
            <ol className="flex min-w-0 items-center gap-1.5 text-xs text-ink-muted">
              <li className="flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {activeModule ? (
                  <button
                    type="button"
                    onClick={() => onNavigate({ kind: 'dashboard' })}
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-elevated hover:text-ink"
                  >
                    <Home className="h-3 w-3" aria-hidden="true" />
                    Dashboard
                  </button>
                ) : (
                  <span
                    aria-current="page"
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium text-ink"
                  >
                    <Home className="h-3 w-3" aria-hidden="true" />
                    Dashboard
                  </span>
                )}
              </li>

              {activeModule && (
                <li className="flex min-w-0 items-center gap-1.5">
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {activeExperiment ? (
                    <button
                      type="button"
                      onClick={() => onNavigate({ kind: 'module', moduleId: activeModule.id })}
                      className="truncate rounded px-1.5 py-0.5 hover:bg-elevated hover:text-ink"
                    >
                      Module {activeModule.number}
                    </button>
                  ) : (
                    <span
                      aria-current="page"
                      className="truncate rounded px-1.5 py-0.5 font-medium text-ink"
                    >
                      Module {activeModule.number}
                    </span>
                  )}
                </li>
              )}

              {activeExperiment && (
                <li className="flex min-w-0 items-center gap-1.5">
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span aria-current="page" className="truncate font-medium text-ink">
                    Exp {activeExperiment.number}: {activeExperiment.title}
                  </span>
                </li>
              )}
            </ol>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-md border border-border-subtle bg-elevated px-2.5 py-1 text-xs text-ink-secondary sm:flex">
            <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>
              <span className="hidden sm:inline">Progress: </span>
              <strong className="font-semibold text-ink">
                {completedCount}/{totalExperimentsCount}
              </strong>
            </span>
          </div>
          <button type="button" aria-label="Home" onClick={() => onNavigate({ kind: 'dashboard' })}
            className="rounded-lg p-2 text-ink-secondary hover:bg-elevated md:hidden">
            <Home className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
