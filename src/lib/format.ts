import i18n from '../i18n';
import { useSettings } from '../store/settings';
import { placeTime } from './clock';
import { minutesKey, toArabicDigits } from './digits';
import { HIJRI_MONTH_KEYS, type HijriDate } from './hijri';
import { splitDuration } from './prayerWindows';

export function localizeDigits(s: string, arabic = useSettings.getState().arabicNumerals): string {
  return arabic ? toArabicDigits(s) : s;
}

export const num = (n: number | string) => localizeDigits(String(n));

/** Percentage with the matching sign: "26%" / "٢٦٪". */
export const formatPercent = (n: number) => num(n) + (useSettings.getState().arabicNumerals ? '٪' : '%');

/** Clock time at the chosen place, e.g. "4:39 AM" / "04:39" / "٤:٣٩ ص". `short` leaves out AM/PM, for tight tables. */
export function formatTime(date: Date, { short = false } = {}): string {
  const format = useSettings.getState().timeFormat;
  const { hour: h, minute } = placeTime(date);
  const m = String(minute).padStart(2, '0');
  const s =
    format === '24h'
      ? `${String(h).padStart(2, '0')}:${m}`
      : `${h % 12 || 12}:${m}${short ? '' : ` ${i18n.t(h < 12 ? 'am' : 'pm')}`}`;
  return localizeDigits(s);
}

/** Countdown text: "1h 12m 05s", or "12m 05s" under an hour. */
export function formatCountdown(ms: number, withSeconds = true): string {
  const { hours, minutes, seconds } = splitDuration(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  const key = withSeconds ? (hours ? 'duration.hms' : 'duration.ms') : hours ? 'duration.hm' : 'duration.m';
  return localizeDigits(
    i18n.t(key, { h: hours, m: withSeconds ? pad(minutes) : minutes, s: pad(seconds) }),
  );
}

export function formatHijri(h: HijriDate): string {
  const month = i18n.t(`hijriMonths.${HIJRI_MONTH_KEYS[h.month - 1]}`);
  return localizeDigits(`${h.day} ${month} ${h.year} ${i18n.t('hijriSuffix')}`);
}

/** "10 minutes" / "١٠ دقائق". */
export const formatMinutes = (n: number) => i18n.t(minutesKey(n), { n: num(n) });

/** Creating an Intl formatter is slow on Hermes, so each one is made once. */
const dateFormatters = new Map<string, Intl.DateTimeFormat>();

function dateFormatter(opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const locale = i18n.language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
  const key = `${locale}|${opts.weekday}|${opts.day}|${opts.month}|${opts.year}`;
  let f = dateFormatters.get(key);
  if (!f) dateFormatters.set(key, (f = new Intl.DateTimeFormat(locale, opts)));
  return f;
}

/** A calendar day (see clock.ts), e.g. "Tuesday, 20 October 2026". */
export function formatGregorian(date: Date, opts: Intl.DateTimeFormatOptions = {}): string {
  try {
    const f = dateFormatter({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', ...opts });
    return localizeDigits(f.format(date));
  } catch {
    return localizeDigits(date.toDateString());
  }
}
