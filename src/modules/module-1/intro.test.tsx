import {labPath} from './navigation';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from './navigation';
import { LabRoutes } from './Lab';
import { endingAB, evenLength } from './data/introMachines';
import { runAutomaton } from './engine';
import { introPath, topicIds } from './components/ModuleTabs';
import { questions } from './data/questions';

describe('Introduction to Finite Automata', () => {
  const render = (path: string) => renderToStaticMarkup(<StaticRouter location={path}><LabRoutes /></StaticRouter>);
  it('makes the introduction accessible from the dashboard without the sidebar', () => {
    expect(render('/')).toContain('href="#/module-1/introduction"');
  });
  it.each(topicIds)('connects %s theory, procedure and practice', topic => {
    const lesson = render(introPath + '?section=' + topic);
    expect(lesson).toContain('Theory and procedures');
    expect(lesson).toContain('?section=procedure&amp;topic=' + topic);
    const procedure = render(introPath + '?section=procedure&topic=' + topic);
    expect(procedure).toContain('class="procedure-steps"');
    const path = procedure.match(/href="([^"]+)"[^>]*>Open the example/)?.[1];
    const bank = questions(topic);
    const routes = (['notes', 'pyqs'] as const).flatMap(folder =>
      bank[folder].map(q => '/modules/1/' + topic + '/' + folder + '/' + q.id));
    expect(routes).toContain(labPath(path!));
    const example = render(path!);
    const pills = example.match(/<nav[^>]*aria-label="Module 1 views"[^>]*>(.*?)<\/nav>/)?.[1] ?? '';
    expect(pills.match(/<a /g)).toHaveLength(6);
    const current = pills.match(/<a [^>]*aria-current="page"[^>]*>/)?.[0];
    expect(current).toContain('href="#/module-1/' + topic + '"');
    expect(example).toContain('Next simulation step');
  });
  it.each(['dfa', 'nfa'])('shows the %s machine, components, table and practice link', kind => {
    const page = render('/modules/1/introduction?section=' + kind);
    expect(page).toContain('M = (Q, Σ, δ, s, F)');
    expect(page).toContain('Next simulation step');
    expect(page).toContain('Transition table');
    expect(page).toContain('href="#/module-1/' + kind + '"');
    expect(page).toContain(kind === 'dfa' ? 'δ(q0, a) = q1' : 'δ(q0, a) = {q0, q1}');
  });
  it('checks both language rules for every string of length zero through five', () => {
    let words = [''];
    for (let n = 0; n <= 5; n++) {
      for (const word of words) {
        expect(runAutomaton(evenLength, word).accepted).toBe(n % 2 === 0);
        expect(runAutomaton(endingAB, word).accepted).toBe(word.endsWith('ab'));
      }
      words = words.flatMap(word => [word + 'a', word + 'b']);
    }
  });
  it('keeps both possibilities after the second a in aab', () => {
    expect(runAutomaton(endingAB, 'aab').steps.map(s => s.currentStates)).toEqual([
      ['q0'], ['q0', 'q1'], ['q0', 'q1'], ['q0', 'q2'],
    ]);
  });
});
