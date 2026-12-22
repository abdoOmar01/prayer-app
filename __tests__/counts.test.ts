import { minutesKey, toArabicDigits, fromArabicDigits } from '../src/lib/digits';
import i18n from '../src/i18n';
import { adhkarDay, countsOn, useAdhkar, useTasbeeh } from '../src/store/adhkar';

describe('adhkar counts', () => {
  it('start over at 3 am, not at midnight', () => {
    expect(adhkarDay(new Date(2026, 5, 18, 2, 59))).toBe('2026-06-17');
    expect(adhkarDay(new Date(2026, 5, 18, 3, 0))).toBe('2026-06-18');
  });

  it('keep the day and drop the previous one', () => {
    const evening = new Date(2026, 5, 17, 20);
    const nextDay = new Date(2026, 5, 18, 8);
    const { setCount, reset } = useAdhkar.getState();
    setCount('sleep-0', 2, evening);
    setCount('sleep-1', 1, new Date(2026, 5, 18, 1));
    expect(countsOn(evening)(useAdhkar.getState())).toEqual({ 'sleep-0': 2, 'sleep-1': 1 });
    expect(countsOn(nextDay)(useAdhkar.getState())).toEqual({});
    setCount('morning-0', 1, nextDay);
    expect(useAdhkar.getState().counts).toEqual({ 'morning-0': 1 });
    reset(['morning-0']);
    expect(useAdhkar.getState().counts).toEqual({});
  });
});

it('counts every tasbeeh tap, however fast', () => {
  const { tap, setTarget } = useTasbeeh.getState();
  for (let i = 0; i < 50; i++) tap();
  expect(useTasbeeh.getState()).toMatchObject({ count: 50, total: 50 });
  setTarget(99);
  expect(useTasbeeh.getState()).toMatchObject({ count: 0, total: 50 });
});

describe('numbers', () => {
  it('uses the right Arabic form for minutes', async () => {
    await i18n.changeLanguage('ar');
    const say = (n: number) => i18n.t(minutesKey(n), { n });
    expect([1, 2, 5, 10, 15, 20].map(say)).toEqual(['دقيقة', 'دقيقتين', '5 دقائق', '10 دقائق', '15 دقيقة', '20 دقيقة']);
  });

  it('keeps deliberately empty Arabic strings empty instead of showing English', async () => {
    await i18n.changeLanguage('ar');
    expect(i18n.t('brand.translation')).toBe('');
    expect(i18n.t('azan.duaTranslation')).toBe('');
  });

  it('converts typed digits', () => {
    expect(toArabicDigits('365')).toBe('٣٦٥');
    expect(fromArabicDigits('٣٦٥ ۳۶۵')).toBe('365 365');
  });
});
