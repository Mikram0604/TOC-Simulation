# TOC Virtual Lab · Design guide

**One website, five modules.** A student should be able to move from a regular expression to a Turing machine and immediately know where to type, how to step back and how to write the answer.

The team shares one visual system based on Automata Studio. Each contributor keeps their module’s original teaching flow for now. The order of explanations, written answers and optional features can change after students try the lessons and contributors review the feedback.

See the [student journey and acceptance checks](docs/PRD.md) and the [implementation and migration guide](docs/TRD.md).

## 1. Current teaching flows · Open for review

[Open the offline design reference](docs/TOC-Design-Preview.html) by downloading the HTML and opening it locally. Try **Build an ε-NFA**. Drag a handle between states, then drop ε on the line to add a transition or on a label to replace it. Contributors can adapt these interactions after review.

**For now, keep the flow already used in your module.** Ikram’s flow organizes a lab experiment. Suman’s flow guides a student through an individual question. They can work together, and contributors can adapt either one after review.

### Ikram’s original flow · Module 5 virtual lab

The dashboard, sidebar and navbar lead to an experiment. `ExperimentLayout` groups eight learning sections into five tabs. **Interactive Simulation opens first.** Students can move between tabs in any order.

| Tab | What the student does |
| --- | --- |
| 1. Aim, Theory & Objectives | Read the goal, key concepts and expected learning outcomes. |
| 2. Pretest | Check prerequisite knowledge and review the explanations. |
| 3. Interactive Simulation | Choose a machine, enter a word and follow the run one step at a time. |
| 4. Procedure & Observations | Reproduce the experiment and explain the result. |
| 5. Posttest | Apply the concept to a new case and review the feedback. |

**Example from Module 5.** For the Turing machine that recognizes 0ⁿ1ⁿ, choose the preset and enter `0011`. Follow the tape head and each transition, read the explanation, then use the configuration trace to justify the verdict.

### Suman’s original flow · Module 2 Automata Studio

Start with a topic and a question. The answer develops from the basic idea to the formal solution. The exact order depends on the type of question.

1. **Choose a question.** Browse All questions, Practice or PYQs. Keep the search and scroll position when returning to the list.
2. **Understand the rule.** Keep Back and the question visible. Explain what must be true and introduce the symbols in simple language.
3. **Build the solution.** Show one expression, diagram change, table entry or proof step at a time. Explain why the step works.
4. **Show the answer.** Present the final expression, machine or conclusion. Include the derivation in a readable VTU-style answer where appropriate.
5. **Try it.** For machine and expression questions, test a matching word, a counterexample and ε where relevant. For proofs, revisit the argument and its assumptions.

**Example from Module 2.** For words ending in `abb`, the original lesson follows **Rules → Explanation → Final expression → String checker**. Explain the arbitrary prefix, append `abb`, show `(a+b)*abb` and compare `aabb` with `abba`.

### Features under review

These ideas can be tried inside either flow. Contributors can keep, change or leave out individual features based on the topic and feedback.

| Feature | Suggested behaviour |
| --- | --- |
| Playback | Use one `SimulationControls` bar with Reset, Previous, Play/Pause, Next, speed and timeline. Start paused at step 0. Reset keeps the input. Editing the input clears the old result. |
| Bring your own question | Place **Build your own** beside Practice and PYQs. Let students paste text, attach an image or document, or draw a machine. Keep manual entry available. |
| Review and edit | Show the source beside the draft, flag uncertain labels with **?**, and let students correct states and arrows before running. Include text and keyboard editing, undo and export. |
| Answer views | Try **Learn**, **Simulate** and **VTU answer** as views of the same problem. Preserve the input and current step when switching views. |
| Optional AI | Show where processing will happen. Default to the device. Preview any data that would leave the device and require explicit opt-in. |

**What stays consistent.** Follow the shared integration contract. Keep the diagram, explanation and answer mathematically consistent. Never guess an unclear rule. For example, on input `1` the path q0 → q1 → q2 with labels `0, 1` fails, while `ε, 1` succeeds if q0 is the start, q2 is final and there are no other arrows.

### How contributors can revise either flow

After students try a lesson, ask where they got stuck and whether they could write the answer independently. Contributors can then reorder steps, change the depth of explanations, revise the VTU answer format or adjust features. Record the feedback and proposed change in the module PR. Coordinate changes to shared tabs, controls or navigation with the shared owner.

## 2. Use the Automata Studio palette

These are the original screen colours from `Automata-Studio-VTU.html`. The source column helps port old CSS. New code uses the shared names in `src/styles/theme.css`. Set `data-theme="day"` or `"night"` once on `<html>`.

| Role | Original | Shared variable | Day | Night |
| --- | --- | --- | --- | --- |
| Page | `--canvas` | `--bg-canvas` | #F5F7FB | #101522 |
| Panel | `--sheet` | `--bg-surface` | #FFFFFF | #192134 |
| Work area | `--soft` | `--bg-elevated` | #EEF2F9 | #212C43 |
| Main text | `--text` | `--text-primary` | #192742 | #EDF2FF |
| Supporting text | `--sub` | `--text-secondary` | #52637D | #BAC7DF |
| Divider | `--stroke` | `--border-subtle` | #D8E0EC | #35435E |
| Focus, active path | `--accent` | `--accent-primary` | #5244C4 | #BBB2FF |
| Active background | `--tint` | `--accent-primary-soft` | #EEECFF | #352F61 |
| Filled action | `--btn` | `--action-bg` (new) | #5143BF | #584AC0 |
| Accepted | `--yes` | `--status-accept` | #00745E | #80E9CA |
| Accepted background | `--good` | `--status-accept-soft` | #DFF7EE | #153E39 |
| Caution or limit | `--no` | `--status-warn` | #954913 | #FFCA86 |
| Caution background | `--warm` | `--status-warn-soft` | #FFF0D9 | #453421 |
| Rejection or error | `--error` | `--status-reject` | #B22F53 | #FF99AE |

Use violet for the current operation, teal for success, amber for an inconclusive limit and rose for a failure. Always name the state. Keep white text on the dark filled action in both modes. The lighter night violet is for text, outlines and paths.

- **Type.** Georgia, then serif, for the question and answer headings (28–46 px). Segoe UI, then system sans, for explanations (16 px, line height 1.55). Consolas, then monospace, for strings, transitions, tape and trace (14–16 px). Keep superscripts and subscripts legible.
- **Spacing.** Use 4, 8, 12, 16, 24 and 32 px gaps. Use 10 px control corners, 16–20 px panel corners, thin dividers and little shadow. Place related items in one panel. Keep the question visually stronger than the controls.
- **Layout.** Fit the available shell width, up to about 1100 px. Use a 60/40 diagram and explanation split when both fit. Below 760 px of **workspace width**, stack question, input, diagram, controls, explanation and answer. At 360 px, scroll wide tapes and tables inside their own labelled regions. Keep the page within the viewport.
- **Theme.** One accessible sun/moon control in the shared header. Remember an explicit choice and otherwise follow the device. Switching theme must preserve the active step. Check SVG labels, arrowheads and inputs in both modes.

## 3. Draw and explain one step

Use SVG for states and edges, HTML for tape cells, text and tables. Use a start arrow, a double ring for final states and a labelled highlight for the current state. Separate opposite edges, show loop labels and keep arrowheads clear of circles. A final state can also be active. Preserve both marks.

| Simulation | Show in the current frame | Explain in one sentence |
| --- | --- | --- |
| Finite automaton | Consumed prefix, current set, labelled transition | “Read b from q1. We now have the suffix ab, so move to q2.” |
| ε-NFA | Closure before and after a symbol, all live branches | “This ε edge changes the state without consuming input.” |
| State elimination or Kleene | Old value, incoming path, loop, outgoing path, new value | “The star allows zero or more passes through the loop.” |
| Grammar or stack | Production or transition and before/after forms | “Replace the leftmost variable using this production.” |
| Turing machine | Head, state, read, write, direction and changed cell | “Replace 0 with X, then move one cell right to find a partner.” |
| Proof | Current assumption, chosen object and justified implication | “Among the first p + 1 visits, two visits must share a state.” |

Keep ε (empty word), ∅ (empty language) and the tape blank distinct. For an NFA, use δ on one state and the union of its destinations over a set of states. For an ε-NFA, take ε-closure at the start and after each symbol. A machine reaching its step cap has **no verdict**. A complete derivation ends with its expression or proof conclusion.

## 4. VTU-style answer templates · Open for review

These are starting points. Contributors can adapt the order, detail and examples after student feedback and peer review. Follow the question and any available course marking scheme.

- **Construct or convert** — Given language and alphabet → idea → formal definition or rule → labelled diagram/table → substitutions or trace → final result and check.
- **Trace** — Given machine and word → initial configuration → one row per step → final configuration → verdict with reason.
- **State and prove** — Precise statement with quantifiers → assumptions → numbered deductions with reasons → conclusion. For a nonregularity proof handle **every** permitted split.
- **Define or compare** — Definition → essential properties or comparison table → short example.

**Worked example.** Give an RE over {a, b} for all words ending in abb. The prefix may be any word, including ε, so write `(a+b)*`. Append the fixed suffix `abb`. The result is **`(a+b)*abb`**. Here `+` means union. The words `abb` and `aabb` match. The word `abba` fails because it ends in `bba`. The empty word has no required suffix.

## 5. Integration and review

- Follow [MODULE_CONTRACT.md](https://github.com/Mikram0604/TOC-Simulation/blob/main/MODULE_CONTRACT.md) for active code and [CONTRIBUTING.md](https://github.com/Mikram0604/TOC-Simulation/blob/main/CONTRIBUTING.md) for ownership. [CONTRACT.md](https://github.com/Mikram0604/TOC-Simulation/blob/main/CONTRACT.md) records the earlier HTML prototype. Keep its teaching ideas. Its build rules are historical.
- Use React, TypeScript, Vite and the existing **Tailwind 3** configuration. `tailwind.config.js` maps variables to `bg-surface`, `text-ink`, `text-ink-secondary`, `border-border-subtle`, `text-accent` and `text-accept`. Resolve new names with the shared owner. Keep colour values out of individual modules, including SVG attributes.
- Each owner supplies `src/modules/module-N/index.ts`, pure bounded engines, tests and a simulation component. Reuse the registry, shell, quiz and player. Keep module imports independent. Keep private notes and user files out of the repository.

### Before review

- [ ] Back, refresh and keyboard navigation work. Focus is visible and sticky rows do not cover content.
- [ ] Where present, the diagram, timeline, text trace and written answer agree at the first, middle and final steps.
- [ ] Check day and night at 360 px and laptop width. Provide text equivalents, labelled controls, 44 px touch targets and reduced motion.
- [ ] Hand-check a normal case, counterexample, boundary case, invalid input and limit where applicable. Restart and switch modules during playback.
- [ ] For lessons with recognition or a diagram editor, run a question with AI off. Change a doubtful label from 0 to ε, rerun and verify that both the trace and the written answer change.
- [ ] Run `npm test` and `npm run build` with the repository lockfile before merging. Include a sample input and expected result in the PR.
