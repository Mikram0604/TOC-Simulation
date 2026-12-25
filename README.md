# Theory of Computation — Interactive Virtual Lab

A unified, interactive web-based virtual laboratory for **Theory of Computation**, inspired by the IIIT Hyderabad Automata & Formal Languages Virtual Lab (`https://afl2-iiith.vlabs.ac.in/`) and rebuilt with deterministic step-by-step simulations, visual explanations, and structured laboratory experiments.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v3**
- **Lucide React**
- **Vitest** (deterministic simulation engine unit tests)

## Architecture

- `src/app/` — Application shell, hash router, and central `ModuleRegistry.ts`.
- `src/components/` — Shared layout (`Navbar`, `Sidebar`, `ExperimentLayout`, `SimulationControls`, `Quiz`).
- `src/modules/module-1` .. `module-5` — Self-contained syllabus modules adhering to `MODULE_CONTRACT.md`.
- `src/shared/` — Authoritative TypeScript types, hooks, and persistence utilities.
- `src/styles/theme.css` — Centralized CSS custom properties for effortless theming.

## Module 5 Coverage (Implemented)

Selected topics from the Module 5 syllabus (**Hopcroft, Motwani & Ullman Sections 8.1, 8.2, 8.4, 9.1, 9.2**) and course notes, with additional practice questions.

1. **Experiment 1 — Interactive Turing Machine Simulator** (`8.1`, `8.2`)
   - Deterministic 7-tuple TM engine with predefined syllabus languages (`0ⁿ1ⁿ`, `aⁿbⁿ`, `0ⁿ1ⁿ2ⁿ`, `aⁿbⁿcⁿ`, palindromes over `{a, b}`, strings containing `001`) and read-only state diagrams, transition tables, and live ID traces.
   - Live tape visualization, movable R/W head, responsive state transition diagram/table highlighting, instantaneous description (`⊢`) trace, and step limit protection.
2. **Experiment 2 — Extensions to Basic Turing Machines** (`8.4`)
   - Interactive Multi-Tape TM simulator (2-tape fast `0ⁿ1ⁿ` vs single-tape step-count comparison), Non-Deterministic TM (NTM) BFS computation tree explorer, and Linear Bounded Automata (LBA) bounded-tape simulator.
3. **Experiment 3 — Undecidability & Post Correspondence Problem** (`9.1`, `9.2`)
   - Interactive Halting Problem ($HM / IM$) contradiction explorer, decidable and recognizable language reference cards, and a real bounded **Post Correspondence Problem (PCP)** domino workbench with playable step-by-step walkthrough preloaded with all worked examples.

## Module 2 · Regular expressions and regular languages

[Module 2](src/modules/module-2/README.md) includes five experiments, 81 practice and past-paper entries, and a drag-and-drop ε-NFA editor with worked VTU answers. Open the regular expression to finite automaton experiment to try the editor.

## Scripts

```bash
npm install
npm run dev      # Start local dev server
npm run test     # Run Vitest simulation engine tests
npm run build    # Type-check and build production bundle
npm run preview  # Preview production build
```
