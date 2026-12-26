import { useCallback, useEffect, useState } from 'react';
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
import { ExperimentLayout } from '@/components/ExperimentLayout';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { useLabProgress } from '@/shared/hooks/useLabProgress';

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
    isCompleted,
    markExperimentCompleted,
    recordQuizScore,
    recordRecentExperiment,
  } = useLabProgress();

  const totalExperimentsCount = getTotalExperimentCount();
  const completedCount = MODULES.reduce(
    (sum, mod) => sum + mod.experiments.filter((exp) => isCompleted(mod.id, exp.id)).length,
    0,
  );
  const activeRecentExperiments = progress.recentExperiments
    .map((entry) => {
      const match = getExperimentById(entry.moduleId, entry.experimentId);
      if (!match) return null;
      return {
        ...entry,
        title: `Exp ${match.experiment.number}: ${match.experiment.title}`,
        moduleTitle: `Module ${match.module.number}`,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const activeModule =
    route.kind === 'module' || route.kind === 'experiment'
      ? getModuleById(route.moduleId)
      : undefined;

  const expMatch =
    route.kind === 'experiment'
      ? getExperimentById(route.moduleId, route.experimentId)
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
          {route.kind === 'dashboard' && (
            <Dashboard
              modules={MODULES}
              recentExperiments={activeRecentExperiments}
              completedCount={completedCount}
              totalExperimentsCount={totalExperimentsCount}
              isCompleted={isCompleted}
              onNavigate={navigate}
            />
          )}

          {activeModule?.id === 'module-5' && (route.kind === 'module' || expMatch) && (
            <Module5Layout
              module={activeModule}
              activeExperiment={expMatch?.experiment}
              onNavigate={navigate}
              isCompleted={isCompleted}
              markComplete={markExperimentCompleted}
              problemId={route.kind === 'experiment' ? route.problemId : undefined}
            />
          )}

          {route.kind === 'module' && activeModule && activeModule.id !== 'module-5' && (
            <ModulePage
              module={activeModule}
              isCompleted={isCompleted}
              onNavigate={navigate}
            />
          )}

          {route.kind === 'experiment' && expMatch && expMatch.module.id !== 'module-5' && (
            <ExperimentLayout
              key={`${expMatch.module.id}:${expMatch.experiment.id}`}
              module={expMatch.module}
              experiment={expMatch.experiment}
              isCompleted={isCompleted(expMatch.module.id, expMatch.experiment.id)}
              onMarkComplete={() =>
                markExperimentCompleted(expMatch.module.id, expMatch.experiment.id)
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

          {route.kind === 'experiment' && !expMatch && (
            <Dashboard
              modules={MODULES}
              recentExperiments={activeRecentExperiments}
              completedCount={completedCount}
              totalExperimentsCount={totalExperimentsCount}
              isCompleted={isCompleted}
              onNavigate={navigate}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
