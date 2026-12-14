# Design System & UI Conventions (`DESIGN.md`)

> **Theme Status:** Deliberately neutral and token-driven. Final colour palette, typography, and detailed visual styling will be applied later by updating CSS custom properties in `src/styles/theme.css` without touching component or module logic.

## 1. Styling Architecture

All visual styling flows through semantic CSS custom properties defined in `src/styles/theme.css` and exposed to Tailwind CSS v4 via `@theme inline`:

- **Surface tokens:** `--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--bg-muted`
- **Text tokens:** `--text-primary`, `--text-secondary`, `--text-muted`
- **Border tokens:** `--border-subtle`, `--border-strong`
- **Accent & Semantic tokens:** `--accent-primary`, `--accent-primary-fg`, `--status-accept`, `--status-reject`, `--status-running`, `--status-warn`
- **Typography tokens:** `--font-sans`, `--font-mono`
- **Radius & spacing tokens:** `--radius-sm`, `--radius-md`, `--radius-lg`

### Rule for Contributors
- Never hardcode hex/rgb color values inside module components. Use Tailwind semantic utility classes (`bg-surface`, `text-primary`, `border-subtle`, `bg-accent`, `text-accept`, `text-reject`, `font-mono`, etc.) or CSS custom properties.

## 2. Application Shell & Layout

- **Top Navbar (`Navbar.tsx`):** Fixed-height top bar with application title, mobile sidebar drawer toggle, active module breadcrumb, and quick link back to the Dashboard.
- **Sidebar Navigation (`Sidebar.tsx`):** Persistent on desktop (`lg:` and up), slide-over drawer on mobile/tablet (`< lg`). Lists:
  - Dashboard Home
  - All 5 Modules (`module-1` through `module-5`) with status badge (`Ready` / `Placeholder`) and expandable experiment list.
- **Responsive Targets:** Usable from `360px` mobile width up to wide desktop viewports.

## 3. Common Experiment Structure (`ExperimentLayout.tsx`)

Every experiment in every module renders through `ExperimentLayout`, enforcing the 8-section Virtual Lab structure:

1. **Aim** — Concise statement of what the experiment demonstrates.
2. **Theory** — Mathematical formulation (7-tuple, definitions, theorems, exam context) kept crisp and scannable.
3. **Learning Objectives** — Measurable outcomes for the student.
4. **Pretest** — Short diagnostic MCQ quiz via `Quiz.tsx`.
5. **Interactive Simulation** — Central interactive workspace using `SimulationControls.tsx`, step trace / tape / state diagram / explanation panels.
6. **Procedure** — Guided steps for conducting the lab experiment.
7. **Observations and Results** — Structured takeaways, trace log, and formal verification summary.
8. **Posttest** — Assessment MCQ quiz via `Quiz.tsx` with instant feedback and explanations.

## 4. Simulation UX Conventions

- **Deterministic Step Execution:** Engines compute or step deterministically with an explicit step cap (`maxSteps`, default `2000`) to prevent browser freezes on non-halting inputs.
- **Plain-English Step Narration:** Every simulation step provides a concise human-readable explanation alongside formal notation (e.g., instantaneous descriptions `⊢` and transition rules `δ(q, X) = (p, Y, D)`).
- **Accessible Controls (`SimulationControls.tsx`):** Reset, Previous Step, Play/Pause, Next Step, Speed selector (`0.5x`, `1x`, `2x`, `4x`), and a scrubbable step timeline slider.
- **Visual Clarity:** Monospace font (`font-mono`) for all tape symbols, strings, transition tuples, and instantaneous descriptions.
