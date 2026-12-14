import type { ModuleDefinition } from '@/shared/types';
import { Exp1TuringMachineSim } from './experiments/Exp1TuringMachineSim';
import { Exp2ProgrammingTechniquesSim } from './experiments/Exp2ProgrammingTechniquesSim';
import { Exp3ExtensionsSim } from './experiments/Exp3ExtensionsSim';
import { Exp4UndecidabilitySim } from './experiments/Exp4UndecidabilitySim';

export const module5: ModuleDefinition = {
  id: 'module-5',
  number: 5,
  title: 'Turing Machines & Undecidability',
  shortTitle: 'Turing Machines & Undecidability',
  description:
    'Introduction to Turing Machines (problems computers cannot solve), TM formal model, programming techniques, extensions (Multi-Tape, NTM, LBA), and undecidability (RE vs. Non-RE languages, Halting Problem, and Post Correspondence Problem).',
  syllabusHours: 10,
  textbookSections: ['8.1', '8.2', '8.3', '8.4', '9.1', '9.2'],
  topics: [
    'Introduction to Turing Machines: Problems That Computers Cannot Solve (8.1)',
    'The Turing Machine Model, IDs & Language Acceptance (8.2)',
    'Programming Techniques for Turing Machines (8.3)',
    'Extensions to the Basic Turing Machine: Multi-Tape, NTM, LBA (8.4)',
    'Undecidability: A Language That Is Not Recursively Enumerable (9.1, 9.2)',
  ],
  status: 'implemented',
  owner: 'Ikram',
  experiments: [
    {
      id: 'exp-1-turing-machine',
      number: 1,
      title: 'Interactive Turing Machine Simulator',
      subtitle:
        'Execute and edit 7-tuple Turing machines for 0ⁿ1ⁿ, aⁿbⁿ, 0ⁿ1ⁿ2ⁿ, aⁿbⁿcⁿ, and palindromes with live tape & ID traces.',
      estimatedMinutes: 20,
      syllabusRefs: ['8.1', '8.2'],
      aim: 'To study the formal 7-tuple Turing Machine model and observe step-by-step tape mutations, head movements, state transitions, and Instantaneous Descriptions (IDs) on syllabus languages.',
      learningObjectives: [
        'Define a Turing Machine formally as M = (Q, Σ, Γ, δ, q₀, B, F).',
        'Trace the execution of TMs for L = {0ⁿ1ⁿ | n ≥ 1}, L = {aⁿbⁿ | n ≥ 1}, L = {0ⁿ1ⁿ2ⁿ | n ≥ 1}, L = {aⁿbⁿcⁿ | n ≥ 1}, and palindromes over {a, b}.',
        'Distinguish accepting halts (entering F), rejecting halts (undefined δ), and non-terminating loops.',
        'Modify or construct custom transition rules δ(q, X) = (p, Y, D) and verify them against accepted, rejected, and empty inputs.',
      ],
      theory: [
        {
          heading: 'Problems That Computers Cannot Solve (Hopcroft 8.1)',
          body: 'Before studying how Turing Machines compute, Hopcroft Section 8.1 demonstrates why some well-defined problems have no algorithmic solution at all—establishing the theoretical limits of computation.',
          bullets: [
            'The Hello-World Problem: No general program or compiler can inspect an arbitrary source program P and decide whether P ever prints "hello, world" as its first output.',
            'Counting / Diagonalization Barrier: There are only countably infinitely many valid computer programs (or Turing Machines), whereas there are uncountably many formal languages over Σ.',
            'Alan Turing (1936) introduced the Turing Machine precisely to formalize "algorithm" and prove that problems like program termination and equivalence are undecidable.',
          ],
        },
        {
          heading: 'Working of the Basic Turing Machine (8 Marks)',
          body: 'A basic Turing Machine acts as a Finite Control connected to a Read/Write (R/W) head moving over an infinite tape divided into cells. Each cell stores one symbol from tape alphabet Γ, with unused cells containing blank B.',
          bullets: [
            'Initial Setup: Input string w is placed on the tape, surrounded by blanks B; the R/W head starts at the leftmost symbol of w in initial state q₀.',
            'Single Move δ(q, X) = (p, Y, D): Based on current state q and scanned symbol X, the finite control (1) switches to state p, (2) overwrites the cell with symbol Y ∈ Γ, and (3) moves the head Left (L), Right (R), or Stay (S).',
            'Accept / Reject Outcomes: The machine halts and Accepts if it enters an accepting state q_f ∈ F. It halts and Rejects if δ(q, X) is undefined in a non-accepting state, or it may loop forever.',
          ],
          formalBlock:
            '      ... | B | a | a | b | b | B | ...   (Infinite Tape divided into cells)\n' +
            '                ^\n' +
            '                |  R/W Head (moves L / R / S)\n' +
            '          +-----+-----+\n' +
            '          |  Finite   | ---> Accept (enters state ∈ F)\n' +
            '          |  Control  |\n' +
            '          |  (Q, δ)   | ---> Reject (undefined δ(q, X))\n' +
            '          +-----------+',
        },
        {
          heading: 'Formal Definition of a Turing Machine (Hopcroft 8.2)',
          body: 'A deterministic single-tape Turing Machine consists of a finite control, an infinite tape divided into cells, and a read/write head capable of moving Left (L), Right (R), or Staying (S).',
          formalBlock:
            'M = (Q, Σ, Γ, δ, q₀, B, F)\n• Q : Finite non-empty set of states\n• Σ : Input alphabet (Σ ⊆ Γ \\ {B})\n• Γ : Tape alphabet (includes blank symbol B)\n• δ : Q × Γ → Q × Γ × {L, R, S} (partial transition function)\n• q₀ ∈ Q : Initial state\n• B ∈ Γ : Blank symbol\n• F ⊆ Q : Set of accepting (final) states',
        },
        {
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
        'Select one of the five syllabus machine presets (start with L = {0ⁿ1ⁿ | n ≥ 1}).',
        'Test the default accepted input (e.g., 0011), then test a rejected input (e.g., 001 or 10) and empty input (ε).',
        'Use Next, Prev, or Run with Speed controls to watch the R/W head, active state diagram node, and highlighted transition rule.',
        'Inspect the Instantaneous Description (⊢) move history and verify it matches hand-traced exam moves.',
        'Click "Edit Rules" to modify a transition rule or add your own δ(q, X) rule and observe how the outcome changes.',
      ],
      observations: [
        'A Turing Machine can overwrite input symbols with auxiliary tape markers (X, Y, Z ∈ Γ \\ Σ) to track progress across passes.',
        'Rejection occurs deterministically when δ(q, X) is undefined for the current state and scanned symbol.',
        'Every transition step preserves a finite non-blank tape representation inside the Instantaneous Description.',
      ],
      pretest: [
        {
          id: 'm5-e1-pre-1',
          question: 'Which component in M = (Q, Σ, Γ, δ, q₀, B, F) contains the blank symbol B?',
          options: ['Only Σ', 'Γ (the tape alphabet)', 'Only F', 'Neither Σ nor Γ'],
          correctIndex: 1,
          explanation:
            'The blank symbol B belongs to the tape alphabet Γ and is excluded from the input alphabet Σ.',
        },
        {
          id: 'm5-e1-pre-2',
          question: 'For L = {0ⁿ1ⁿ | n ≥ 1}, what should the TM do on empty input ε?',
          options: ['Accept immediately', 'Loop forever', 'Reject', 'Write 01 and accept'],
          correctIndex: 2,
          explanation:
            'Because the language specifies n ≥ 1, the empty string (n = 0) is not in L and must be rejected.',
        },
        {
          id: 'm5-e1-pre-3',
          question: 'What does an undefined transition δ(q, a) cause in this deterministic TM model?',
          options: [
            'The machine jumps back to q₀',
            'The machine halts and rejects (if q ∉ F)',
            'The head moves right without changing state',
            'The symbol is deleted automatically',
          ],
          correctIndex: 1,
          explanation:
            'When no transition is defined for the current (state, symbol) pair in a non-accepting state, the TM halts and rejects the input.',
        },
      ],
      posttest: [
        {
          id: 'm5-e1-post-1',
          question:
            'In the standard marking TM for L = {0ⁿ1ⁿ2ⁿ | n ≥ 1}, why does state q₀ transition to q₄ upon reading Y?',
          options: [
            'All 0s have been converted to X, so it begins verifying only Ys and Zs remain',
            'It detected an extra 2 at the start',
            'It is rewinding back to the left blank',
            'It immediately accepts without checking Zs',
          ],
          correctIndex: 0,
          explanation:
            'When q₀ sees Y instead of 0, every 0 has been matched; q₄ then scans across remaining Y and Z symbols to ensure no unmarked 1 or 2 remains before seeing B.',
        },
        {
          id: 'm5-e1-post-2',
          question:
            'Why can a Turing Machine recognize L = {aⁿbⁿcⁿ | n ≥ 1} even though a Pushdown Automaton cannot?',
          options: [
            'A TM has two-way R/W tape memory instead of a single LIFO stack',
            'A TM has infinitely many states in Q',
            'A TM skips reading the middle b symbols',
            'A TM only accepts finite languages',
          ],
          correctIndex: 0,
          explanation:
            'A TM can scan back and forth across its read/write tape to match three or more independent symbol groups, whereas a single-stack PDA can only compare two.',
        },
      ],
      SimulationComponent: Exp1TuringMachineSim,
    },
    {
      id: 'exp-2-programming-techniques',
      number: 2,
      title: 'Turing Machine Programming Techniques',
      subtitle:
        'Explore storage in finite control, tape marking, shifting-over insertion, and multi-track tape encoding.',
      estimatedMinutes: 15,
      syllabusRefs: ['8.3'],
      aim: 'To understand and simulate the core Turing Machine programming idioms covered in Section 8.3: Storage in Finite Control, Marking/Checking Off, Shifting Over, and Multiple Tracks.',
      learningObjectives: [
        'Store finite bounded information inside states Q (Storage in Finite Control).',
        'Use auxiliary tape markers to pair symbols appearing in arbitrary order.',
        'Simulate data insertion on a linear tape using the Shifting Over subroutine.',
        'Interpret multi-track cells as paired symbols on a standard single tape.',
      ],
      theory: [
        {
          heading: 'Why Programming Techniques Matter (Hopcroft 8.3)',
          body: 'Programming a complex TM directly via raw states is tedious. High-level idioms let us decompose tasks into reusable state & tape patterns without increasing theoretical computational power.',
          bullets: [
            'Storage in Finite Control: Split state Q into Q × D where D holds bounded memory (e.g., first symbol read, carry bit).',
            'Marking / Checking Off: Replace processed symbols with marked counterparts (0→X, 1→Y) to track visited cells.',
            'Shifting Over: Carry a symbol in finite control while sweeping right to make room for inserting a new boundary symbol (#).',
            'Multiple Tracks: Encode k parallel tracks inside a single tape alphabet Γ = Σ₁ × Σ₂ × … × Σₖ.',
          ],
        },
      ],
      procedure: [
        'Switch through each of the four programming technique tabs in the simulation.',
        'For "Storage in Finite Control", observe how the state name tracks [first, last] without writing markers.',
        'For "Marking & Checking Off", test strings like 1001 and 101 to see arbitrary-order pairing.',
        'For "Shifting Over", step through 011 → #011 and watch how the carry state preserves each shifted bit.',
        'For "Multiple Tracks", inspect the two-row Track 1 / Track 2 tape cells during binary +1 increment.',
      ],
      observations: [
        'Finite control memory is suitable only for O(1) bounded information; unbounded memory must live on the tape.',
        'Multi-track encoding proves that multiple tracks on one tape add convenience without exceeding basic TM power.',
      ],
      pretest: [
        {
          id: 'm5-e2-pre-1',
          question: 'Which programming technique is best for remembering a single 1-bit carry flag during addition?',
          options: [
            'Storage in finite control',
            'Adding an infinite second tape',
            'Non-deterministic branching',
            'Post Correspondence Dominoes',
          ],
          correctIndex: 0,
          explanation:
            'A finite set of values (like a 1-bit carry flag 0 or 1) can be stored directly inside the finite control states.',
        },
        {
          id: 'm5-e2-pre-2',
          question: 'How does a single-tape TM insert a new symbol at the start of an existing input string?',
          options: [
            'Tape cells automatically expand',
            'Using Shifting Over: carry each symbol one cell right in finite control',
            'Moving the head left past infinity',
            'Replacing all symbols with B',
          ],
          correctIndex: 1,
          explanation:
            'Shifting Over uses finite control as a 1-symbol buffer while sweeping right to shift every cell over by one position.',
        },
      ],
      posttest: [
        {
          id: 'm5-e2-post-1',
          question: 'Why does a 2-track Turing Machine have the exact same computational power as a 1-track TM?',
          options: [
            'Because pairs (a, b) from two tracks can be encoded as single composite symbols in Γ',
            'Because Track 2 is ignored during execution',
            'Because 2-track TMs cannot write to Track 1',
            'Because Track 2 is read-only',
          ],
          correctIndex: 0,
          explanation:
            'If Track 1 uses Γ₁ and Track 2 uses Γ₂, a 1-track TM with alphabet Γ₁ × Γ₂ simulates both tracks in one cell.',
        },
      ],
      SimulationComponent: Exp2ProgrammingTechniquesSim,
    },
    {
      id: 'exp-3-extensions',
      number: 3,
      title: 'Extensions to Basic Turing Machines',
      subtitle:
        'Compare Multi-Tape TMs (O(n) vs O(n²)), Non-Deterministic TM computation trees, and Linear Bounded Automata (LBA).',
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
          heading: 'Multitape Turing Machine — Definition, Move, Diagram & Equivalence (6 Marks)',
          body: 'A k-tape Turing Machine extends the basic model with k infinite tapes and k independent Read/Write heads controlled by a single Finite Control. Initially, tape 1 holds the input w while tapes 2 through k contain blanks B.',
          bullets: [
            'One Move: Based on current state q and the k symbols (X₁, X₂, …, Xₖ) scanned simultaneously by the k heads, δ(q, X₁, …, Xₖ) = (p, (Y₁, D₁), …, (Yₖ, Dₖ)) transitions to state p, writes Yᵢ on each tape i, and moves each head independently in direction Dᵢ ∈ {L, R, S}.',
            'Equivalence to 1-Tape TM: Every language accepted by a k-tape TM is also accepted by a standard 1-tape TM. A 1-tape TM simulates k tapes using 2k tracks (one track per tape’s symbols and one track marking each head position).',
            'Time Efficiency: Each k-tape step takes O(n) sweeps on 1 tape, so k-tape TMs recognize the exact same RE languages while speeding up tasks such as {0ⁿ1ⁿ} from O(n²) to O(n).',
          ],
          formalBlock:
            'Tape 1: ... | B | 0 | 0 | 1 | 1 | B | ...   <-- R/W Head 1\n' +
            'Tape 2: ... | B | 0 | 0 | B | B | B | ...   <-- R/W Head 2\n' +
            '                   |         |\n' +
            '              +----+---------+----+\n' +
            '              |  Finite Control   | ---> Accept / Reject\n' +
            '              +-------------------+',
        },
        {
          heading: 'Non-Deterministic Turing Machine — 7-Tuple, Set-Valued δ, Acceptance & Equivalence (5 Marks)',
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
          heading: 'Multi-Tape, NTM & Linear Bounded Automata Summary (Hopcroft 8.4)',
          body: 'Neither adding multiple tapes nor allowing non-deterministic transitions increases the set of languages a TM can recognize—every Multi-Tape TM and every NTM can be simulated by a basic deterministic 1-Tape TM.',
          bullets: [
            'Multi-Tape TM: k tapes with independent heads; solves {0ⁿ1ⁿ} in O(n) steps vs O(n²) on 1 tape.',
            'Non-Deterministic TM: δ(q, X) returns a finite set of moves; accepts iff at least one branch accepts.',
            'Linear Bounded Automaton (LBA): Non-deterministic TM whose tape is bounded by end-markers ¢ and $ (size n+2). Recognizes Context-Sensitive Languages; membership & halting are decidable.',
          ],
        },
      ],
      procedure: [
        'In "Multi-Tape TM", run 000111 and compare the 2-Tape step count against the 1-Tape TM step count.',
        'In "Non-Deterministic TM", test aababa and filter BFS depths to observe simultaneous branches until one accepts.',
        'In "Linear Bounded Automaton", step through aabbcc and inspect the finite configuration bound formula.',
      ],
      observations: [
        'The 2-Tape TM avoids quadratic back-and-forth sweeps by copying 0s onto Tape 2 in a single linear pass.',
        'An NTM accepts whenever any single computation path reaches qf, even if other branches reject.',
        'Restricting tape length to n+2 bounds total configurations, making LBA halting decidable.',
      ],
      pretest: [
        {
          id: 'm5-e3-pre-1',
          question: 'Which statement accurately compares a Multi-Tape TM to a basic Single-Tape TM?',
          options: [
            'Multi-Tape TMs recognize strictly more languages',
            'They recognize the exact same class of languages, though Multi-Tape TMs can be faster',
            'Single-Tape TMs are always faster than Multi-Tape TMs',
            'Multi-Tape TMs cannot recognize regular languages',
          ],
          correctIndex: 1,
          explanation:
            'Multi-Tape TMs and Single-Tape TMs are computationally equivalent (same RE language class), though Multi-Tape TMs reduce time complexity (e.g., O(n²) to O(n)).',
        },
        {
          id: 'm5-e3-pre-2',
          question: 'Which class of languages is recognized by Linear Bounded Automata (LBAs)?',
          options: [
            'Only Regular Languages',
            'Context-Sensitive Languages (Type-1)',
            'All Recursively Enumerable Languages',
            'Only Finite Languages',
          ],
          correctIndex: 1,
          explanation:
            'LBAs sit strictly between PDAs and unrestricted TMs, recognizing the Context-Sensitive Languages.',
        },
      ],
      posttest: [
        {
          id: 'm5-e3-post-1',
          question: 'Why is the halting problem decidable for LBAs but undecidable for general Turing Machines?',
          options: [
            'Because an LBA has a bounded tape of length n+2, yielding only finitely many possible configurations',
            'Because LBAs do not have transitions',
            'Because LBAs can only move right',
            'Because LBAs use infinitely many tapes',
          ],
          correctIndex: 0,
          explanation:
            'With finite states |Q|, finite tape alphabet |Γ|, and tape length n+2, an LBA has at most |Q|·|Γ|^(n+2)·(n+2) configurations; any longer run must repeat a configuration and loop.',
        },
      ],
      SimulationComponent: Exp3ExtensionsSim,
    },
    {
      id: 'exp-4-undecidability',
      number: 4,
      title: 'Undecidability & Post Correspondence Problem',
      subtitle:
        'Explore the Post Correspondence Problem (PCP) dominoes, Halting Problem contradiction, and Cantor diagonalization (L_d).',
      estimatedMinutes: 25,
      syllabusRefs: ['9.1', '9.2'],
      aim: 'To explore decidability, recursive enumerability, the Halting Problem contradiction, Cantor diagonalization for non-RE languages (L_d), and the Post Correspondence Problem (PCP) using interactive models.',
      learningObjectives: [
        'Distinguish Decidable (Recursive), Semi-Decidable (RE but undecidable), and Non-RE languages.',
        'Follow the HM(P, I) / IM(P) proof by contradiction showing the Halting Problem is undecidable.',
        'Observe via Cantor diagonalization why L_d cannot be recognized by any Turing Machine.',
        'Experiment with Post Correspondence Problem (PCP) domino instances from the syllabus question bank and understand why bounded search cannot decide arbitrary PCP instances.',
      ],
      theory: [
        {
          heading: 'Recursive vs. Recursively Enumerable vs. Non-RE (Hopcroft 9.1–9.2)',
          body: 'A language is Recursive (Decidable) if a TM halts with Accept/Reject on every input. It is Recursively Enumerable (RE) if a TM halts and accepts every string in L, though it may loop forever on strings outside L.',
          bullets: [
            'Every decidable language is RE, but the converse is false (e.g., Halting Problem is RE but undecidable).',
            'Diagonalization Language L_d = { wᵢ | Mᵢ does not accept wᵢ } is NOT even RE.',
          ],
        },
        {
          heading: 'Post Correspondence Problem (PCP, Sec. 9.4)',
          body: 'Given two finite lists A = (w₁, …, wₖ) and B = (x₁, …, xₖ), find a non-empty index sequence i₁, …, iₘ (m ≥ 1) such that w_{i₁}…w_{iₘ} = x_{i₁}…x_{iₘ}. PCP is undecidable—no general TM can decide whether every arbitrary pair of lists has a match.',
        },
      ],
      procedure: [
        'In the PCP Workbench tab, select each of the 6 question bank instances and try building matching domino sequences manually.',
        'Run "Bounded Search (depth ≤ 10)" and note how valid prefixes are checked, discovering Problem 5’s 7-domino solution while impossible instances (e.g., Problem 6) fail to match.',
        'Switch to "Halting Problem Proof" and toggle HM(IM, IM) between YES and NO to trace the resulting contradiction.',
        'Switch to "Non-RE & Diagonalization" and flip cells in the Mᵢ × wⱼ matrix to watch L_d stay different from every TM row.',
      ],
      observations: [
        'A finite bounded search can verify a PCP solution when one exists within depth D, but cannot prove non-existence in general because PCP is undecidable.',
        'Self-referential inversion IM(IM) makes any total halting decider HM logically impossible.',
        'Flipping the diagonal entries guarantees L_d differs from every enumerated Turing Machine Mᵢ.',
      ],
      pretest: [
        {
          id: 'm5-e4-pre-1',
          question: 'How does a Recursively Enumerable (RE) TM behave on strings NOT in the language?',
          options: [
            'It must always halt and reject',
            'It may either halt and reject OR run forever in an infinite loop',
            'It always halts and accepts',
            'It modifies its own alphabet',
          ],
          correctIndex: 1,
          explanation:
            'A recognizer for an RE language is guaranteed to halt and accept strings in L, but may loop forever on strings not in L.',
        },
        {
          id: 'm5-e4-pre-2',
          question: 'What does Cantor diagonalization prove about L_d = {wᵢ | Mᵢ does not accept wᵢ}?',
          options: [
            'L_d is decidable in linear time',
            'L_d is context-free',
            'L_d is not Recursively Enumerable (no TM recognizes it)',
            'L_d equals the empty set',
          ],
          correctIndex: 2,
          explanation:
            'Because L_d disagrees with every Mᵢ on input wᵢ, L_d ≠ L(Mᵢ) for all i, proving L_d is not RE.',
        },
      ],
      posttest: [
        {
          id: 'm5-e4-post-1',
          question: 'Why does a bounded-depth BFS solver NOT contradict the undecidability of PCP?',
          options: [
            'Because bounded search only checks sequences up to depth D and cannot decide arbitrarily long solutions or all non-matching instances',
            'Because PCP is actually decidable in O(n) time',
            'Because BFS ignores the bottom list B',
            'Because dominoes can only be used once',
          ],
          correctIndex: 0,
          explanation:
            'Undecidability means no single algorithm halts with a correct YES/NO answer on ALL arbitrary inputs; a bounded search only explores finite depth D.',
        },
        {
          id: 'm5-e4-post-2',
          question: 'In the Halting Problem proof, if HM(IM, IM) returns NO, what does IM(IM) do?',
          options: [
            'Loops forever',
            'Halts immediately, contradicting HM’s prediction',
            'Asks the user for another input',
            'Outputs YES and loops',
          ],
          correctIndex: 1,
          explanation:
            'IM is defined to do the exact opposite of HM: if HM says NO (will not halt), IM halts immediately—contradicting HM.',
        },
      ],
      SimulationComponent: Exp4UndecidabilitySim,
    },
  ],
};
