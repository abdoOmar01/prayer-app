import i18n from '../i18n';
import { useSettings } from '../store/settings';
import { HIJRI_MONTH_KEYS, type HijriDate } from './hijri';
import { splitDuration } from './prayerWindows';

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function localizeDigits(s: string, arabic = useSettings.getState().arabicNumerals): string {
  return arabic ? s.replace(/[0-9]/g, (d) => ARABIC_DIGITS[+d]) : s;
}

export const num = (n: number | string) => localizeDigits(String(n));

/** Percentage with the matching sign: "26%" / "٢٦٪". */
export const formatPercent = (n: number) => num(n) + (useSettings.getState().arabicNumerals ? '٪' : '%');

/** Clock time, e.g. "4:39 AM" / "04:39" / "٤:٣٩ ص". */
export function formatTime(date: Date, format = useSettings.getState().timeFormat): string {
  const h = date.getHours();
  const m = String(date.getMinutes()).padStart(2, '0');
  const s =
    format === '24h'
      ? `${String(h).padStart(2, '0')}:${m}`
      : `${h % 12 || 12}:${m} ${h < 12 ? i18n.t('am') : i18n.t('pm')}`;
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

export function formatGregorian(date: Date, opts: Intl.DateTimeFormatOptions = {}): string {
  const locale = i18n.language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
  try {
    const s = new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      ...opts,
    }).format(date);
    return localizeDigits(s);
  } catch {
    return localizeDigits(date.toDateString());
  }
}
