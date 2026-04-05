# F1 Widgi — App documentation

Product and integration reference. For **repo layout, game list, and commands**, see [AGENTS.md](./AGENTS.md). For **fixes when something breaks**, see [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md).

## Overview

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
- Pricing from Firebase: `src/services/firebasePricingService.ts` (Realtime Database; **`price`** field documented below).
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
