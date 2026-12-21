import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { useTranslation } from 'react-i18next';
import { calcContextFor, ramadanActive } from './lib/context';
import { toHijri } from './lib/hijri';
import { getPrayerStatus } from './lib/prayerWindows';
import { useSettings } from './store/settings';

/** Current time, refreshed every `intervalMs` and when the app returns to the foreground. */
export function useNow(intervalMs = 1000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && setNow(new Date()));
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [intervalMs]);
  return now;
}

export function useCalcSettings() {
  const location = useSettings((s) => s.location);
  const calc = useSettings((s) => s.calc);
  const ramadan = useSettings((s) => s.ramadan);
  const hijriOffset = useSettings((s) => s.hijriOffset);
  return useMemo(() => ({ location, calc, ramadan, hijriOffset }), [location, calc, ramadan, hijriOffset]);
}

/** Live prayer status (current window, next prayer, countdown), or null without a location. */
export function usePrayerStatus(now: Date) {
  const s = useCalcSettings();
  return useMemo(() => {
    const ctx = calcContextFor(now, s);
    if (!ctx) return null;
    return {
      ...getPrayerStatus(now, ctx),
      hijri: toHijri(now, s.hijriOffset),
      ramadan: ramadanActive(now, s),
    };
  }, [now, s]);
}

/** Re-render on language change and expose t(). */
export const useT = () => useTranslation().t;
