import { isRamadan, tabularHijri, toHijri } from '../src/lib/hijri';

const dayNumber = (h: { day: number; month: number; year: number }) =>
  // Rough day index, good enough to compare dates that are a day or two apart.
  h.year * 354.367 + (h.month - 1) * 29.53 + h.day;

describe('Hijri conversion', () => {
  it('Umm al-Qura: 15 March 2026 is 26 Ramadan 1447', () => {
    expect(toHijri(new Date(2026, 2, 15))).toEqual({ day: 26, month: 9, year: 1447 });
  });

  it('Umm al-Qura: 21 June 2026 is 6 Muharram 1448', () => {
    expect(toHijri(new Date(2026, 5, 21))).toEqual({ day: 6, month: 1, year: 1448 });
  });

  it('applies the moon-sighting offset', () => {
    expect(toHijri(new Date(2026, 2, 15), 1)).toEqual({ day: 27, month: 9, year: 1447 });
    expect(toHijri(new Date(2026, 2, 15), -1)).toEqual({ day: 25, month: 9, year: 1447 });
  });

  it('tabular fallback stays within 2 days of Umm al-Qura over 3 years', () => {
    for (let i = 0; i < 365 * 3; i += 7) {
      const d = new Date(2025, 0, 1 + i);
      const exact = toHijri(d);
      const approx = tabularHijri(d);
      expect(Math.abs(dayNumber(exact) - dayNumber(approx))).toBeLessThanOrEqual(2);
    }
  });

  it('detects Ramadan', () => {
    expect(isRamadan(toHijri(new Date(2026, 2, 1)))).toBe(true);
    expect(isRamadan(toHijri(new Date(2026, 5, 1)))).toBe(false);
  });
});
