import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FlaskConical,
  Home,
  Layers,
  Lock,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { LabRoute } from '@/app/router';
import type { ModuleDefinition, ModuleId } from '@/shared/types';

interface SidebarProps {
  modules: ModuleDefinition[];
  route: LabRoute;
  isOpen: boolean;
  isCollapsed: boolean;
  onClose: () => void;
  onNavigate: (route: LabRoute) => void;
  isCompleted: (moduleId: ModuleId, experimentId: string) => boolean;
}

interface TooltipState {
  id: string;
  label: string;
  top: number;
  left: number;
}

interface FlyoutState {
  moduleId: ModuleId;
  top: number;
  left: number;
}

export function Sidebar({
  modules,
  route,
  isOpen,
  isCollapsed,
  onClose,
  onNavigate,
  isCompleted,
}: SidebarProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      modules
        .filter((mod) => mod.status === 'implemented' && mod.experiments.length > 0)
        .map((mod) => [mod.id, true]),
    ),
  );
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [flyout, setFlyout] = useState<FlyoutState | null>(null);
  const flyoutRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const activeModuleId =
    route.kind === 'module' || route.kind === 'experiment' ? route.moduleId : undefined;

  // Auto-expand when navigating to a new module, while still allowing manual collapse afterwards.
  useEffect(() => {
    if (!activeModuleId) return;
    setExpanded((prev) => (prev[activeModuleId] ? prev : { ...prev, [activeModuleId]: true }));
  }, [activeModuleId]);

  // Accessible mobile drawer: body scroll lock, focus move & restore.
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen]);

  const toggleModuleExpand = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelect = (target: LabRoute) => {
    setFlyout(null);
    setTooltip(null);
    onNavigate(target);
    onClose();
  };

  // Close flyout & tooltip whenever sidebar expands or route changes
  useEffect(() => {
    if (!isCollapsed) {
      setFlyout(null);
      setTooltip(null);
    }
  }, [isCollapsed]);

  useEffect(() => {
    setFlyout(null);
    setTooltip(null);
  }, [route]);

  // Dismiss mobile drawer or flyout on Escape
  useEffect(() => {
    if (!isOpen && !flyout) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFlyout(null);
        setTooltip(null);
        if (isOpen) onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, flyout, onClose]);

  // Dismiss flyout on outside click or window resize
  useEffect(() => {
    if (!flyout) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (flyoutRef.current?.contains(target)) return;
      if (railRef.current?.contains(target)) return;
      setFlyout(null);
    };
    const handleResize = () => setFlyout(null);
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [flyout]);

  const showTooltip = (id: string, label: string, el: HTMLElement) => {
    if (!isCollapsed || flyout) return;
    const rect = el.getBoundingClientRect();
    setTooltip({
      id,
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
  };

  const hideTooltip = () => {
    setTooltip(null);
  };

  const toggleFlyout = (mod: ModuleDefinition, el: HTMLElement) => {
    setTooltip(null);
    setFlyout((prev) => {
      if (prev?.moduleId === mod.id) return null;
      const rect = el.getBoundingClientRect();
      const estimatedHeight = Math.min(320, 76 + mod.experiments.length * 44);
      const top = Math.max(64, Math.min(rect.top, window.innerHeight - estimatedHeight - 12));
      return {
        moduleId: mod.id,
        top,
        left: rect.right + 10,
      };
    });
  };

  const activeFlyoutModule = flyout
    ? modules.find((m) => m.id === flyout.moduleId)
    : undefined;

  const renderExpandedContent = (showMobileHeader: boolean) => (
    <div className="flex h-full flex-col bg-surface">
      {showMobileHeader && (
        <div className="lab-drawer-header flex items-center justify-between border-b border-border-subtle px-4 py-3 md:hidden">
          <span className="text-sm font-semibold text-ink">Lab Navigation</span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-ink-muted transition-colors hover:bg-elevated hover:text-ink"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3">
        <button
          type="button"
          onClick={() => handleSelect({ kind: 'dashboard' })}
          aria-current={route.kind === 'dashboard' ? 'page' : undefined}
          className={`mb-3 flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
            route.kind === 'dashboard'
              ? 'bg-accent-soft text-accent'
              : 'text-ink-secondary hover:bg-elevated hover:text-ink'
          }`}
        >
          <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Lab Dashboard</span>
        </button>

        <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Syllabus Modules
        </div>

        <div className="space-y-1">
          {modules.map((mod) => {
            const isActiveModule = activeModuleId === mod.id;
            const isExpanded = Boolean(expanded[mod.id]);
            const hasExperiments = mod.experiments.length > 0;
            const listId = `${showMobileHeader ? 'mobile-' : ''}sidebar-module-${mod.id}-experiments`;
            const displayTitle =
              mod.status === 'placeholder' ? `Module ${mod.number}` : mod.shortTitle;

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
                    aria-current={isActiveModule && route.kind === 'module' ? 'page' : undefined}
                    onClick={() => {
                      handleSelect({ kind: 'module', moduleId: mod.id });
                      if (hasExperiments) {
                        setExpanded((prev) => ({ ...prev, [mod.id]: true }));
                      }
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2 text-left"
                  >
                    <Layers
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 ${
                        isActiveModule ? 'text-accent' : 'text-ink-muted'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold">M{mod.number}</span>
                        <span className="truncate text-xs font-medium text-ink">
                          {displayTitle}
                        </span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 pr-2">
                    {mod.status === 'placeholder' ? (
                      <span
                        title="Coming soon"
                        className="inline-flex items-center rounded bg-elevated px-1.5 py-0.5 text-[10px] font-medium text-ink-muted"
                      >
                        <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleModuleExpand(mod.id)}
                        aria-expanded={isExpanded}
                        aria-controls={hasExperiments && isExpanded ? listId : undefined}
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
                  <div
                    id={listId}
                    className="ml-4 mt-1 space-y-0.5 border-l border-border-subtle pl-2.5"
                  >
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
                          aria-current={isActiveExp ? 'page' : undefined}
                          onClick={() =>
                            handleSelect({
                              kind: 'experiment',
                              moduleId: mod.id,
                              experimentId: exp.id,
                            })
                          }
                          className={`flex w-full items-start gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                            isActiveExp
                              ? 'bg-accent font-medium text-accent-fg'
                              : 'text-ink-secondary hover:bg-elevated hover:text-ink'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2
                              aria-label="Completed"
                              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                isActiveExp ? 'text-accent-fg' : 'text-accept'
                              }`}
                            />
                          ) : (
                            <FlaskConical
                              aria-hidden="true"
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75"
                            />
                          )}
                          <span className="min-w-0">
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
    </div>
  );

  const renderCollapsedRail = () => (
    <div
      ref={railRef}
      className="flex h-full flex-col items-center overflow-y-auto bg-surface py-3"
      onScroll={() => {
        setTooltip(null);
        setFlyout(null);
      }}
    >
      <button
        type="button"
        onClick={() => handleSelect({ kind: 'dashboard' })}
        onMouseEnter={(e) => showTooltip('dashboard', 'Lab Dashboard', e.currentTarget)}
        onMouseLeave={hideTooltip}
        onFocus={(e) => showTooltip('dashboard', 'Lab Dashboard', e.currentTarget)}
        onBlur={hideTooltip}
        aria-label="Lab Dashboard"
        aria-current={route.kind === 'dashboard' ? 'page' : undefined}
        className={`relative flex h-10 w-10 items-center justify-center rounded-md transition-colors ${
          route.kind === 'dashboard'
            ? 'bg-accent-soft text-accent'
            : 'text-ink-secondary hover:bg-elevated hover:text-ink'
        }`}
      >
        {route.kind === 'dashboard' && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-accent"
          />
        )}
        <Home className="h-4 w-4" />
      </button>

      <div className="my-2.5 h-px w-8 bg-border-subtle" aria-hidden="true" />

      <div className="flex w-full flex-col items-center space-y-1.5">
        {modules.map((mod) => {
          const isActiveModule = activeModuleId === mod.id;
          const isFlyoutOpen = flyout?.moduleId === mod.id;
          const hasExperiments = mod.experiments.length > 0;
          const label =
            mod.status === 'placeholder'
              ? `Module ${mod.number} · Coming soon`
              : `Module ${mod.number}: ${mod.shortTitle}`;

          return (
            <button
              key={mod.id}
              type="button"
              onClick={(e) => {
                if (hasExperiments) {
                  toggleFlyout(mod, e.currentTarget);
                } else {
                  handleSelect({ kind: 'module', moduleId: mod.id });
                }
              }}
              onMouseEnter={(e) => showTooltip(mod.id, label, e.currentTarget)}
              onMouseLeave={hideTooltip}
              onFocus={(e) => showTooltip(mod.id, label, e.currentTarget)}
              onBlur={hideTooltip}
              aria-label={label}
              aria-haspopup={hasExperiments ? 'menu' : undefined}
              aria-expanded={hasExperiments ? isFlyoutOpen : undefined}
              aria-current={isActiveModule ? 'true' : undefined}
              className={`relative flex h-10 w-10 items-center justify-center rounded-md transition-colors ${
                isActiveModule || isFlyoutOpen
                  ? 'bg-accent-soft text-accent'
                  : mod.status === 'placeholder'
                    ? 'text-ink-muted hover:bg-elevated hover:text-ink-secondary'
                    : 'text-ink-secondary hover:bg-elevated hover:text-ink'
              }`}
            >
              {isActiveModule && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-2 left-0 top-2 w-0.5 rounded-r bg-accent"
                />
              )}
              <Layers className="h-4 w-4" />
              <span
                aria-hidden="true"
                className={`absolute bottom-0.5 right-0.5 flex h-3.5 min-w-[0.875rem] items-center justify-center rounded-full px-0.5 font-mono text-[9px] font-bold leading-none ${
                  isActiveModule
                    ? 'bg-accent text-accent-fg'
                    : 'border border-border-subtle bg-elevated text-ink-secondary'
                }`}
              >
                {mod.number}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Tablet & Desktop collapsible sidebar */}
      <aside
        aria-label="Course navigation"
        className={`lab-rail lab-print-hidden sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 self-start overflow-x-hidden border-r border-border-subtle bg-surface transition-[width] duration-200 ease-in-out md:block ${
          isCollapsed ? 'w-16' : 'w-72'
        }`}
      >
        <div className="h-full">
          {isCollapsed ? renderCollapsedRail() : renderExpandedContent(false)}
        </div>
      </aside>

      {/* Collapsed-mode hover/focus tooltip */}
      {isCollapsed && tooltip && !flyout && (
        <div
          role="tooltip"
          style={{ top: tooltip.top, left: tooltip.left }}
          className="pointer-events-none fixed z-50 hidden -translate-y-1/2 whitespace-nowrap rounded-md border border-border-strong bg-ink px-2.5 py-1.5 text-xs font-medium text-surface shadow-md md:block"
        >
          {tooltip.label}
        </div>
      )}

      {/* Collapsed-mode experiment flyout menu */}
      {isCollapsed && activeFlyoutModule && flyout && (
        <div
          ref={flyoutRef}
          role="menu"
          aria-label={`Module ${activeFlyoutModule.number} navigation`}
          style={{ top: flyout.top, left: flyout.left }}
          className="fixed z-50 hidden w-64 rounded-lg border border-border-strong bg-surface p-2 shadow-xl md:block"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect({ kind: 'module', moduleId: activeFlyoutModule.id })}
            className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
              route.kind === 'module' && route.moduleId === activeFlyoutModule.id
                ? 'bg-accent-soft text-accent'
                : 'text-ink hover:bg-elevated'
            }`}
          >
            <span className="truncate">
              M{activeFlyoutModule.number} · {activeFlyoutModule.shortTitle}
            </span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
          </button>

          <div className="my-1.5 h-px bg-border-subtle" aria-hidden="true" />

          <div className="space-y-0.5">
            {activeFlyoutModule.experiments.map((exp) => {
              const isActiveExp =
                route.kind === 'experiment' &&
                route.moduleId === activeFlyoutModule.id &&
                route.experimentId === exp.id;
              const done = isCompleted(activeFlyoutModule.id, exp.id);

              return (
                <button
                  key={exp.id}
                  type="button"
                  role="menuitem"
                  onClick={() =>
                    handleSelect({
                      kind: 'experiment',
                      moduleId: activeFlyoutModule.id,
                      experimentId: exp.id,
                    })
                  }
                  className={`flex w-full items-start gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                    isActiveExp
                      ? 'bg-accent font-medium text-accent-fg'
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
        </div>
      )}

      {/* Mobile drawer */}
      {isOpen && (
        <div className="lab-drawer lab-print-hidden fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-ink/40 transition-opacity"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside
            id="mobile-lab-sidebar"
            role="dialog"
            aria-modal="true"
            aria-label="Lab navigation"
            className="relative z-50 h-full w-72 max-w-[85vw] border-r border-border-subtle bg-surface shadow-xl"
          >
            {renderExpandedContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
