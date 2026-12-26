import {
  CalculationMethod,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PrayerTimes,
  SunnahTimes,
} from 'adhan';
import { methodForCountry } from './methodByCountry';
import type { CalcSettings, Coords, DayTimes, Method } from './types';

export interface CalcContext {
  coords: Coords;
  calc: CalcSettings;
  /** Used when calc.method is 'auto'. */
  countryCode?: string | null;
  /** Time zone that decides which day it is; the phone's if not set. */
  timeZone?: string;
  /** Umm al-Qura delays Isha to 120 min after Maghrib during Ramadan. */
  ramadan?: boolean;
}

export function resolveMethod(ctx: Pick<CalcContext, 'calc' | 'countryCode'>): Method {
  return ctx.calc.method === 'auto' ? methodForCountry(ctx.countryCode) : ctx.calc.method;
}

function buildParams(ctx: CalcContext) {
  const method = resolveMethod(ctx);
  const params = CalculationMethod[method]();
  params.madhab = ctx.calc.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  const coords = new Coordinates(ctx.coords.latitude, ctx.coords.longitude);
  params.highLatitudeRule =
    ctx.calc.highLatRule === 'auto'
      ? HighLatitudeRule.recommended(coords)
      : ctx.calc.highLatRule;
  if (method === 'UmmAlQura' && ctx.ramadan) params.ishaInterval = 120;
  const a = ctx.calc.adjustments;
  params.adjustments = {
    fajr: a.fajr,
    sunrise: a.sunrise,
    dhuhr: a.dhuhr,
    asr: a.asr,
    maghrib: a.maghrib,
    isha: a.isha,
  };
  return { params, coords };
}

/** Prayer times for a calendar day (see clock.ts). */
export function getDayTimes(date: Date, ctx: CalcContext): DayTimes {
  const { params, coords } = buildParams(ctx);
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const pt = new PrayerTimes(coords, day, params);
  const sunnah = new SunnahTimes(pt);
  return {
    date: day,
    fajr: pt.fajr,
    sunrise: pt.sunrise,
    dhuhr: pt.dhuhr,
    asr: pt.asr,
    sunset: pt.sunset,
    maghrib: pt.maghrib,
    isha: pt.isha,
    midnight: sunnah.middleOfTheNight,
    lastThird: sunnah.lastThirdOfTheNight,
  };
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + days);
  return d;
}
