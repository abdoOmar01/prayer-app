import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { dayAt } from './lib/clock';
import { calcContextFor, ramadanActive } from './lib/context';
import { toHijri } from './lib/hijri';
import { getPrayerStatus } from './lib/prayerWindows';
import { useSettings } from './store/settings';

/**
 * Current time, refreshed on the clock (every full second, minute, …) and when
 * the app returns to the foreground. Stops while `active` is false.
 */
export function useNow(intervalMs = 1000, active = true): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setNow(new Date());
      // A few ms late, so a tick meant for 12:00 never reads 11:59:59.
      timer = setTimeout(tick, intervalMs - (Date.now() % intervalMs) + 5);
    };
    timer = setTimeout(tick, 0);
    const sub = AppState.addEventListener('change', (s) => {
      clearTimeout(timer);
      if (s === 'active') tick();
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [intervalMs, active]);
  return now;
}

/** Current time to the minute, for screens: prayer times always start on a full minute. */
export const useMinute = () => useNow(60_000, useIsFocused());

export function useCalcSettings() {
  const location = useSettings((s) => s.location);
  const calc = useSettings((s) => s.calc);
  const ramadan = useSettings((s) => s.ramadan);
  const hijriOffset = useSettings((s) => s.hijriOffset);
  return useMemo(() => ({ location, calc, ramadan, hijriOffset }), [location, calc, ramadan, hijriOffset]);
}

/** Prayer status at `now` (current window, next prayer), or null without a location. */
export function usePrayerStatus(now: Date) {
  const s = useCalcSettings();
  return useMemo(() => {
    const today = dayAt(now, s.location?.timeZone);
    const ctx = calcContextFor(today, s);
    if (!ctx) return null;
    return {
      ...getPrayerStatus(now, ctx),
      hijri: toHijri(today, s.hijriOffset),
      ramadan: ramadanActive(today, s),
    };
  }, [now, s]);
}

/** Re-render on language change and expose t(). */
export const useT = () => useTranslation().t;
