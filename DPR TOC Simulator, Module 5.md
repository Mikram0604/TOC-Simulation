# Detailed Project Report: Theory of Computation Simulator, Module 5

Prepared by Ikram, BE (AI/ML) · December 2026

## 1. Abstract

The TOC Simulator is a web-based learning tool for Theory of Computation, built by a team of five with one module per member. This report covers Module 5: Turing machines and undecidability. It lets a student enter a string, watch the machine process it move by move, and see why it is accepted or rejected.

## 2. Problem Statement

Turing machine problems are usually studied as static transition tables and written move sequences. A student cannot easily see how the head, tape and state change together, or test a new input without tracing it by hand.

## 3. Objectives

- Simulate the Turing machine problems of Module 5 step by step.
- Show the tape, head, state, transition used and instantaneous description at each step.
- Allow student-chosen inputs with a clear Accept or Reject result.
- Explain Post’s Correspondence Problem and the other theory topics interactively.

## 4. Scope

**Included:** Turing machine simulations, PCP, halting problem, undecidability, multitape and non-deterministic Turing machines, linear bounded automata and programming techniques.

**Excluded:** Modules 1 to 4, user accounts, server-side storage and a general-purpose machine editor.

## 5. Existing and Proposed System

The reference system is the IIIT Hyderabad Virtual Lab (Automata and Formal Languages II), which lets students change the machine and input and step through transitions. The proposed module follows the department’s own question list and adds autoplay with speed control, a plain-English explanation of each move and the exam-style move sequence.

## 6. Requirements

### Functional

| ID | Requirement |
| --- | --- |
| F1 | Select a problem and enter an input string |
| F2 | Previous, next, play, pause, reset and speed controls |
| F3 | Display tape, head, state and highlighted transition |
| F4 | Reject invalid symbols with a message |
| F5 | Show the result and the instantaneous descriptions |

### Non-functional

- Runs in a modern browser on phone or laptop.
- Needs no installation, backend or internet connection when opened locally.
- Stops any run at 2000 steps.

**Technology:** HTML, CSS and JavaScript; Git and GitHub; GitHub Pages for hosting.

## 7. System Design

The site is static. A shared folder holds the theme, navigation bar and step controls. Module 5 has its own folder with two parts:

- **machines.js:** machine definitions as transition rules, and the simulation engine.
- **index.html:** input, tape view, transition table and explanations.

**Flow:** choose problem → enter string → engine computes all configurations → student steps through them → result shown.

**Algorithm:** start in q0 at the first symbol. Look up the rule for the current state and symbol, write, move the head and change state. Repeat until the state is qf (accept), no rule exists (reject) or the step limit is reached.

## 8. Turing Machine Problems

| Language | Method |
| --- | --- |
| 0ⁿ1ⁿ, n ≥ 1 | Mark one 0 as X and one 1 as Y in each pass |
| aⁿbⁿ, n ≥ 1 | Same marking method |
| 0ⁿ1ⁿ2ⁿ, n ≥ 1 | Mark one of each symbol (X, Y, Z) in each pass |
| aⁿbⁿcⁿ, n ≥ 1 | Same marking method |
| Palindromes over {a, b} | Erase the first symbol and match it with the last |

## 9. Testing

The engine was checked automatically against each language definition for all strings up to 9 symbols.

| Machine | Strings tested | Failures |
| --- | --- | --- |
| 0ⁿ1ⁿ | 1,023 | 0 |
| aⁿbⁿ | 1,023 | 0 |
| 0ⁿ1ⁿ2ⁿ | 29,524 | 0 |
| aⁿbⁿcⁿ | 29,524 | 0 |
| Palindromes | 1,023 | 0 |

Browser and phone testing of the interface is still pending.

## 10. Status and Schedule

| Date (December 2026) | Work | Status |
| --- | --- | --- |
| 14 | Turing machine engine and simulator page | Built; browser testing pending |
| 14 | PCP playground | Planned |
| 15 | State diagrams | Planned |
| 16 | Theory topic pages | Planned |
| 17–23 | Internal examinations | No development |
| 24–26 | Team integration | Planned |
| 27 | Testing and review preparation | Planned |
| 28 | Submission | Planned |

## 11. Risks

| Risk | Mitigation |
| --- | --- |
| Short build window because of internals | Finish the core module before 17 December |
| Integration problems between modules | Shared contract file and early merging |
| Errors in source notes | Verify every answer by hand or by test |

## 12. Expected Outcome and Future Work

Students will be able to test Module 5 problems with their own inputs and follow each decision the machine makes. Later versions could add a custom machine builder, a multitape simulation and practice quizzes.

## 13. References

1. Hopcroft, Motwani and Ullman, *Introduction to Automata Theory, Languages, and Computation*, Chapters 8 and 9.
2. IIIT Hyderabad Virtual Labs, Automata and Formal Languages II: https://afl2-iiith.vlabs.ac.in/
