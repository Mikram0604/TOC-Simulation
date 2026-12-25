import type { QuestionBankGroup } from '@/shared/types';
import { runTuringMachine, TM_PRESETS } from '../engine/turingMachine';

// Derive the table and the entire ID trace from the same rules as the lab.
function workedTrace(presetId: string, input: string) {
  const machine = TM_PRESETS.find((preset) => preset.id === presetId)!;
  const { steps } = runTuringMachine(machine, input);
  const rows = machine.transitions.map(({ fromState, readSymbol, nextState, writeSymbol, move }) =>
    `  ${fromState}    ${readSymbol}    ${nextState}    ${writeSymbol}    ${move}`,
  );
  return [
    'State Read Next Write Move', ...rows,
    'Missing rule outside F → reject.',
    '',
    `Trace for ${input || 'ε'} (${steps.length - 1} moves)`,
    steps.map((step) => step.instantaneousDescription).join(' ⊢ '),
  ].join('\n');
}

export const EXP1_QUESTION_BANK: QuestionBankGroup[] = [
  {
    id: 'm5-qb-tm-construction',
    heading: 'Turing Machine Construction',
    description:
      'Questions adapted from Module 5 notes, followed by practice problems. Exam sessions are those listed in the notes.',
    questions: [
      {
        id: 'qb-q1a-0n1n',
        questionNumber: 'Q-1(a)',
        title: 'Define Turing Machine and design a TM for L = { 0ⁿ1ⁿ | n ≥ 1 } (verify 0011)',
        marks: '10 Marks',
        examSessions: ['June/July 2026', 'Dec/Jan 25-26', 'June/July 2025'],
        questionStatement:
          'Define Turing Machine (TM). Design a TM for the language L = { 0ⁿ1ⁿ | n ≥ 1 }. Show that the string 0011 is accepted.',
        solutionSteps: [
          'Formal Definition: A Turing Machine is a 7-tuple M = (Q, Σ, Γ, δ, q₀, B, F) with a finite control, a read/write head moving Left (L), Right (R), or Stay (S), and an infinite tape.',
          'Strategy for L = {0ⁿ1ⁿ | n ≥ 1}: On each pass, replace the leftmost unmarked 0 with X (state q₀ → q₁), scan right over 0s and Ys to locate the first unmarked 1, replace it with Y (q₁ → q₂), and rewind left until reaching X (q₂ → q₀).',
          'Final Verification: When q₀ reads Y instead of 0, all 0s are matched; transition to q₃ and scan right across Ys until blank B, then enter accepting state qf.',
          'Since the machine enters accepting state qf on blank B after processing all paired symbols, the string 0011 is accepted.',
        ],
        formalSolution:
          'M = (Q, Σ, Γ, δ, q₀, B, F)\n' +
          'Q = { q₀, q₁, q₂, q₃, qf },   Σ = { 0, 1 },   Γ = { 0, 1, X, Y, B },   F = { qf }',
        diagramOrTable: workedTrace('tm-0n1n', '0011'),
        finalAnswer: '0011 reaches accepting state qf ∈ F and is ACCEPTED by the Turing Machine.',
        launchConfig: { presetId: 'tm-0n1n', input: '0011', autoPlay: true },
      },
      {
        id: 'qb-q2b-0n1n2n',
        questionNumber: 'Q-2(b)',
        title: 'Design a TM for L = { 0ⁿ1ⁿ2ⁿ | n ≥ 1 } (verify 000111222)',
        marks: '10 Marks',
        examSessions: ['June/July 2026'],
        questionStatement:
          'Design a TM for the language L = { 0ⁿ1ⁿ2ⁿ | n ≥ 1 }. Show that the string 000111222 is accepted.',
        solutionSteps: [
          'Define M = ({q₀, q₁, q₂, q₃, q₄, qf}, {0, 1, 2}, {0, 1, 2, X, Y, Z, B}, δ, q₀, B, {qf}).',
          'In each pass: q₀ converts one 0 → X and enters q₁; q₁ skips remaining 0s and Ys, converts the first unmarked 1 → Y, and enters q₂.',
          'q₂ skips remaining 1s and Zs, converts the first unmarked 2 → Z, and enters q₃ to rewind left back to X (then steps right into q₀).',
          'When q₀ encounters Y, all 0s have been paired; q₄ scans past all remaining Ys and Zs and transitions to qf upon reaching blank B.',
        ],
        formalSolution:
          'δ(q₀,0)=(q₁,X,R)   δ(q₀,Y)=(q₄,Y,R)\n' +
          'δ(q₁,0)=(q₁,0,R)   δ(q₁,Y)=(q₁,Y,R)   δ(q₁,1)=(q₂,Y,R)\n' +
          'δ(q₂,1)=(q₂,1,R)   δ(q₂,Z)=(q₂,Z,R)   δ(q₂,2)=(q₃,Z,L)\n' +
          'δ(q₃,Z/1/Y/0)=(q₃,Z/1/Y/0,L)   δ(q₃,X)=(q₀,X,R)\n' +
          'δ(q₄,Y)=(q₄,Y,R)   δ(q₄,Z)=(q₄,Z,R)   δ(q₄,B)=(qf,B,S)',
        diagramOrTable: workedTrace('tm-0n1n2n', '000111222'),
        finalAnswer: '000111222 halts in accepting state qf ∈ F and is ACCEPTED.',
        launchConfig: { presetId: 'tm-0n1n2n', input: '000111222', autoPlay: true },
      },
      {
        id: 'qb-q3a-basic-anbn',
        questionNumber: 'Q-3(a)',
        title: 'Working of Basic Turing Machine with diagram & L = { aⁿbⁿ | n ≥ 1 }',
        marks: '6–10 Marks',
        examSessions: ['Dec/Jan 25-26', 'June/July 25', 'Dec/Jan 24-25'],
        questionStatement:
          'With a neat diagram, explain the working of basic Turing machine. Use the worked example L = { aⁿbⁿ | n ≥ 1 } to trace aabb.',
        solutionSteps: [
          'A basic Turing Machine consists of a Finite Control unit connected to a Read/Write (R/W) head moving over an infinite tape divided into cells.',
          'Each move δ(q, X) = (p, Y, D) reads X at the current cell, writes Y, transitions to state p, and shifts the head Left (L), Right (R), or Stay (S).',
          'For L = {aⁿbⁿ | n ≥ 1}, replace each leftmost a → X (q₀ → q₁), find the first b → Y (q₁ → q₂), rewind to X (q₂ → q₀), and verify only Ys remain before B (q₃ → qf).',
        ],
        formalSolution:
          '… | B | a | a | b | b | B | …\n' +
          '        ↑\n' +
          '     R/W head\n' +
          '        ↕\n' +
          '  Finite control (Q, δ)\n' +
          '     ↙         ↘\n' +
          '  Accept      Reject',
        diagramOrTable: workedTrace('tm-anbn', 'aabb'),
        finalAnswer: 'Basic TM model explained with block diagram and aabb is ACCEPTED in qf.',
        launchConfig: { presetId: 'tm-anbn', input: 'aabb', autoPlay: true },
      },
      {
        id: 'qb-q3b-anbncn',
        questionNumber: 'Q-3(b)',
        title: 'Design a TM for L = { aⁿbⁿcⁿ | n ≥ 1 } and trace moves for aabbcc',
        marks: '10–12 Marks',
        examSessions: ['Dec 2025/Jan 2026', 'June/July 2025'],
        questionStatement:
          'Design a Turing machine to accept the language L = { aⁿbⁿcⁿ | n ≥ 1 }. Draw the transition diagram & show the moves made by TM for the string aabbcc.',
        solutionSteps: [
          'Define M = ({q₀, q₁, q₂, q₃, q₄, qf}, {a, b, c}, {a, b, c, X, Y, Z, B}, δ, q₀, B, {qf}).',
          'Pass 1 marks the first a → X, first b → Y, and first c → Z, then rewinds in q₃ until X to start Pass 2.',
          'Pass 2 marks the second a → X, second b → Y, and second c → Z, returning to X.',
          'q₀ now reads Y, enters q₄ to verify all remaining symbols are Ys followed by Zs, and on blank B enters qf.',
        ],
        diagramOrTable: workedTrace('tm-anbncn', 'aabbcc'),
        finalAnswer: 'qf is reached; therefore aabbcc is ACCEPTED by the Turing Machine.',
        launchConfig: { presetId: 'tm-anbncn', input: 'aabbcc', autoPlay: true },
      },
      {
        id: 'qb-anbncn-ge0',
        questionNumber: 'Practice',
        title: 'Design a TM for L = { aⁿbⁿcⁿ | n ≥ 0 } (including empty string ε)',
        questionStatement:
          'Design a Turing machine to accept the language L = { aⁿbⁿcⁿ | n ≥ 0 }.',
        solutionSteps: [
          'Start from the standard {aⁿbⁿcⁿ | n ≥ 1} machine.',
          'Add one transition from the start state on blank B: δ(q₀, B) = (qf, B, S) so that empty input ε (n = 0) is immediately accepted.',
          'For n ≥ 1, execution follows the X/Y/Z marking sweeps and rejects mismatched strings such as aabbc.',
        ],
        formalSolution:
          'Additional rule for n = 0:\n' +
          'δ(q₀, B) = (qf, B, S)\n' +
          'All other rules match L = { aⁿbⁿcⁿ | n ≥ 1 }.',
        diagramOrTable: workedTrace('tm-anbncn-ge0', ''),
        finalAnswer: 'Accepts ε (n = 0) and every balanced aⁿbⁿcⁿ (n ≥ 1); rejects unbalanced strings.',
        launchConfig: { presetId: 'tm-anbncn-ge0', input: '', autoPlay: true },
      },
      {
        id: 'qb-palindrome-ab',
        questionNumber: 'Practice',
        title: 'Design a TM for Palindromes over { a, b }',
        questionStatement:
          'Design a Turing machine to accept palindromes over the alphabet Σ = { a, b }.',
        solutionSteps: [
          'In q₀, if the tape is blank B (empty string or all outer pairs erased), transition directly to qf (Accept).',
          'Otherwise read the leftmost symbol (a or b), overwrite it with B, remember it in state q₁ (saw a) or q₂ (saw b), and scan right to the trailing blank B.',
          'Step left one cell into q₃ (expecting a or B) or q₄ (expecting b or B). On B, the erased symbol was the center, so accept. On the expected symbol, erase it and rewind in q₅ to repeat. Reject on the opposite symbol.',
        ],
        diagramOrTable: workedTrace('tm-palindrome', 'ababa'),
        finalAnswer: 'Accepts ε, single symbols a/b, and all even/odd palindromes such as abba and ababa.',
        launchConfig: { presetId: 'tm-palindrome', input: 'ababa', autoPlay: true },
      },
      {
        id: 'qb-contains-001',
        questionNumber: 'Practice',
        title: 'Design a TM for strings over { 0, 1 } containing substring 001',
        questionStatement:
          'Design a Turing machine that accepts all strings over { 0, 1 } containing the substring 001.',
        solutionSteps: [
          'Use q₀ (no trailing 0 matched), q₁ (one 0 matched), q₂ (two consecutive 0s matched), and qf (001 observed).',
          'Stay in q₀ on 1; advance q₀ → q₁ → q₂ on consecutive 0s; if q₁ reads 1, reset back to q₀.',
          'In q₂, reading 0 keeps the last two symbols as 00 (stay in q₂), while reading 1 completes 001 and enters qf.',
        ],
        diagramOrTable: workedTrace('tm-contains-001', '10010'),
        finalAnswer: 'Accepts 10010 upon scanning 001; rejects 0101 on reaching blank B.',
        launchConfig: { presetId: 'tm-contains-001', input: '10010', autoPlay: true },
      },
    ],
  },
];

export const EXP2_QUESTION_BANK: QuestionBankGroup[] = [
  {
    id: 'm5-qb-extensions',
    heading: 'Extensions of Turing Machines & LBA',
    description:
      'Prescribed university questions covering Multitape TMs, Non-Deterministic TMs, and Linear Bounded Automata (Hopcroft Section 8.4).',
    questions: [
      {
        id: 'qb-q1bi-multitape',
        questionNumber: 'Q-1(b)(i)',
        title: 'Explain Multitape Turing Machine (components, move & equivalence)',
        marks: '5 Marks',
        examSessions: ['June/July 2025', 'Dec/Jan 24-25', 'June/July 24', 'June/July 23'],
        questionStatement:
          'Explain Multitape Turing Machine with neat diagram and explain its equivalence to a single-tape Turing machine.',
        solutionSteps: [
          'Definition: A multitape TM consists of a Finite Control and k infinite tapes, each with its own independent Read/Write head. Input w starts on Tape 1 while Tapes 2…k contain blanks B.',
          'Single Move: δ(q, X₁, …, Xₖ) = (p, (Y₁, D₁), …, (Yₖ, Dₖ)) reads k symbols simultaneously, transitions to p, writes Yᵢ on tape i, and moves each head i independently.',
          'Equivalence: A 1-tape TM can simulate a k-tape TM using 2k tracks (symbol track + head-marker track for each tape), recognizing the exact same class of Recursively Enumerable languages (while k-tape TMs often improve speed, e.g., O(n) vs O(n²) for 0ⁿ1ⁿ).',
        ],
        diagramOrTable:
          'Tape 1   B 0 0 1 1 B\n' +
          '               ↑ Head 1\n' +
          'Tape 2   B 0 0 B B B\n' +
          '               ↑ Head 2\n' +
          '               ↕\n' +
          '        Finite control',
        finalAnswer: 'Multitape TMs are computationally equivalent to basic 1-tape TMs (same RE language power).',
        launchConfig: { mode: 'multitape', input: '000111', autoPlay: true },
      },
      {
        id: 'qb-q1bii-ntm',
        questionNumber: 'Q-1(b)(ii)',
        title: 'Explain Non-Deterministic Turing Machine (7-tuple & DTM equivalence)',
        marks: '5 Marks',
        examSessions: ['June/July 2025', 'Dec/Jan 24-25', 'June/July 24', 'June/July 23'],
        questionStatement:
          'Explain Non-deterministic Turing Machine with formal definition, acceptance rule, and equivalence to a deterministic TM.',
        solutionSteps: [
          '7-Tuple Definition: M = (Q, Σ, Γ, δ, q₀, B, F) where δ(q, X) = {(p₁, Y₁, D₁), (p₂, Y₂, D₂), …} returns a finite set of possible next moves.',
          'Acceptance Rule: Input w is accepted if at least one branch in the computation tree reaches an accepting state qf ∈ F.',
          'Equivalence to DTM: A multitape DTM simulates an NTM by traversing its computation tree level-by-level via Breadth-First Search (BFS), ensuring an accepting branch is always found without getting trapped in infinite branches.',
        ],
        finalAnswer: 'NTMs and DTMs recognize the exact same class of Recursively Enumerable languages.',
        launchConfig: { mode: 'ntm', input: 'aababa', autoPlay: true },
      },
      {
        id: 'qb-q5ii-lba',
        questionNumber: 'Q-5(ii)',
        title: 'Write a short note on Linear Bounded Automata (LBA)',
        marks: '5 Marks',
        examSessions: ['June/July 25 Makeup', 'June/July 25'],
        questionStatement:
          'Write a short note on Linear Bounded Automata (LBA).',
        solutionSteps: [
          'Definition: A restricted Non-Deterministic TM M = (Q, Σ, Γ, δ, q₀, ¢, $, F) whose tape is finite and bounded between left end marker ¢ and right end marker $ (total n + 2 cells for input length n).',
          'Language Class: LBAs recognize Context-Sensitive Languages (Chomsky Type-1), sitting strictly between Pushdown Automata (PDAs) and unrestricted TMs.',
          'Decidability: Unlike general TMs, the halting and membership problems for LBAs are decidable because the bounded tape permits at most |Q| · |Γ|^(n+2) · (n + 2) distinct configurations.',
        ],
        finalAnswer: 'LBA recognizes Context-Sensitive Languages on a bounded [¢w$] tape with decidable membership and halting.',
        launchConfig: { mode: 'lba', input: 'aabbcc', autoPlay: true },
      },
    ],
  },
];

export const EXP3_QUESTION_BANK: QuestionBankGroup[] = [
  {
    id: 'm5-qb-undecidability',
    heading: 'Undecidability, RE Languages & Halting Problem',
    description:
      'Prescribed university questions covering Recursively Enumerable languages, the Halting Problem, and Undecidability (Hopcroft Sections 9.1–9.2).',
    questions: [
      {
        id: 'qb-q2ai-re-lang',
        questionNumber: 'Q-2(a)(i)',
        title: 'Explain Recursively Enumerable (RE) Languages',
        marks: '5 Marks',
        examSessions: ['June/July 26', 'June/July 25', 'Dec/Jan 24-25'],
        questionStatement:
          'Explain Recursively Enumerable language.',
        solutionSteps: [
          'A language L is Recursively Enumerable (RE) if a Turing machine M accepts exactly the strings in L.',
          'For strings w ∉ L, M may either halt and reject OR run forever in an infinite loop.',
          'Hence RE languages are also called semi-decidable or Turing-recognizable languages. Every Recursive (decidable) language is RE, but the converse is false.',
        ],
        finalAnswer:
          'L is RE iff some TM halts and accepts all w ∈ L (and may reject or loop for w ∉ L).',
        launchConfig: { mode: 'halting' },
      },
      {
        id: 'qb-q2aii-halting',
        questionNumber: 'Q-2(a)(ii)',
        title: 'Explain the Halting Problem in Turing Machines (Proof by Contradiction)',
        marks: '5 Marks',
        examSessions: ['June/July 26', 'June/July 25', 'Dec/Jan 24-25'],
        questionStatement:
          'Explain Halting Problem in TM and prove that it is undecidable.',
        solutionSteps: [
          'Problem Statement: Given a program (TM) P and an input I, decide in advance whether P eventually halts or runs forever on I.',
          'Assumption: Suppose a halting decider HM(P, I) exists that always halts and outputs YES if P halts on I, and NO if P loops forever.',
          'Inverted Machine Construction: Define IM(P) to run HM(P, P) and do the opposite—if HM(P, P) = YES then IM loops forever; if HM(P, P) = NO then IM halts.',
          'Contradiction: Run IM on itself, i.e., IM(IM). If HM(IM, IM) = YES, IM loops forever; if HM(IM, IM) = NO, IM halts. Either case contradicts HM.',
        ],
        diagramOrTable:
          'HM(P, I) --[YES: P halts on I] / [NO: P loops on I]\n' +
          'IM(P):\n' +
          '  if HM(P, P) == YES  -->  Loop Forever\n' +
          '  if HM(P, P) == NO   -->  Halt Immediately\n' +
          'Feed P = IM  ==>  Contradiction!',
        finalAnswer:
          'No algorithm HM(P, I) can exist; the Halting Problem is RE (semi-decidable) but undecidable.',
        launchConfig: { mode: 'halting' },
      },
      {
        id: 'qb-q6ii-undecidability',
        questionNumber: 'Q-6(ii)',
        title: 'Explain the Undecidability Problem & Relationship Between Recursive and RE',
        examSessions: ['June/Jul 25'],
        questionStatement:
          'Explain Undecidability problem.',
        solutionSteps: [
          'Undecidable problems are decision problems for which no algorithm (Turing Machine) can be constructed that answers every instance correctly in finite time.',
          'Relationship: Every decidable (recursive) language is semi-decidable (RE), because a decider always halts; however, an RE language need not be decidable (e.g., HALT and L_u).',
        ],
        finalAnswer:
          'Decidable (Recursive) ⊂ Semi-Decidable (RE).',
        launchConfig: { mode: 'halting' },
      },
    ],
  },
  {
    id: 'm5-qb-pcp',
    heading: 'Post Correspondence Problem (PCP)',
    description:
      'Q-5(i) and six domino examples from the course notes. Choose Play in Simulator to follow a sequence.',
    questions: [
      {
        id: 'qb-q5i-pcp-note',
        questionNumber: 'Q-5(i)',
        title: 'Write a short note on Post Correspondence Problem (PCP)',
        marks: '5 Marks',
        examSessions: ['June/July 25 Makeup', 'June/July 25'],
        questionStatement:
          'Write a short note on Post Correspondence Problem (PCP).',
        solutionSteps: [
          'Introduced by Emil Post in 1946 as an undecidable combinatorial decision problem.',
          'Given two finite lists of strings A = (w₁, w₂, …, wₖ) and B = (x₁, x₂, …, xₖ) over alphabet Σ, find a non-empty sequence of indices i₁, i₂, …, iₘ (m ≥ 1) such that w_{i₁}w_{i₂}…w_{iₘ} = x_{i₁}x_{i₂}…x_{iₘ}.',
          'Significance: No general Turing Machine can decide whether an arbitrary pair of lists (A, B) has a solution, making PCP widely used in undecidability reductions.',
        ],
        finalAnswer:
          'PCP asks for a non-empty matching concatenation sequence across lists A and B and is undecidable in general.',
      },
      {
        id: 'qb-pcp-ex1',
        questionNumber: 'PCP-1',
        title: 'Solve PCP for A = { aa, bb, abb } and B = { aab, ba, b }',
        questionStatement:
          'Find a PCP solution for lists A = (aa, bb, abb) and B = (aab, ba, b).',
        solutionSteps: [
          'Domino 1: (aa / aab) — top "aa", bottom "aab" (bottom ahead by "b").',
          'Domino 2: (bb / ba) — top "aabb", bottom "aabba" (bottom ahead by "a").',
          'Domino 1: (aa / aab) — top "aabbaa", bottom "aabbaaab" (bottom ahead by "ab").',
          'Domino 3: (abb / b) — Top = aa + bb + aa + abb = "aabbaaabb"; Bottom = aab + ba + aab + b = "aabbaaabb".',
        ],
        diagramOrTable:
          'Sequence: 1, 2, 1, 3\n' +
          'Top A:    aa | bb | aa  | abb   = aabbaaabb\n' +
          'Bottom B: aab| ba | aab | b     = aabbaaabb',
        finalAnswer: 'Has a solution: sequence (1, 2, 1, 3) producing "aabbaaabb".',
        launchConfig: { mode: 'pcp', presetId: 'pcp-notes-ex1', sequence: [1, 2, 1, 3], autoPlay: true },
      },
      {
        id: 'qb-pcp-q1',
        questionNumber: 'PCP-2',
        title: 'Does the PCP A = { 1, 10111, 10 }, B = { 111, 10, 0 } have a solution?',
        questionStatement:
          'Does the given PCP have a solution? A = { 1, 10111, 10 }, B = { 111, 10, 0 }.',
        solutionSteps: [
          'Start with Domino 2: (10111 / 10) — top "10111", bottom "10" (top ahead by "111").',
          'Append Domino 1: (1 / 111) — top "101111", bottom "10111" (top ahead by "1").',
          'Append Domino 1: (1 / 111) — top "1011111", bottom "10111111" (bottom ahead by "1").',
          'Append Domino 3: (10 / 0) — Top = 10111 + 1 + 1 + 10 = "101111110"; Bottom = 10 + 111 + 111 + 0 = "101111110".',
        ],
        diagramOrTable:
          'Sequence: 2, 1, 1, 3\n' +
          'Top A:    10111 | 1   | 1   | 10 = 101111110\n' +
          'Bottom B: 10    | 111 | 111 | 0  = 101111110',
        finalAnswer: 'Yes, solution sequence is (2, 1, 1, 3) yielding "101111110".',
        launchConfig: { mode: 'pcp', presetId: 'pcp-notes-q1', sequence: [2, 1, 1, 3], autoPlay: true },
      },
      {
        id: 'qb-pcp-q2',
        questionNumber: 'PCP-3',
        title: 'Solve PCP for A = { abb, aa, aaa } and B = { bba, aaa, aa }',
        questionStatement:
          'Find a PCP solution for A = { abb, aa, aaa } and B = { bba, aaa, aa }.',
        solutionSteps: [
          'Domino 1 starts with "a" vs "b", so start with Domino 2: (aa / aaa) — bottom is ahead by "a".',
          'Append Domino 1: (abb / bba) — top = "aaabb", bottom = "aaabba" (bottom ahead by "a").',
          'Append Domino 3: (aaa / aa) — Top = aa + abb + aaa = "aaabbaaa"; Bottom = aaa + bba + aa = "aaabbaaa".',
        ],
        diagramOrTable:
          'Sequence: 2, 1, 3\n' +
          'Top A:    aa  | abb | aaa = aaabbaaa\n' +
          'Bottom B: aaa | bba | aa  = aaabbaaa',
        finalAnswer: 'Has a solution: sequence (2, 1, 3) producing "aaabbaaa".',
        launchConfig: { mode: 'pcp', presetId: 'pcp-notes-q2', sequence: [2, 1, 3], autoPlay: true },
      },
      {
        id: 'qb-pcp-q3',
        questionNumber: 'PCP-4',
        title: 'Solve PCP for A = { b, a, ca, ac } and B = { ca, ab, a, c }',
        questionStatement:
          'Find a PCP solution for A = { b, a, ca, ac } and B = { ca, ab, a, c }.',
        solutionSteps: [
          'Only Domino 2 has matching first character ("a" vs "ab") — select Domino 2 first (bottom ahead by "b").',
          'Append Domino 1: (b / ca) — top = "ab", bottom = "abca" (bottom ahead by "ca").',
          'Append Domino 3: (ca / a) — top = "abca", bottom = "abcaa" (bottom ahead by "a").',
          'Append Domino 4: (ac / c) — Top = a + b + ca + ac = "abcaac"; Bottom = ab + ca + a + c = "abcaac".',
        ],
        diagramOrTable:
          'Sequence: 2, 1, 3, 4\n' +
          'Top A:    a  | b  | ca | ac = abcaac\n' +
          'Bottom B: ab | ca | a  | c  = abcaac',
        finalAnswer: 'Has a solution: sequence (2, 1, 3, 4) producing "abcaac".',
        launchConfig: { mode: 'pcp', presetId: 'pcp-notes-q3', sequence: [2, 1, 3, 4], autoPlay: true },
      },
      {
        id: 'qb-pcp-q4',
        questionNumber: 'PCP-5',
        title: 'Solve PCP for A = { 100, 0, 1 } and B = { 1, 100, 00 }',
        questionStatement:
          'Determine whether the PCP instance A = { 100, 0, 1 }, B = { 1, 100, 00 } has a solution.',
        solutionSteps: [
          'Start with Domino 1 (100 / 1) — top is ahead by "00".',
          'Choosing Domino 2 next creates a mismatch ("1000" vs "1100"), so append Domino 3 (1 / 00) → top "1001", bottom "100" (top ahead by "1").',
          'One way to keep the prefixes compatible is to continue with: Domino 1 → Domino 1 → Domino 3 → Domino 2 → Domino 2.',
          'Complete concatenation: Top = 100+1+100+100+1+0+0 = "1001100100100"; Bottom = 1+00+1+1+00+100+100 = "1001100100100".',
        ],
        diagramOrTable:
          'Sequence: 1, 3, 1, 1, 3, 2, 2\n' +
          'Top A:    100 | 1  | 100 | 100 | 1  | 0   | 0   = 1001100100100\n' +
          'Bottom B: 1   | 00 | 1   | 1   | 00 | 100 | 100 = 1001100100100',
        finalAnswer: 'Shortest solution found: (1, 3, 1, 1, 3, 2, 2) producing "1001100100100".',
        launchConfig: {
          mode: 'pcp',
          presetId: 'pcp-notes-q4',
          sequence: [1, 3, 1, 1, 3, 2, 2],
          autoPlay: true,
        },
      },
      {
        id: 'qb-pcp-q5',
        questionNumber: 'PCP-6',
        title: 'Check PCP for X = { ab, bab, bbaaa } and Y = { b, ba, bab }',
        questionStatement:
          'Determine whether X = { ab, bab, bbaaa } and Y = { b, ba, bab } has a PCP solution.',
        solutionSteps: [
          'Compare the lengths of every domino pair: |X₁|=2 > |Y₁|=1, |X₂|=3 > |Y₂|=2, and |X₃|=5 > |Y₃|=3.',
          'Because every upper string Xᵢ is strictly longer than its corresponding lower string Yᵢ, any non-empty concatenation satisfies |X_{i₁}…X_{iₘ}| ≥ |Y_{i₁}…Y_{iₘ}| + m > |Y_{i₁}…Y_{iₘ}|.',
          'For example, testing (2, 1, 3, 2) gives Top = "bababbbaaabab" (length 13) ≠ Bottom = "babbabba" (length 8).',
        ],
        diagramOrTable:
          'Length inequality proof:\n' +
          'Domino 1: |ab| = 2 > |b| = 1\n' +
          'Domino 2: |bab| = 3 > |ba| = 2\n' +
          'Domino 3: |bbaaa| = 5 > |bab| = 3\n' +
          '⇒ For all m ≥ 1, |Top| − |Bottom| ≥ m ≥ 1 > 0.',
        finalAnswer:
          'No solution exists: every top string is strictly longer than its bottom string, so equal lengths can never occur.',
        launchConfig: { mode: 'pcp', presetId: 'pcp-notes-q5', sequence: [2, 1, 3, 2], autoPlay: true },
      },
    ],
  },
];
