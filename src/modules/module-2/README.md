# Module 2 · Regular expressions and regular languages

Open Module 2 from the dashboard. Select any of the five experiments, choose a guided example or past-paper problem, and use the shared simulation controls. Each experiment has a pretest, a posttest, theory, objectives, procedure and observations.

| Experiment | Entries | Try this |
| --- | ---: | --- |
| Language to RE | 33 | Alternate a and b. Compare aba with abba. |
| RE to FA | 23 | Compare the two diagrams for (a+b)*abb. Trace abb and abba. |
| State elimination | 11 | Add S and F, then turn the loop into ab*a. |
| Kleene’s method | 6 | Click a table cell to see the substitution. |
| Pumping lemma | 8 | Move the split in aⁿbⁿ. Compare zero, one and two copies. |

The 81 entries include four automata studied by both conversion methods and two proof walkthroughs in the Kleene experiment. Source buttons open the corresponding page from the original question bank. The 23 JPEGs are separate Vite assets, so the browser requests an image only when its page is opened. Reference files added by the learner remain local to the open workspace. The file preview does not transcribe a scanned question.

## Code map

- `index.ts` supplies the experiment content and quizzes to the existing module registry.
- `experiments/` loads the React workspace on demand, drives the shared SimulationControls and reports completion.
- `engine/` contains deterministic TypeScript code for language checks, conversion, equivalence, path search and pumping. The engine has no DOM or React dependency.
- `components/` preserves the original SVG and lesson interactions as a JavaScript renderer with a typed boundary. Each mount owns a shadow root, listeners, observers and object URLs. The static fragments contain no scripts or application navigation.
- `data/` maps the shared experiment hash to a selected question and keeps original page images separate from calculations.

## Checks

From the repository root, run `npm test` and `npm run build`. The Module 2 tests exercise both NFA modes, independent regular expression checks, restricted-intermediate-state paths, legal pumping splits, input limits and hash routing. For a quick manual pass, open a question, use Reset, Next, Run and the slider, then switch to another module. Verify that playback stops and the dashboard still works.
