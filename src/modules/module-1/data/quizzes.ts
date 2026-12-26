import type { QuizQuestion } from '../types';

export const EXPERIMENT_QUIZZES: Record<
  string,
  { pretest: QuizQuestion[]; posttest: QuizQuestion[] }
> = {
  foundations: {
    pretest: [
      {
        id: 'found-pre-1',
        prompt: 'What is the length |ε| of the empty string ε?',
        options: ['1', '0', '-1', 'Undefined'],
        correctIndex: 1,
        explanation:
          'The empty string ε contains zero symbols from the alphabet Σ, so |ε| = 0.',
      },
      {
        id: 'found-pre-2',
        prompt: 'If Σ = {0, 1}, how many strings belong to Σ³?',
        options: ['3', '6', '8', '9'],
        correctIndex: 2,
        explanation:
          'Σ^k contains all strings of exact length k, so |Σ³| = |Σ|³ = 2³ = 8.',
      },
    ],
    posttest: [
      {
        id: 'found-post-1',
        prompt: 'Which relation holds between Σ* and Σ⁺ for any non-empty alphabet Σ?',
        options: [
          'Σ⁺ = Σ* ∪ {ε}',
          'Σ* = Σ⁺ ∪ {ε}',
          'Σ⁺ and Σ* are disjoint',
          'Σ* is always finite while Σ⁺ is infinite',
        ],
        correctIndex: 1,
        explanation:
          'Σ* includes strings of length 0 or more (including ε), whereas Σ⁺ = Σ* \\ {ε} includes strings of length 1 or more.',
      },
      {
        id: 'found-post-2',
        prompt: 'For string w = "aba", how many distinct substrings does w have (including ε)?',
        options: ['4', '5', '6', '7'],
        correctIndex: 2,
        explanation:
          'The distinct substrings of "aba" are ε, "a", "b", "ab", "ba", and "aba" — 6 in total.',
      },
    ],
  },
  structure: {
    pretest: [
      {
        id: 'struct-pre-1',
        prompt: 'In the formal 5-tuple M = (Q, Σ, δ, q₀, F), what is q₀?',
        options: [
          'A set of initial states',
          'A single designated start state in Q',
          'The set of accepting states',
          'The empty string',
        ],
        correctIndex: 1,
        explanation:
          'In a DFA/NFA, q₀ is a single element of Q (q₀ ∈ Q), even though informal notes sometimes miswrite it as {q₀}.',
      },
      {
        id: 'struct-pre-2',
        prompt: 'Which symbol marks the start state in a standard transition table?',
        options: ['*', '→', 'ε', '∅'],
        correctIndex: 1,
        explanation:
          'An arrow (→) marks the start state row, while an asterisk (*) marks accepting (final) state rows.',
      },
    ],
    posttest: [
      {
        id: 'struct-post-1',
        prompt:
          'If a complete DFA M accepts language L, how do you obtain a DFA for its complement L̄?',
        options: [
          'Reverse all transition arrows',
          'Replace F with Q \\ F (flip final and non-final states)',
          'Change q₀ to an accepting state',
          'Add ε-transitions from F to q₀',
        ],
        correctIndex: 1,
        explanation:
          'Because a complete DFA has exactly one deterministic path for every string w ∈ Σ*, complementing F to Q \\ F accepts exactly the strings rejected by M.',
      },
      {
        id: 'struct-post-2',
        prompt: 'In an instantaneous description (q₁, 011) ⊢ (q₂, 11), what just happened?',
        options: [
          'The automaton read 1 and moved from q₁ to q₂',
          'The automaton read 0 and moved from q₁ to q₂',
          'The automaton halted and accepted',
          'The automaton took an ε-transition',
        ],
        correctIndex: 1,
        explanation:
          'The leftmost remaining symbol "0" was consumed, moving the machine from state q₁ to q₂ with remaining suffix "11".',
      },
    ],
  },
  complexity: {
    pretest: [
      {
        id: 'comp-pre-1',
        prompt: 'What is the time complexity of running a DFA on an input string of length n?',
        options: ['O(1)', 'O(n)', 'O(n · |Q|²)', 'O(2^n)'],
        correctIndex: 1,
        explanation:
          'A DFA performs one table lookup per input symbol, so processing a string of length n takes O(n) time.',
      },
      {
        id: 'comp-pre-2',
        prompt:
          'An NFA has n + 1 states for recognizing "the n-th symbol from the end is 1". Roughly how many states can an equivalent DFA require?',
        options: ['n + 1', '2n', 'n²', '2^n'],
        correctIndex: 3,
        explanation:
          'Any DFA recognizing this language must remember the last n bits seen so far, requiring at least 2^n states.',
      },
    ],
    posttest: [
      {
        id: 'comp-post-1',
        prompt:
          'Why is simulating an NFA directly on input of length n typically O(n · |Q|²) rather than O(n)?',
        options: [
          'Because an NFA rewinds the input tape',
          'Because up to |Q| active states can each branch to up to |Q| next states at every symbol',
          'Because the NFA must run subset construction first',
          'Because ε-transitions double the input length',
        ],
        correctIndex: 1,
        explanation:
          'Tracking the set of active states S ⊆ Q at each of the n symbols can inspect up to |Q| × |Q| transitions per step.',
      },
      {
        id: 'comp-post-2',
        prompt:
          'For n = 5 in the "n-th symbol from the end is 1" language, what are the NFA and subset-DFA state counts?',
        options: [
          '5 NFA states, 10 DFA states',
          '6 NFA states, 32 DFA states',
          '5 NFA states, 32 DFA states',
          '6 NFA states, 64 DFA states',
        ],
        correctIndex: 1,
        explanation:
          'The NFA has n + 1 = 6 states (q₀..q₅), while the equivalent DFA requires 2⁵ = 32 states.',
      },
    ],
  },
  dfa: {
    pretest: [
      {
        id: 'dfa-pre-1',
        prompt: 'What is the codomain of the DFA transition function δ: Q × Σ → ?',
        options: ['2^Q', 'Q', 'Q × Σ', 'F'],
        correctIndex: 1,
        explanation:
          'A DFA transition function maps each (state, symbol) pair to a single state in Q.',
      },
      {
        id: 'dfa-pre-2',
        prompt: 'When does a DFA accept an input string w?',
        options: [
          'Whenever it visits an accepting state at least once during the scan',
          'When it ends in a state belonging to F after reading the entire string w',
          'When all states in Q are visited',
          'Whenever w starts with an accepting symbol',
        ],
        correctIndex: 1,
        explanation:
          'Acceptance depends strictly on the state reached after reading the LAST symbol of w: δ*(q₀, w) ∈ F.',
      },
    ],
    posttest: [
      {
        id: 'dfa-post-1',
        prompt: 'What is the role of a dead (trap) state T in a DFA?',
        options: [
          'It accepts empty strings only',
          'Once entered, all transitions loop back to T so the string can never be accepted',
          'It resets the DFA back to q₀',
          'It converts the DFA into an NFA',
        ],
        correctIndex: 1,
        explanation:
          'A non-final trap state T with self-loops on every symbol in Σ captures prefixes that permanently violate the language condition.',
      },
      {
        id: 'dfa-post-2',
        prompt: 'Can a valid DFA ever contain an ε-transition?',
        options: [
          'Yes, from q₀ only',
          'Yes, if it leads to a final state',
          'No; ε-transitions are forbidden in DFAs',
          'Only when Σ is empty',
        ],
        correctIndex: 2,
        explanation:
          'By definition, a DFA must consume one symbol from Σ per transition; ε-transitions exist only in ε-NFAs.',
      },
    ],
  },
  nfa: {
    pretest: [
      {
        id: 'nfa-pre-1',
        prompt: 'In an NFA, δ(q, a) returns:',
        options: [
          'A single state in Q',
          'A subset of Q (an element of 2^Q)',
          'A boolean value',
          'An input symbol',
        ],
        correctIndex: 1,
        explanation:
          'NFA transitions map (Q × Σ) to 2^Q, allowing 0, 1, or multiple next states.',
      },
      {
        id: 'nfa-pre-2',
        prompt: 'When does an NFA accept a string w?',
        options: [
          'Only if ALL computation branches end in F',
          'If AT LEAST ONE computation branch ends in F after reading w',
          'If no branch enters ∅',
          'If the majority of branches accept',
        ],
        correctIndex: 1,
        explanation:
          'Nondeterministic acceptance is existential: one accepting path suffices even if other paths reject or die.',
      },
    ],
    posttest: [
      {
        id: 'nfa-post-1',
        prompt: 'Do DFAs and NFAs recognize the same class of languages?',
        options: [
          'No, NFAs recognize strictly more languages',
          'Yes, both recognize exactly the Regular Languages',
          'Only when |Σ| = 1',
          'NFAs recognize Context-Free Languages',
        ],
        correctIndex: 1,
        explanation:
          'Every NFA can be converted into an equivalent DFA via subset construction, so their expressive power is identical (Regular Languages).',
      },
      {
        id: 'nfa-post-2',
        prompt: 'What happens to a branch when δ(q, a) = ∅ in an NFA?',
        options: [
          'The entire NFA immediately rejects',
          'That single branch terminates, while other active branches continue',
          'The NFA skips symbol a',
          'The branch jumps back to q₀',
        ],
        correctIndex: 1,
        explanation:
          'An empty transition set simply kills that branch; other parallel branches may still reach an accepting state.',
      },
    ],
  },
  epsilon: {
    pretest: [
      {
        id: 'eps-pre-1',
        prompt: 'What does ε-closure(q) represent?',
        options: [
          'Only states reachable from q in exactly one ε step',
          'State q together with all states reachable from q using zero or more ε-transitions',
          'All accepting states of the machine',
          'States with no outgoing transitions',
        ],
        correctIndex: 1,
        explanation:
          'ε-closure(q) always includes q itself (0 steps) plus every state reachable along paths of ε-edges.',
      },
      {
        id: 'eps-pre-2',
        prompt: 'Should ε be included in the input alphabet Σ of an ε-NFA?',
        options: [
          'Yes, always',
          'Only if ε is accepted',
          'No; ε is a transition label only and never a symbol of Σ',
          'Yes, when |Q| > 2',
        ],
        correctIndex: 2,
        explanation:
          'The alphabet Σ contains external input symbols; ε denotes an internal spontaneous transition without consuming input.',
      },
    ],
    posttest: [
      {
        id: 'eps-post-1',
        prompt: 'In an ε-NFA, when is ε-closure applied during simulation?',
        options: [
          'Only at the end of the string',
          'At start (on q₀) and after every symbol transition δ(S, a)',
          'Only when δ(S, a) is empty',
          'Never during simulation; only in conversion',
        ],
        correctIndex: 1,
        explanation:
          'The active state set begins as ε-closure({q₀}) and updates at each symbol a to ε-closure(δ(S, a)).',
      },
      {
        id: 'eps-post-2',
        prompt: 'Does q always belong to ε-closure({q})?',
        options: [
          'Only if q has a self-loop on ε',
          'Yes, always (zero ε-transitions)',
          'Only if q is a start state',
          'No, unless q is final',
        ],
        correctIndex: 1,
        explanation:
          'Zero ε-transitions keep you at q, so q ∈ ε-closure({q}) holds unconditionally for every state q.',
      },
    ],
  },
  'text-search': {
    pretest: [
      {
        id: 'ts-pre-1',
        prompt:
          'In a text-search DFA for a pattern P of length m, what does being in state q_k mean?',
        options: [
          'k characters of the text have been read',
          'The longest prefix of P that is a suffix of the text read so far has length k',
          'The pattern P has appeared k times',
          'k mismatches occurred',
        ],
        correctIndex: 1,
        explanation:
          'State q_k tracks the longest prefix P[0..k-1] matching the suffix of the scanned text.',
      },
      {
        id: 'ts-pre-2',
        prompt: 'How many states does the pattern DFA for P of length m require?',
        options: ['m', 'm + 1', '2^m', 'm²'],
        correctIndex: 1,
        explanation:
          'It needs m + 1 states (q₀ through q_m) corresponding to matched prefix lengths 0..m.',
      },
    ],
    posttest: [
      {
        id: 'ts-post-1',
        prompt:
          'How does the text-search DFA detect overlapping occurrences (e.g. "aba" in "ababa")?',
        options: [
          'By resetting from q_m back to q₀ on every character',
          'By transitioning from q_m to the longest proper prefix of P that matches a suffix',
          'By scanning the text twice',
          'It cannot detect overlapping matches',
        ],
        correctIndex: 1,
        explanation:
          'When at q₃ ("aba") and reading "b", "abab" has longest pattern prefix suffix "ab" (length 2), so δ(q₃, b) = q₂ instead of q₀.',
      },
      {
        id: 'ts-post-2',
        prompt: 'Once built, what is the scan time for a text of length n using the DFA?',
        options: ['O(n · m)', 'O(n)', 'O(m²)', 'O(2^n)'],
        correctIndex: 1,
        explanation:
          'Each text character triggers exactly one O(1) DFA transition, yielding O(n) scan time regardless of pattern length.',
      },
    ],
  },
  'nfa-to-dfa': {
    pretest: [
      {
        id: 'n2d-pre-1',
        prompt: 'What is the start state of the DFA produced by subset construction from an ε-NFA?',
        options: ['{q₀}', 'ε-closure({q₀})', 'F', '∅'],
        correctIndex: 1,
        explanation:
          'Before reading any input symbol, the ε-NFA can already be in any state of ε-closure({q₀}), so that subset becomes the DFA start state.',
      },
      {
        id: 'n2d-pre-2',
        prompt: 'Which subset states become accepting (final) states in the converted DFA?',
        options: [
          'Subsets where ALL states belong to F_NFA',
          'Subsets containing AT LEAST ONE state from F_NFA',
          'Only {q_f}',
          'Subsets of size 1',
        ],
        correctIndex: 1,
        explanation:
          'Because an NFA accepts if any branch reaches F_NFA, any subset S with S ∩ F_NFA ≠ ∅ is accepting in the DFA.',
      },
    ],
    posttest: [
      {
        id: 'n2d-post-1',
        prompt: 'In an NFA with 4 states, what is the theoretical maximum number of subsets?',
        options: ['4', '8', '16', '24'],
        correctIndex: 2,
        explanation:
          'The power set 2^Q has 2⁴ = 16 subsets (including ∅), though often fewer are reachable from the start state.',
      },
      {
        id: 'n2d-post-2',
        prompt:
          'During subset construction on an ε-NFA, how is the DFA transition δ_D(S, a) computed?',
        options: [
          'δ_N(S, a) without closure',
          'ε-closure(⋃_{q ∈ S} δ_N(q, a))',
          'δ_N(ε-closure(S), a) only',
          'S ∩ δ_N(S, a)',
        ],
        correctIndex: 1,
        explanation:
          'Take the union of all a-moves from states in S, then close under ε-transitions.',
      },
    ],
  },
  minimize: {
    pretest: [
      {
        id: 'min-pre-1',
        prompt: 'In partition refinement, what is the initial partition Π₀?',
        options: [
          'Every state in its own singleton group',
          'Two groups: accepting states F and non-accepting states Q \\ F',
          'Start state vs all other states',
          'Reachable vs unreachable states',
        ],
        correctIndex: 1,
        explanation:
          '0-equivalence distinguishes states on the empty string ε, splitting Q into F and Q \\ F.',
      },
      {
        id: 'min-pre-2',
        prompt: 'Should unreachable states be kept before minimizing a DFA?',
        options: [
          'Yes, they must be kept',
          'No; unreachable states never affect L(M) and are removed first',
          'Only if they are final',
          'Only in table-filling method',
        ],
        correctIndex: 1,
        explanation:
          'States unreachable from q₀ can never be entered on any input, so removing them preserves L(M).',
      },
    ],
    posttest: [
      {
        id: 'min-post-1',
        prompt: 'In the Myhill-Nerode table-filling method, which pairs are equivalent and merged?',
        options: [
          'Pairs marked in round 0',
          'Pairs marked in the final round',
          'Pairs that remain UNMARKED when no more pairs can be marked',
          'Only pairs containing q₀',
        ],
        correctIndex: 2,
        explanation:
          'Unmarked pairs have no distinguishing string w ∈ Σ*, so they belong to the same equivalence class and merge.',
      },
      {
        id: 'min-post-2',
        prompt: 'When does partition refinement terminate?',
        options: [
          'After |Σ| rounds',
          'When Π_{k+1} = Π_k (no group splits further)',
          'When every group has size 1',
          'After 2 rounds',
        ],
        correctIndex: 1,
        explanation:
          'Once a round produces no new splits, every group is k-equivalent for all k and forms the minimal DFA states.',
      },
    ],
  },
};
