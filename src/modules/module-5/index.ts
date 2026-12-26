import type { ModuleDefinition } from '@/shared/types';
import {
  EXP1_QUESTION_BANK,
  EXP2_QUESTION_BANK,
  EXP3_QUESTION_BANK,
} from './data/questionBank';
import { Exp1TuringMachineSim } from './experiments/Exp1TuringMachineSim';
import { Exp3ExtensionsSim } from './experiments/Exp3ExtensionsSim';
import { Exp4UndecidabilitySim } from './experiments/Exp4UndecidabilitySim';

export const module5: ModuleDefinition = {
  id: 'module-5',
  number: 5,
  title: 'Turing Machines & Undecidability',
  shortTitle: 'Turing Machines & Undecidability',
  description:
    'Start with a machine that pairs 0s and 1s. Then compare different machines and explore why some questions have no general algorithm.',
  syllabusHours: 10,
  textbookSections: ['8.1', '8.2', '8.4', '9.1', '9.2'],
  topics: [
    'Introduction to Turing Machines: Problems That Computers Cannot Solve (8.1)',
    'The Turing Machine Model, IDs & Language Acceptance (8.2)',
    'Extensions to the Basic Turing Machine: Multi-Tape, NTM, LBA (8.4)',
    'Undecidability: Recursive, Recursively Enumerable Languages & Halting Problem (9.1, 9.2)',
  ],
  status: 'implemented',
  owner: 'Ikram',
  experiments: [
    {
      id: 'exp-1-turing-machine',
      number: 1,
      title: 'Interactive Turing Machine Simulator',
      subtitle: 'Follow a moving tape head and see why a machine accepts or rejects an input.',
      estimatedMinutes: 20,
      syllabusRefs: ['8.1', '8.2'],
      aim: 'To study the formal 7-tuple Turing Machine model and observe step-by-step tape mutations, head movements, state transitions, and Instantaneous Descriptions (IDs) on syllabus languages.',
      learningObjectives: [
        'Define a Turing Machine formally as M = (Q, Σ, Γ, δ, q₀, B, F).',
        'Trace the execution of TMs for L = {0ⁿ1ⁿ | n ≥ 1}, L = {aⁿbⁿ | n ≥ 1}, L = {0ⁿ1ⁿ2ⁿ | n ≥ 1}, L = {aⁿbⁿcⁿ | n ≥ 1}, and palindromes over {a, b}.',
        'Identify accepting and rejecting halts. Explain why reaching a step limit leaves the result unknown.',
        'Inspect the predefined 7-tuple transition table δ(q, X) = (p, Y, D) and verify machine behavior on accepted, rejected, and empty inputs.',
      ],
      theory: [
        {
          topic: 'decidable',
          heading: 'Problems That Computers Cannot Solve (Hopcroft 8.1)',
          body: 'Before studying how Turing Machines compute, Hopcroft Section 8.1 demonstrates why some well-defined problems have no algorithmic solution at all—establishing the theoretical limits of computation.',
          bullets: [
            'The Hello-World Problem: No general program or compiler can inspect an arbitrary source program P and decide whether P ever prints "hello, world" as its first output.',
            'Alan Turing (1936) introduced the Turing Machine precisely to formalize "algorithm" and prove that problems like program termination and equivalence are undecidable.',
          ],
        },
        {
          topic: 'tm',
          heading: 'Working of the Basic Turing Machine',
          body: 'A basic Turing Machine acts as a Finite Control connected to a Read/Write (R/W) head moving over an infinite tape divided into cells. Each cell stores one symbol from tape alphabet Γ, with unused cells containing blank B.',
          bullets: [
            'Initial Setup: Input string w is placed on the tape, surrounded by blanks B; the R/W head starts at the leftmost symbol of w in initial state q₀.',
            'Single Move δ(q, X) = (p, Y, D): Based on current state q and scanned symbol X, the finite control (1) switches to state p, (2) overwrites the cell with symbol Y ∈ Γ, and (3) moves the head Left (L), Right (R), or Stay (S).',
            'Accept / Reject Outcomes: The machine halts and Accepts if it enters an accepting state q_f ∈ F. It halts and Rejects if δ(q, X) is undefined in a non-accepting state, or it may loop forever.',
          ],
          formalBlock:
            '… | B | a | a | b | b | B | …\n' +
            '        ↑\n' +
            '     R/W head (L, R, S)\n' +
            '        ↕\n' +
            '  Finite control (Q, δ)\n' +
            '     ↙         ↘\n' +
            '  Accept      Reject',
        },
        {
          topic: 'tm',
          heading: 'Formal Definition of a Turing Machine (Hopcroft 8.2)',
          body: 'A deterministic single-tape Turing Machine consists of a finite control, an infinite tape divided into cells, and a read/write head capable of moving Left (L), Right (R), or Staying (S).',
          formalBlock:
            'M = (Q, Σ, Γ, δ, q₀, B, F)\n• Q : Finite non-empty set of states\n• Σ : Input alphabet (Σ ⊆ Γ \\ {B})\n• Γ : Tape alphabet (includes blank symbol B)\n• δ : Q × Γ → Q × Γ × {L, R, S} (partial transition function)\n• q₀ ∈ Q : Initial state\n• B ∈ Γ : Blank symbol\n• F ⊆ Q : Set of accepting (final) states',
        },
        {
          topic: 'tm',
          heading: 'Language Acceptability & Steps to Design a Turing Machine',
          body: 'The language accepted by a Turing Machine M = (Q, Σ, Γ, δ, q₀, B, F) is the set of all input strings w ∈ Σ* that drive M from its initial configuration to at least one accepting state q_f ∈ F:',
          bullets: [
            'Accepting vs. Non-Accepting Behavior: M accepts w if q₀w ⊢* α q_f β for some q_f ∈ F. If M halts in a non-accepting state (undefined δ) or loops forever, w ∉ L(M).',
            'Step 1 — Identify Input & Tape Alphabets: Determine Σ (input symbols) and auxiliary tape markers (such as X, Y, Z ∈ Γ \\ Σ) plus blank B.',
            'Step 2 — Plan Sweeps & Matching Passes: Break the decision task into repeated passes (e.g., mark one symbol from each group X, Y, Z on a forward pass).',
            'Step 3 — Design Rewind & Boundary Checks: Add backward-scanning transitions to return to the leftmost marker, and a final verification state (e.g., q₃ or q₄) ensuring no unmarked input symbols remain before reading blank B.',
            'Step 4 — Route to q_f & Trace IDs: Transition to q_f ∈ F on blank B (or directly on B in q₀ if ε ∈ L), then verify accepted, rejected, and empty strings via Instantaneous Descriptions (⊢).',
          ],
          formalBlock:
            'L(M) = { w ∈ Σ* | q₀w ⊢* α q_f β for some q_f ∈ F and α, β ∈ Γ* }',
        },
        {
          topic: 'tm',
          heading: 'Instantaneous Description (ID) & Acceptance',
          body: 'An ID captures the complete snapshot of the machine at any step: the non-blank tape contents, current state, and head position. A move is denoted using the turnstile symbol ⊢.',
          bullets: [
            'L = {0ⁿ1ⁿ | n ≥ 1}: Marks leftmost 0 → X, scans right for matching 1 → Y, rewinds to X, and repeats.',
            'L = {0ⁿ1ⁿ2ⁿ | n ≥ 1} and {aⁿbⁿcⁿ | n ≥ 1}: Extends marking to three symbols (X, Y, Z) per pass.',
            'Empty string ε is rejected for n ≥ 1 languages because q₀ has no transition on B, whereas palindromes accept ε directly.',
          ],
        },
      ],
      procedure: [
        'Open Turing Machine, select the first question. Start with L = { 0ⁿ1ⁿ | n ≥ 1 } and leave 0011 in the input box.',
        'Choose Next step. The first 0 changes to X. Follow the amber cell to see where the head reads next.',
        'Choose Run to watch the remaining moves. Use Pause and Back to revisit a move and check the highlighted rule in the diagram and table.',
        'Try 001 and then the empty input (ε). What is missing in each case? Try a symbol outside the input alphabet.',
        'Compare the move history with your own trace. Each line shows one configuration of the machine, called an instantaneous description.',
      ],
      observations: [
        'A Turing Machine can overwrite input symbols with auxiliary tape markers (X, Y, Z ∈ Γ \\ Σ) to track progress across passes.',
        'Rejection occurs deterministically when δ(q, X) is undefined for the current state and scanned symbol.',
        'Every transition step preserves a finite non-blank tape representation inside the Instantaneous Description.',
      ],
      pretest: [],
      posttest: [],
      questionBank: EXP1_QUESTION_BANK,
      SimulationComponent: Exp1TuringMachineSim,
    },
    {
      id: 'exp-3-extensions',
      number: 2,
      title: 'Extensions to Basic Turing Machines',
      subtitle: 'Compare two tapes, explore branching choices and try a tape with limited space.',
      estimatedMinutes: 20,
      syllabusRefs: ['8.4'],
      aim: 'To investigate standard extensions of the Turing Machine—Multi-Tape TMs, Non-Deterministic TMs (NTM), and Linear Bounded Automata (LBA)—comparing their behavior, time efficiency, and computational power.',
      learningObjectives: [
        'Trace a 2-Tape TM with independent read/write heads and compare its O(n) step count against a 1-Tape TM.',
        'Explore an NTM computation tree via Breadth-First Search (BFS) and see why NTM ≡ DTM.',
        'Observe how an LBA restricts tape usage to [¢ ... $] and why its halting problem is decidable.',
      ],
      theory: [
        {
          topic: 'multi',
          heading: 'Multitape Turing Machine — Definition, Move, Diagram & Equivalence',
          body: 'A k-tape Turing Machine extends the basic model with k infinite tapes and k independent Read/Write heads controlled by a single Finite Control. Initially, tape 1 holds the input w while tapes 2 through k contain blanks B.',
          bullets: [
            'One Move: Based on current state q and the k symbols (X₁, X₂, …, Xₖ) scanned simultaneously by the k heads, δ(q, X₁, …, Xₖ) = (p, (Y₁, D₁), …, (Yₖ, Dₖ)) transitions to state p, writes Yᵢ on each tape i, and moves each head independently in direction Dᵢ ∈ {L, R, S}.',
            'Equivalence to 1-Tape TM: Every language accepted by a k-tape TM is also accepted by a standard 1-tape TM. A 1-tape TM simulates k tapes using 2k tracks (one track per tape’s symbols and one track marking each head position).',
            'A single tape can simulate a move with a constant number of sweeps over the used cells. For 0ⁿ1ⁿ, the marking machine here uses O(n²) steps and the two-tape machine uses O(n).',
          ],
          formalBlock:
            'Tape 1   B 0 0 1 1 B\n' +
            '               ↑ Head 1\n' +
            'Tape 2   B 0 0 B B B\n' +
            '               ↑ Head 2\n' +
            '               ↕\n' +
            '        Finite control',
        },
        {
          topic: 'ntm',
          heading: 'Non-Deterministic Turing Machine — 7-Tuple, Set-Valued δ, Acceptance & Equivalence',
          body: 'A Non-Deterministic Turing Machine (NTM) has the same 7-tuple structure M = (Q, Σ, Γ, δ, q₀, B, F) as a DTM, except that its transition function returns a finite set of possible moves rather than at most one move.',
          bullets: [
            'Set-Valued Transition δ: For each (q, X) ∈ Q × Γ, δ(q, X) = {(p₁, Y₁, D₁), (p₂, Y₂, D₂), …, (pₘ, Yₘ, Dₘ)} is a finite set of (next state, write symbol, head move) triples.',
            'Acceptance Rule: M accepts input w if there exists at least one computation path from initial configuration q₀w that reaches an accepting state q_f ∈ F (even if other branches reject or loop).',
            'Equivalence to a Deterministic TM: A multi-tape DTM simulates an NTM by exploring its computation tree level-by-level via Breadth-First Search (BFS), guaranteeing it finds any accepting path without getting trapped in an infinite branch. Thus NTM ≡ DTM in language recognition power.',
          ],
          formalBlock:
            'M = (Q, Σ, Γ, δ, q₀, B, F)\n' +
            'δ : Q × Γ → P_finite(Q × Γ × {L, R, S})\n' +
            'w ∈ L(M) ⇔ ∃ finite move sequence q₀w ⊢* α q_f β with q_f ∈ F',
        },
        {
          topic: 'lba',
          heading: 'Linear Bounded Automaton (LBA) — Formal Definition & Short Note',
          body: 'A Linear Bounded Automaton (LBA) is a restricted Non-Deterministic Turing Machine whose tape length is bounded by a linear function of the input length n (specifically restricted between two special end markers).',
          bullets: [
            'Formal Definition with End Markers: M = (Q, Σ, Γ, δ, q₀, ¢, $, F), where ¢ ∈ Γ is the left end marker and $ ∈ Γ is the right end marker enclosing the input as ¢w$.',
            'Head Restriction: δ(q, ¢) never moves the head Left and never overwrites ¢; δ(q, $) never moves the head Right and never overwrites $. Thus the machine uses at most n + 2 tape cells.',
            'Computational Power & Hierarchy: LBAs recognize the Context-Sensitive Languages (Chomsky Type-1), sitting strictly between Pushdown Automata (PDAs) and unrestricted Turing Machines.',
            'Decidability: Unlike general TMs, both the membership problem and the halting problem are decidable for LBAs because a finite tape of n + 2 cells allows at most |Q| · |Γ|^(n+2) · (n + 2) distinct configurations.',
          ],
          formalBlock:
            'M = (Q, Σ, Γ, δ, q₀, ¢, $, F)\n' +
            'Initial Tape: [ ¢ | w₁ | w₂ | … | wₙ | $ ]  (fixed length n + 2 cells)\n' +
            'Total Configurations ≤ |Q| · |Γ|^(n+2) · (n + 2)  ⇒  Halting & Membership are Decidable',
        },
        {
          topic: 'multi',
          heading: 'Multi-Tape, NTM & LBA Equivalence Summary (Hopcroft 8.4)',
          body: 'Neither adding multiple tapes nor allowing non-deterministic transitions increases the set of languages a TM can recognize—every Multi-Tape TM and every NTM can be simulated by a basic deterministic 1-Tape TM.',
          bullets: [
            'Multi-Tape TM: k tapes with independent heads; solves {0ⁿ1ⁿ} in O(n) steps vs O(n²) on 1 tape.',
            'Non-Deterministic TM: δ(q, X) returns a finite set of moves; accepts iff at least one branch accepts.',
            'Linear Bounded Automaton (LBA): Non-deterministic TM whose tape is bounded by end-markers ¢ and $ (size n+2). Recognizes Context-Sensitive Languages; membership & halting are decidable.',
          ],
        },
      ],
      procedure: [
        'Under Turing Machine → Extensions, select the multitape question. Run 000111 and compare the 2-Tape step count against the 1-Tape TM step count.',
        'In "Non-Deterministic TM", test aababa and filter BFS depths to observe simultaneous branches until one accepts.',
        'In "Linear Bounded Automaton", step through aabbcc and inspect the finite configuration bound formula.',
      ],
      observations: [
        'The 2-Tape TM avoids quadratic back-and-forth sweeps by copying 0s onto Tape 2 in a single linear pass.',
        'An NTM accepts whenever any single computation path reaches qf, even if other branches reject.',
        'Restricting tape length to n+2 bounds total configurations, making LBA halting decidable.',
      ],
      pretest: [],
      posttest: [],
      questionBank: EXP2_QUESTION_BANK,
      SimulationComponent: Exp3ExtensionsSim,
    },
    {
      id: 'exp-4-undecidability',
      number: 3,
      title: 'Undecidability & Post Correspondence Problem',
      subtitle: 'Match strings with dominoes and explore the limits of what a computer can decide.',
      estimatedMinutes: 25,
      syllabusRefs: ['9.1', '9.2'],
      aim: 'To explore decidability, recursive enumerability, the Halting Problem contradiction, and the Post Correspondence Problem (PCP) using interactive models.',
      learningObjectives: [
        'Explain why every decidable language is RE and why some RE languages are undecidable.',
        'Follow the HM(P, I) / IM(P) proof by contradiction showing the Halting Problem is undecidable.',
        'Experiment with Post Correspondence Problem (PCP) domino instances from the course notes and understand why bounded search cannot decide arbitrary PCP instances.',
      ],
      theory: [
        {
          topic: 'recursive',
          heading: 'Coding a Turing Machine as a Binary String (Hopcroft 9.1)',
          body: 'To treat Turing Machines themselves as inputs to other Turing Machines (such as the Universal TM U), Hopcroft Section 9.1 encodes every TM M over alphabet {0, 1} as a binary string. Different orderings of the same rules may give different codes.',
          bullets: [
            'Symbol & State Mapping: Renumber states so q₁ is the start state, q₂ is the accepting state, and each tape symbol Xⱼ maps to 0ʲ (with X₁ = 0, X₂ = 1, X₃ = B). Directions map as L → 0 and R → 00.',
            'Encoding a Transition: Each rule δ(qᵢ, Xⱼ) = (qₖ, Xₗ, Dₘ) is encoded as 0ⁱ 1 0ʲ 1 0ᵏ 1 0ˡ 1 0ᵐ (using single 1s as field separators).',
            'Encoding the Machine: Concatenate all transition codes separated by 11 (e.g., C₁ 11 C₂ 11 … 11 Cᵣ). Every valid binary string corresponds to a unique TM Mᵢ (and invalid codes represent the trivial TM accepting ∅).',
          ],
          formalBlock:
            'Code(δ(qᵢ, Xⱼ) = (qₖ, Xₗ, Dₘ)) = 0ⁱ 1 0ʲ 1 0ᵏ 1 0ˡ 1 0ᵐ\n' +
            'Code(M) = C₁ 11 C₂ 11 … 11 Cᵣ   ⇒   Enumeration M₁, M₂, M₃, … over {0, 1}*',
        },
        {
          topic: 'recursive',
          heading: 'Recursive vs. Recursively Enumerable Languages & The Two Complement Theorems (Hopcroft 9.2)',
          body: 'A language L is Recursively Enumerable (RE / semi-decidable) if a TM halts and accepts every w ∈ L (it may halt-reject or loop forever when w ∉ L). L is Recursive (decidable) if a TM halts on every input, accepting w ∈ L and rejecting w ∉ L.',
          bullets: [
            'Theorem 1 (Complement of a Recursive Language): If L is recursive, then its complement L̄ is also recursive. Proof: Run the decider M for L and invert its output (if M accepts, halt and reject; if M rejects, halt and accept).',
            'Theorem 2 (L and L̄ Both RE Implies Recursive): If both L and L̄ are RE (with recognizers M₁ and M₂), then L is recursive. Proof: Simulate M₁(w) and M₂(w) in parallel by alternating steps; since w belongs to either L or L̄, one machine must halt and accept in finite time, deciding whether w ∈ L.',
          ],
        },
        {
          topic: 'decidable',
          heading: 'The Universal Language L_u and Why It Is Undecidable (Hopcroft 9.2)',
          body: 'The Universal Language L_u = { ⟨M, w⟩ | M is a TM code and M accepts w } is recognized by the Universal Turing Machine U, which decodes ⟨M⟩ and simulates M step-by-step on w.',
          bullets: [
            'L_u is Recursively Enumerable: If M accepts w, U eventually reaches M’s accepting state and accepts ⟨M, w⟩.',
            'Suppose a decider for L_u exists. Given ⟨P, I⟩, construct N that ignores its input, simulates P on I and accepts whenever P halts, even if P rejects. Then ⟨N, ε⟩ belongs to L_u exactly when P halts on I. The proposed decider would decide HALT, a contradiction.',
          ],
          formalBlock:
            'L_u = { ⟨M, w⟩ | M accepts w }  ∈  RE \\ Recursive',
        },
        {
          topic: 'halting',
          heading: 'Short Notes: Halting Problem, Undecidability & Post Correspondence Problem (Emil Post, 1946)',
          body: 'An undecidable problem is a decision problem for which no algorithm (TM) can exist that halts with the correct YES/NO answer on every possible input.',
          bullets: [
            'Halting Problem: Given ⟨P, I⟩, determine whether program P halts on input I. Proof by contradiction: assuming decider HM(P, I) allows building Inverted Machine IM(P) that loops if HM(P, P) = YES and halts if HM(P, P) = NO; running IM(IM) creates an inescapable contradiction. HALT is RE (semi-decidable) but undecidable.',
            'Post Correspondence Problem (PCP — Emil Post, 1946): Introduced by Emil Post in 1946. Given two finite lists of strings A = (w₁, …, wₖ) and B = (x₁, …, xₖ) over alphabet Σ, determine whether there exists a non-empty index sequence i₁, i₂, …, iₘ (m ≥ 1) such that w_{i₁}w_{i₂}…w_{iₘ} = x_{i₁}x_{i₂}…x_{iₘ}.',
            'Significance of PCP: PCP is undecidable—no general TM can decide whether an arbitrary pair of lists has a match—and it is widely used in reductions to prove CFG ambiguity and other formal-language problems undecidable.',
          ],
        },
      ],
      procedure: [
        'Under PCP → Dominoes, select a puzzle. Select dominoes one at a time to make the top and bottom strings identical. Try all six puzzles.',
        'Choose “Find a match” to search sequences up to 10 tiles long. Watch how the search checks prefixes. Then find Problem 5’s 7-domino solution and compare it with Problem 6. Prove that each tile in Problem 6 increases the length difference.',
        'Open the halting problem under PCP → Undecidability and toggle HM(IM, IM) between YES and NO to trace the resulting contradiction, then review the Decidable vs. RE reference cards.',
      ],
      observations: [
        'A finite bounded search can verify a PCP solution when one exists within depth D, but cannot prove non-existence in general because PCP is undecidable.',
        'Self-referential inversion IM(IM) makes any total halting decider HM logically impossible.',
      ],
      pretest: [],
      posttest: [],
      questionBank: EXP3_QUESTION_BANK,
      SimulationComponent: Exp4UndecidabilitySim,
    },
  ],
};
