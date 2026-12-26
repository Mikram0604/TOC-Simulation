import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, Lock } from 'lucide-react';
import type { LabRoute } from '@/app/router';
import type { ModuleDefinition, ModuleId } from '@/shared/types';

interface ModulePageProps {
  module: ModuleDefinition;
  quizScores?: Record<string, { score: number; total: number }>;
  isCompleted: (moduleId: ModuleId, experimentId: string) => boolean;
  onNavigate: (route: LabRoute) => void;
}

export function ExperimentList({ module, isCompleted, onNavigate, quizScores }: ModulePageProps) {
  const scores = module.id === 'module-1' ? undefined : quizScores;
  return (
    <ol className="space-y-3">
      {module.experiments.map((exp) => {
        const done = isCompleted(module.id, exp.id);
        const pretest = scores?.[`${module.id}:${exp.id}:pretest`];
        const posttest = scores?.[`${module.id}:${exp.id}:posttest`];
        return (
          <li key={exp.id}>
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'experiment', moduleId: module.id, experimentId: exp.id })}
              className="lab-glass group flex w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-[1.25rem] p-4 text-left transition-colors sm:gap-x-5 sm:p-5 sm:px-6"
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl font-serif text-base font-semibold sm:h-12 sm:w-12 ${done ? 'bg-accept-soft text-accept' : 'bg-accent-soft text-accent group-hover:bg-surface'}`}>
                {done ? <CheckCircle2 className="h-5 w-5" /> : String(exp.number).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1 basis-40">
                <span className="block font-bold leading-snug tracking-tight text-ink sm:text-lg">
                  <span className="sr-only">Experiment {exp.number}. </span>{exp.title}
                </span>
                <span className="mt-1 block text-sm leading-snug text-ink-secondary">{exp.subtitle}</span>
                {(!!exp.syllabusRefs?.length || pretest || posttest) && (
                  <span className="mt-1 flex flex-wrap gap-3 text-xs text-ink-muted">
                    {!!exp.syllabusRefs?.length && <span>Sec. {exp.syllabusRefs.join(', ')}</span>}
                    {pretest && <span>Pretest best: {pretest.score}/{pretest.total}</span>}
                    {posttest && <span>Posttest best: {posttest.score}/{posttest.total}</span>}
                  </span>
                )}
              </span>
              <span className="flex w-full items-center gap-2 pl-14 text-xs text-ink-muted sm:pl-[4.25rem] lg:w-auto lg:pl-0 lg:text-sm">
                <Clock className="h-3.5 w-3.5" /> {exp.estimatedMinutes} min
                <span className="ml-auto flex items-center justify-end gap-2 font-semibold text-ink lg:ml-4 lg:min-w-24">
                  {done ? 'Review' : 'Open lab'} <ArrowRight className="h-4 w-4" />
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function ModulePage({ module, isCompleted, onNavigate, quizScores }: ModulePageProps) {
  const available = module.status === 'implemented' && module.experiments.length > 0;
  return (
    <div className="mx-auto max-w-[1140px] space-y-6">
      <button type="button" onClick={() => onNavigate({ kind: 'dashboard' })}
        className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline">
        <ArrowLeft className="h-4 w-4" /> Dashboard
      </button>
      <div className="lab-glass lab-panel p-6 sm:p-10">
        <div className="mb-3 text-[11px] font-bold uppercase tracking-[.16em] text-ink-secondary">Module {module.number}</div>
        <h1 className="lab-title">{available ? module.title : 'Coming soon'}</h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-ink-secondary">
          {available ? module.description : 'The experiments for this module are still being prepared.'}
        </p>
        {available && (
          <p className="mt-3 text-sm text-ink-muted">
            {module.experiments.filter(exp => isCompleted(module.id, exp.id)).length} of {module.experiments.length} labs complete
            {module.owner && ` · ${module.owner}`}
          </p>
        )}
        {!available && (
          <p className="mt-5 flex items-center gap-2 text-sm text-ink-muted">
            <Lock className="h-4 w-4 shrink-0" /> Visit the dashboard to find available experiments.
          </p>
        )}
      </div>
      {available && (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold tracking-tight">Experiments</h2>
            <ExperimentList quizScores={quizScores} module={module} isCompleted={isCompleted} onNavigate={onNavigate} />
          </section>
          <details className="lab-glass rounded-xl p-4 sm:p-5">
            <summary className="cursor-pointer text-sm font-semibold text-ink">
              Syllabus and reading {!!module.syllabusHours && <span className="ml-2 font-normal text-ink-muted">{module.syllabusHours} hours</span>}
            </summary>
            <ul className="my-4 list-disc space-y-2 pl-5 text-sm text-ink-secondary">
              {module.topics.map(topic => <li key={topic}>{topic}</li>)}
            </ul>
            {!!module.textbookSections?.length && (
              <p className="flex items-center gap-2 text-sm text-ink-secondary">
                <BookOpen className="h-4 w-4 shrink-0 text-accent" /> Textbook sections {module.textbookSections.join(', ')}
              </p>
            )}
          </details>
        </>
      )}
    </div>
  );
}
