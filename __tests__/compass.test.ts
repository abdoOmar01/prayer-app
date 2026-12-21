import { angleDiff, createHeadingFilter, isAligned, normalizeDegrees } from '../src/lib/compass';

const STEP = 33; // ms between readings

/** Repeatable noise in [-1, 1]. */
function noise(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s / 2147483647) * 2 - 1;
  };
}

describe('heading filter', () => {
  it('holds still when the phone is still, despite noisy readings', () => {
    const filter = createHeadingFilter();
    const rand = noise();
    const shown: number[] = [];
    for (let i = 0; i < 300; i++) shown.push(filter(normalizeDegrees(100 + 4 * rand()), i * STEP));
    const settled = shown.slice(60);
    expect(Math.max(...settled) - Math.min(...settled)).toBeLessThan(2);
    expect(Math.abs(settled[settled.length - 1] - 100)).toBeLessThan(2);
  });

  it('stops completely when readings stop changing', () => {
    const filter = createHeadingFilter();
    for (let i = 0; i < 30; i++) filter(i * 3, i * STEP);
    let last = 0;
    for (let i = 30; i < 180; i++) last = filter(87, i * STEP);
    expect(filter(87, 181 * STEP)).toBeCloseTo(last, 1);
    expect(filter(87.4, 182 * STEP)).toBeCloseTo(last, 1);
  });

  it('follows a quick 90° turn within about a second', () => {
    const filter = createHeadingFilter();
    for (let i = 0; i < 30; i++) filter(10, i * STEP);
    let shown = 0;
    for (let i = 30; i < 61; i++) shown = filter(100, i * STEP);
    expect(Math.abs(shown - 100)).toBeLessThan(4);
  });

  it('crosses north the short way, in both directions', () => {
    const right = createHeadingFilter();
    right(350, 0);
    let shown = 0;
    for (let i = 1; i < 120; i++) shown = right(10, i * STEP);
    expect(shown).toBeGreaterThan(368);
    expect(shown).toBeLessThan(371);

    const left = createHeadingFilter();
    left(10, 0);
    for (let i = 1; i < 120; i++) shown = left(350, i * STEP);
    expect(shown).toBeGreaterThan(-11);
    expect(shown).toBeLessThan(-8);
  });
});

describe('angles', () => {
  it('measures the smallest signed difference', () => {
    expect(angleDiff(350, 10)).toBe(20);
    expect(angleDiff(10, 350)).toBe(-20);
    expect(angleDiff(0, 136)).toBe(136);
  });

  it('enters alignment within 3° and leaves it after 5°', () => {
    expect(isAligned(false, 4)).toBe(false);
    expect(isAligned(false, -3)).toBe(true);
    expect(isAligned(true, 4)).toBe(true);
    expect(isAligned(true, -6)).toBe(false);
  });
});
