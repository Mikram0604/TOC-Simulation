import './styles/dashboard'
import type { ExperimentDefinition, ModuleDefinition, QuizQuestion } from '@/shared/types'
import { experiments } from './experiments'
import { ids } from './data/topics'

function question(id: string, prompt: string, options: string[], correctIndex: number, explanation: string): QuizQuestion {
  return { id, question: prompt, options, correctIndex, explanation }
}

const definitions: Omit<ExperimentDefinition, 'id' | 'number' | 'SimulationComponent'>[] = [
  {
    title: 'Language to regular expression',
    subtitle: 'Turn word constraints into expressions and test your predictions.',
    estimatedMinutes: 20,
    pretest: [
      question('l1','What is the length of ε?', ['0','1','It has no length'],0,'The empty word contains zero symbols.'),
      question('l2','Which expression chooses exactly one letter?', ['ab','a + b','(a + b)*'],1,'Union allows one of the two alternatives.')
    ],
    posttest: [
      question('l3','Which word violates the alternating-letter rule?', ['aba','bab','abba'],2,'The two adjacent b symbols violate the rule.'),
      question('l4','Which expression describes all words ending in ab over {a,b}?', ['(a+b)*ab','ab(a+b)*','(ab)*'],0,'The prefix is unrestricted and the final two symbols are fixed.')
    ]
  },
  {
    title: 'Regular expression to finite automaton',
    subtitle: 'Build an NFA with or without ε moves and trace a string.',
    estimatedMinutes: 25,
    pretest: [
      question('n1','How many input letters does an ε arrow consume?', ['One','Zero','Two'],1,'An ε move leaves the input pointer in place.'),
      question('n2','What does a double circle represent?', ['A loop','The only start state','A final state'],2,'A complete run can accept there.')
    ],
    posttest: [
      question('n3','One branch fails and another consumes the whole word and finishes in F. What is the verdict?', ['Accept','Reject','Undecided'],0,'One successful path is sufficient.'),
      question('n4','Which word belongs to (a+b)*abb?', ['abba','babb','ab'],1,'The prefix b is optional and the final three letters are abb.')
    ]
  },
  {
    title: 'FA to RE by state elimination',
    subtitle: 'Replace paths through each removed state with labelled shortcuts.',
    estimatedMinutes: 25,
    pretest: [
      question('s1','Which label represents a missing path?', ['ε','∅','*'],1,'∅ represents a language with no words.'),
      question('s2','How are parallel labels a and b combined?', ['a+b','ab','a*b'],0,'Either arrow is allowed.')
    ],
    posttest: [
      question('s3','Enter on a, loop on b, leave on a. Which expression describes this route?', ['aba','a*ba','ab*a'],2,'The loop is optional and repeatable.'),
      question('s4','What happens to a direct edge when another route is found?', ['Discard it','Union both choices','Concatenate both paths'],1,'Both alternatives must remain available.')
    ]
  },
  {
    title: 'FA to RE by Kleene’s method',
    subtitle: 'Calculate path expressions one table entry at a time.',
    estimatedMinutes: 30,
    pretest: [
      question('k1','How many intermediate states are allowed in R⁽⁰⁾?', ['None','One','All'],0,'Only direct edges and zero-length paths are permitted.'),
      question('k2','What must every base diagonal include?', ['∅ only','ε','Every input symbol'],1,'A state can reach itself without moving.')
    ],
    posttest: [
      question('k3','Which table supplies the terms used to compute round k?', ['Round k+1','Round k','Round k−1'],2,'The recurrence always uses the previous round.'),
      question('k4','For several final states, how are the final expressions combined?', ['Union','Concatenation','Intersection'],0,'Reaching any one final state is enough.')
    ]
  },
  {
    title: 'Pumping lemma for regular languages',
    subtitle: 'Explore a repeated state, change the split and test a proof.',
    estimatedMinutes: 25,
    pretest: [
      question('p1','Which part of xyz must be nonempty?', ['x','y','z'],1,'The repeated segment must consume at least one symbol.'),
      question('p2','Which bound is required?', ['|xy| ≤ p','|z| ≤ p','|s| < p'],0,'The repeated state occurs within the first p input symbols.')
    ],
    posttest: [
      question('p3','To disprove regularity using a chosen witness, which splits must be handled?', ['One convenient split','Only x = ε','Every permitted split'],2,'A single surviving split could satisfy the lemma for that witness.'),
      question('p4','Can the pumping property alone prove regularity?', ['Yes','No','Only for binary strings'],1,'It is a necessary condition for regularity and is insufficient by itself.')
    ]
  }
]

export const module2: ModuleDefinition = {
  id: 'module-2', number: 2, owner: 'Suman Nayak', status: 'implemented',
  title: 'Regular Expressions & Regular Languages',
  shortTitle: 'Regular Expressions',
  description: 'Build expressions and automata, trace strings and explore proofs through 81 guided examples and past-paper questions.',
  topics: definitions.map(item => item.title),
  experiments: definitions.map((item, index) => ({
    ...item, id: ids[index], number: index + 1, SimulationComponent: experiments[index]
  }))
}
