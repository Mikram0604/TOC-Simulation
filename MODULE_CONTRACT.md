# Module Integration Contract (`MODULE_CONTRACT.md`)

This document defines the strict TypeScript interfaces, folder structure, and ownership rules allowing all five team members' modules (`module-1` through `module-5`) to integrate into one unified React + Vite application without coupling or duplication.

> **Note on Legacy Reference:** The root file `CONTRACT.md` reflects an earlier plain-HTML/JS team draft and is preserved untouched as a reference material. All active development in `src/` follows this TypeScript/React contract.

## 1. Directory & Ownership Structure

```text
src/
├── app/
│   ├── App.tsx                # Application shell & view routing
│   ├── router.tsx             # Hash-based client router (works on static hosts & GitHub Pages)
│   └── ModuleRegistry.ts      # Central registry importing all 5 modules
├── components/                # Shared UI components (Navbar, Sidebar, ExperimentLayout, SimulationControls, Quiz)
├── modules/
│   ├── module-1/index.ts      # Team Member 1
│   ├── module-2/index.ts      # Regular expressions and regular languages (Suman Nayak, @Spryzen777)
│   ├── module-3/index.ts      # Team Member 3
│   ├── module-4/index.ts      # Team Member 4
│   └── module-5/index.ts      # Team Member 5 (Ikram)
├── shared/
│   ├── types/                 # Authoritative TypeScript interfaces
│   ├── hooks/                 # Shared hooks (progress, simulation player, router)
│   └── utils/                 # Shared helpers
└── styles/
    └── theme.css              # Design tokens & Tailwind v4 theme mapping
```

## 2. Required Module Entry Point

Each module directory (`src/modules/module-N/`) **MUST** export a single `ModuleDefinition` object from `src/modules/module-N/index.ts` (e.g. `export const module5: ModuleDefinition = { ... }`).

```ts
export type ModuleId = 'module-1' | 'module-2' | 'module-3' | 'module-4' | 'module-5';

export type ModuleStatus = 'implemented' | 'placeholder';

export interface ModuleDefinition {
  id: ModuleId;
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  shortTitle: string;
  description: string;
  syllabusHours?: number;
  textbookSections?: string[];
  topics: string[];
  status: ModuleStatus;
  owner?: string;
  experiments: ExperimentDefinition[];
}
```

### Module 2 integration

Suman Nayak maintains `module2` on `feature/module-2`. Its five experiments share the lab layout. The ε-NFA builder belongs to the RE to FA experiment. The editor stores state positions separately from transition rules. Moving a circle preserves the active trace. Changing the machine or word invalidates the trace and written answer. A draft with an unresolved transition cannot run.

See the [Module 2 guide](src/modules/module-2/README.md) for examples and checks.

## 3. Experiment Interface

Every experiment declared inside `ModuleDefinition.experiments` must conform to `ExperimentDefinition`:

```ts
export interface ExperimentDefinition {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  aim: string;
  learningObjectives: string[];
  theory: TheorySection[];
  procedure: string[];
  observations: string[];
  pretest: QuizQuestion[];
  posttest: QuizQuestion[];
  /** React component rendering the interactive simulation workspace. */
  SimulationComponent: ComponentType<SimulationComponentProps>;
}
```

When a student selects an experiment, the main app wraps `experiment.SimulationComponent` inside the shared `ExperimentLayout` automatically—modules **must not** render their own `Navbar`, `Sidebar`, or `ExperimentLayout`.

## 4. Rules for Team Integration

1. **Zero Cross-Module Imports:** `module-A` must never import files from `module-B`.
2. **Use Shared Primitives:** Always reuse `SimulationControls`, `Quiz`, and shared types from `@/shared/types`.
3. **Separate Engine from UI:** Put pure deterministic TypeScript algorithms (automata runners, grammars, TM steppers, solvers) in `src/modules/module-N/engine/` with zero React imports so they can be unit-tested via `npm test`.
4. **Guard Against Infinite Loops:** Every execution engine must enforce a finite step limit (e.g., `2000` steps) and return an explicit status (`'accepted' | 'rejected' | 'step_limit' | 'error'`).
5. **Hash Routing Compatibility:** Navigation uses `#/module-5/exp-1` style hash URLs so GitHub Pages and static deployments never 404 on refresh.
6. **Clean Placeholders:** Unimplemented modules set `status: 'placeholder'` and `experiments: []` without fabricating syllabus topics.
