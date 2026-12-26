# Product requirements · TOC Virtual Lab

**Goal** — After a walkthrough, a student can explain the next step, test a different input and write a correct solution on paper. Every module should feel familiar on the first visit.

## What ships together

- One dashboard, five independent modules, a common shell, progress, quizzes, a theme and playback controls.
- Each ready experiment has an accurate question, editable example, visual steps, a written explanation, a worked answer and a contrasting check.
- A module without a working lesson remains a placeholder. An author can ship one complete experiment before filling out the bank.
- Support phone and laptop browsers on a static site. No login, backend, online model or external font is needed for the core experience.

## Current flows and proposed features

Keep each module’s original flow during this review. Ikram’s Module 5 uses a five-tab lab, while Suman’s Module 2 starts with a question and builds a worked answer. The [two original flows](../DESIGN.md) are reference examples. Contributors can adjust either flow, the answer format and optional features after student feedback and team review. The journey below is a proposal for testing.

### Feature proposals

| Decision | Team default |
| --- | --- |
| How to understand a question | Check for matching practice questions, parse supported formats and use AI for ambiguous input when available. Students can always edit the interpreted question. |
| Who determines the result | The topic engine operates on the reviewed input. Generate narration, trace and exam answer from that run. A language model can rephrase a step, but it cannot override the computed result. |
| Diagram recognition | Propose an editable machine, flag uncertainty, require a review, then run. Allow construction from scratch and text entry without a model. |
| Where computation runs | Run locally by default. An on-device model, a user-selected local AI service or a separately approved remote provider can assist. No compulsory login, payment, server or model install. |

### What “ask anything” means

Students can enter any TOC question. Show the recognized topic and requested operation before solving. In a known topic, recompute with the student's actual input even when the wording resembles a past question. For a follow-up like “Why did q2 disappear?”, explain the specific active set, symbol and missing transition at the selected step. If the topic is unsupported, state what is missing, offer a relevant lesson or manual entry, and keep the source. Never label a generated guess as a verified proof.

## Suggested student journey

| Student action | Expected response | Acceptance check |
| --- | --- | --- |
| Open a module and choose an experiment | Start on the simulation tab with a guided example or searchable bank. | Refresh the experiment link. The same experiment opens. |
| Select a question | Show the exact task, assumptions, symbols and a default input. | The prompt stays reachable while stepping or scrolling. Back restores the filtered bank. |
| Predict and step | Explain one operation using a visual change and its formal rule. | Next, Previous and Next reproduce the same state, message and highlighted rule. |
| Change the input | Stop the old playback. Validate and start a new run. | A blank word is allowed where meaningful. Invalid symbols give a location and a repair hint. |
| Check the result | Show the reason for a verdict or display the derived answer. | An exhausted budget shows “Step limit reached” with no false rejection. |
| Open VTU answer | Show a complete readable solution for this problem. | The solution and simulation use the same states, symbols and result. Return without losing position. |
| Try another case | Allow one change at a time and explain its effect. | A new result replaces the old one. Quiz feedback explains the reasoning. |

## Content each owner supplies

Write the exact prompt first. Specify the alphabet, input domain and any assumptions. Give each exercise a stable ID and a label such as **Practice** or **PYQ**. Verify the paper reference before using PYQ. Keep personal notes and page scans out of shared code. Optional learner attachments stay in the current browser session, with a Remove action.

Prepare at least one correct worked solution and a counterexample. For each step, write what changed and **why this rule applies**. Put lengthy derivations in the written answer so the simulation stays readable.

### Two examples for team review

| | Module 2 · Regular expressions | Module 5 · Turing machines |
| --- | --- | --- |
| Question | Give an RE for words over {a,b} ending in abb. | Construct a TM for 0ⁿ1ⁿ, n ≥ 1. |
| Plain idea | Any prefix is allowed. The last three letters are fixed. | Pair each 0 with a later 1 by marking them X and Y. Check that no unpaired symbols remain. |
| Visual | Track every live path, including the q0 prefix loop and any partial matches of abb. | Show the tape, head, active rule and current state. |
| Formal step | δ(q1,b) = {q2} in the sample NFA. | δ(q0,0) = (q1,X,R) in the first preset. |
| Check | aabb passes. abba and ε fail. | 0011 passes. 001, 10 and ε fail. |
| Written result | Explain each factor of `(a+b)*abb`, then verify. | Give the seven-tuple, transition table or diagram, configurations and halt reason. |

### Adaptable answer examples

**Construction.** Restate the condition. Explain the strategy in ordinary language. Define the symbols and states. Draw the labelled diagram or table requested. Show intermediate steps, check a case and conclude. If the question asks only for a regular expression, a machine is optional.

**Nonregularity proof.** Assume regularity and let p be the pumping length. For L = {aⁿbⁿ | n ≥ 1}, pick w = aᵖbᵖ. For any split w = xyz with |xy| ≤ p and |y| ≥ 1, y = aᵏ for some 1 ≤ k ≤ p. Pumping down gives xz = aᵖ⁻ᵏbᵖ, outside L. This contradicts the lemma. The animation can illustrate one split. The proof must cover them all.

## Release decision

The shared owner reviews one paired demonstration from Modules 2 and 5 first. Check 360 px and desktop, both themes, keyboard access, reduced motion, direct links, empty input, invalid input and a step limit. A second person should reproduce the worked solution by hand. Run the locked tests and build before combining changes.

## Delivery order

1. **Reference kit.** Review the existing Module 2 and 5 examples, editable ε-NFA, local text imports and the ambiguous arrow exercise. Check that every manual task works with AI unavailable. Image interpretation is experimental and depends on an available browser model. The preview opens PDFs for reference.
2. **First integration.** Agree on shared controls and input format. Port one complete question in each module and verify the engine, diagram and exam answer together. Then migrate the rest of each question bank. Keep shared changes separate from module PRs.
3. **Document support.** Start with selectable PDF text. For scans, let students select and crop one page, then read text and diagram geometry separately. Compare extracted drafts against hand-labelled examples. Require source review for handwriting and ambiguous structure.
4. **Optional assistance.** Add natural-language intent detection, grounded follow-ups and a local-service adapter. Evaluate remote assistance separately with explicit opt-in. Ship manual entry and guided examples regardless of provider availability.

Apply the answer templates as study aids. Do not promise marks or claim every possible TOC problem is solvable.
