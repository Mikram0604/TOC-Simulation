import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { ExperimentList } from '@/app/ModulePage';
import { ExperimentLayout } from '@/components/ExperimentLayout';
import { module1 } from './index';
import { module2 } from '@/modules/module-2';

const noop = () => {};

for (const module of [module1, module2]) {
  it(`renders the expected quiz controls and scores for ${module.id}`, () => {
    const show = module.id === 'module-2';
    const scores: Record<string, {score: number; total: number}> = {};
    for (const experiment of module.experiments) {
      const html = renderToStaticMarkup(
        <ExperimentLayout module={module} experiment={experiment} isCompleted={false}
          onMarkComplete={noop} onRecordQuizScore={noop} onBackToModule={noop} />
      );
      expect(html).toContain('id="exp-panel-simulation"');
      for (const quiz of ['pretest', 'posttest']) {
        expect(html.includes(`id="exp-tab-${quiz}"`)).toBe(show);
        expect(html.includes(`id="exp-panel-${quiz}"`)).toBe(show);
        scores[`${module.id}:${experiment.id}:${quiz}`] = {score: 1, total: 2};
      }
    }
    const list = renderToStaticMarkup(
      <ExperimentList module={module} quizScores={scores} isCompleted={() => false} onNavigate={noop} />
    );
    expect(list.includes('Pretest best')).toBe(show);
    expect(list.includes('Posttest best')).toBe(show);
  });
}
