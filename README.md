<p align="center">
  <img src="docs/banner.png" alt="Qurrah: prayer times, Azan, Qibla and adhkar, calculated on your phone" width="100%">
</p>

<p align="center">
  <a href="https://github.com/abdoOmar01/prayer-app/releases/latest"><img src="https://img.shields.io/github/v/release/abdoOmar01/prayer-app?label=release&color=0F5C4D" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/Android-7.0%2B-0F5C4D" alt="Android 7.0 or newer">
  <img src="https://img.shields.io/badge/languages-English%20%7C%20%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-B8901C" alt="English and Arabic">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-B8901C" alt="MIT license"></a>
</p>

# Qurrah · قُرَّة

> «وَجُعِلَتْ قُرَّةُ عَيْنِي فِي الصَّلَاةِ»<br>
> “The comfort of my eyes has been placed in prayer.” (Sunan an-Nasa'i 3940)

A prayer app for Android in English and Arabic: accurate times, the Azan, the Qibla, a prayer tracker and daily adhkar. No account, no ads, and the times work offline.

## Download
**[Get the latest APK](https://github.com/abdoOmar01/prayer-app/releases/latest)**

1. On your phone, open the link and tap the file ending in `.apk`.
2. If Android asks, allow your browser to install apps.
3. Open Qurrah, choose your city, and allow notifications so the Azan can play.

There is no iPhone release yet. The code supports iOS, but it hasn't been released there.

## Screenshots
<table>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/today.png" alt="Today screen: a ring counting down to the end of Dhuhr, with the day's prayer times" width="220"><br>Today</td>
    <td align="center" width="33%"><img src="docs/screenshots/today-arabic.png" alt="The Today screen in Arabic with a right-to-left layout" width="220"><br>In Arabic</td>
    <td align="center" width="33%"><img src="docs/screenshots/tracker.png" alt="Prayer tracker with a day streak and a week of prayers" width="220"><br>Prayer tracker</td>
  </tr>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/ramadan.png" alt="The Today screen in Ramadan with suhoor and iftar times" width="220"><br>Ramadan</td>
    <td align="center" width="33%"><img src="docs/screenshots/adhkar.png" alt="Evening adhkar in dark mode, showing Ayat al-Kursi with its translation" width="220"><br>Adhkar</td>
    <td align="center" width="33%"><img src="docs/screenshots/timetable.png" alt="Monthly timetable with Hijri dates and an Export PDF button" width="220"><br>Monthly timetable</td>
  </tr>
</table>

## Features
**Prayer times**
- Calculated on your phone with [adhan-js](https://github.com/batoulapps/adhan-js). The method follows your country, or choose from 12.
- Settings for the madhab (Asr), high latitudes, and ± minutes for each prayer.
- A countdown to the end of the current prayer, Islamic midnight, the last third of the night, and a note at the times when voluntary prayer is disliked.
- A monthly timetable you can export as a PDF.

**Azan**
- Plays at prayer time even when the app is closed, with the dua to say after it.
- Azan, chime, silent or off for each prayer, and optional reminders beforehand.
- A warning if your phone's settings would stop or delay it.

**Qibla:** a steady compass with the distance to the Kaaba. The phone vibrates when you face the right way.

**Prayer tracker:** mark prayers on time, late or missed, see your streak, correct past days, and count make-up (qada) prayers.

**Adhkar and duas:** morning, evening, after prayer, Azan and mosque, and before sleep, from Hisn al-Muslim, with repeat counters and a tasbeeh.

**Ramadan and Hijri date:** imsak and iftar countdowns and a suhoor alert, switched on automatically in Ramadan. The Umm al-Qura calendar, adjustable by ±2 days for local moon sighting.

**Location:** GPS that follows you when you travel, or an offline city search in both languages.

## Privacy
Qurrah has no account, ads or analytics, and no server of its own. Your settings and prayer log are saved on your phone. When you use GPS, or search for a place that isn't in the built-in list, the app asks your phone's own location service (Google's on most Android phones) to look up the place.

## Roadmap
**Before sharing it widely**
- [ ] Have the Arabic adhkar text (`src/data/adhkar.ts`) and the hadith above proofread by someone qualified
- [ ] Add a Fajr Azan recording (with "as-salatu khayrun min an-nawm")
- [ ] Finish checking the Azan and setup on real phones
- [ ] Run the tests on every pull request

**Later**
- [ ] Show times in the chosen city's time zone (they follow the phone's clock today)
- [ ] A home screen widget with the next prayer
- [ ] More Azan voices
- [ ] A smaller download

---

# For developers
Built with Expo (SDK 58) and React Native.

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
scripts/              prepare-azan.mjs (convert a recording), gen-chime.mjs, gen-cities.mjs + city-fixes.json (city list), screenshots.mjs (README pictures)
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

## Test builds for Android (no Android Studio needed)
```sh
npx eas-cli@latest login                                        # free Expo account
npx eas-cli@latest build -p android --profile development       # dev build, for testing the Azan
npx eas-cli@latest build -p android --profile preview           # installable APK
npx eas-cli@latest build -p android --profile production        # AAB for Google Play
```
Expo also makes a `preview` APK whenever `main` changes (`.eas/workflows/build-on-merge.yml`).

## Making a release
1. Raise `version` in `app.json` and merge it to `main`.
2. On GitHub, open **Actions > Release > Run workflow**.

[`release.yml`](.github/workflows/release.yml) runs the tests, builds the APK, checks its signature and version, and publishes it as release `v<version>` with notes from the merged pull requests. It stops if that version is already out.

It needs one repository secret, `EXPO_TOKEN`: an access token from your Expo account settings. The APK is built on GitHub's machine but signed with the key Expo keeps for this project, so it can update copies installed from earlier Expo builds.

## Build for iOS (no Mac needed, but an Apple Developer account is)
```sh
npx eas-cli@latest build -p ios --profile preview
```

## Screenshots
The pictures above are taken from the web version with sample data and made to look like the Android app. To redraw them after changing a screen:
```sh
npm install --no-save playwright @fontsource/roboto
npx playwright install chromium
npx expo export -p web
node scripts/screenshots.mjs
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

## License
[MIT](LICENSE). The Azan recording is CC0 and the city list is CC BY 4.0; see the sections above.
