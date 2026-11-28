# f1-widgi (Airbox)

F1-themed **React Native** mini-games for **Android**, with Firebase, AdMob, in-app purchases (Pro), i18n, and React Navigation.

| Item             | Value                                  |
| ---------------- | -------------------------------------- |
| npm package      | `Airbox` (`package.json`)              |
| Android app id   | `com.widgis.carswidgis`                |
| Primary platform | **Android** (iOS not a product target) |

## Other docs

| Doc                                                  | Purpose                                                                                         |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [AGENTS.md](./AGENTS.md)                             | Structure, games map, providers, secrets map, commands — optimized for tooling and contributors |
| [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md) | Common failures (IAP, ads, Metro, Git, Firebase)                                                |
| [CONTRIBUTING.md](./CONTRIBUTING.md)                 | Lint, format, Husky / lint-staged                                                               |

This **README** is the single project doc for setup, scripts, architecture, Play Console, Firebase, and IAP. For **repo layout and game inventory**, use **AGENTS.md**. For **breakages**, use **docs/TROUBLESHOOTING.md**.

## Prerequisites

- **Node.js** ≥ 22.11
- **JDK** and **Android Studio** (for native Android work)
- Firebase / Google Play assets as below (sensitive files are not committed)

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

## Repository layout (short)

- `App.tsx` — root providers, navigation, global ads / level-up / rate-us
- `src/cards/` — one main component per game
- `src/services/` — game logic and Firebase helpers
- `src/contexts/` — user, ads, analytics, IAP, level, network, etc.
- `android/` — native Android (signing, `google-services.json`)

Full tree, `gameId` → card mapping, provider order: **[AGENTS.md](./AGENTS.md)**.

---

## Product overview

F1 Widgi is a React Native app: F1-themed mini-games, optional **Pro** via in-app purchase, Firebase (analytics, database, storage, messaging, Crashlytics), and AdMob (banner, interstitial, rewarded).

## Architecture (high level)

### Navigation

- **Root:** `NavigationContainer` in `App.tsx` → single stack screen **`MainTabs`**.
- **Tabs:** two tabs — **`Games`** and **`KnowledgeGames`** (`MainTabNavigator` in `App.tsx`).
- **Games stack** (`GamesStack`): `GamesMain` (hub), **`Game`** (route param `gameId`), `Settings`, `Leaderboard`.
- **Knowledge stack** (`KnowledgeGamesStack`): `KnowledgeGamesMain`, **`QuizGame`** (param `gameId`), `Settings`, `Leaderboard`.

`gameId` values are defined in `GameScreen.tsx` and `KnowledgeGamesScreen.tsx` and dispatched in `App.tsx` (`GameScreenComponent` / `QuizGameScreenComponent`).

### Global UI (outside stacks)

In `AppContent` (`App.tsx`): `OfflineModal`, `LevelUpCelebration`, `RateUsPopup`, `ScreenBannerAd`, `AdInterstitial`.

### Pro / IAP

- Context: `src/contexts/IAPContext.tsx` — Android product id **`pro_version`**.
- Purchase sync / backup: `src/services/firebasePurchaseService.ts`.
- Pricing from Firebase: `src/services/firebasePricingService.ts` (Realtime Database; **`price`** field — see Firebase section below).
- Paywall UI: `src/modal/PremiumSubscriptionModal.tsx` (used from game screens).

### Ads

- Context: `src/contexts/AdContext.tsx`.
- Implementation / unit IDs: `src/services/adMobService.ts`; app id alignment: `app.json`.
- Components: `ScreenBannerAd`, `AdInterstitial`, `AdBanner`, `AdRewarded`, etc. under `src/components/`.

### Analytics

- `AnalyticsProvider` + `useAnalytics()` from `src/contexts/AnalyticsContext.tsx`.
- Low-level helpers: `src/utils/analytics.ts` (Firebase Analytics + optional Realtime DB logging). **Analytics collection is disabled in `__DEV__`** for most events (see that file and context).

### User, level, notifications

- User: `UserContext`, `UsersContext` — `src/contexts/`.
- Level progression: `LevelContext` (fed by `LevelProviderWrapper` in `App.tsx` using `getTotalGamePlays` from storage).
- FCM / notifications: `NotificationContext`, `src/services/fcmService.ts`.
- Rate prompt: `RateUsContext`, `RateUsPopup` (after enough plays — logic in `App.tsx`).

## Feature entry points (quick map)

| Area            | Main files                                 |
| --------------- | ------------------------------------------ |
| App shell / nav | `App.tsx`                                  |
| Games hub       | `src/screens/GameScreen.tsx`               |
| Knowledge hub   | `src/screens/KnowledgeGamesScreen.tsx`     |
| Leaderboard     | `src/screens/LeaderboardScreen.tsx`        |
| Settings        | `src/screens/SettingsScreen.tsx`           |
| Firebase config | `src/config/firebase.ts`                   |
| i18n            | `src/config/i18n.ts`, `src/locales/*.json` |
| Secure storage  | `src/utils/secureStorage.ts`               |
| Permissions     | `src/services/permissionsService.ts`       |

## Google Play Console

1. Create in-app product with ID: **`pro_version`** (must match `IAPContext.tsx`).
2. Set price (e.g. $1.99 USD) and publish the product.
3. IAP testing: use a **real device** and **license testers** in Play Console.

## Firebase

1. Create a Firebase project and add the Android app (`com.widgis.carswidgis`).
2. Download **`google-services.json`** into `android/app/`.
3. Realtime Database: ensure a **`price`** field exists at the path your pricing code expects (see `firebasePricingService.ts` and existing DB structure).
4. Security rules: maintain in Firebase console; `firebase-rules.json` in repo is a reference export when present.

## Testing

- **IAP:** real Android device, not emulator-only flows.
- **Testers:** add in Google Play Console.
- **Logs:** Metro console + `npx react-native log-android` (see [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md)).

## Troubleshooting

See **[docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md)** for IAP, ads, Firebase, Metro, Git, and `adb` tips.
