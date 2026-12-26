// These two run setup on import (i18n init, background task definition), so keep them first.
import { applyLanguage } from '../i18n';
import { registerBackgroundReschedule } from '../lib/notifications/background';

import { Amiri_400Regular, Amiri_700Bold, useFonts } from '@expo-google-fonts/amiri';
import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
  IBMPlexSansArabic_700Bold,
} from '@expo-google-fonts/ibm-plex-sans-arabic';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { AzanOverlay } from '../components/AzanOverlay';
import { useT } from '../hooks';
import { placeDay } from '../lib/clock';
import { refreshGpsLocation } from '../lib/location';
import { handleNotificationTaps, installNotificationHandlers } from '../lib/notifications/handler';
import { cancelTrackerPrompt, rescheduleAll } from '../lib/notifications/scheduler';
import { addDays } from '../lib/prayerTimes';
import { PRAYERS } from '../lib/types';
import { useSettings } from '../store/settings';
import { dateKey, useTracker } from '../store/tracker';
import { useTheme, useUiFont } from '../theme';

// Show an error screen with a retry button instead of closing the app if a screen throws.
export { ErrorBoundary } from 'expo-router';

function useHydrated() {
  const [hydrated, setHydrated] = useState(useSettings.persist.hasHydrated());
  useEffect(() => {
    if (hydrated) return;
    return useSettings.persist.onFinishHydration(() => setHydrated(true));
  }, [hydrated]);
  return hydrated;
}

/** Settings that change what gets scheduled; anything else (theme, etc.) is ignored. */
const SCHEDULE_KEYS = [
  'location', 'calc', 'alerts', 'voice', 'fajrVoice', 'reminderMinutes', 'preciseAlarms', 'hijriOffset',
  'ramadan', 'imsakMinutes', 'suhoorAlert', 'trackerPrompt', 'adhkarReminders', 'language', 'arabicNumerals',
] as const;

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Amiri_400Regular,
    Amiri_700Bold,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
  });
  const hydrated = useHydrated();
  const language = useSettings((s) => s.language);
  const [languageReady, setLanguageReady] = useState(false);
  const c = useTheme();
  const font = useUiFont();
  const t = useT();

  // Apply the saved language; switching LTR <-> RTL reloads the app.
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    void applyLanguage(language).then((reloading) => {
      if (!reloading && !cancelled) setLanguageReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [hydrated, language]);

  useEffect(() => installNotificationHandlers(), []);

  // Keep the notification schedule in sync with settings and the calendar.
  useEffect(() => {
    if (!languageReady) return;
    void rescheduleAll();
    void registerBackgroundReschedule();
    void refreshGpsLocation();
    const appState = AppState.addEventListener('change', (s) => {
      if (s !== 'active') return;
      void rescheduleAll();
      void refreshGpsLocation();
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = useSettings.subscribe((next, prev) => {
      if (!SCHEDULE_KEYS.some((k) => next[k] !== prev[k])) return;
      clearTimeout(timer);
      timer = setTimeout(() => void rescheduleAll(), 800);
    });
    // Marking a prayer drops its "Did you pray …?" prompt right away; the
    // reschedule then keeps it out (and brings it back if the mark is cleared).
    const unsubscribeTracker = useTracker.subscribe((next, prev) => {
      if (next.days === prev.days) return;
      const today = placeDay();
      for (const key of [dateKey(addDays(today, -1)), dateKey(today)]) {
        for (const p of PRAYERS) {
          if (next.days[key]?.[p] && !prev.days[key]?.[p]) void cancelTrackerPrompt(key, p);
        }
      }
      clearTimeout(timer);
      timer = setTimeout(() => void rescheduleAll(), 800);
    });
    return () => {
      appState.remove();
      unsubscribe();
      unsubscribeTracker();
      clearTimeout(timer);
    };
  }, [languageReady]);

  // Taps can only open a screen once the navigator below exists.
  const ready = fontsLoaded && languageReady;
  useEffect(() => (ready ? handleNotificationTaps() : undefined), [ready]);

  if (!ready) return null;

  const navTheme = c.dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider
      value={{
        ...navTheme,
        colors: { ...navTheme.colors, background: c.bg, card: c.card, text: c.text, border: c.border, primary: c.primary },
      }}
    >
      <StatusBar style={c.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.bg },
          headerTintColor: c.primary,
          headerTitleStyle: { color: c.text, ...(font('600') as { fontFamily?: string; fontWeight?: '600' }) },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: c.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="location" options={{ title: t('settings.location'), presentation: 'modal' }} />
        <Stack.Screen name="timetable" options={{ title: t('timetable.title') }} />
        <Stack.Screen name="adhkar/[category]" options={{ title: t('adhkar.title') }} />
        <Stack.Screen name="tasbeeh" options={{ title: t('adhkar.tasbeeh') }} />
      </Stack>
      <AzanOverlay />
    </ThemeProvider>
  );
}
