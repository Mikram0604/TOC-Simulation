# Technical requirements · One site, five independent modules

**Decision** — Continue the React 19, TypeScript 5, Vite 6, Tailwind CSS 3 and Vitest 3 project in the repository. Use SVG for graph geometry and ordinary HTML for equations, forms, tape cells, traces and tables. Keep one static build. Keep the original standalone HTML as a reference for visual and behavioural checks.

## Reference points

Reviewed [main at e06503e](https://github.com/Mikram0604/TOC-Simulation/tree/e06503e0d552d50fddafed0546f871de37fd9dec) and [Ikram’s Module 5 at 9cb5477](https://github.com/Mikram0604/TOC-Simulation/tree/9cb547736122a74ceef412fc0610ad59aed005c3/src/modules/module-5). The newer branch updates three experiment views and module content. Its Turing machine simulator computes a bounded run, passes the step count to `useStepPlayer` and draws a snapshot through the tape and state views.

| File | Decision |
| --- | --- |
| `CONTRACT.md` | Historical single-file HTML draft. Preserve question-first teaching, hand checks and bounded steps. |
| `MODULE_CONTRACT.md` | Active module boundary, TS engines, shared shell, no cross-module imports. Check the exact types in `src/shared/types/module.ts`. |
| `CONTRIBUTING.md` | Work under the assigned module and submit a PR to main. Coordinate shared changes with the owner. |
| `DESIGN.md` | Common palette, typography, visual states and answer patterns. |
| `package.json`, lockfile and `tailwind.config.js` | Actual version and utility mapping. The existing v4 wording in older docs is stale. Use the v3 configuration. |

## Ownership and file map

| Path | Role |
| --- | --- |
| `src/app/ModuleRegistry.ts`, `router.tsx`, `App.tsx` | Shared owner registers the five definitions, resolves hash URLs and records progress. |
| `src/styles/theme.css`, `src/components/` | Shared owner applies the theme and maintains Navbar, Sidebar, ExperimentLayout, Quiz and SimulationControls. |
| `src/modules/module-N/index.ts` | Export `moduleN: ModuleDefinition` with unique stable IDs, verified content and `SimulationComponent` references. |
| `src/modules/module-N/data/` | Questions, presets, source labels and answer copy with stable IDs. |
| `src/modules/module-N/engine/` | Pure TypeScript computations. No React, DOM, timers or storage. |
| `src/modules/module-N/engine/__tests__/` | Vitest examples, limits, correctness and determinism checks. |
| `src/modules/module-N/experiments/` | React simulation component, inputs, run selection, player and completion. |
| `src/modules/module-N/components/` | SVG, tables, narration and lesson views fed by the chosen step. |

## Proposed input and AI features

Keep Ikram’s existing lab flow and Suman’s question flow during migration. Contributors can adapt both after feedback and review, as described in the [design guide](../DESIGN.md). The pipeline below applies to modules that adopt these features. The existing module interfaces and shared ownership rules still apply.

Keep one static site. Lazy-load the editor, PDF reader, image processor or model adapter only when selected. Run heavy parsing off the main thread. Load just the chosen page of a document. Keep diagram geometry separate from machine semantics.

1. **Classify.** Capture the exact question, selected page and desired operation. Try a structured parser and indexed question bank first. Normalize spacing and search terms for lookup. Preserve case, literal symbols, ε, ∅ and blank B in the solver input.
2. **Extract.** Read selectable text before OCR. For a drawing, locate circles, double circles, start markers, arrowheads, labels and loops. Associate each arrow with a source and target. Represent unreadable fields explicitly. A text OCR result alone does not establish a directed graph.
3. **Validate and review.** Treat uploads and model output as data. Bound file size and page count, validate fields against the topic schema, highlight uncertainty and show the reconstructed graph. Do not run unresolved drafts. For a DFA check exactly one destination per state and symbol and forbid ε edges. For an NFA retain all destinations. For an ε-NFA use visited sets to close cycles.
4. **Compute and verify.** Run the topic engine once per confirmed input. Invalidate computation on semantic edits. Reuse it on drag, theme, speed and view changes. Reject stale async responses. For equivalence, use an actual decision procedure or label finite samples as examples. A single split never proves a pumping-lemma argument.
5. **Teach.** Use the same frame data for visual state, everyday explanation, formal rule and written trace. Give any optional explanation model only the current question and relevant steps. Preserve engine-produced symbols and verdict. If verification fails, fall back to the deterministic template.

### Provider policy

| Route | Use when | If unavailable |
| --- | --- | --- |
| Local algorithms and lesson content | Always available on the core path | Offer the supported operations or manual editor for unfamiliar content. |
| Browser model | Student requests assistance and the device supports the required modality | Skip model downloads by default. Keep manual work intact. |
| Local service such as Ollama | Student explicitly selects their own local installation and compatible model | Let them reconnect or use manual input. Do not scan for services. |
| Cloud AI | Separate opt-in per request, with an approved authentication mechanism, recipient and payload preview | Leave disabled if the site cannot handle authentication safely. Never embed shared credentials or silently send a file. |

For a static deployment, the default is no outgoing AI traffic. Avoid retaining questions, blobs, model output or provider secrets in local storage. Keep only expected preferences and progress. Revoke object URLs on removal, cancel in-flight work when the source changes and destroy model sessions when finished.

### Reference editor contract

The kit includes a small pure TypeScript example for finite automata only. It accepts `states`, `alphabet`, `start` and `final` headers, then one `from symbol to` rule per line. Keep the stable state names separate from their screen positions. `eps` or `ε` is an epsilon edge. `?` is a draft-only label. The sample deliberately caps states at 8, arrows at 32, symbols at 6 and input at 48. These are preview limits. Other experiments choose limits based on their own complexity.

The image button uses the [browser Prompt API](https://developer.chrome.com/docs/ai/prompt-api) only when an image-capable model is already available. The transcript still requires review. The standalone preview has no remote provider, PDF parser or model installer. For the shared app, evaluate a page-scoped PDF reader and local OCR separately. Keep those dependencies out of the initial bundle.

## How a run works

1. Resolve `#/module-5/exp-1-turing-machine`, or the chosen registered experiment, through the shared router. Keep question selection local. Coordinate any additional hash segments with the owner.
2. Normalize only documented notation. Distinguish ε, ∅ and blank B. Reject out-of-alphabet input before running. Bound input size, graph growth, recursion and total work **during** computation. Default to 2,000 transitions where applicable.
3. Compute once per problem, input and settings. Start the trace with a snapshot at index 0. Copy changed arrays so stepping back never shows future state. Keep the result separate from the currently visible step.
4. Feed the trace length to `useStepPlayer`. Connect its index, speed, playback and seek handlers to `SimulationControls`. Read one snapshot per render. The visual, rule, explanation and trace row use that same index. Speed changes timing only.
5. Pause and reset on edit. Pause on leaving the simulation. Release timers, observers and any local file URLs on unmount. Report valid completion once, including a correct rejection. Never complete a failed or truncated run automatically.

A local example type for recognizers follows. The public contract stays unchanged. For conversions, use a local result containing the expression and derivation. Proofs return justified statements rather than an acceptance verdict.

```ts
import type { ExecutionOutcome } from '@/shared/types'

type Frame<T> = Readonly<{
  index: number
  snapshot: T
  rule: string
  explanation: string
}>

type Run<T> = {
  steps: readonly Frame<T>[]
  outcome: Exclude<ExecutionOutcome, 'idle' | 'running'>
  message?: string
}
```

For a DFA, a snapshot can store a state and consumed length. An ε-NFA stores a closure of possible states. A TM stores a tape, head and state. Prefer the existing `TMRunResult` for Module 5. Adapt a view when a module already has a clear type. Avoid a shared mega-interface.

## Port the original HTML in small slices

| Original piece | Destination | Check before moving on |
| --- | --- | --- |
| Question bank, sample strings and theory | `data/` and `index.ts` | Same prompts, examples and source labels. No embedded personal pages. |
| Calculation functions | `engine/` | Compare accepted, rejected and empty inputs against a hand trace. |
| Existing SVG and interaction logic | Module components | Preserve coordinates, step order, highlights and keyboard controls. A temporary typed adapter may mount legacy JS inside one element and clean up on unmount. |
| Header, theme, timers and controls | Shared shell and player | Remove duplicate headers, global CSS, document listeners and competing timers. |
| Standalone navigation | Registered module entry and hash links | Reload, go back, switch modules and return. Avoid iframes and independent app roots. |

Pilot the ending-in-abb example first. Port the remaining Module 2 topics only after the pilot agrees with the original. Other owners can work independently using the same interfaces. Keep the original HTML available for comparison throughout.

## Shared theme rollout

1. The shared owner reviews the separate reference CSS against `src/styles/theme.css`. Keep the Tailwind directives and existing variable names. Add the day/night values, action colours, focus style and heading font. Check older hard-coded SVG fills and strokes.
2. Set `document.documentElement.dataset.theme` once from a saved day/night preference or the OS preference. Provide one labelled switch in Navbar. Theme changes must leave the run intact.
3. Reuse the semantic utilities. In night mode a light accent is suitable for text. Filled buttons need the darker action colour. Check active tabs, disabled controls, quiz feedback, tape and diagram together.
4. Review the shared progress effect in `src/app/App.tsx` before rollout. The registry returns a fresh match object. Tracking the module and experiment IDs avoids re-recording a visit on idle renders. Verify one recent visit after playback and no idle writes. Coordinate this fix separately.

## Performance and Rust

Keep rendering in the browser with React, HTML and SVG. Start with small deterministic TypeScript runs. If a specific conversion stalls on representative inputs, measure engine time separately from drawing, bound growth, cache repeated calculations and try a Web Worker. If computation still dominates, benchmark a single Rust/WebAssembly engine behind the same typed interface. Include compilation, transfer and startup costs. Require matching traces and team agreement before adding a build dependency. Rust will not fix overlapping SVG labels or expensive DOM updates.

## Integration gate

Run `npm ci`, `npm test`, `npm run build` and `npm run preview` from the root. Exercise the built hash links under the intended site path, including reload. Compare hand traces, seek backwards, change input during playback and switch modules while playing. Test keyboard, day/night and 360 px layout. Keep the shared design review separate from the module contribution.
