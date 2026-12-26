import { useSettings } from '../store/settings';

/*
 * The app runs on the clock of the chosen place. A Date's own getters
 * (getHours, getDate, …) read the phone's time zone, so a moment has to go
 * through wallTime() or dayAt() before its hour or day is used.
 *
 * A calendar day is passed around as a Date at the phone's midnight on that
 * day, as dayAt() returns it. Its getFullYear, getMonth, getDate and getDay are
 * the day meant, in any time zone.
 */

export interface WallTime {
  year: number;
  /** 0 = January, as in Date. */
  month: number;
  day: number;
  hour: number;
  minute: number;
}

/** Creating an Intl formatter is slow on Hermes, so each zone's is made once. null: this phone doesn't know the zone. */
const formatters = new Map<string, Intl.DateTimeFormat | null>();

function formatterFor(timeZone: string): Intl.DateTimeFormat | null {
  let f = formatters.get(timeZone);
  if (f === undefined) {
    try {
      f = new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', {
        timeZone,
        hourCycle: 'h23',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
      });
    } catch {
      f = null;
    }
    formatters.set(timeZone, f);
  }
  return f;
}

/** What a clock and calendar show at a moment, in `timeZone` or by the phone's clock. */
export function wallTime(at: Date, timeZone?: string): WallTime {
  const f = timeZone ? formatterFor(timeZone) : null;
  if (!f) {
    return { year: at.getFullYear(), month: at.getMonth(), day: at.getDate(), hour: at.getHours(), minute: at.getMinutes() };
  }
  const parts = f.formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  // Some engines write midnight as 24.
  return { year: get('year'), month: get('month') - 1, day: get('day'), hour: get('hour') % 24, minute: get('minute') };
}

/** The calendar day it is at a moment, in `timeZone` or by the phone's clock. */
export function dayAt(at: Date, timeZone?: string): Date {
  const { year, month, day } = wallTime(at, timeZone);
  return new Date(year, month, day);
}

const placeZone = () => useSettings.getState().location?.timeZone;

/** Clock time at the chosen place. */
export const placeTime = (at = new Date()): WallTime => wallTime(at, placeZone());

/** Calendar day at the chosen place. */
export const placeDay = (at = new Date()): Date => dayAt(at, placeZone());

/** Whether the chosen place's clock shows something else than the phone's. */
export function differsFromPhone(at: Date): boolean {
  const there = placeTime(at);
  const here = wallTime(at);
  return there.day !== here.day || there.hour !== here.hour || there.minute !== here.minute;
}
