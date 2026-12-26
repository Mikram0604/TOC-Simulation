import { NavLink } from '../navigation';
import type { Topic } from '../data/questions';

export const introPath = '/modules/1/introduction';

export const topicLabels = {
  dfa: 'DFA',
  nfa: 'NFA',
  epsilon: 'ε-NFA',
  'nfa-to-dfa': 'NFA → DFA',
  minimize: 'DFA Minimization',
} satisfies Record<Topic, string>;

export const topicIds = Object.keys(topicLabels) as Topic[];

export function ModuleTabs() {
  return <nav className="module-pills lab-glass" aria-label="Module 1 views">
    <NavLink to={introPath}>Theory</NavLink>
    {topicIds.map(id =>
      <NavLink key={id} to={'/modules/1/' + id}>{topicLabels[id]}</NavLink>
    )}
  </nav>;
}
