# Team Collaboration & Contribution Rules (`CONTRIBUTING.md`)

This repository hosts the unified **Theory of Computation — Interactive Virtual Lab** for our five-member team. Follow these rules strictly so all five modules integrate cleanly into `main`.

## Branch Assignment

1. Each member must work on their assigned module branch.
2. **Module 1** member works on `feature/module-1`.
3. **Module 2** · Suman Nayak ([@Spryzen777](https://github.com/Spryzen777)) maintains [Regular Expressions and Regular Languages](src/modules/module-2/README.md) on `feature/module-2`. This includes the question bank, automata editor, simulations, worked answers and engine tests.
4. **Module 3** member works on `feature/module-3`.
5. **Module 4** member works on `feature/module-4`.
6. **Module 5** member works on `feature/module-5`.

## Scope & Ownership Rules

7. Members must primarily modify their assigned module folder (`src/modules/module-N/`).
8. Shared components (`src/components/`), routing (`src/app/router.tsx`), global styles (`src/styles/`), and `package.json` must not be independently modified without coordination.
9. Every member must commit and push their changes to their assigned branch (`feature/module-N`).
10. All changes must be submitted through **Pull Requests targeting `main`**.
11. **Direct pushes to `main` are prohibited** for regular development.
12. Changes must be tested (`npm test` and `npm run build`) before merging.

## Standard Workflow

```bash
# Switch to your assigned branch and sync with main
git checkout feature/module-N
git pull origin main

# Work only inside src/modules/module-N/ (following MODULE_CONTRACT.md)
npm test
npm run build

# Commit and push to your feature branch
git add src/modules/module-N
git commit -m "module-N: describe your change"
git push origin feature/module-N
```

Then open a Pull Request from `feature/module-N` into `main` on GitHub.
