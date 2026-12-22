# Qurrah · قُرَّة

> «وَجُعِلَتْ قُرَّةُ عَيْنِي فِي الصَّلَاةِ»
> “The comfort of my eyes has been placed in prayer.” (Sunan an-Nasa'i 3940)

A prayer-times app for Android and iOS built with Expo (SDK 58). It is available in English and in Arabic with a full right-to-left layout.

## Features
- **Prayer times:**
  - Calculated on the device with [adhan-js](https://github.com/batoulapps/adhan-js), so no network is needed.
  - The calculation method is picked automatically from your country. You can also choose from 12 methods, change the madhab (Shafi/Hanafi) for Asr, change the high-latitude rule, and adjust each prayer by ± minutes.
- **Today screen:**
  - A ring that counts down to the end of the current prayer's time and shows what begins then, with the next prayer below it. For Isha it also shows the preferred end at Islamic midnight.
  - Arrows to see other days, up to a week either way.
  - A warning when the phone's settings would stop or delay the Azan.
  - Islamic midnight and the last third of the night.
  - A banner during the times when voluntary prayer is disliked, and a Jumu'ah label on Fridays.
- **Location:** GPS, or a search that works offline and in both languages. With GPS, the location follows you when you travel (checked when you open the app).
- **Azan:**
  - Scheduled as local notifications, so it plays even when the app is closed.
  - Each prayer can be set to Azan, chime, silent or off. A voice can have its own Fajr recording.
  - Optional reminders before each prayer, and an optional alarm-clock mode on Android.
  - When the Azan plays, a sheet opens with a Stop button and the dua after the Azan.
- **Qibla compass:** shows the bearing and the distance to the Kaaba, and vibrates when the phone points at the Qibla. Uses the gyroscope where available, with smoothing, so it stays steady.
- **Hijri date:** uses the Umm al-Qura calendar, with an adjustment of ±2 days for local moon sighting.
- **Prayer tracker:**
  - Mark each prayer as on time, late or missed.
  - See your streak and your completion for the last 7 and 30 days.
  - Fill in or correct past days.
  - Keep count of make-up (qada) prayers for each prayer, including older ones.
- **Adhkar and duas:** morning, evening, after prayer, Azan and mosque, and before sleep, from Hisn al-Muslim, each with a repeat counter and adjustable text size. The after-prayer list adapts to each prayer. Counts are kept until 3 am. A tasbeeh counter is included.
- **Ramadan mode:**
  - Turns on automatically in Ramadan.
  - Shows imsak and iftar times with countdowns, and can send a suhoor alert.
  - Moves Umm al-Qura's Isha to 120 minutes after Maghrib.
- **Monthly timetable:** shows the whole month and can be exported as a PDF.

## Project layout
```
src/app/              screens (Expo Router): (tabs)/, onboarding, location, timetable, adhkar/[category], tasbeeh
src/lib/              compass, prayerTimes, prayerWindows, hijri, methodByCountry, format, location, cities, audio, sounds
src/lib/notifications plan (what to schedule; pure + tested), scheduler, channels, handler, background task
src/store/            settings, tracker, adhkar + tasbeeh counts (zustand, persisted to AsyncStorage)
src/i18n/             en.ts, ar.ts
src/data/adhkar.ts    adhkar texts + sources
src/data/cities.json  city list for the location search (generated)
locales/ar.json       Arabic app name and permission text for the phone's own screens
assets/sounds/        Azan recordings + chime
scripts/              prepare-azan.mjs (convert a recording), gen-chime.mjs, gen-cities.mjs + city-fixes.json (city list)
__tests__/            prayer times vs. published timetables, windows, Hijri, notification plan, tracker, city search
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
The bundled Azan (`azeez`) is recited by Aaqib Azeez: [The Adhan - Muslim Call to Prayer](https://commons.wikimedia.org/wiki/File:The_Adhan_-_Muslim_Call_to_Prayer_-_Aaqib_Azeez.mp3), uploaded to Wikimedia Commons by Atcovi under CC0. It has no Fajr version, so Fajr uses the same recording.

To add another voice (needs ffmpeg), convert it, then add it to `AZAN_VOICES` in `src/lib/sounds.ts` and its files to the `expo-notifications` `sounds` list in `app.json`:
```sh
node scripts/prepare-azan.mjs path/to/azan.mp3 myvoice
node scripts/prepare-azan.mjs path/to/fajr-azan.mp3 myvoice --fajr   # optional
```
Use a new id for every new recording, because Android never changes the sound of a notification channel that already exists on a phone.

iOS notification sounds are limited to 30 seconds, so the script makes a short clip for iOS. Opening the notification plays the full Azan in the app.

## City list
`src/data/cities.json` comes from [GeoNames](https://www.geonames.org) (CC BY 4.0): cities over 50,000 people, and over 15,000 in Arab countries. To rebuild it, take `geonamescache/data/cities15000.json` from the [geonamescache](https://pypi.org/project/geonamescache/) wheel and run `node scripts/gen-cities.mjs path/to/cities15000.json`. Correct wrong or missing Arabic names in `scripts/city-fixes.json`; smaller cities without one show their English name.

## Name
The app is قُرَّة on phones set to Arabic and "Qurrah" elsewhere (`app.json` and `locales/ar.json`). The slug `prayer-times` and the id `com.abdoomar.prayertimes` stay as they were: the slug is tied to the Expo project, and a new id would install as a separate app.

## Before release
- Have the Arabic adhkar text proofread by someone qualified (`src/data/adhkar.ts`).
- Add a Fajr Azan recording (with "as-salatu khayrun min an-nawm").
