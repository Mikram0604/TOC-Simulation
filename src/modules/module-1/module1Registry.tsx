import { introPath } from './components/ModuleTabs';
import { IntroductionPage } from './pages/IntroductionPage';
import type { ExperimentDefinition } from './types';
import { QuestionFeed } from './components/QuestionFeed';
import { DfaPage } from './pages/DfaPage';
import { EpsilonPage } from './pages/EpsilonPage';
import { MinimizePage } from './pages/MinimizePage';
import { NfaPage } from './pages/NfaPage';
import { NfaToDfaPage } from './pages/NfaToDfaPage';

export const MODULE_1_EXPERIMENTS: ExperimentDefinition[] = [
  {
    id: 'introduction',
    title: 'Introduction to Finite Automata',
    shortTitle: 'Theory',
    path: introPath,
    description: 'Learn the basics and follow a procedure for each simulator.',
    render: () => <IntroductionPage />,
  },
  {
    id: 'dfa',
    title: 'Deterministic Finite Automata (DFA)',
    shortTitle: 'DFA Simulator',
    path: '/modules/1/dfa',
    description: 'Read one symbol at a time and follow a single path.',
    render: () => <QuestionFeed key="dfa" topic="dfa"><DfaPage /></QuestionFeed>,
  },
  {
    id: 'nfa',
    title: 'Nondeterministic Finite Automata (NFA)',
    shortTitle: 'NFA Simulator',
    path: '/modules/1/nfa',
    description: 'Follow several paths at once. One successful path is enough.',
    render: () => <QuestionFeed key="nfa" topic="nfa"><NfaPage /></QuestionFeed>,
  },
  {
    id: 'epsilon',
    title: 'Finite Automata with ε-Transitions',
    shortTitle: 'ε-NFA Simulator',
    path: '/modules/1/epsilon',
    description: 'Follow arrows that use no input.',
    render: () => <QuestionFeed key="epsilon" topic="epsilon"><EpsilonPage /></QuestionFeed>,
  },
  {
    id: 'nfa-to-dfa',
    title: 'NFA & ε-NFA to DFA Conversion',
    shortTitle: 'NFA → DFA',
    path: '/modules/1/nfa-to-dfa',
    description: 'Turn several possible paths into one path.',
    render: () => <QuestionFeed key="nfa-to-dfa" topic="nfa-to-dfa"><NfaToDfaPage /></QuestionFeed>,
  },
  {
    id: 'minimize',
    title: 'DFA Minimization',
    shortTitle: 'DFA Minimization',
    path: '/modules/1/minimize',
    description: 'Compare a machine with a smaller version that accepts the same words.',
    render: () => <QuestionFeed key="minimize" topic="minimize"><MinimizePage /></QuestionFeed>,
  },
];
