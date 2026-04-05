# f1-widgi (Airbox)

F1-themed **React Native** mini-games for **Android**, with Firebase, AdMob, in-app purchases (Pro), i18n, and React Navigation.

| Item             | Value                                  |
| ---------------- | -------------------------------------- |
| npm package      | `Airbox` (`package.json`)              |
| Android app id   | `com.widgis.carswidgis`                |
| Primary platform | **Android** (iOS not a product target) |

## Documentation

| Doc                                                                        | Purpose                                                                                         |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [AGENTS.md](./AGENTS.md)                                                   | Structure, games map, providers, secrets map, commands — optimized for tooling and contributors |
| [F1_WIDGI_COMPLETE_DOCUMENTATION.md](./F1_WIDGI_COMPLETE_DOCUMENTATION.md) | Product setup (Play, Firebase, IAP) and architecture overview                                   |
| [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md)                       | Common failures (IAP, ads, Metro, Git, Firebase)                                                |
| [CONTRIBUTING.md](./CONTRIBUTING.md)                                       | Lint, format, Husky / lint-staged                                                               |

## Prerequisites

- **Node.js** ≥ 20
- **JDK** and **Android Studio** (for native Android work)
- Firebase / Google Play assets as described in the docs above (not committed where sensitive)

## Install

```bash
npm install
```

## Run (reference)

```bash
npm start          # Metro bundler
npm run android    # native run — use only when you intend to build/run the app
npm run ios        # present for RN CLI; not the product focus
```

**Project rule:** do not run Android builds or kill dev processes unless explicitly requested (see **Agent policies** in `.cursor/rules/project-structure.mdc`).

## Scripts

| Script                            | Description |
| --------------------------------- | ----------- |
| `npm run lint` / `lint:fix`       | ESLint      |
| `npm run format` / `format:check` | Prettier    |

Jest and Testing Library are in `devDependencies`; there is **no** `npm test` script in `package.json` yet — add a Jest config and script when you introduce tests.

## Repo layout (short)

- `App.tsx` — root providers, navigation, global ads / level-up / rate-us
- `src/cards/` — one main component per game
- `src/services/` — game logic and Firebase helpers
- `src/contexts/` — user, ads, analytics, IAP, level, network, etc.
- `android/` — native Android (signing, `google-services.json`)

Details: **AGENTS.md**.
