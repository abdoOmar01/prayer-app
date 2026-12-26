import { dayAt } from './clock';
import { addDays, getDayTimes, type CalcContext } from './prayerTimes';
import type { DayTimes, Prayer } from './types';

export type WindowEnd = 'sunrise' | 'asr' | 'maghrib' | 'isha' | 'fajr';

export interface PrayerWindow {
  prayer: Prayer;
  start: Date;
  /** Hard end of the prayer's time. */
  end: Date;
  /** What begins at `end`. */
  endsWith: WindowEnd;
  /** Isha only: Islamic midnight, the end of the preferred time. */
  preferredEnd?: Date;
}

export type ForbiddenKind = 'sunrise' | 'zenith' | 'sunset';
export interface ForbiddenPeriod {
  kind: ForbiddenKind;
  start: Date;
  end: Date;
}

export interface PrayerStatus {
  now: Date;
  yesterday: DayTimes;
  today: DayTimes;
  tomorrow: DayTimes;
  /** null between sunrise and Dhuhr (Duha time). */
  current: PrayerWindow | null;
  next: { prayer: Prayer; time: Date; tomorrow: boolean };
  /** Start of the stretch that ends at the next prayer (previous prayer or sunrise). */
  previousEventTime: Date;
  /** 0..1 progress from previousEventTime to next.time. */
  progress: number;
  forbidden: ForbiddenPeriod | null;
}

/** Minutes around sunrise, zenith and sunset when voluntary prayer is disliked. */
export const FORBIDDEN_MINUTES = { afterSunrise: 15, beforeZenith: 5, beforeSunset: 15 };

const MIN = 60_000;

export function windowsForDay(day: DayTimes, nextDay: DayTimes): PrayerWindow[] {
  return [
    { prayer: 'fajr', start: day.fajr, end: day.sunrise, endsWith: 'sunrise' },
    { prayer: 'dhuhr', start: day.dhuhr, end: day.asr, endsWith: 'asr' },
    { prayer: 'asr', start: day.asr, end: day.maghrib, endsWith: 'maghrib' },
    { prayer: 'maghrib', start: day.maghrib, end: day.isha, endsWith: 'isha' },
    {
      prayer: 'isha',
      start: day.isha,
      end: nextDay.fajr,
      endsWith: 'fajr',
      preferredEnd: day.midnight > day.isha ? day.midnight : undefined,
    },
  ];
}

export function forbiddenPeriods(day: DayTimes): ForbiddenPeriod[] {
  const f = FORBIDDEN_MINUTES;
  return [
    { kind: 'sunrise', start: day.sunrise, end: new Date(day.sunrise.getTime() + f.afterSunrise * MIN) },
    { kind: 'zenith', start: new Date(day.dhuhr.getTime() - f.beforeZenith * MIN), end: day.dhuhr },
    { kind: 'sunset', start: new Date(day.sunset.getTime() - f.beforeSunset * MIN), end: day.sunset },
  ];
}

const within = (t: number, start: Date, end: Date) => t >= start.getTime() && t < end.getTime();

export function getPrayerStatus(now: Date, ctx: CalcContext): PrayerStatus {
  const day = dayAt(now, ctx.timeZone);
  const today = getDayTimes(day, ctx);
  const yesterday = getDayTimes(addDays(day, -1), ctx);
  const tomorrow = getDayTimes(addDays(day, 1), ctx);
  const t = now.getTime();

  const windows = [
    // Last night's, which can run past midnight (in northern summers Isha may even start after it).
    ...windowsForDay(yesterday, today).filter((w) => w.prayer === 'maghrib' || w.prayer === 'isha'),
    ...windowsForDay(today, tomorrow),
  ];
  const current = windows.find((w) => within(t, w.start, w.end)) ?? null;

  const upcoming: { prayer: Prayer; time: Date; tomorrow: boolean }[] = [
    { prayer: 'isha', time: yesterday.isha, tomorrow: false },
    { prayer: 'fajr', time: today.fajr, tomorrow: false },
    { prayer: 'dhuhr', time: today.dhuhr, tomorrow: false },
    { prayer: 'asr', time: today.asr, tomorrow: false },
    { prayer: 'maghrib', time: today.maghrib, tomorrow: false },
    { prayer: 'isha', time: today.isha, tomorrow: false },
    { prayer: 'fajr', time: tomorrow.fajr, tomorrow: true },
  ];
  const next = upcoming.find((u) => u.time.getTime() > t)!;

  const events = [
    yesterday.maghrib,
    yesterday.isha,
    today.fajr,
    today.sunrise,
    today.dhuhr,
    today.asr,
    today.maghrib,
    today.isha,
  ].filter((d) => d.getTime() <= t);
  const previousEventTime = events[events.length - 1];
  const span = next.time.getTime() - previousEventTime.getTime();
  const progress = span > 0 ? Math.min(1, Math.max(0, (t - previousEventTime.getTime()) / span)) : 0;

  const forbidden = forbiddenPeriods(today).find((p) => within(t, p.start, p.end)) ?? null;

  return { now, yesterday, today, tomorrow, current, next, previousEventTime, progress, forbidden };
}

/** Splits a duration into h/m/s for countdowns. Negative durations clamp to 0. */
export function splitDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

/** The ring turns amber when less than this is left of the current prayer's time. */
const ENDING_SOON_MS = 15 * MIN;

export type RingInfo = {
  /** What the ring counts down to, and how full it is (0..1). */
  target: Date;
  progress: number;
} & (
  | { kind: 'current'; window: PrayerWindow; endingSoon: boolean }
  /** No prayer is current (sunrise to Dhuhr), so the ring shows the next one. */
  | { kind: 'next'; endingSoon: false }
);

/** What the main ring on the Today screen shows. */
export function ringInfo({ now, current, next, progress }: PrayerStatus): RingInfo {
  if (!current) return { kind: 'next', target: next.time, progress, endingSoon: false };
  const left = current.end.getTime() - now.getTime();
  const span = current.end.getTime() - current.start.getTime();
  return {
    kind: 'current',
    window: current,
    target: current.end,
    progress: Math.min(1, Math.max(0, 1 - left / span)),
    endingSoon: left <= ENDING_SOON_MS,
  };
}
