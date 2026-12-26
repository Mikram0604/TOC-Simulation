# Module 2 · Regular expressions and regular languages

Maintained by [Suman Nayak](https://github.com/Spryzen777) on `feature/module-2`.

Open Module 2 from the dashboard. Select any of the five experiments, choose a guided example or past-paper problem, and use the shared simulation controls. Each experiment has a pretest, a posttest, theory, objectives, procedure and observations.

| Experiment | Entries | Try this |
| --- | ---: | --- |
| Language to RE | 33 | Alternate a and b. Compare aba with abba. |
| RE to FA | 23 | Compare the two diagrams for (a+b)*abb. Trace abb and abba. |
| State elimination | 11 | Add S and F, then turn the loop into ab*a. |
| Kleene’s method | 6 | Click a table cell to see the substitution. |
| Pumping lemma | 8 | Move the split in aⁿbⁿ. Compare zero, one and two copies. |

The 81 entries include four automata studied by both conversion methods and two proof walkthroughs in the Kleene experiment. Source buttons open the corresponding page from the original question bank. The 23 JPEGs are separate Vite assets, so the browser requests an image only when its page is opened. Reference files added by the learner remain local to the open workspace. The file preview does not transcribe a scanned question.

## Draw and test an ε-NFA

Open **RE to FA → Interactive Simulation → Build an ε-NFA**. Switching between **Questions** and the editor pauses playback and keeps the current work in each view.

1. Choose **Start fresh**. Drag **State** into empty space, or drag a handle from a circle to empty space to add a connected state. Double-click a circle to rename it.
2. Choose a symbol and drag a handle to another state. Return to the same state to draw a loop. Drag **Final** onto a state or select it and choose **Make final**.
3. Drop a symbol on a line to add it, or on a label to replace it. Drag a label to a different state to redirect just that rule. The endpoints, reverse and curve controls appear when you select a label.
4. Use **Delete** or **Backspace** for a selection. **Delete arrow** removes the entire group. **Undo** restores the edit. The transition list also supports keyboard entry.
5. Enter a word and choose **Trace word**. Use the shared controls and read the **VTU answer** for the definition, transition table, trace and conclusion.

With **Try an unclear arrow**, the input `1` fails if the first arrow reads `0`. Replace it with `ε`, review the draft again and retry. The machine can now reach q1 without consuming input and finish at q2. Unknown labels block playback. Imports stay on the device and images can be transcribed only with a supported local browser model.

## Code map

- `index.ts` supplies the experiment content and quizzes to the existing module registry.
- `experiments/` loads the React workspace on demand, drives the shared SimulationControls and reports completion.
- `engine/` contains deterministic TypeScript code for language checks, conversion, equivalence, path search and pumping. The engine has no DOM or React dependency.
- `components/` preserves the original SVG and lesson interactions as a JavaScript renderer with a typed boundary. Each mount owns a shadow root, listeners, observers and object URLs. The static fragments contain no scripts or application navigation.
- `data/` maps the shared experiment hash to a selected question and keeps original page images separate from calculations.

## Checks

From the repository root, run `npm test` and `npm run build`. The Module 2 tests exercise both NFA modes, independent regular expression checks, restricted-intermediate-state paths, legal pumping splits, input limits and hash routing. For a quick manual pass, open a question, use Reset, Next, Run and the slider, then switch to another module. Verify that playback stops and the dashboard still works.
