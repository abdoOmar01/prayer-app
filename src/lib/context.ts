import type { SettingsState } from '../store/settings';
import { isRamadan, toHijri } from './hijri';
import type { CalcContext } from './prayerTimes';

type S = Pick<SettingsState, 'location' | 'calc' | 'ramadan' | 'hijriOffset'>;

export function ramadanActive(date: Date, s: Pick<S, 'ramadan' | 'hijriOffset'>): boolean {
  if (s.ramadan === 'on') return true;
  if (s.ramadan === 'off') return false;
  return isRamadan(toHijri(date, s.hijriOffset));
}

/** Calculation context for a calendar day (see clock.ts), or null if no location is set. */
export function calcContextFor(date: Date, s: S): CalcContext | null {
  if (!s.location) return null;
  return {
    coords: { latitude: s.location.latitude, longitude: s.location.longitude },
    countryCode: s.location.countryCode,
    timeZone: s.location.timeZone,
    calc: s.calc,
    ramadan: ramadanActive(date, s),
  };
}
