# TOC Virtual Lab · Rebuild blueprint

**Reference revision** `27cdd2c13e7d0d173079e6a88147277f09614050` · `Mikram0604/TOC-Simulation` · `feature/module-2`

This specification describes the whole working site at this revision. The last two changes add the FA preview in the question picker and complete language prompts. The reference is the running app, including its actual limitations. The standalone design preview, older single-file studio and proposed features in planning documents have different scopes.

## 1. Give this instruction to the coding model

> Reproduce the supplied TOC Virtual Lab in a fresh working directory. First locate package.json, package-lock.json, src/ and the 23 paper images. Restore the supplied implementation intact when available. Run the app and record the reference views before making changes. If the source is available through Git, use the pinned revision above. Preserve all copy, Unicode notation, data order, routes, SVG geometry, component boundaries, keyboard and pointer actions, error states and local persistence. Keep the same dependencies and lockfile. Do not redesign, invent lessons, substitute sample banks, flatten the app into screenshots, send uploads off-device or implement planned features. If the only input is prose and a source file or diagram is missing, name the gap and report the result as an approximation. Work on a separate copy. Return the runnable project, install and preview instructions, test and build results and a list of any mismatches. Do not publish, merge or overwrite the reference.

### How to reproduce the exact version

1. Use the supplied source folder as the project root. A packaged reference build may also be present. Serve that separately to compare it with the new build. When working from Git, clone the repository into a fresh directory and check out the full reference revision after it is available on the remote. A branch tip moves.
2. Use the package manager lockfile. The reference checks ran with Node 26.14.0 and npm 11.21.3. Run the following from the folder containing package.json. On macOS or Linux use `npm` in place of `npm.cmd`.

```powershell
npm.cmd ci
npm.cmd test -- --maxWorkers=1 --minWorkers=1
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1
```

3. Use the URL Vite prints. Append `#/module-2/language-to-re/lesson-1` for a quick check. For development run `npm.cmd run dev`. For static hosting serve the contents of `dist/` over HTTP. Opening index.html directly from disk can block module loading. Hash routing works without per-lesson server rewrites.
4. Compare source integrity first, then run the interaction checks in section 9. Match OS, installed system fonts, zoom, viewport, device scale, theme, reduced motion and saved progress before comparing pixels. A prose description alone cannot guarantee identical rendering.

### What to preserve

| Layer | Canonical files | Responsibility |
| --- | --- | --- |
| Build | index.html, package*.json, vite.config.ts, tsconfig*.json, postcss.config.js, tailwind.config.js | React 19, React DOM, TypeScript, Vite, Tailwind 3, PostCSS, Lucide React and Vitest. Preserve the Rollup WASM override, relative base and @ alias to src. |
| Shell | src/main.tsx, src/app/{App,Dashboard,ModulePage,ModuleRegistry,router} | Mount React, resolve hash, combine module definitions, display one active screen. |
| Common UI | src/components/ | Navbar, Sidebar, ExperimentLayout, Quiz and SimulationControls. |
| Data contracts | src/shared/types/, src/shared/hooks/, src/shared/utils/storage.ts | Module definitions, progress, scores, playback, resilient browser storage. |
| Styling | src/styles/theme.css, tailwind.config.js | Global palette, typography and shell utilities. Module 2 also has scoped studio.css and editor.css. |
| Module 2 | src/modules/module-2/ | Five experiments, 81 question entries, 20 quiz questions, original paper images, drawing tools and solvers. |
| Module 5 | src/modules/module-5/ | Four Turing-machine and undecidability labs with their own data, tests and views. |
| Reserved | src/modules/module-{1,3,4}/index.ts | Keep each reserved module visible in the syllabus with its placeholder state. |

The core is a client-side static application. It needs no account, database, hosted language model, Rust service or API key. Dependency installation may need network access. Browser support determines optional local image transcription.

## 2. Recreate the application shell

**Hierarchy:** Dashboard → Module → Experiment → Question. The first three levels are managed by the shell. The last belongs to Module 2. Use “Experiment 1” through “Experiment 5” on that module’s cards and “Question 1” etc. within each lab. Preserve abbreviated breadcrumbs and numeric sidebar labels. The two teaching flows share the page frame.

| Screen | Structure and behaviour |
| --- | --- |
| Dashboard `#/` | Course title, introduction, recent activity when present and five syllabus modules in registry order. The implemented labs total nine. Derive progress from completed experiments. |
| Module `#/module-N` | Display module summary and outcomes, then ordered experiment cards. Keep the number, title, subtitle, time, status and Launch Lab action. Reserved modules show the existing lock and message. |
| Experiment `#/module-N/id` | Shared heading, Back to Module, completion action and five tabs. Initially select Interactive Simulation. Preserve the registered title and time. |
| Question `#/module-2/id/key-N` | The shell resolves the first two segments. Module 2 reads the third via data/topics.ts. The studio updates the active lesson on hashchange. Browser Back and direct refresh must work. |

Keep the five registered module IDs. Unknown module hashes resolve to the dashboard. Preserve the fallback in App for an unknown experiment. Use the existing memoized experiment lookup so recording recent activity cannot create a render loop.

**Shared tabs in order**

1. **Aim, Theory & Objectives** groups the aim, learning objectives, theory paragraphs, formulas and examples.
2. **Pretest** gives a prerequisite check. Require a selection for every question before submission. Show the score, correct answer, incorrect selection and explanation. Retry clears the local attempt.
3. **Interactive Simulation** mounts the selected simulation component. Preserve its completion callback and the exact content of each experiment.
4. **Procedure & Observations** displays the ordered procedure and observations/results side by side at large widths.
5. **Posttest** submits the score and marks the experiment complete. Keep the separate manual completion action. Pretest submission alone does not complete a lab.

**Progress.** Save `completedExperiments`, `quizScores` and `recentExperiments` in `toc_virtual_lab_progress_v1`. Use the existing `moduleId:experimentId` identity. Keep at most five recent entries with duplicates removed. The studio uses `automataTheme` independently. A clean profile starts without another person's progress or files. Storage failure must leave the teaching flow usable.

## 3. Match the visual system

Treat the stylesheets and class strings as the precise measurements. Values below assume a 16 px root at 100% zoom. System font metrics affect line breaks.

| Element | Reproduction target |
| --- | --- |
| Header | Sticky top, z-index 30, 56 px high, translucent white with blur and subtle bottom border. CPU mark, TOC Virtual Lab, breadcrumbs, progress and Home. |
| Sidebar | At 1024 px and wider use 288 px with right divider. Content sticks below the header and scrolls within the available height. Below 1024 px use the existing overlay drawer, capped at 85vw. Keep the expanded modules, status icons and active blue item. |
| Main | Flexible, min-width zero. Padding 16 px, then 24 px from 640 px. Center dashboard and experiment at max 1152 px and module page at max 1024 px. |
| Cards | Dashboard and experiment card lists use two columns from 768 px and one below. Gaps 16 px. Recent items use two columns from 640 px and three from 1024 px. Keep thin borders, quiet surfaces and restrained shadows. |
| Studio | Use the open shadow root, local styles and inherited CSS variables. Preserve the workspace toolbar, moon/sun toggle, lesson Back row, short pinned title and question number. Use the template order for titles, source links, local navigation, diagrams and written solutions. |
| Language lesson | Heading `clamp(32px,4vw,48px)`. The next sibling is `p#statement` containing `strong#languageQuestion`, weight 700, primary text, 20 px with 1.55 line height and a 17 px compact override. Keep all text readable when it wraps. |

**Palette.** Canvas #F8FAFC, surface #FFFFFF, elevated #F1F5F9, muted #E2E8F0. Ink #0F172A, secondary #334155, muted #64748B. Subtle border #E2E8F0 and strong border #CBD5E1. Primary #1D4ED8, hover #1E40AF, soft #EFF6FF, foreground white. Accept #15803D on #F0FDF4. Reject #B91C1C on #FEF2F2. Running #0369A1 on #F0F9FF. Warning #B45309 on #FFFBEB. Radius tokens 6, 8 and 12 px. Preserve the original system UI and monospace stacks. Apply the studio night-mode variables inside its scope. Do not invert the whole site.

**Diagram fidelity.** Preserve SVG view boxes, arrowhead markers, label offsets, parallel edges, self-loops, start arrows, accepting double rings and geometry calculations. Reuse the same coordinate system for hit testing, drag previews and committed objects. Keep graph positions stable between steps unless the algorithm changes the graph. Use the current text explanations and active-state labels as well as colour.

## 4. Connect the two simulation flows

**Ikram’s Module 5 flow.** React experiment → select a preset or mode → edit the input → run a TypeScript engine → render the selected tape, table or tree frame → explain the outcome. The shared useStepPlayer hook uses 650 ms as its default base delay and an 80 ms lower bound.

**Suman’s Module 2 flow.** React experiment → searchable question bank or editor → selected question → short explanation or prediction when available → construction or proof → test a word where meaningful → inspect the worked answer. The selected experiment determines which tools appear. Retain the existing differences. Learn, Simulate and VTU answer are useful teaching modes, but the current site does not impose a new three-tab interface on every page.

**Mounting contract.** Register definitions in each module’s index.ts. Keep the lazy Module 2 entry, then experiments/Studio.tsx. Player calls mountStudio or mountEditor during layout, passes the host and timeline publisher and calls destroy on unmount. The studio assembles the raw bank, language, automaton and conversion templates with inline scoped CSS. The editor has its own template and stylesheet. Maintain a single visible shared SimulationControls bar via the named slots `string`, `machine`, `proof` and `trace`. Keep instance IDs, listeners, timers, observers and temporary object URLs scoped and clean them up.

**Playback.** Publish index, total and playing. Start at step zero. The last index is total minus one. Disable stepping at the boundaries. Support Reset, Prev, Run/Pause/Replay, Next, speed 0.5×/1×/2×/4× and range seeking. The same selected frame drives input highlighting, affected objects, rule and explanation. Reset rewinds. Edits that change the problem invalidate its old result. In Module 2 divide the following base delays by speed: 1040 ms language, 2700 ms RE construction, 3100 ms conversions and proofs, 1300 ms editor. Stop when the workspace becomes inactive. Preserve the once-per-mounted-player completion logic on reaching the end of a multi-frame run.

## 5. Module 2 · Regular expressions and regular languages

The root is `#/module-2/`. Append the experiment ID for its bank. Add a slash and the indicated one-based question key for a lesson. Keep these IDs stable even if titles change.

| Experiment | ID | Question keys | Entries | Minutes |
| --- | --- | --- | ---: | ---: |
| 1. Language to regular expression | language-to-re | lesson-1 … lesson-33 | 33 | 20 |
| 2. Regular expression to finite automaton | re-to-fa | machine-1 … machine-23 | 23 | 25 |
| 3. FA to RE by state elimination | state-elimination | reverse-1 … reverse-11 | 11 | 25 |
| 4. FA to RE by Kleene’s method | kleene | closure-1 … closure-6 | 6 | 30 |
| 5. Pumping lemma for regular languages | pumping-lemma | proof-1 … proof-8 | 8 | 25 |

### Question bank and sources

Preserve the bank title, introductory hint, existing guided examples, Search questions, Add file, drop area, All questions / Practice / PYQs, live count and numbered list. Search is case-insensitive and token-based. Preserve source identifiers, variants and repeated appearances in the same row. Keep practice and exam filtering tied to the existing references. Back returns to the student’s bank context. Use data/papers.ts and the 23 matching JPEG files through Vite’s asset glob. Open the relevant scan with its source label and close action. A source reference does not imply a restated prompt is a verbatim quotation.

The reference viewer accepts PNG, JPG, WebP, PDF, TXT and MD. Retain 32 MB image/PDF and 200 KB text limits. Preserve local preview and error handling. This viewer does not solve arbitrary uploaded documents. The separate editor can optionally attempt local image transcription. A missing model always leaves manual entry available.

### Experiment 1 · Language → RE

Use `engine/languages.ts` for ordered short titles, summaries, examples, branches, rules, derivation stories, matching, explanation segments and sources. Use `data/languageQuestions.ts` for the corresponding 33 complete lesson prompts. Read both arrays at the same zero-based index. Keep short bank rows. Put the bold full question immediately below the large lesson heading, before sources and jump links.

For lesson 1 the title is **Alternating a’s and b’s**. The next line is **Write a regular expression for the language L = { w ∈ {a, b}* | no two adjacent letters in w are equal }. Include ε and all one-letter strings.** The expression is `(ε+b)(ab)*(ε+a)`. Accept ε, a, b and aba. Reject abba at its repeated b. Preserve the four local links Rules, Explanation, Final expression and String checker. Show “What must be true?”, symbol legend, optional prediction, constructed pieces, final expression and word checker in the original order. Keep the 16-character checker field and empty-word shortcuts. Do not treat ε as a consumed character.

Preserve the specific mathematical distinctions. In question 5, 000 has two overlapping occurrences of 00. Question 10 accepts a one-letter word and question 14 requires length at least two. Question 15 asks for interpretation of `(a+b)*aa(a+b)*`. Question 21 requires two non-overlapping copies of the same two-letter block with a possibly empty middle. In question 25 the vowels occur in order with intervening letters allowed.

### Experiment 2 · RE → FA

Retain all 23 rows of `engine/automata.ts`. Each specifies expression, references, initial method, sample, alternate and description. Preserve the guided `(a+b)*abb` exercise and both Draw and Try a word. Switch between ε-NFA and NFA without ε. Show the construction and input trace as distinct sequences. In the first exercise abb and baabb succeed, abba fails. A successful path must consume the whole input and reach a final state. Show competing branches and ε moves using the supplied geometry, explanations, trace data and tables.

Keep Questions and Build an ε-NFA as two workspaces. Mount the editor on first opening, then keep both mounted while switching and pause the hidden one. The editable diagram has draggable states, editable names, one start, double-circle finals, drag connections, loops, symbol and ε labels, selection, endpoint editing, reversing, curve adjustment, undo, redo and text export. Dragging one label redirects just that rule. Delete or Backspace operates on the selection. Preserve the keyboard-accessible transition list. Moving a state affects layout only.

Use the transition-list format below as a regression fixture. Import, review and confirm the diagram, then trace input `1`.

```text
states q0 q1 q2
alphabet 0 1
start q0
final q2
q0 ε q1
q1 1 q2
```

The initial ε-closure contains q0 and q1. Reading 1 reaches final q2. Replace ε with 0 and the same input fails. Replace it with ? and require review before solving. The parser accepts eps for ε. It validates the four fields, state references, alphabet, start, finals, unknown labels and duplicate transitions. Keep editor limits of 8 states, 32 arrows, 6 symbols, 48 input symbols, 4096 text characters and 2000 moves. Use cycle-safe closure. Preserve the VTU answer with definition, transition table, trace and conclusion.

### Experiments 3 and 4 · FA → RE

Use `engine/conversions.ts` as the authority for machines, input samples and elimination order. Decode each space-separated link as source index, target index and remaining individual labels. The first example uses `01a 11b 12a` with final state 2. It accepts `aa`, `aba` and `abba` and rejects `ab`. Its language is `ab*a`.

- **State elimination.** Carry the start and final markers, add ε boundaries where required, combine parallel labels by union and use ∅ for absent edges. For removed state k update each surviving pair by `Rij + Rik(Rkk)*Rkj`. Explain the entry, repeated loop, exit and existing shortcut before the removal. Keep the prescribed elimination order and original simplifications.
- **Kleene’s method.** Initialize direct edges plus ε on the diagonal. For each allowed intermediate state k apply the same path recurrence using entries from the preceding table. Keep the displayed table indices, highlighted dependencies and final start-to-accept expression. Filter the four flagged machines and display them in zero-based order [0, 3, 1, 2], followed by the two theorem lessons. These four repeats count toward the 81 entries.
- **Equivalence.** Follow the real engine’s subset construction and compiled regular expression. Compare reachable pairs of DFA states for acceptance agreement across the alphabet. A few sample words illustrate the result but cannot prove equivalence. Preserve bounded execution and explicit errors.
- **Hover preview.** In a desktop browser with hover and Popover support open Choose a question. Hover a machine row to show its original FA using buildAutomaton, originalGraph and renderAutomaton. Do not switch lessons before selection. Use the wider available side, 12 px gap, width up to 390 px, 255 px minimum available width, 14 px radius, dotted surface and maximum SVG height min(190px, 55vh). Clamp to the viewport. Hide the preview on non-graph theorem rows or mouse leave. Arrow keys, Home and End move the active option. Enter/Space select it. Escape closes without choosing. Dismiss on resize, page scroll and route change. Retain the native select for touch, unsupported browsers, keyboard-first opening and tight spaces.

### Experiment 5 · Pumping lemma

The first lesson states and proves the lemma. The seven applications use `engine/pumping.ts` for witnesses, legal splits, repetition counts, membership predicates and contradiction explanations. Keep each proof readable without replay. A correct argument assumes regularity, chooses a sufficiently long word in L for the given pumping length p, reasons about every legal split w = xyz with |xy| ≤ p and |y| > 0, then finds a repetition count i ≥ 0 that leaves L. A single bad split is insufficient. Preserve the repeated-state intuition, proof frames and interactive split controls. Distinguish invalid input, step limit and a mathematical rejection.

## 6. Module 5 · Turing machines and undecidability

Append each ID below to `#/module-5/`. Retain module-5/index.ts for its text, quizzes and order and the corresponding React experiments, engine files, TapeView and StateTransitionView. Use the existing head position, scanned symbol, highlighted transition, movement, instantaneous description and explanation from the same step.

| ID | What to reproduce |
| --- | --- |
| exp-1-turing-machine | Interactive Turing Machine Simulator, 20 min. Keep the five presets for equal two- and three-block languages and palindromes, with defaults 0011, aabb, 000111222, aabbcc and abba. Preserve custom machine editing, L/R/S moves and the 2000-step default bound. |
| exp-2-programming-techniques | Turing Machine Programming Techniques, 15 min. Preserve storage in finite control (abba), marking (1001), right shift with boundary marker (011) and multiple-track increment (1011). |
| exp-3-extensions | Extensions to Basic Turing Machines, 20 min. Default to multitape with 000111. Keep the nondeterministic contains-aba tree with aababa and selectable depth, and the bounded aⁿbⁿcⁿ demonstration with aabbcc. Preserve the engine bounds of 500 steps, 120 nodes and 1000 steps respectively. |
| exp-4-undecidability | Undecidability & Post Correspondence Problem, 25 min. Default to PCP. Keep six presets, domino editing, initial sequence [1, 2, 1, 3], top and bottom comparison and bounded search with arguments 10 and 4000. Retain halting and diagonalization views. A failed bounded search does not establish impossibility. |

## 7. Implementation order if rebuilding by hand

1. Restore the locked build, alias, global CSS tokens and module definition types. Render the shell with the same five registry records and stable links.
2. Wire shared progress, recent history, quiz grading, tab switches and playback. Check a blank profile and a returning profile independently.
3. Restore the pure engine files, fixtures and tests before drawing animations. Keep Unicode symbols, formal language syntax and parser precedence intact.
4. Restore the teaching content, 23 paper images and question order. Copy the actual templates, styles, editor, renderer and React bridge. Preserve input edits, navigation, scoped events and cleanup.
5. Restore Module 5’s four experiments from their own engines and components. Check switching repeatedly between a running Module 2 lesson and a Module 5 tape.
6. Compare at identical viewports, run the tests and build, then check the production preview from a nested URL. Record deviations against the pinned reference.

## 8. Content and privacy boundaries

Only the active app’s tracked source, build configuration, lockfile and referenced paper scans are needed to run the website. Keep the repo’s original authorship and attribution when sharing. Do not copy personal notebooks, résumés, arbitrary root scans, local uploads, browser storage, environment files, credentials, dependencies or Git history into a handoff. No arbitrary document solver, hosted AI endpoint or newly designed module is part of this snapshot. The design preview and future contributor proposals must not replace the live interaction flow.

## 9. Acceptance checks

| Check | Action and expected result |
| --- | --- |
| Build | Fresh locked install, 26 repository tests across three files, TypeScript build and Vite production bundle. Record versions and any failures. |
| Routes | Open the dashboard, all five module pages and all nine experiments. Refresh a deep link. Check the five Module 2 bank counts 33, 23, 11, 6 and 8. No missing image imports or duplicate navigation. |
| Lesson text | Open all 33 language pages. Each large title has one distinct complete bold prompt immediately beneath it. Check long prompts at phone width. Confirm the interpretive question stays interpretive. |
| Search and sources | Search a course code, change filters, open a sourced question and its scan, close it and return. Verify the list context and remaining result count. Try an unsupported local file. |
| Construction | Compare both machines for (a+b)*abb on abb, abba and ε. Step backwards, seek mid-run, change speed, reset and edit input. The old verdict must not survive an edit. |
| Editor | Exercise the three labels ε, 0 and ? on the supplied fixture. Try an ε cycle, rename and move a state, redirect one label from a group, delete, undo and export. Check both keyboard and pointer paths. |
| Conversion | Open reverse-1, preview a second choice, cancel, confirm the selected exercise stayed unchanged, then select the new choice. Check closure-1, a theorem row and native touch fallback. |
| Proofs | Try proof-1, proof-2 and the prime-length application. Check the displayed conditions against the pumping argument. Compare a valid and invalid split. |
| Persistence | Submit each quiz type, retry, complete a simulation, change studio theme, reload and revisit the dashboard. Keep scores and completion separate from temporary inputs. |
| Module 5 | Run 0011, step through a technique, inspect all extension modes, then switch between PCP, halting and diagonalization. Check the step limit is distinguishable from rejection. |
| Visual review | Compare at 1440 × 900, 1024 × 768 and 390 × 844 CSS pixels, plus the 1920-wide desktop reference at matching zoom. Check header overlap, drawer, cards, long math, arrow labels, scrollable tables, keyboard focus and theme contrast. |
| Teardown | Navigate away during playback and return several times. No background advance, duplicate controls, leaked preview, stuck overlay or extra progress write loop. |

Report which checks were automatic and which need a real browser. Passing unit tests alone does not certify pixel identity or authorize a merge.
