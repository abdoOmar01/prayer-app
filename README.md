# Prayer Times

A prayer-times app for Android and iOS built with Expo (SDK 58). It is available in English and in Arabic with a full right-to-left layout.

## Features
- **Prayer times:**
  - Calculated on the device with [adhan-js](https://github.com/batoulapps/adhan-js), so no network is needed.
  - The calculation method is picked automatically from your country. You can also choose from 12 methods, change the madhab (Shafi/Hanafi) for Asr, change the high-latitude rule, and adjust each prayer by ± minutes.
- **Today screen:**
  - A live countdown to the next prayer, and a ring that shows progress through the current prayer window.
  - When the current prayer ends and what begins then. For Isha it also shows the preferred end at Islamic midnight.
  - Islamic midnight and the last third of the night.
  - A banner during the times when voluntary prayer is disliked, and a Jumu'ah label on Fridays.
- **Azan:**
  - Scheduled as local notifications, so it plays even when the app is closed.
  - Each prayer can be set to Azan, chime, silent or off, with a separate Fajr Azan.
  - Optional reminders before each prayer, and an optional alarm-clock mode on Android.
  - When the Azan plays, a sheet opens with a Stop button and the dua after the Azan.
- **Qibla compass:** shows the bearing and the distance to the Kaaba, and vibrates when the phone points at the Qibla.
- **Hijri date:** uses the Umm al-Qura calendar, with an adjustment of ±2 days for local moon sighting.
- **Prayer tracker:**
  - Mark each prayer as on time, late or missed.
  - See your streak and your completion for the last 7 and 30 days.
  - Keep count of make-up (qada) prayers.
- **Adhkar and duas:** morning, evening, after prayer, Azan and mosque, and before sleep, each with a repeat counter. A tasbeeh counter is included.
- **Ramadan mode:**
  - Turns on automatically in Ramadan.
  - Shows imsak and iftar times with countdowns, and can send a suhoor alert.
  - Moves Umm al-Qura's Isha to 120 minutes after Maghrib.
- **Monthly timetable:** shows the whole month and can be exported as a PDF.

## Project layout
```
src/app/              screens (Expo Router): (tabs)/, onboarding, location, timetable, adhkar/[category], tasbeeh
src/lib/              prayerTimes, prayerWindows, hijri, methodByCountry, format, location, audio, sounds
src/lib/notifications plan (what to schedule; pure + tested), scheduler, channels, handler, background task
src/store/            settings + tracker (zustand, persisted to AsyncStorage)
src/i18n/             en.ts, ar.ts
src/data/adhkar.ts    adhkar texts + sources
assets/sounds/        Azan recordings + chime
scripts/              prepare-azan.mjs (convert a recording), gen-placeholder-sounds.mjs
__tests__/            prayer times vs. published timetables, windows, Hijri, notification plan, tracker
```

## Develop
```sh
npm install
npm test             # unit tests
npm run typecheck
npx expo start       # then press "w" for web or scan the QR code
```
Expo Go can show the UI, but custom notification sounds only work in a development build.

## Build for Android (no Android Studio needed)
```sh
npx eas-cli@latest login                                        # free Expo account
npx eas-cli@latest build -p android --profile development       # dev build, for testing the Azan
npx eas-cli@latest build -p android --profile preview           # installable APK
npx eas-cli@latest build -p android --profile production        # AAB for Google Play
```

## Build for iOS (no Mac needed, but an Apple Developer account is)
```sh
npx eas-cli@latest build -p ios --profile preview
```

## Azan recordings
The files in `assets/sounds/azan_voice1*` are **placeholder tones**. To add a real recording:
```sh
node scripts/prepare-azan.mjs path/to/azan.mp3 voice1
node scripts/prepare-azan.mjs path/to/fajr-azan.mp3 voice1 --fajr
```
To add another voice, add it to `AZAN_VOICES` in `src/lib/sounds.ts` and add its files to the `expo-notifications` `sounds` list in `app.json`.

iOS notification sounds are limited to 30 seconds, so the script makes a short clip for iOS. Opening the notification plays the full Azan in the app.

## Before release
- Have the Arabic adhkar text proofread by someone qualified (`src/data/adhkar.ts`).
- Change `android.package` and `ios.bundleIdentifier` in `app.json` to your own ids.
- Replace the placeholder icons and Azan audio.
