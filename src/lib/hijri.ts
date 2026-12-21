export interface HijriDate {
  day: number;
  /** 1 = Muharram … 9 = Ramadan … 12 = Dhu al-Hijjah */
  month: number;
  year: number;
}

let umalquraFormatter: Intl.DateTimeFormat | null | undefined;

/**
 * Returns an Umm al-Qura formatter if this JS engine supports that calendar,
 * otherwise null. Hermes on some devices ignores the calendar extension and
 * silently formats Gregorian dates, so we check what it resolved to.
 */
function getUmalquraFormatter(): Intl.DateTimeFormat | null {
  if (umalquraFormatter !== undefined) return umalquraFormatter;
  try {
    const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const ok =
      f.resolvedOptions().calendar === 'islamic-umalqura' &&
      readParts(f, new Date(2026, 1, 18, 12))?.year === 1447;
    umalquraFormatter = ok ? f : null;
  } catch {
    umalquraFormatter = null;
  }
  return umalquraFormatter;
}

function readParts(f: Intl.DateTimeFormat, date: Date): HijriDate | null {
  const parts = f.formatToParts(date);
  const get = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? '', 10);
  const h = { day: get('day'), month: get('month'), year: get('year') };
  if ([h.day, h.month, h.year].some(Number.isNaN)) return null;
  return h;
}

/** Arithmetic (tabular) Islamic calendar. Within ±1 day of Umm al-Qura. */
export function tabularHijri(date: Date): HijriDate {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const t = Math.trunc;
  const a = t((m - 14) / 12);
  const jd =
    t((1461 * (y + 4800 + a)) / 4) +
    t((367 * (m - 2 - 12 * a)) / 12) -
    t((3 * t((y + 4900 + a) / 100)) / 4) +
    d -
    32075;
  let l = jd - 1948440 + 10632;
  const n = t((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    t((10985 - l) / 5316) * t((50 * l) / 17719) + t(l / 5670) * t((43 * l) / 15238);
  l = l - t((30 - j) / 15) * t((17719 * j) / 50) - t(j / 16) * t((15238 * j) / 43) + 29;
  const month = t((24 * l) / 709);
  const day = l - t((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { day, month, year };
}

/**
 * Hijri date for the local calendar day of `date`, shifted by `offsetDays`
 * (the user's moon-sighting adjustment, usually -2..2).
 */
export function toHijri(date: Date, offsetDays = 0, forceTabular = false): HijriDate {
  const noon = new Date(date.getFullYear(), date.getMonth(), date.getDate() + offsetDays, 12);
  const f = forceTabular ? null : getUmalquraFormatter();
  return (f && readParts(f, noon)) || tabularHijri(noon);
}

export const isRamadan = (h: HijriDate) => h.month === 9;

/** Hijri month keys used for translations, indexed by month - 1. */
export const HIJRI_MONTH_KEYS = [
  'muharram',
  'safar',
  'rabiAwwal',
  'rabiThani',
  'jumadaAwwal',
  'jumadaThani',
  'rajab',
  'shaban',
  'ramadan',
  'shawwal',
  'dhulQadah',
  'dhulHijjah',
] as const;
