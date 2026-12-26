import { Link } from '../navigation';
import type { Topic } from '../data/questions';
import { topicIds, topicLabels } from './ModuleTabs';

const guides = {
  dfa: {
    title: 'Trace a DFA',
    example: 'notes/ex-5',
    task: 'Does the word have an even number of symbols?',
    steps: [
      'Open the example and enter abab. The alphabet is {a, b}, so either letter counts as one symbol.',
      'Start at q0. The machine has read zero letters. Zero is even, so q0 has a double circle.',
      'Press Next once per letter. Each letter switches between q0 (even) and q1 (odd). Open Live table to see which transition you used.',
      'After all four letters you are back at q0, so abab is accepted. Remove the last b and trace aba. It ends at q1 and is rejected.',
    ],
  },
  nfa: {
    title: 'Follow multiple paths in an NFA',
    example: 'notes/nfa-ends-01',
    task: 'Does the binary string end in 01?',
    steps: [
      'Enter 1001. Start with q0 as the only active state.',
      'Press Next to read 1. You stay at q0. On the first 0, follow both arrows from q0 and keep {q0, q1}.',
      'Read the next 0. The path at q1 stops, but q0 can again reach both q0 and q1. Count each destination once.',
      'Read the final 1. The active states are {q0, q2}. The path at q2 accepts the word. Try 010 to see why reaching q2 before the end is not enough.',
    ],
  },
  epsilon: {
    title: 'Trace an ε-NFA',
    example: 'notes/ex-23',
    task: 'Can the machine accept aa when the first a is optional?',
    steps: [
      'Enter aa and start at q0. Press Next to follow the dashed ε arrow to q1. Both q0 and q1 are possible, and both letters are still unread.',
      'Read the first a from every active state. The destinations are q1 and q2. Include any states you can reach from there for free.',
      'Read the second a. You can now be at q2 or q3. The word is accepted because q3 is final.',
      'For a closure question, start at each state in turn. Include the state itself and follow only ε arrows until no new state appears. Check each set with Next.',
    ],
  },
  'nfa-to-dfa': {
    title: 'Build a DFA from an NFA',
    example: 'pyqs/ends01',
    task: 'Convert the NFA for strings ending in 01 into a DFA.',
    steps: [
      'Open the given NFA and identify its start and final states. The first DFA state is {q0}. If there are ε moves, start with the entire ε-closure instead.',
      'Press Next for each symbol. From {q0}, reading 0 reaches {q0, q1}. Reading 1 reaches {q0}.',
      'For every new set, combine the destinations of all its members for each symbol. Include free moves after each symbol. Reuse sets already found. If a move reaches ∅, loop from ∅ back to itself on every symbol.',
      'Mark each set containing q2 as final. Here that is {q0, q2}. Continue until every set has one arrow per symbol.',
      'Under Try the new DFA, check 101 and 010. Only 101 ends in 01.',
    ],
  },
  minimize: {
    title: 'Minimize a DFA',
    example: 'pyqs/five',
    task: 'Which of the five states can share a single circle?',
    steps: [
      'Start at q0 and follow each arrow with Next. Keep every state you can reach. In this example all five are reachable.',
      'Separate final from nonfinal states. The first groups are {q4} and {q0, q1, q2, q3}.',
      'Compare where each state goes on a and b. On b, q0 goes to a nonfinal state while q1, q2 and q3 go to q4. Put q0 in a separate group.',
      'Repeat until the groups stop changing. Merge q1, q2 and q3, then follow every new arrow. Use Stage or Review steps so far to revisit a comparison.',
      'Check the three-state result. Both machines accept ab and reject aa.',
    ],
  },
} satisfies Record<Topic, { title: string; example: string; task: string; steps: string[] }>;

export function procedurePath(id: Topic) {
  return '?section=procedure&topic=' + id;
}

export function Procedure({ topic }: { topic: Topic }) {
  const guide = guides[topic];
  return <section className="surface-card theory-card p-4 sm:p-6 space-y-5">
    <nav aria-label="Choose a procedure" className="theory-sections procedure-links">
      {topicIds.map(id =>
        <Link key={id} to={procedurePath(id)} aria-current={id === topic ? 'page' : undefined}>
          {topicLabels[id]}
        </Link>
      )}
    </nav>
    <div className="space-y-2">
      <h2>{guide.title}</h2>
      <p>{guide.task}</p>
    </div>
    <ol className="procedure-steps">
      {guide.steps.map(step => <li key={step}>{step}</li>)}
    </ol>
    {topic === 'minimize' && <p className="theory-example">
      <strong>Table filling</strong> is another way to compare states. Mark every pair with one final and one nonfinal state.
      Then mark any pair that leads to a marked pair on the same symbol. Repeat until nothing changes. Unmarked pairs can merge.
    </p>}
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <Link className="lab-primary theory-action" to={'/modules/1/' + topic + '/' + guide.example}>Open the example →</Link>
      {topic === 'epsilon' && <Link className="theory-link" to="/modules/1/epsilon/pyqs/free">Practise ε-closure →</Link>}
      {topic === 'minimize' && <Link className="theory-link" to="/modules/1/minimize/notes/ex-35">Practise table filling →</Link>}
      <Link className="theory-link" to={'?section=' + topic}>Review {topicLabels[topic]} theory</Link>
    </div>
  </section>;
}

export function TheoryActions({ topic }: { topic: Topic }) {
  return <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
    <Link className="lab-primary theory-action" to={procedurePath(topic)}>View procedure →</Link>
    <Link className="theory-link" to={'/modules/1/' + topic}>Practise {topicLabels[topic]} questions →</Link>
  </div>;
}

export function AdvancedLesson({ topic }: { topic: Exclude<Topic, 'dfa' | 'nfa'> }) {
  return <section className="surface-card theory-card p-4 sm:p-6 space-y-4">
    {topic === 'epsilon' && <>
      <h2>ε-NFA · Moving without reading a symbol</h2>
      <p>An ε-NFA can take an arrow marked <strong>ε</strong> without using an input symbol. A path can also stay where it is.
        This is useful for optional parts of a pattern.</p>
      <p>The <strong>ε-closure</strong> of a state is the set of places you can reach using zero or more ε arrows.
        Include the starting state. Stop when you find no new states, even if an arrow loops back.</p>
      <div className="theory-example space-y-2">
        <p>Suppose the machine has these two arrows.</p>
        <code>1 —a→ 2 —ε→ 3</code>
        <p>ε-closure(1) = {'{1}'} because the first arrow needs an a. The free arrow gives ε-closure(2) = {'{2, 3}'}.</p>
      </div>
      <p>Take the closure before the first symbol and after each symbol. Accept if any final state is in the last set.
        For an empty word, check the starting closure alone.</p>
    </>}
    {topic === 'nfa-to-dfa' && <>
      <h2>Subset construction · One state for each set</h2>
      <p>An NFA may be in several states after reading a word. A DFA can remember all those possibilities in a single state.
        This conversion preserves exactly which words are accepted.</p>
      <p>Consider the NFA for words ending in <code>01</code>. State q0 keeps scanning, q1 remembers a possible 0 and q2 means the last two symbols were 01.</p>
      <div className="theory-example space-y-2">
        <p>Read <code>01</code> from the start.</p>
        <code>{'{q0} —0→ {q0, q1} —1→ {q0, q2}'}</code>
        <p>On 1, q0 stays at q0 and q1 reaches q2. The combined state is final because it contains q2.</p>
      </div>
      <p>For an ε-NFA, include all free moves at the start and after each input. If no path survives, the set is <code>∅</code>.
        It stays empty on every later symbol.</p>
    </>}
    {topic === 'minimize' && <>
      <h2>DFA minimization · Which states can merge?</h2>
      <p>Two states are <strong>equivalent</strong> if every possible continuation gives the same accept or reject decision from both.
        Merging them lets a smaller machine recognize the same language.</p>
      <p>First remove unreachable states. A final state and a nonfinal state must stay separate because even the empty word distinguishes them.</p>
      <div className="theory-example space-y-2">
        <p>In the five-state example, q4 is the only final state.</p>
        <code>q0 —b→ q3 &nbsp; (reject)</code>
        <code>q1 —b→ q4 &nbsp; (accept)</code>
        <p>The single letter b tells q0 and q1 apart, so they cannot merge.</p>
      </div>
      <p>In <strong>partition refinement</strong>, split a group if its states reach different groups on the same symbol.
        Repeat until no group splits. In <strong>table filling</strong>, mark pairs you can tell apart. Both methods find the same equivalent states.</p>
    </>}
    <TheoryActions topic={topic}/>
  </section>;
}
