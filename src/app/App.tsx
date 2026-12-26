import { ArrowLeft, Compass } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dashboard } from '@/app/Dashboard';
import { Module5Layout } from '@/modules/module-5/components/Module5Layout';
import { ModulePage } from '@/app/ModulePage';
import {
  getExperimentById,
  getModuleById,
  getTotalExperimentCount,
  MODULES,
} from '@/app/ModuleRegistry';
import { useHashRouter } from '@/app/router';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ExperimentLayout } from '@/components/ExperimentLayout';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { useLabProgress } from '@/shared/hooks/useLabProgress';
import { experimentKey } from '@/shared/utils/storage';

const VALID_EXPERIMENT_KEYS = new Set(
  MODULES.flatMap((mod) => mod.experiments.map((exp) => experimentKey(mod.id, exp.id))),
);

const SIDEBAR_COLLAPSED_KEY = 'toc_virtual_lab_sidebar_collapsed_v1';

function getInitialSidebarCollapsed(): boolean {
  try {
    const saved = window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    if (saved === 'true') return true;
    if (saved === 'false') return false;
  } catch {
    // Ignore storage access errors
  }
  return typeof window !== 'undefined' ? window.innerWidth < 1024 : false;
}

export function App() {
  const { route, navigate } = useHashRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(getInitialSidebarCollapsed);

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch {
        // Ignore storage quota or private browsing errors
      }
      return next;
    });
  }, []);
  const {
    progress,
    storageError,
    isCompleted,
    markExperimentCompleted,
    toggleExperimentCompleted,
    recordQuizScore,
    recordRecentExperiment,
    resetProgress,
  } = useLabProgress();

  const totalExperimentsCount = getTotalExperimentCount();
  // Only count completed keys that belong to currently registered experiments.
  const completedCount = useMemo(
    () =>
      Object.entries(progress.completedExperiments).filter(
        ([key, done]) => done && VALID_EXPERIMENT_KEYS.has(key),
      ).length,
    [progress.completedExperiments],
  );

  // Filter recently accessed experiments against currently registered modules/experiments,
  // refreshing titles/module labels in case upstream renumbered an experiment.
  const validRecentExperiments = useMemo(
    () =>
      progress.recentExperiments
        .map((entry) => {
          const match = getExperimentById(entry.moduleId, entry.experimentId);
          if (!match) return null;
          return {
            ...entry,
            title: `Exp ${match.experiment.number}: ${match.experiment.title}`,
            moduleTitle: `Module ${match.module.number}`,
          };
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null),
    [progress.recentExperiments],
  );

  // Progress updates rerender the shell. Keep the match stable until the route changes.
  const moduleId = route.kind === 'experiment' ? route.moduleId : undefined;
  const experimentId = route.kind === 'experiment' ? route.experimentId : undefined;
  const expMatch = useMemo(
    () => (moduleId && experimentId ? getExperimentById(moduleId, experimentId) : undefined),
    [moduleId, experimentId],
  );

  const activeModule =
    route.kind === 'module'
      ? getModuleById(route.moduleId)
      : route.kind === 'experiment' && expMatch
        ? expMatch.module
        : undefined;

  // Record recently visited experiment
  useEffect(() => {
    if (expMatch) {
      recordRecentExperiment({
        moduleId: expMatch.module.id,
        experimentId: expMatch.experiment.id,
        title: `Exp ${expMatch.experiment.number}: ${expMatch.experiment.title}`,
        moduleTitle: `Module ${expMatch.module.number}`,
      });
    }
  }, [expMatch?.module.id, expMatch?.experiment.id, recordRecentExperiment]);

  const studio = activeModule?.id === 'module-5';
  const notFoundPath =
    route.kind === 'not-found'
      ? `#/${route.raw}`
      : route.kind === 'experiment' && !expMatch
        ? `#/${route.moduleId}/${route.experimentId}`
        : null;

  const hasProgressData =
    completedCount > 0 ||
    validRecentExperiments.length > 0 ||
    Object.keys(progress.quizScores).length > 0;

  return (
    <div className={`lab-shell min-h-screen bg-canvas text-ink ${studio ? 'm5-studio' : ''}`}>
      <Navbar
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        isMobileOpen={sidebarOpen}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapsed}
        onNavigate={navigate}
        activeModule={activeModule}
        activeExperiment={expMatch?.experiment}
        completedCount={completedCount}
        totalExperimentsCount={totalExperimentsCount}
      />

      <div className="flex min-h-[calc(100vh-3.5rem)]">
        <Sidebar
          modules={MODULES}
          route={route}
          isOpen={sidebarOpen}
          isCollapsed={sidebarCollapsed}
          onClose={() => setSidebarOpen(false)}
          onNavigate={navigate}
          isCompleted={isCompleted}
        />

        <main className="min-w-0 flex-1 px-3 py-5 sm:p-6 xl:p-8">
          <ErrorBoundary title="Something went wrong while loading this page">
            {route.kind === 'dashboard' && (
              <Dashboard
                modules={MODULES}
                recentExperiments={validRecentExperiments}
                completedCount={completedCount}
                totalExperimentsCount={totalExperimentsCount}
                hasProgressData={hasProgressData}
                storageError={storageError}
                isCompleted={isCompleted}
                onResetProgress={resetProgress}
                onNavigate={navigate}
              />
            )}

            {studio && activeModule && (
              <Module5Layout
                module={activeModule}
                activeExperiment={expMatch?.experiment}
                onNavigate={navigate}
                isCompleted={isCompleted}
                markComplete={markExperimentCompleted}
                problemId={route.kind === 'experiment' ? route.problemId : undefined}
              />
            )}

            {route.kind === 'module' && activeModule && !studio && (
              <ModulePage
                module={activeModule}
                quizScores={progress.quizScores}
                isCompleted={isCompleted}
                onNavigate={navigate}
              />
            )}

            {route.kind === 'experiment' && expMatch && !studio && (
              <ExperimentLayout
                key={`${expMatch.module.id}:${expMatch.experiment.id}`}
                module={expMatch.module}
                experiment={expMatch.experiment}
                isCompleted={isCompleted(expMatch.module.id, expMatch.experiment.id)}
                pretestScore={
                  progress.quizScores[`${expMatch.module.id}:${expMatch.experiment.id}:pretest`]
                }
                posttestScore={
                  progress.quizScores[`${expMatch.module.id}:${expMatch.experiment.id}:posttest`]
                }
                onMarkComplete={() =>
                  markExperimentCompleted(expMatch.module.id, expMatch.experiment.id)
                }
                onToggleComplete={() =>
                  toggleExperimentCompleted(expMatch.module.id, expMatch.experiment.id)
                }
                onRecordQuizScore={(quizType, score, total) =>
                  recordQuizScore(
                    `${expMatch.module.id}:${expMatch.experiment.id}:${quizType}`,
                    score,
                    total,
                  )
                }
                onBackToModule={() =>
                  navigate({ kind: 'module', moduleId: expMatch.module.id })
                }
              />
            )}

            {notFoundPath !== null && (
              <section
                role="alert"
                className="lab-glass mx-auto max-w-xl rounded-xl p-8 text-center [overflow-wrap:anywhere]"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-elevated text-ink-muted">
                  <Compass className="h-6 w-6" aria-hidden="true" />
                </div>
                <h1 className="mt-3 text-xl font-bold text-ink">Page not found</h1>
                <p className="mt-2 text-sm text-ink-secondary">
                  No module or experiment matches{' '}
                  <code className="rounded bg-elevated px-1.5 py-0.5 font-mono text-xs text-ink">
                    {notFoundPath}
                  </code>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ kind: 'dashboard' })}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-xs font-semibold text-accent-fg hover:bg-accent-hover"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Back to Dashboard
                </button>
              </section>
            )}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

export default App;
