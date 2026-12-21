import { ADHKAR, adhkarAfter, sourceLabel } from '../src/data/adhkar';
import { PRAYERS } from '../src/lib/types';

const all = Object.values(ADHKAR).flat();
const has = (list: { arabic: string }[], text: string) => list.some((d) => d.arabic.includes(text));

describe('adhkar data', () => {
  it('has unique ids, positive counts and complete texts', () => {
    expect(new Set(all.map((d) => d.id)).size).toBe(all.length);
    for (const d of all) {
      expect(d.count).toBeGreaterThan(0);
      expect(d.arabic.trim()).not.toBe('');
      expect(d.translation.trim()).not.toBe('');
      expect(d.source.trim()).not.toBe('');
      expect(d.arabic).not.toMatch(/@@|\(\(|\)\)|undefined/);
    }
  });

  it('names every source in Arabic', () => {
    for (const d of all) expect(sourceLabel(d.source, 'ar')).not.toMatch(/[A-Za-z]/);
  });

  it('uses the morning wording in the morning and the evening wording in the evening', () => {
    expect(has(ADHKAR.morning, 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ')).toBe(true);
    expect(has(ADHKAR.morning, 'أَمْسَيْنَا وَأَمْسَى')).toBe(false);
    expect(has(ADHKAR.evening, 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ')).toBe(true);
    expect(has(ADHKAR.evening, 'أَصْبَحْنَا وَأَصْبَحَ')).toBe(false);
  });
});

describe('adhkar after each prayer', () => {
  const quls = (p: (typeof PRAYERS)[number]) => adhkarAfter(p).filter((d) => /قُلْ (هُوَ|أَعُوذُ)/.test(d.arabic));

  it('repeats the three Quls three times after Fajr and Maghrib, once otherwise', () => {
    for (const p of PRAYERS) {
      const times = p === 'fajr' || p === 'maghrib' ? 3 : 1;
      expect(quls(p).map((d) => d.count)).toEqual([times, times, times]);
    }
  });

  it('adds the ten-times tahlil after Fajr and Maghrib, and the dua for knowledge after Fajr', () => {
    for (const p of PRAYERS) {
      expect(has(adhkarAfter(p), 'يُحْيِي وَيُمِيتُ')).toBe(p === 'fajr' || p === 'maghrib');
      expect(has(adhkarAfter(p), 'عِلْمًا نَافِعًا')).toBe(p === 'fajr');
    }
  });
});
