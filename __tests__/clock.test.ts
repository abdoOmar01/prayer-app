import type { TFunction } from 'i18next';
import { timeZoneNear, searchCities } from '../src/lib/cities';
import { dayAt, differsFromPhone, placeDay, wallTime } from '../src/lib/clock';
import { calcContextFor } from '../src/lib/context';
import { formatTime } from '../src/lib/format';
import { planNotifications } from '../src/lib/notifications/plan';
import { getPrayerStatus } from '../src/lib/prayerWindows';
import { adhkarDay } from '../src/store/adhkar';
import { migrateSettings, useSettings, type SavedLocation, type SettingsState } from '../src/store/settings';
import { dateKey } from '../src/store/tracker';

const place = (query: string): SavedLocation => {
  const { id, name, country, ...city } = searchCities(query, 'en')[0];
  return { ...city, name: `${name}, ${country}`, source: 'manual', updatedAt: 0 };
};
const makkah = place('makkah');
const losAngeles = place('los angeles');
const at = (iso: string) => new Date(iso);
const initial = useSettings.getState();

afterEach(() => useSettings.setState(initial, true));

describe('wallTime', () => {
  it('reads the clock and calendar of a zone', () => {
    const t = at('2026-10-20T21:05:00Z');
    expect(wallTime(t, 'Asia/Riyadh')).toEqual({ year: 2026, month: 9, day: 21, hour: 0, minute: 5 });
    expect(wallTime(t, 'America/Los_Angeles')).toEqual({ year: 2026, month: 9, day: 20, hour: 14, minute: 5 });
    expect(wallTime(t, 'Asia/Kolkata')).toMatchObject({ day: 21, hour: 2, minute: 35 });
  });

  it('follows daylight saving time', () => {
    expect(wallTime(at('2026-01-15T12:00:00Z'), 'Africa/Cairo').hour).toBe(14);
    expect(wallTime(at('2026-07-15T12:00:00Z'), 'Africa/Cairo').hour).toBe(15);
  });

  it("uses the phone's clock without a zone, or with one the phone doesn't know", () => {
    const t = new Date(2026, 9, 20, 23, 59);
    const phone = { year: 2026, month: 9, day: 20, hour: 23, minute: 59 };
    expect(wallTime(t)).toEqual(phone);
    expect(wallTime(t, 'Mars/Olympus')).toEqual(phone);
  });
});

it('every zone in the city list is known', () => {
  const { timeZones } = require('../src/data/cities.json') as { timeZones: string[] };
  for (const timeZone of timeZones) expect(() => new Intl.DateTimeFormat('en', { timeZone })).not.toThrow();
});

describe('a chosen place in another time zone', () => {
  // 00:30 on Wednesday the 21st in Makkah, 14:30 on Tuesday the 20th in Los Angeles.
  const now = at('2026-10-20T21:30:00Z');

  it.each([
    ['Makkah', makkah, '2026-10-21', '5:02 AM', '12:30 AM'],
    ['Los Angeles', losAngeles, '2026-10-20', '5:50 AM', '2:30 PM'],
  ])("shows %s's day and times", (_, location, day, fajr, clock) => {
    useSettings.getState().set({ location, language: 'en' });
    expect(dateKey(placeDay(now))).toBe(day);
    expect(formatTime(now)).toBe(clock);

    const status = getPrayerStatus(now, calcContextFor(placeDay(now), useSettings.getState())!);
    expect(dateKey(status.today.date)).toBe(day);
    const [h, m] = fajr.split(/[: ]/).map(Number);
    const shown = wallTime(status.today.fajr, location.timeZone);
    expect(Math.abs(shown.hour * 60 + shown.minute - (h * 60 + m))).toBeLessThanOrEqual(3);
    expect(dateKey(dayAt(status.today.isha, location.timeZone))).toBe(day);
  });

  it('starts the adhkar over at 3 am there', () => {
    useSettings.getState().set({ location: makkah });
    expect(adhkarDay(at('2026-10-20T23:59:00Z'))).toBe('2026-10-20');
    expect(adhkarDay(at('2026-10-21T00:00:00Z'))).toBe('2026-10-21');
  });

  it("knows when its clock differs from the phone's", () => {
    useSettings.getState().set({ location: { ...makkah, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone } });
    expect(differsFromPhone(now)).toBe(false);
    // No phone is in both zones, so at least one of them differs.
    const differs = [makkah, losAngeles].map((location) => {
      useSettings.getState().set({ location });
      return differsFromPhone(now);
    });
    expect(differs).toContain(true);
  });

  it('asks about the prayers of the day there', () => {
    const t = ((key: string) => key) as unknown as TFunction;
    const settings = { ...initial, location: makkah, trackerPrompt: true };
    const day = '2026-10-21';
    const prompts = (logged = {}) =>
      planNotifications(now, settings, 'android', t, logged).filter((n) => n.kind === 'tracker' && n.data.day === day);
    expect(prompts().map((n) => n.data.event)).toEqual(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);
    expect(prompts({ [day]: { fajr: 'onTime' } })).toHaveLength(4);
  });
});

describe('timeZoneNear', () => {
  it('prefers a city in the same country', () => {
    expect(timeZoneNear(makkah, 'SA')).toBe('Asia/Riyadh');
    // Aqaba (Jordan) and Eilat (Israel) are neighbours.
    expect(timeZoneNear({ latitude: 29.55, longitude: 34.96 }, 'IL')).toBe('Asia/Jerusalem');
    expect(timeZoneNear({ latitude: 29.55, longitude: 34.96 }, 'JO')).toBe('Asia/Amman');
  });

  it('works without a country, and gives up far from any city', () => {
    expect(timeZoneNear({ latitude: 30.05, longitude: 31.25 }, null)).toBe('Africa/Cairo');
    expect(timeZoneNear({ latitude: -60, longitude: -120 }, null)).toBeUndefined();
  });
});

describe('settings saved before places had a time zone', () => {
  const saved = (location: SavedLocation) => ({ ...initial, location: { ...location, timeZone: undefined } }) as SettingsState;

  it('get one for a place chosen by hand', () => {
    expect(migrateSettings(saved(makkah), 2).location).toEqual(makkah);
  });

  it("keep the phone's clock for GPS", () => {
    expect(migrateSettings(saved({ ...makkah, source: 'gps' }), 2).location?.timeZone).toBeUndefined();
    expect(migrateSettings({ ...initial, location: null }, 2).location).toBeNull();
  });
});
