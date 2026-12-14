import { CheckCircle2, ChevronDown, ChevronRight, FlaskConical, Home, Layers, Lock, X } from 'lucide-react';
import { useState } from 'react';
import type { LabRoute } from '@/app/router';
import type { ModuleDefinition, ModuleId } from '@/shared/types';

interface SidebarProps {
  modules: ModuleDefinition[];
  route: LabRoute;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: LabRoute) => void;
  isCompleted: (moduleId: ModuleId, experimentId: string) => boolean;
}

export function Sidebar({
  modules,
  route,
  isOpen,
  onClose,
  onNavigate,
  isCompleted,
}: SidebarProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'module-5': true,
  });

  const toggleModuleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelect = (target: LabRoute) => {
    onNavigate(target);
    onClose();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3 lg:hidden">
        <span className="text-sm font-semibold text-ink">Lab Navigation</span>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-ink-muted hover:bg-elevated hover:text-ink"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <button
          type="button"
          onClick={() => handleSelect({ kind: 'dashboard' })}
          className={`mb-3 flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
            route.kind === 'dashboard'
              ? 'bg-accent-soft text-accent'
              : 'text-ink-secondary hover:bg-elevated hover:text-ink'
          }`}
        >
          <Home className="h-4 w-4 shrink-0" />
          <span>Lab Dashboard</span>
        </button>

        <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Syllabus Modules
        </div>

        <div className="space-y-1">
          {modules.map((mod) => {
            const isActiveModule = route.kind !== 'dashboard' && route.moduleId === mod.id;
            const isExpanded = Boolean(expanded[mod.id] || isActiveModule);
            const hasExperiments = mod.experiments.length > 0;

            return (
              <div key={mod.id} className="rounded-md border border-transparent">
                <div
                  className={`flex items-center justify-between rounded-md transition-colors ${
                    isActiveModule && route.kind === 'module'
                      ? 'bg-accent-soft text-accent'
                      : 'hover:bg-elevated'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      handleSelect({ kind: 'module', moduleId: mod.id });
                      if (hasExperiments) {
                        setExpanded((prev) => ({ ...prev, [mod.id]: true }));
                      }
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2 text-left"
                  >
                    <Layers className="h-4 w-4 shrink-0 text-ink-muted" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold">M{mod.number}</span>
                        <span className="truncate text-xs font-medium text-ink">{mod.shortTitle}</span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 pr-2">
                    {mod.status === 'placeholder' ? (
                      <span
                        title="Placeholder module awaiting owner implementation"
                        className="inline-flex items-center rounded bg-elevated px-1.5 py-0.5 text-[10px] font-medium text-ink-muted"
                      >
                        <Lock className="h-2.5 w-2.5" />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleModuleExpand(mod.id)}
                        className="rounded p-1 text-ink-muted hover:bg-muted hover:text-ink"
                        aria-label={`Toggle Module ${mod.number} experiments`}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {hasExperiments && isExpanded && (
                  <div className="ml-4 mt-1 space-y-0.5 border-l border-border-subtle pl-2.5">
                    {mod.experiments.map((exp) => {
                      const isActiveExp =
                        route.kind === 'experiment' &&
                        route.moduleId === mod.id &&
                        route.experimentId === exp.id;
                      const done = isCompleted(mod.id, exp.id);

                      return (
                        <button
                          key={exp.id}
                          type="button"
                          onClick={() =>
                            handleSelect({
                              kind: 'experiment',
                              moduleId: mod.id,
                              experimentId: exp.id,
                            })
                          }
                          className={`flex w-full items-start gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                            isActiveExp
                              ? 'bg-accent text-accent-fg font-medium'
                              : 'text-ink-secondary hover:bg-elevated hover:text-ink'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2
                              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                isActiveExp ? 'text-accent-fg' : 'text-accept'
                              }`}
                            />
                          ) : (
                            <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75" />
                          )}
                          <span className="line-clamp-2">
                            {exp.number}. {exp.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-border-subtle px-4 py-3 text-[11px] text-ink-muted">
        Inspired by IIIT-H Virtual Labs · Modular Contract Architecture
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-border-subtle bg-surface lg:block">
        <div className="sticky top-14 h-[calc(100vh-3.5rem)]">{sidebarContent}</div>
      </aside>

      {/* Mobile drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink/40"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-72 max-w-[85vw] border-r border-border-subtle bg-surface shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
