import { getDayTimes, type CalcContext } from '../src/lib/prayerTimes';
import { getPrayerStatus, ringInfo, splitDuration } from '../src/lib/prayerWindows';
import { methodForCountry } from '../src/lib/methodByCountry';
import type { CalcSettings, Method } from '../src/lib/types';

const zeroAdj = { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
const calc = (method: Method, highLatRule: CalcSettings['highLatRule'] = 'auto'): CalcSettings => ({
  method,
  madhab: 'shafi',
  highLatRule,
  adjustments: zeroAdj,
});

/** Minutes since midnight of a Date, as seen in `timeZone`. */
function minutesIn(date: Date, timeZone: string) {
  const s = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
}
const hm = (s: string) => {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
};

// Reference values from the Aladhan API (api.aladhan.com) for the same methods.
const cases: {
  name: string;
  tz: string;
  coords: { latitude: number; longitude: number };
  method: Method;
  date: [number, number, number];
  ramadan?: boolean;
  highLatRule?: CalcSettings['highLatRule'];
  expected: Record<'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha', string>;
}[] = [
  {
    name: 'Cairo, Egyptian, March',
    tz: 'Africa/Cairo',
    coords: { latitude: 30.0444, longitude: 31.2357 },
    method: 'Egyptian',
    date: [2026, 2, 15],
    expected: { fajr: '04:39', sunrise: '06:05', dhuhr: '12:04', asr: '15:28', maghrib: '18:03', isha: '19:20' },
  },
  {
    name: 'Cairo, Egyptian, June',
    tz: 'Africa/Cairo',
    coords: { latitude: 30.0444, longitude: 31.2357 },
    method: 'Egyptian',
    date: [2026, 5, 21],
    expected: { fajr: '04:08', sunrise: '05:54', dhuhr: '12:57', asr: '16:32', maghrib: '19:59', isha: '21:33' },
  },
  {
    name: 'Mecca, Umm al-Qura, Ramadan (Isha +120)',
    tz: 'Asia/Riyadh',
    coords: { latitude: 21.4225, longitude: 39.8262 },
    method: 'UmmAlQura',
    date: [2026, 2, 15],
    ramadan: true,
    expected: { fajr: '05:14', sunrise: '06:30', dhuhr: '12:30', asr: '15:53', maghrib: '18:30', isha: '20:30' },
  },
  {
    name: 'Mecca, Umm al-Qura, June',
    tz: 'Asia/Riyadh',
    coords: { latitude: 21.4225, longitude: 39.8262 },
    method: 'UmmAlQura',
    date: [2026, 5, 21],
    expected: { fajr: '04:11', sunrise: '05:39', dhuhr: '12:22', asr: '15:42', maghrib: '19:06', isha: '20:36' },
  },
  {
    name: 'New York, ISNA, March',
    tz: 'America/New_York',
    coords: { latitude: 40.7128, longitude: -74.006 },
    method: 'NorthAmerica',
    date: [2026, 2, 15],
    expected: { fajr: '05:53', sunrise: '07:08', dhuhr: '13:05', asr: '16:25', maghrib: '19:03', isha: '20:18' },
  },
  {
    name: 'New York, ISNA, June',
    tz: 'America/New_York',
    coords: { latitude: 40.7128, longitude: -74.006 },
    method: 'NorthAmerica',
    date: [2026, 5, 21],
    expected: { fajr: '03:45', sunrise: '05:25', dhuhr: '12:58', asr: '16:58', maghrib: '20:31', isha: '22:11' },
  },
  {
    name: 'London, MWL, March',
    tz: 'Europe/London',
    coords: { latitude: 51.5074, longitude: -0.1278 },
    method: 'MuslimWorldLeague',
    // Aladhan was queried with latitudeAdjustmentMethod=1 (middle of the night).
    highLatRule: 'middleofthenight',
    date: [2026, 2, 15],
    expected: { fajr: '04:23', sunrise: '06:15', dhuhr: '12:09', asr: '15:19', maghrib: '18:05', isha: '19:51' },
  },
];

describe('getDayTimes matches published timetables (±2 min)', () => {
  it.each(cases)('$name', ({ tz, coords, method, date, ramadan, highLatRule, expected }) => {
    const times = getDayTimes(new Date(date[0], date[1], date[2]), {
      coords,
      calc: calc(method, highLatRule),
      ramadan,
    });
    for (const [key, value] of Object.entries(expected)) {
      const actual = minutesIn(times[key as keyof typeof expected], tz);
      expect({ key, diff: Math.abs(actual - hm(value)) <= 2 }).toEqual({ key, diff: true });
    }
  });

  it('applies per-prayer minute adjustments', () => {
    const c = cases[0];
    const ctx: CalcContext = { coords: c.coords, calc: calc(c.method) };
    const base = getDayTimes(new Date(2026, 2, 15), ctx);
    const adjusted = getDayTimes(new Date(2026, 2, 15), {
      ...ctx,
      calc: { ...ctx.calc, adjustments: { ...zeroAdj, isha: 5 } },
    });
    expect(adjusted.isha.getTime() - base.isha.getTime()).toBe(5 * 60_000);
  });

  it('Hanafi Asr is later than Shafi Asr', () => {
    const ctx: CalcContext = { coords: cases[0].coords, calc: calc('Egyptian') };
    const shafi = getDayTimes(new Date(2026, 2, 15), ctx);
    const hanafi = getDayTimes(new Date(2026, 2, 15), { ...ctx, calc: { ...ctx.calc, madhab: 'hanafi' } });
    expect(hanafi.asr.getTime()).toBeGreaterThan(shafi.asr.getTime());
  });
});

describe('getPrayerStatus when Isha is after midnight', () => {
  // Far enough west of the device's time zone that Isha comes after its midnight.
  const day = new Date(2026, 5, 17);
  const ctx: CalcContext = {
    coords: { latitude: 45, longitude: -day.getTimezoneOffset() / 4 - 55 },
    calc: calc('Egyptian'),
  };
  const { isha, maghrib } = getDayTimes(day, ctx);

  it("keeps last night's Maghrib current until Isha, then Isha", () => {
    expect(isha.getDate()).toBe(18);
    const before = getPrayerStatus(new Date(isha.getTime() - 60_000), ctx);
    expect(before.current).toMatchObject({ prayer: 'maghrib', start: maghrib, end: isha });
    expect(before.next).toMatchObject({ prayer: 'isha', time: isha });
    expect(getPrayerStatus(isha, ctx).current).toMatchObject({ prayer: 'isha', start: isha });
  });
});

describe('getPrayerStatus', () => {
  const ctx: CalcContext = { coords: cases[0].coords, timeZone: cases[0].tz, calc: calc('Egyptian') };
  const day = getDayTimes(new Date(2026, 2, 15), ctx);
  const at = (base: Date, minutes: number) => new Date(base.getTime() + minutes * 60_000);

  it('during Dhuhr: current is Dhuhr ending at Asr, next is Asr', () => {
    const s = getPrayerStatus(at(day.dhuhr, 30), ctx);
    expect(s.current?.prayer).toBe('dhuhr');
    expect(s.current?.end.getTime()).toBe(day.asr.getTime());
    expect(s.current?.endsWith).toBe('asr');
    expect(s.next.prayer).toBe('asr');
    expect(s.progress).toBeGreaterThan(0);
    expect(s.progress).toBeLessThan(1);
  });

  it('between sunrise and Dhuhr there is no current prayer', () => {
    const s = getPrayerStatus(at(day.sunrise, 60), ctx);
    expect(s.current).toBeNull();
    expect(s.next.prayer).toBe('dhuhr');
  });

  it('after Isha: next is tomorrow Fajr and Isha ends at Fajr, preferred at midnight', () => {
    const s = getPrayerStatus(at(day.isha, 30), ctx);
    expect(s.current?.prayer).toBe('isha');
    expect(s.current?.endsWith).toBe('fajr');
    expect(s.current?.preferredEnd?.getTime()).toBe(day.midnight.getTime());
    expect(s.next).toMatchObject({ prayer: 'fajr', tomorrow: true });
  });

  it("before Fajr: current is yesterday's Isha, next is today's Fajr", () => {
    const s = getPrayerStatus(at(day.fajr, -30), ctx);
    expect(s.current?.prayer).toBe('isha');
    expect(s.current?.end.getTime()).toBe(day.fajr.getTime());
    expect(s.next).toMatchObject({ prayer: 'fajr', tomorrow: false });
  });

  it('rings the current prayer until its time ends, and the next one between sunrise and Dhuhr', () => {
    const ring = (time: Date) => ringInfo(getPrayerStatus(time, ctx));

    // Fajr ends at sunrise, not at the next prayer.
    expect(ring(at(day.fajr, 10))).toMatchObject({ kind: 'current', target: day.sunrise, window: { prayer: 'fajr' } });
    expect(ring(at(day.sunrise, 60))).toMatchObject({ kind: 'next', target: day.dhuhr });
    expect(ring(at(day.asr, 10))).toMatchObject({ kind: 'current', target: day.maghrib, endingSoon: false });
    expect(ring(at(day.maghrib, -10))).toMatchObject({ kind: 'current', target: day.maghrib, endingSoon: true });
    // After midnight it is still last night's Isha.
    expect(ring(at(day.fajr, -30))).toMatchObject({ kind: 'current', target: day.fajr, window: { prayer: 'isha' } });

    const middle = ring(new Date((day.dhuhr.getTime() + day.asr.getTime()) / 2));
    expect(middle.progress).toBeCloseTo(0.5, 2);
  });

  it('flags the disliked times around sunrise, zenith and sunset', () => {
    expect(getPrayerStatus(at(day.sunrise, 5), ctx).forbidden?.kind).toBe('sunrise');
    expect(getPrayerStatus(at(day.dhuhr, -2), ctx).forbidden?.kind).toBe('zenith');
    expect(getPrayerStatus(at(day.sunset, -5), ctx).forbidden?.kind).toBe('sunset');
    expect(getPrayerStatus(at(day.asr, 10), ctx).forbidden).toBeNull();
  });

  it('splitDuration', () => {
    expect(splitDuration((2 * 3600 + 5 * 60 + 9) * 1000)).toEqual({ hours: 2, minutes: 5, seconds: 9 });
    expect(splitDuration(-1000)).toEqual({ hours: 0, minutes: 0, seconds: 0 });
  });
});

describe('methodForCountry', () => {
  it('maps known countries and falls back to MWL', () => {
    expect(methodForCountry('EG')).toBe('Egyptian');
    expect(methodForCountry('sa')).toBe('UmmAlQura');
    expect(methodForCountry('US')).toBe('NorthAmerica');
    expect(methodForCountry('FR')).toBe('MuslimWorldLeague');
    expect(methodForCountry(null)).toBe('MuslimWorldLeague');
  });
});
