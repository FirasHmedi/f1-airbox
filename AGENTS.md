# Agent guide — f1-widgi (Airbox)

Use this file for **project context, structure, and steering**. Prefer it before guessing where code lives.

## Related documentation

| File                                                                       | Purpose                                              |
| -------------------------------------------------------------------------- | ---------------------------------------------------- |
| [README.md](./README.md)                                                   | Quick start, app id, script reference                |
| [F1_WIDGI_COMPLETE_DOCUMENTATION.md](./F1_WIDGI_COMPLETE_DOCUMENTATION.md) | Product setup (Play, Firebase, IAP) and architecture |
| [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md)                       | IAP, ads, Metro, Git, Firebase fixes                 |
| [CONTRIBUTING.md](./CONTRIBUTING.md)                                       | Lint, format, Husky / lint-staged                    |

## What this project is

React Native **TypeScript** app: a collection of **F1-themed mini-games** (cards), with **Firebase**, **AdMob**, **in-app purchases**, **i18n**, and **React Navigation** (bottom tabs + stack). Package name in `package.json` is **Airbox**; repo/workspace is **f1-widgi**.

**Platform focus:** Android-only for product work; `ios/` may exist but is not the target. **Do not run Android builds or kill processes** without explicit user approval (see **Agent policies** in `.cursor/rules/project-structure.mdc`).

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
  hooks/                # useTranslation, useErrorHandler, useBannerAd, …
  config/               # firebase.ts, i18n.ts
  utils/                # storage, analytics, secureStorage, helpers, teamColors, …
  types/                # Shared TS types (e.g. game.ts)
  locales/              # Translation JSON per language
  modal/                # Full-screen / overlay modals (language, legal, premium, …)
android/                # Native Android project (secrets e.g. google-services.json)
analytics/              # Local analytics JSON exports (not app runtime code)
```

**Long-form product/technical documentation:** `F1_WIDGI_COMPLETE_DOCUMENTATION.md` (use when behavior or Firebase rules need detail).

## Mini-games inventory

Route param **`gameId`** is set from `GameScreen.tsx` (Games tab) or `KnowledgeGamesScreen.tsx` (Knowledge tab). Stack switches on `gameId` in `App.tsx` (`GameScreenComponent` and `QuizGameScreenComponent`).

### Games tab (`GamesStack` → screen `Game`)

| `gameId`        | Card                 | Service (primary)       |
| --------------- | -------------------- | ----------------------- |
| `pitstop`       | `F1PitStopCard`      | `f1PitStopService`      |
| `topracer`      | `TopRacerCard`       | `topRacerService`       |
| `startreaction` | `F1StartGameCard`    | `f1StartGameService`    |
| `tapprecision`  | `TapPrecisionCard`   | `tapPrecisionService`   |
| `reactiongrid`  | `F1ReactionGridCard` | `f1ReactionGridService` |
| `simon`         | `SimonMemoryCard`    | `simonMemoryService`    |

### Knowledge tab (`KnowledgeGamesStack` → screen `QuizGame`)

| `gameId`      | Card                | Service (primary)      |
| ------------- | ------------------- | ---------------------- |
| `hotcold`     | `F1HotColdCard`     | `f1HotColdService`     |
| `higherlower` | `F1HigherLowerCard` | `f1HigherLowerService` |
| `driverle`    | `F1DriverleCard`    | `f1DriverleService`    |
| `bingo`       | `F1BingoCard`       | `f1BingoService`       |
| `quiz`        | `F1QuizCard`        | `f1QuizService`        |

Shared / cross-game services (examples): `userService`, `firebaseService`, `firebaseStorageService`, `firebasePurchaseService`, `firebasePricingService`, `permissionsService`, `fcmService`, `userIdService`, `adMobService`.

## Navigation reference

- **Root stack** (`App.tsx`): `MainTabs` only (full-screen modals/ads sit beside `NavigationContainer`).
- **Tabs** (`MainTabNavigator`): `Games` → `GamesStack`; `KnowledgeGames` → `KnowledgeGamesStack`.
- **`GamesStack` screens:** `GamesMain`, `Game` (params: `gameId`), `Settings`, `Leaderboard`.
- **`KnowledgeGamesStack` screens:** `KnowledgeGamesMain`, `QuizGame` (params: `gameId`), `Settings`, `Leaderboard`.

## Provider order (`App.tsx`, outer → inner)

Order matters for hooks that depend on ancestors:

`ErrorBoundary` → `SafeAreaProvider` → `NetworkProvider` → `UserProvider` → `UsersProvider` → `IAPProvider` → `NotificationProvider` → `UserPreferencesProvider` → **`LevelProviderWrapper`** (loads total plays from storage, then mounts `LevelProvider`) → `RateUsProvider` → `AdProvider` → `AnalyticsProvider` → `AppInitializer` + `AppContent`.

`AppInitializer` uses `UsersProvider`. `AnalyticsProvider` reads `UserProvider`. Keep new global state consistent with this tree unless there is a strong reason to break it.

## Environment and secrets (do not commit values)

| Secret / config         | Where it lives                                                                                     |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| Firebase Android config | `android/app/google-services.json` (not in repo if private)                                        |
| Play upload keystore    | `/Users/firashmedi/initial-key.jks` (maintainer machine) + passwords in `android/app/build.gradle` |
| AdMob app / ad unit IDs | `src/services/adMobService.ts`, `app.json`                                                         |
| IAP product id          | `pro_version` in `src/contexts/IAPContext.tsx` (must match Play Console)                           |
| Firebase web / DB rules | `src/config/firebase.ts`, Firebase console; `firebase-rules.json` as reference                     |

Never paste keystore passwords, tokens, or private keys into markdown or chat.

## Automated testing

- **Jest** and **Testing Library** are in `devDependencies`, but **`package.json` has no `test` script** and no committed `jest.config.*` yet.
- Treat automated tests as **not wired** until a Jest config and `npm test` are added.

## Analytics

- **App code:** `src/contexts/AnalyticsContext.tsx` exposes `useAnalytics()` (`logScreenView`, `logTabSwitch`, `logGameCardClick`, `logCustomEvent`, `logWidgetClick`).
- **Implementation:** `src/utils/analytics.ts` — Firebase Analytics; in **`__DEV__`**, most analytics calls are skipped or only logged to console (see that file and `AnalyticsContext`).
- **Screen names** (examples): `Games`, `KnowledgeGames`, `Settings` — from wrappers in `App.tsx`.
- **Tab switches:** `logTabSwitch('Main', …)` from tab listeners in `MainTabNavigator`.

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
