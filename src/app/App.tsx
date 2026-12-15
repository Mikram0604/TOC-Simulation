import { useEffect, useMemo, useState } from 'react';
import { Dashboard } from '@/app/Dashboard';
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

export function App() {
  const { route, navigate } = useHashRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const {
    progress,
    isCompleted,
    markExperimentCompleted,
    recordQuizScore,
    recordRecentExperiment,
  } = useLabProgress();

  const totalExperimentsCount = getTotalExperimentCount();
  const completedCount = Object.values(progress.completedExperiments).filter(Boolean).length;

  const activeModule =
    route.kind === 'module' || route.kind === 'experiment'
      ? getModuleById(route.moduleId)
      : undefined;

  // Progress updates rerender the shell. Keep the match stable until the route changes.
  const moduleId = route.kind === 'experiment' ? route.moduleId : undefined;
  const experimentId = route.kind === 'experiment' ? route.experimentId : undefined;
  const expMatch = useMemo(
    () => moduleId && experimentId ? getExperimentById(moduleId, experimentId) : undefined,
    [moduleId, experimentId],
  );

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
  }, [expMatch, recordRecentExperiment]);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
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
          onClose={() => setSidebarOpen(false)}
          onNavigate={navigate}
          isCompleted={isCompleted}
        />

        <main className="min-w-0 flex-1 p-4 sm:p-6">
          {route.kind === 'dashboard' && (
            <Dashboard
              modules={MODULES}
              recentExperiments={progress.recentExperiments}
              completedCount={completedCount}
              totalExperimentsCount={totalExperimentsCount}
              isCompleted={isCompleted}
              onNavigate={navigate}
            />
          )}

          {route.kind === 'module' && activeModule && (
            <ModulePage
              module={activeModule}
              isCompleted={isCompleted}
              onNavigate={navigate}
            />
          )}

          {route.kind === 'experiment' && expMatch && (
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
              recentExperiments={progress.recentExperiments}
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
