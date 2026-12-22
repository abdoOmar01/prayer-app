const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export const toArabicDigits = (s: string) => s.replace(/[0-9]/g, (d) => ARABIC_DIGITS[+d]);

/**
 * Translation key for a number of minutes. Arabic needs four forms
 * (دقيقة / دقيقتين / ٥ دقائق / ١٥ دقيقة), and Hermes has no Intl.PluralRules
 * for i18next to pick one with.
 */
export const minutesKey = (n: number) =>
  `duration.minutes.${n === 1 ? 'one' : n === 2 ? 'two' : n >= 3 && n <= 10 ? 'few' : 'many'}`;

/** Arabic-Indic (٠-٩) and Persian (۰-۹) digits to 0-9, for typed numbers. */
export const fromArabicDigits = (s: string) =>
  s.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 0xf));
