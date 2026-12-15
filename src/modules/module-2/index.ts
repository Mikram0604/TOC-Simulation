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
    aim: 'Construct a regular expression from a description of the strings in a language.',
    learningObjectives: ['Separate compulsory symbols from optional choices.', 'Explain which part of an expression matches each part of a word.'],
    theory: [
      { heading: 'Operations on languages', body: 'A letter matches itself. A plus chooses either expression. Concatenation places a match for the left expression before a match for the right one. A star allows any number of copies, including zero.', formalBlock: 'L(R + S) = L(R) ∪ L(S)\nL(RS) = {uv | u ∈ L(R), v ∈ L(S)}\nL(R*) = ⋃ₙ≥₀ L(R)ⁿ' },
      { heading: 'Example', body: 'For even length over {a, b}, choose a letter twice to form a pair. Repeating that pair of choices generates all even lengths, including zero.', formalBlock: '((a + b)(a + b))*' }
    ],
    procedure: ['Choose a question and predict the result for a sample word.', 'Follow the four construction steps and read the final expression.', 'Check an accepted word, a rejected word and ε. Replay the word one symbol at a time.'],
    observations: ['The star can match ε, even if its operand cannot.', 'A single rejected counterexample disproves a proposed expression. Checking a handful of words cannot prove equivalence.'],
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
    aim: 'Construct equivalent finite automata and explain why a word is accepted or rejected.',
    learningObjectives: ['Compare ε-NFA and NFA diagrams.', 'Trace one path or all reachable states for a word.'],
    theory: [
      { heading: 'Nondeterministic acceptance', body: 'A state may have several outgoing arrows labelled with the same symbol. The machine accepts when at least one path consumes the whole word and ends in a final state.', formalBlock: 'M = (Q, Σ, δ, q₀, F)\nδ: Q × (Σ ∪ {ε}) → 𝒫(Q)' },
      { heading: 'Free moves', body: 'An ε transition changes the state without consuming a symbol. For each input letter, follow its matching arrows and then include states reachable using only ε moves.', formalBlock: 'S₀ = ε-closure({q₀})\nSᵢ₊₁ = ε-closure(⋃q∈Sᵢ δ(q, aᵢ₊₁))\nAccept exactly when Sₙ ∩ F ≠ ∅.' }
    ],
    procedure: ['Open (a+b)*abb and draw the machine step by step.', 'Compare both construction modes. Inspect the transition table.', 'Try abb, aabb, abba and ε. Switch between one path and all paths.', 'Edit the expression and repeat with a new example.'],
    observations: ['The diagrams can have different numbers of states and still accept precisely the same words.', 'For (a+b)*abb, both abb and aabb pass. Both abba and ε fail.'],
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
    aim: 'Derive a regular expression from an automaton while preserving its accepted language.',
    learningObjectives: ['Construct a single entry and exit with ε arrows.', 'Combine an existing edge, a loop and a detour without losing paths.'],
    theory: [
      { heading: 'Generalized transitions', body: 'Add a fresh start S and final F. Connect S to the old start and each old final to F by ε. Use ∅ for a missing edge and union for parallel alternatives.' },
      { heading: 'Eliminate k', body: 'Keep the direct option. Add the path that enters k, loops any number of times and leaves for j. Compute all shortcuts before removing k.', formalBlock: 'Rᵢⱼ ← Rᵢⱼ + Rᵢₖ(Rₖₖ)*Rₖⱼ' }
    ],
    procedure: ['Open the one-loop problem. Locate the S and F arrows.', 'Step through each shortcut. Compare the reduced diagram with the original.', 'Read the final edge, expand the calculation and check a word against both representations.'],
    observations: ['The one-loop example gives ab*a, so aa and abba both pass.', 'Different elimination orders may produce different expressions for the same language.'],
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
    aim: 'Use the allowed intermediate states to construct the expression for each pair of states.',
    learningObjectives: ['Build the base table and update it by the recurrence.', 'Explain both directions of Kleene’s theorem.'],
    theory: [
      { heading: 'Base table', body: 'R⁽⁰⁾ᵢⱼ contains the direct transitions from i to j. Include ε on the diagonal because staying put is a path of length zero.' },
      { heading: 'Allow one more intermediate state', body: 'A path either avoids state k or reaches it, makes zero or more round trips, and leaves. Every term on the right uses the previous table.', formalBlock: 'R⁽ᵏ⁾ᵢⱼ = R⁽ᵏ⁻¹⁾ᵢⱼ + R⁽ᵏ⁻¹⁾ᵢₖ (R⁽ᵏ⁻¹⁾ₖₖ)* R⁽ᵏ⁻¹⁾ₖⱼ' }
    ],
    procedure: ['Choose a table problem. Inspect its direct edges.', 'Select a cell and follow its substitution from the preceding table.', 'After all states are allowed, combine the start-to-final entries. For a partial-table question stop at the requested round.', 'Open the two theorem walkthroughs to review the constructions.'],
    observations: ['An empty diagonal still has the ε path.', 'The final expression and the state-elimination expression can be compared by checking the accepted languages.'],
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
    aim: 'Explain why every regular language has the pumping property and use a contradiction to prove nonregularity.',
    learningObjectives: ['Identify a repeated state in a long accepting run.', 'Handle every allowed split of a witness, then select a failing exponent.'],
    theory: [
      { heading: 'Statement', body: 'If L is regular, some positive integer p works for every word s in L of length at least p. Such a word has a split s = xyz satisfying all three conditions.', formalBlock: '|xy| ≤ p,  |y| ≥ 1,  xyⁱz ∈ L for every integer i ≥ 0.' },
      { heading: 'Why the loop exists', body: 'In a DFA with p states, the first p input symbols visit p+1 states when we count the start. Some state repeats. The intervening nonempty segment y can be skipped or repeated without changing where the suffix starts.' }
    ],
    procedure: ['Run the two-state example and vary the number of copies of y.', 'Open aⁿbⁿ, choose p and move both split sliders.', 'Compare i = 1 with i = 0. Expand the list of all legal splits.', 'Read the general proof and explain why the reasoning works for arbitrary p.'],
    observations: ['Every permitted y for aᵖbᵖ contains only a symbols. Removing it makes the two counts unequal.', 'A finite demonstration illustrates the argument. The general proof must cover every legal split and arbitrary pumping length.'],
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
