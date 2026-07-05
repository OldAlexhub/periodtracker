# My Period: Tracker

My Period: Tracker is a bare React Native Android app for private period predictions. It helps users log period start and end dates, estimate the next likely period window, view cycle history, and schedule private local reminders.

The app is free with ads. Internet permission is used for Google AdMob advertising. Period data is stored locally on the device and is not used for ad targeting.

## Features

- Period start and end logging
- Estimated next period date and estimated window
- Current cycle day
- Cycle history
- Local reminders with private wording
- Optional local app lock with device security
- JSON export through the Android share sheet
- Delete all local data
- Privacy, disclaimer, and About screens
- Conservative AdMob placement

## Privacy Model

No login is required. There is no backend, no cloud sync, no community, and no third-party analytics in version 1. Period dates, settings, reminder preferences, and app lock preference are stored locally with AsyncStorage.

The app is free and supported by ads. Google Mobile Ads may process device identifiers, advertising ID, approximate location, app interactions, diagnostics, or similar data depending on provider configuration. The app does not send period history to a backend and does not use period data for ad targeting.

## AdMob Setup

Production AdMob IDs are in `src/ads/adConfig.ts`.

- Android app ID: `ca-app-pub-7831002909037560~6791701253`
- Banner: `ca-app-pub-7831002909037560/9583561721`
- Interstitial: `ca-app-pub-7831002909037560/6769731515`
- Native: `ca-app-pub-7831002909037560/8270480058`

Debug builds use Google test ad unit IDs through `__DEV__`. Release builds use the production IDs. The Android app ID is declared in `android/app/src/main/AndroidManifest.xml`.

Allowed ad placements:

- Banner below the Home disclaimer section
- Banner at the bottom of Calendar
- Banner at the top of History
- Banner at the bottom of Reminders
- Banners at the top of Settings, between Settings cards, and near the bottom of Settings
- Interstitial only after closing the neutral About section

Blocked ad placements:

- Onboarding
- Period logging
- Export
- Delete confirmation
- Privacy
- Disclaimer
- App lock
- Any modal, confirmation, or critical action where an ad could cause accidental taps

Interstitial rules are implemented in `src/ads/interstitialManager.ts`: no launch ad, no sensitive flow ad, one interstitial per session, at least three minutes between attempts, and silent failure when unavailable.

## Safe Area Notes

The root app uses `SafeAreaProvider`. Shared screen and ad components use safe area insets so content, bottom tabs, sticky controls, and banner ads stay above Android gesture navigation and 3-button navigation.

Key files:

- `src/components/Screen.tsx`
- `src/components/SafeAdContainer.tsx`
- `src/navigation/AppNavigator.tsx`

If the app navbar, bottom tabs, banner ads, sticky buttons, or bottom content appears behind the phone native Android navigation bar, check these shared safe area layout components. The app must use bottom insets from `useSafeAreaInsets` and content padding that accounts for tabs, banners, and Android system navigation.

## Install

```sh
npm install
```

## Run Android Debug

```sh
npm start
npm run android
```

## Build Release

Use the release helper from the parent directory:

```sh
python release.py --check-env
python release.py --generate-key-only
python release.py --skip-screenshots
```

The script detects Java, Android SDK, writes `android/local.properties`, prepares signing, builds APK and AAB, and copies release outputs to `releases/`. The AAB is the main Google Play upload artifact. Keep the APK for local testing.

Back up the generated release keystore. If it is lost, future updates to the same Google Play app may not be possible.

## Screenshot Capture

Open an Android virtual device with the app running, then run:

```sh
python release.py --screenshots-only
```

The script asks you to open each screen, then press Enter to capture. Screenshots are saved under `releases/screenshots`.

## Google Play Notes

- Package name: `com.oldalexhub.myperiodtracker`
- App name: `My Period: Tracker`
- Developer: `Old Alex Hub`
- Category: Health and Fitness
- Upload artifact: release AAB
- Privacy policy required before release
- Data Safety must disclose third-party advertising services
- Do not claim medical accuracy, fertility prediction, contraception, diagnosis, or treatment

## Troubleshooting

If the build fails with `ANDROID_HOME is not set` or `SDK location not found`, run:

```sh
python release.py --check-env
```

`release.py` attempts to detect the Android SDK from Android Studio, writes `android/local.properties`, and sets `ANDROID_HOME` and `ANDROID_SDK_ROOT` for the build process. If detection fails, install Android Studio and confirm the SDK exists under the normal Android SDK location.

If local notifications do not appear on Android 13 or newer, grant notification permission in Android settings and reschedule reminders from the Reminders screen.

If ads do not load, confirm internet access, the AdMob app ID in `AndroidManifest.xml`, and the ad unit IDs in `src/ads/adConfig.ts`. The app remains usable when ads fail or the device is offline.
