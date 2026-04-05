# Troubleshooting

Symptoms first, then checks. For structure and entry points, see [AGENTS.md](../AGENTS.md).

---

## In-app purchases (IAP)

| Symptom                          | Likely cause                          | What to try                                                                                                                                            |
| -------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| No purchase / “No purchase data” | Emulator or broken Play services      | Test on a **real Android device** with Play Store and a **license tester** account                                                                     |
| Purchase not acknowledged        | Play Console product misconfiguration | Confirm in-app product id **`pro_version`** exists and is published (`IAPContext.tsx`, Play Console)                                                   |
| Restore fails                    | Wrong account or backend              | Same Google account as purchase; check logs from `IAPContext` / `firebasePurchaseService`                                                              |
| Price not showing                | Firebase Realtime Database            | Ensure **`price`** (and related pricing fields your app expects) exist per [F1_WIDGI_COMPLETE_DOCUMENTATION.md](../F1_WIDGI_COMPLETE_DOCUMENTATION.md) |

---

## Ads (AdMob)

| Symptom            | Likely cause                | What to try                                                                                        |
| ------------------ | --------------------------- | -------------------------------------------------------------------------------------------------- |
| Ads not loading    | Network, fill, or wrong IDs | Device online; check `src/services/adMobService.ts` and `app.json` app id; use test devices in dev |
| Crashes on ad open | SDK / native config         | Update `react-native-google-mobile-ads`; verify Android manifest / Gradle per library docs         |

---

## Firebase

| Symptom                               | Likely cause                   | What to try                                                                                            |
| ------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| App won’t start / Firebase init error | Missing `google-services.json` | `android/app/google-services.json` present and matches Firebase project                                |
| Database permission denied            | Rules                          | Review `firebase-rules.json` / Firebase console rules                                                  |
| Analytics empty in dev                | By design                      | Firebase Analytics collection is **off** in `__DEV__` in `src/utils/analytics.ts` / `AnalyticsContext` |

---

## Metro / bundler

| Symptom                        | What to try                                        |
| ------------------------------ | -------------------------------------------------- |
| Stale bundle                   | Stop Metro, `npm start -- --reset-cache`           |
| Module not found after install | `rm -rf node_modules && npm install`               |
| Weird transform errors         | Clear watchman (if used): `watchman watch-del-all` |

---

## Android build / device

| Symptom                | What to try                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| Gradle / SDK errors    | Open project in Android Studio; sync; install requested SDKs                                 |
| Wrong signing for Play | Release keystore path in `android/app/build.gradle` — see **AGENTS.md** (Play Store section) |

---

## Git / GitHub / Cursor

| Symptom                                   | What to try                                                                                                                                          |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `401` / “Repository not found” over HTTPS | Use **SSH** remote or a **Personal Access Token**; Cursor’s `GIT_ASKPASS` may fail — try **Terminal.app** or set `"git.useIntegratedAskPass": false` |
| `Host key verification failed` (SSH)      | Run `ssh -T git@github.com` and accept host key, or `ssh-keyscan github.com >> ~/.ssh/known_hosts`                                                   |
| `Permission denied (publickey)`           | Add `~/.ssh/id_ed25519.pub` (or your key) to GitHub → Settings → SSH keys                                                                            |

---

## App-specific quick commands

```bash
# Android logs
npx react-native log-android

# Clear app data (package id)
adb shell pm clear com.widgis.carswidgis
```

---

## Still stuck

1. Reproduce on a **physical device** for IAP and ads.
2. Capture **Metro** and **`adb logcat`** around the failure.
3. Check **Crashlytics** (if enabled) for production builds.
