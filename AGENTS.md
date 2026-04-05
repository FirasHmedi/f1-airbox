# Agent guide — f1-widgi (Airbox)

Use this file for **project context, structure, and steering**. Prefer it before guessing where code lives.

## What this project is

React Native **TypeScript** app: a collection of **F1-themed mini-games** (cards), with **Firebase**, **AdMob**, **in-app purchases**, **i18n**, and **React Navigation** (bottom tabs + stack). Package name in `package.json` is **Airbox**; repo/workspace is **f1-widgi**.

**Platform focus:** Android-only for product work; `ios/` may exist but is not the target (see `.cursor/rules/android-only.mdc`). **Do not run Android builds or kill processes** without explicit user approval (see `.cursor/rules/never-build-android.mdc`).

## Stack (high level)

| Area         | Notes                                                                                  |
| ------------ | -------------------------------------------------------------------------------------- |
| Runtime      | React Native `0.81.x`, React `19.x`, Node `>=20`                                       |
| Navigation   | `@react-navigation/native`, bottom tabs + stack in `App.tsx`                           |
| Backend      | `@react-native-firebase/*` + `firebase` JS SDK; config in `src/config/firebase.ts`     |
| Monetization | `react-native-google-mobile-ads`, `react-native-iap` (see `IAPContext`, ad components) |
| i18n         | `i18next` / `react-i18next`, `src/config/i18n.ts`, `src/locales/*.json`                |
| State        | Multiple React contexts under `src/contexts/`                                          |

## Repository map

```
App.tsx                 # Root: providers, navigators, stack screens ↔ game cards
src/
  screens/              # Game hub, knowledge games, leaderboard, settings
  cards/                # One primary component per mini-game (e.g. F1QuizCard)
  services/             # Game logic & data (*Service.ts), Firebase helpers
  components/           # Shared UI: ads, modals, GameScreenWrapper, ErrorBoundary, etc.
  contexts/             # Cross-cutting: User, Ad, Analytics, IAP, Level, Network, …
  hooks/                # useGameEngine, useTopRacerEngine, useTranslation, useErrorHandler, …
  config/               # firebase.ts, i18n.ts
  utils/                # storage, analytics, secureStorage, helpers, teamColors, …
  types/                # Shared TS types (e.g. game.ts)
  locales/              # Translation JSON per language
  modal/                # Full-screen / overlay modals (language, legal, premium, …)
android/                # Native Android project (secrets e.g. google-services.json)
analytics/              # Local analytics JSON exports (not app runtime code)
```

**Long-form product/technical documentation:** `F1_WIDGI_COMPLETE_DOCUMENTATION.md` (use when behavior or Firebase rules need detail).

## How features are wired

1. **Entry:** `App.tsx` nests **providers** (order matters for dependencies), then **NavigationContainer** with **Tab** + **Stack** screens.
2. **Games:** Each game is usually a **`*Card.tsx`** in `src/cards/`, with logic or API-style code in **`src/services/*Service.ts`**. Stack routes in `App.tsx` point stack screens at these cards (often wrapped with `GameScreenWrapper`).
3. **Shared behavior:** **Contexts** for user, ads, analytics, IAP, level progression, network, notifications, rate-us, etc.
4. **Strings:** Add keys to `src/locales/en.json` (and other languages as needed); use `useTranslation` / i18n helpers.

## Conventions to follow

- **Match existing patterns** in neighboring cards/services (naming, file placement, hook usage).
- **Verify imports** before finishing a change (project rule).
- **Do not** start Gradle/`run-android` or kill running dev processes unless the user explicitly asks.
- Prefer **small, focused diffs**; avoid drive-by refactors unrelated to the task.

## Adding a new mini-game (checklist)

1. Add `src/cards/<Name>Card.tsx` and, if non-trivial, `src/services/<name>Service.ts`.
2. Register the screen on the **Stack** in `App.tsx` (mirror existing `F1*Card` / game entries).
3. Expose the game from the appropriate **screen** (e.g. `GameScreen.tsx` or `KnowledgeGamesScreen.tsx`) if there is a launcher grid or category list.
4. Extend `src/types/game.ts` (or shared types) if the game introduces new shared shapes.
5. Add/translate strings under `src/locales/`.

## Play Store / Android release builds

- **Upload keystore (maintainer machine):** release signing expects a JKS at **`/Users/firashmedi/initial-key.jks`**. This path is checked in **`android/app/build.gradle`** (`signingConfigs.release`): if that file **exists**, the **release** build uses it (Play Store–style signing on that Mac). If it **does not exist** (e.g. CI or another clone), release falls back to the **debug** keystore so automated builds can still complete — **not** what you upload to Play for production.
- **Store listing versions:** bump **`versionCode`** and **`versionName`** in **`android/app/defaultConfig`** in the same `build.gradle` for each Play release (comments there call this out).
- **Signing passwords / key alias:** configured next to `storeFile` in **`android/app/build.gradle`**. Do not copy those values into chat or new docs; treat the keystore file and Gradle signing block as **secrets**.
- **Typical Play artifact:** Android App Bundle (`.aab`) from a **release** build after JS is bundled; exact Gradle task is only run when the user explicitly wants a build (see project rule: no Android builds without ask).

## Useful commands (reference)

- `npm start` — Metro
- `npm run lint` / `npm run lint:fix` — ESLint
- `npm run format` / `npm run format:check` — Prettier

Android/iOS CLI scripts exist in `package.json`; **run Android only when the user requests it**.
