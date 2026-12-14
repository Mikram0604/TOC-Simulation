# TOC Simulator: Team Contract

Read this before writing code. Paste it into your AI tool before your first prompt.

## 1. Stack
- Plain HTML, CSS and JavaScript. No React, no build step, no backend, no npm.
- No external libraries or CDNs unless the whole team agrees.
- Every page must work by double-clicking the file AND on GitHub Pages.
- Use relative paths only (`../../shared/theme.css`), never paths starting with `/`.
- No ES modules (`type="module"`) and no `fetch()` of local files: both fail on double-click.

## 2. Folders and ownership
```
index.html          home page          (shared owner)
shared/theme.css    colours, fonts     (shared owner)
shared/layout.js    navbar, stepper    (shared owner)
modules/m1 ... m5   one per person     (that person only)
CONTRACT.md
```
- Edit only your own folder. Need a change in `shared/`? Ask its owner.
- Your entry page is `modules/mN/index.html`. Copy the m5 starter.
- Put extra files inside your folder. File names: lowercase-with-hyphens.

| Module | Owner | Status |
|---|---|---|
| m1 |  |  |
| m2 |  |  |
| m3 |  |  |
| m4 |  |  |
| m5 | Ikram |  |
| shared |  |  |

## 3. Design
- Use the variables in `theme.css`. No hard-coded colours or extra fonts.
- Use the classes `.card`, `.row`, `.btn`, `.mono`. Prefix your own classes (`m5-tape`).
- Must be usable at 360px (phone) and on a laptop.

## 4. JavaScript
- Wrap your code in `(function(){ ... })();` so names don't collide.
- `TOC.navbar()` goes on every page.
- Step-by-step simulations use `TOC.stepper(element, steps, render)`:
  compute all steps first, then `render(step, index)` draws one.

## 5. Every problem page has
1. The question as written in the syllabus or question bank
2. Input box with a default example
3. Simulation: previous, next, play, reset, speed
4. One plain-English line for each step
5. Clear Accept / Reject (or result)
6. Formal definition (tuple, transitions or grammar)

## 6. Definition of done
- [ ] Answer traced by hand and matches the simulator
- [ ] Tested with accepted, rejected and empty input
- [ ] No errors in the browser console
- [ ] Endless runs stop at a step limit
- [ ] Works on a phone screen
- [ ] You can explain it in the viva without the AI

## 7. Git
```
git pull
git add modules/mN
git commit -m "mN: what changed"
git pull --rebase
git push
```
Push at least once every working day. Never force push.

## 8. Dates (December 2026)
| Date | Milestone |
|---|---|
| 15 | Everyone has pushed a dummy page; site is live |
| 16 | Each module has one working simulation |
| 17-23 | Internals |
| 26 | Everything merged. No new features after this |
| 27 | Bug fixes, testing, viva practice |
| 28 | Submit |
