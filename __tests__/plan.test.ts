import type { TFunction } from 'i18next';
import { IOS_MAX_PENDING, planNotifications, trackerPromptId, type PlanSettings } from '../src/lib/notifications/plan';
import { migrateSettings } from '../src/store/settings';
import { currentStreak, dateKey, migrateTracker, useTracker, type DayLog } from '../src/store/tracker';

jest.mock('../src/lib/sounds', () => ({
  BEEP_SOUND: 'beep.wav',
  hasFajrRecording: (voice: string) => voice === 'withfajr',
  azanSoundFile: (voice: string, fajr: boolean, platform: string) =>
    `azan_${voice}${fajr ? '_fajr' : ''}${platform === 'ios' ? '_ios.wav' : '.mp3'}`,
}));

const t = ((key: string, opts?: Record<string, unknown>) =>
  opts ? `${key}|${Object.values(opts).join(',')}` : key) as unknown as TFunction;

const base: PlanSettings = {
  location: { latitude: 30.0444, longitude: 31.2357, name: 'Cairo', countryCode: 'EG', timeZone: 'Africa/Cairo', source: 'manual', updatedAt: 0 },
  calc: {
    method: 'auto',
    madhab: 'shafi',
    highLatRule: 'auto',
    adjustments: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
  },
  ramadan: 'off',
  hijriOffset: 0,
  alerts: { fajr: 'azan', sunrise: 'off', dhuhr: 'azan', asr: 'azan', maghrib: 'azan', isha: 'beep' },
  voice: 'azeez',
  fajrVoice: true,
  reminderMinutes: 0,
  preciseAlarms: false,
  imsakMinutes: 10,
  suhoorAlert: true,
  trackerPrompt: false,
  adhkarReminders: false,
  arabicNumerals: false,
};

// Thursday 2026-06-18, 00:30 in Cairo: every prayer of the day is still ahead.
const now = new Date('2026-06-17T21:30:00Z');

describe('planNotifications', () => {
  it('schedules five prayers a day for 15 days on Android, in time order', () => {
    const plan = planNotifications(now, base, 'android', t);
    expect(plan).toHaveLength(5 * 15);
    for (let i = 1; i < plan.length; i++) {
      expect(plan[i].date.getTime()).toBeGreaterThanOrEqual(plan[i - 1].date.getTime());
    }
    expect(plan.every((n) => n.date > now)).toBe(true);
  });

  it('uses the right channel and sound for each alert mode', () => {
    const plan = planNotifications(now, base, 'android', t);
    const fajr = plan.find((n) => n.data.event === 'fajr')!;
    const dhuhr = plan.find((n) => n.data.event === 'dhuhr')!;
    const isha = plan.find((n) => n.data.event === 'isha')!;
    expect(fajr).toMatchObject({ kind: 'azan', channelId: 'azan_azeez', sound: 'azan_azeez.mp3' });
    expect(dhuhr).toMatchObject({ kind: 'azan', channelId: 'azan_azeez' });
    expect(isha).toMatchObject({ kind: 'beep', channelId: 'prayer_beep', sound: 'beep.wav' });
    expect(plan.some((n) => n.data.event === 'sunrise')).toBe(false);
  });

  it('uses the Fajr recording only when the voice has one and it is switched on', () => {
    const fajrOf = (s: Partial<PlanSettings>) =>
      planNotifications(now, { ...base, ...s }, 'android', t).find((n) => n.data.event === 'fajr')!.channelId;
    expect(fajrOf({ voice: 'withfajr' })).toBe('azan_withfajr_fajr');
    expect(fajrOf({ voice: 'withfajr', fajrVoice: false })).toBe('azan_withfajr');
    expect(fajrOf({ voice: 'azeez' })).toBe('azan_azeez');
  });

  it("names Friday's Dhuhr Jumu'ah", () => {
    const plan = planNotifications(now, base, 'android', t);
    const friday = plan.find((n) => n.data.event === 'dhuhr' && n.date.getDay() === 5)!;
    const thursday = plan.find((n) => n.data.event === 'dhuhr' && n.date.getDay() === 4)!;
    expect(friday.title).toContain('prayers.jumuah');
    expect(thursday.title).toContain('prayers.dhuhr');
  });

  it('caps iOS at the pending-notification limit and uses short clips', () => {
    const plan = planNotifications(now, { ...base, reminderMinutes: 10 }, 'ios', t);
    expect(plan).toHaveLength(IOS_MAX_PENDING);
    expect(plan.find((n) => n.kind === 'azan')!.sound).toMatch(/_ios\.wav$/);
  });

  it('adds reminders before each prayer', () => {
    const plan = planNotifications(now, { ...base, reminderMinutes: 15 }, 'android', t);
    const azan = plan.find((n) => n.data.event === 'asr' && n.kind === 'azan')!;
    const reminder = plan.find((n) => n.data.event === 'asr' && n.kind === 'reminder')!;
    expect(azan.date.getTime() - reminder.date.getTime()).toBe(15 * 60_000);
  });

  it('adds a suhoor alert only in Ramadan', () => {
    expect(planNotifications(now, base, 'android', t).some((n) => n.kind === 'suhoor')).toBe(false);
    const plan = planNotifications(now, { ...base, ramadan: 'on' }, 'android', t);
    const suhoor = plan.find((n) => n.kind === 'suhoor')!;
    const fajr = plan.find((n) => n.data.event === 'fajr' && n.kind === 'azan')!;
    expect(fajr.date.getTime() - suhoor.date.getTime()).toBe(10 * 60_000);
  });

  it('skips prayers that are off and schedules nothing without a location', () => {
    const plan = planNotifications(now, { ...base, alerts: { ...base.alerts, asr: 'off' } }, 'android', t);
    expect(plan.some((n) => n.data.event === 'asr')).toBe(false);
    expect(planNotifications(now, { ...base, location: null }, 'android', t)).toEqual([]);
  });

  it('marks alarm-clock delivery only for prayer alerts', () => {
    const plan = planNotifications(now, { ...base, preciseAlarms: true, reminderMinutes: 5 }, 'android', t);
    expect(plan.filter((n) => n.kind === 'azan').every((n) => n.alarmClock)).toBe(true);
    expect(plan.filter((n) => n.kind === 'reminder').every((n) => !n.alarmClock)).toBe(true);
  });

  it('skips the "did you pray" prompt for prayers already marked', () => {
    const s = { ...base, trackerPrompt: true };
    const all = planNotifications(now, s, 'android', t).filter((n) => n.kind === 'tracker');
    expect(all.map((n) => n.id)).toContain('20260618-track-dhuhr');

    const logged: Record<string, DayLog> = { '2026-06-18': { dhuhr: 'onTime', asr: 'missed' } };
    const ids = planNotifications(now, s, 'android', t, logged)
      .filter((n) => n.kind === 'tracker')
      .map((n) => n.id);
    expect(ids).toHaveLength(all.length - 2);
    expect(ids).not.toContain('20260618-track-dhuhr');
    expect(ids).not.toContain('20260618-track-asr');
    expect(ids).toContain('20260618-track-fajr');
    expect(ids).toContain('20260619-track-dhuhr');
  });

  it("keeps last night's Isha when it falls after midnight", () => {
    // Far enough west of the device's time zone that Isha comes after its midnight.
    const longitude = -now.getTimezoneOffset() / 4 - 55;
    const s = { ...base, location: { ...base.location!, latitude: 45, longitude, timeZone: undefined }, trackerPrompt: true };
    const justAfterMidnight = new Date(2026, 5, 18, 0, 5);
    const plan = planNotifications(justAfterMidnight, s, 'android', t);
    expect(plan.find((n) => n.data.event === 'isha')).toMatchObject({ id: '20260617-isha' });
    expect(plan.find((n) => n.data.event === 'isha')!.date.getDate()).toBe(18);
    const prompt = plan.find((n) => n.id === '20260617-track-isha')!;
    expect(prompt.data.day).toBe('2026-06-17');
    // Never asked before Isha has begun.
    expect(prompt.date.getTime()).toBeGreaterThan(plan.find((n) => n.data.event === 'isha')!.date.getTime());
  });

  it('tells taps what to open, and writes numbers the way the user reads them', () => {
    const s = { ...base, adhkarReminders: true, trackerPrompt: true, reminderMinutes: 5, arabicNumerals: true };
    const plan = planNotifications(now, s, 'android', t);
    expect(plan.filter((n) => n.kind === 'adhkar').slice(0, 2).map((n) => n.data.category)).toEqual(['morning', 'evening']);
    expect(plan.find((n) => n.id === '20260618-track-asr')!.data.day).toBe('2026-06-18');
    expect(plan.find((n) => n.kind === 'reminder')!.title).toContain('duration.minutes.few|٥');
  });

  it('builds prompt ids that match the planned ones', () => {
    expect(trackerPromptId('2026-06-18', 'isha')).toBe('20260618-track-isha');
  });
});

describe('settings migration', () => {
  it('moves the placeholder voice to the real recording and keeps everything else', () => {
    expect(migrateSettings({ voice: 'voice1', reminderMinutes: 10 }, 1)).toEqual({ voice: 'azeez', reminderMinutes: 10 });
    expect(migrateSettings({ voice: 'other' }, 1)).toEqual({ voice: 'other' });
  });
});

describe('tracker helpers', () => {
  const full: DayLog = { fajr: 'onTime', dhuhr: 'onTime', asr: 'late', maghrib: 'onTime', isha: 'onTime' };
  const today = new Date(2026, 5, 18);
  const day = (offset: number) => dateKey(new Date(2026, 5, 18 + offset));

  it('counts a streak of complete days, ignoring an unfinished today', () => {
    const days = { [day(-3)]: full, [day(-2)]: full, [day(-1)]: full, [day(0)]: { fajr: 'onTime' } as DayLog };
    expect(currentStreak(days, today)).toBe(3);
  });

  it('breaks the streak on a missed prayer', () => {
    const days = { [day(-2)]: full, [day(-1)]: { ...full, asr: 'missed' } as DayLog, [day(0)]: full };
    expect(currentStreak(days, today)).toBe(1);
  });

  it('moves v1 qada to a count per prayer, taking the oldest missed prayers as made up', () => {
    const days: Record<string, DayLog> = {
      '2026-06-02': { fajr: 'missed', asr: 'late' },
      '2026-06-01': { fajr: 'missed', isha: 'missed' },
    };
    expect(migrateTracker({ days, qadaDone: 1 }, 1)).toEqual({
      days,
      qada: { fajr: 1, dhuhr: 0, asr: 0, maghrib: 0, isha: 1 },
    });
    expect(migrateTracker({ days, qadaDone: 9 }, 1).qada.fajr).toBe(0);
    expect(migrateTracker({}, 1).qada.isha).toBe(0);
  });

  it('keeps the qada count in step with missed marks, never below zero', () => {
    const { mark, cycle, adjustQada, addQadaDays } = useTracker.getState();
    const fajr = () => useTracker.getState().qada.fajr;
    mark('2026-06-01', 'fajr', 'missed');
    mark('2026-06-01', 'fajr', 'missed');
    expect(fajr()).toBe(1);

    // Made up, then the mark is corrected: the next missed prayer must still count.
    adjustQada('fajr', -1);
    mark('2026-06-01', 'fajr', 'onTime');
    expect(fajr()).toBe(0);
    mark('2026-06-02', 'fajr', 'missed');
    expect(fajr()).toBe(1);
    cycle('2026-06-02', 'fajr');
    expect(useTracker.getState().days['2026-06-02']).toEqual({});
    expect(fajr()).toBe(0);

    addQadaDays(30);
    expect(useTracker.getState().qada).toEqual({ fajr: 30, dhuhr: 30, asr: 30, maghrib: 30, isha: 30 });
  });
});
