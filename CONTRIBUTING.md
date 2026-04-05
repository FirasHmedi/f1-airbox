# Contributing

## Prerequisites

- Node ≥ 20 (`package.json` `engines`)
- After clone: `npm install` (runs **`prepare`** → Husky hooks when present)

## Code style

- **ESLint:** `npm run lint` / `npm run lint:fix`
- **Prettier:** `npm run format` / `npm run format:check`

## Pre-commit (Husky + lint-staged)

On commit, **lint-staged** runs:

- `*.{js,jsx,ts,tsx}` — Prettier + ESLint `--fix`
- `*.{json,md,yml,yaml}` — Prettier

If hooks fail, fix reported issues or run `npm run lint:fix` and `npm run format`, then commit again.

## Branches and PRs

- Prefer **small, focused** changes that match existing patterns in the same folder (`AGENTS.md` has the layout).
- **Do not** run Android builds or kill the user’s processes unless they ask (repo rule).

## Tests

Jest and Testing Library are listed in `devDependencies`, but **`npm test` is not defined** yet. When adding tests, introduce `jest.config.js` (or RN preset) and a `test` script in `package.json`.
