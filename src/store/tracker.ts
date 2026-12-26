import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { PRAYERS, type Prayer } from '../lib/types';

export type PrayerMark = 'onTime' | 'late' | 'missed';
export type DayLog = Partial<Record<Prayer, PrayerMark>>;

interface TrackerState {
  /** Keyed by the date at the chosen place, YYYY-MM-DD. */
  days: Record<string, DayLog>;
  /** Prayers still to make up (qada). Marking a prayer missed adds one here. */
  qada: Record<Prayer, number>;
  mark: (date: string, prayer: Prayer, mark: PrayerMark | null) => void;
  cycle: (date: string, prayer: Prayer) => void;
  /** Changes what's owed for one prayer: -1 when one is made up. */
  adjustQada: (prayer: Prayer, by: number) => void;
  /** Adds whole days of older missed prayers. */
  addQadaDays: (days: number) => void;
}

const ORDER: (PrayerMark | undefined)[] = [undefined, 'onTime', 'late', 'missed'];
const NO_QADA: Record<Prayer, number> = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };

function withMark(s: TrackerState, date: string, prayer: Prayer, mark: PrayerMark | undefined) {
  const day = { ...s.days[date] };
  const change = Number(mark === 'missed') - Number(day[prayer] === 'missed');
  if (mark) day[prayer] = mark;
  else delete day[prayer];
  return {
    days: { ...s.days, [date]: day },
    qada: change ? { ...s.qada, [prayer]: Math.max(0, s.qada[prayer] + change) } : s.qada,
  };
}

/**
 * v1 → v2: one "made up" total became what's owed per prayer. v1 didn't record
 * which prayers were made up, so the oldest missed ones are taken as done.
 */
export function migrateTracker(persisted: unknown, version: number): Pick<TrackerState, 'days' | 'qada'> {
  if (version >= 2) return persisted as TrackerState;
  const { days = {}, qadaDone = 0 } = (persisted ?? {}) as { days?: Record<string, DayLog>; qadaDone?: number };
  const qada = { ...NO_QADA };
  let done = qadaDone;
  for (const date of Object.keys(days).sort()) {
    for (const p of PRAYERS) {
      if (days[date][p] !== 'missed') continue;
      if (done > 0) done--;
      else qada[p]++;
    }
  }
  return { days, qada };
}

export const useTracker = create<TrackerState>()(
  persist(
    (set) => ({
      days: {},
      qada: NO_QADA,
      mark: (date, prayer, mark) => set((s) => withMark(s, date, prayer, mark ?? undefined)),
      cycle: (date, prayer) =>
        set((s) => withMark(s, date, prayer, ORDER[(ORDER.indexOf(s.days[date]?.[prayer]) + 1) % ORDER.length])),
      adjustQada: (prayer, by) =>
        set((s) => ({ qada: { ...s.qada, [prayer]: Math.max(0, s.qada[prayer] + by) } })),
      addQadaDays: (n) =>
        set((s) => ({
          qada: Object.fromEntries(PRAYERS.map((p) => [p, s.qada[p] + n])) as Record<Prayer, number>,
        })),
    }),
    { name: 'tracker', version: 2, migrate: (s, v) => migrateTracker(s, v) as TrackerState, storage: createJSONStorage(() => AsyncStorage) },
  ),
);

/** Key for a calendar day (see src/lib/clock.ts). */
export function dateKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export const prayedCount = (log: DayLog | undefined) =>
  PRAYERS.filter((p) => log?.[p] === 'onTime' || log?.[p] === 'late').length;

/**
 * Consecutive days (ending today, or yesterday if today isn't complete yet)
 * where all five prayers were prayed.
 */
export function currentStreak(days: Record<string, DayLog>, today: Date): number {
  let streak = 0;
  const d = new Date(today);
  if (prayedCount(days[dateKey(d)]) < 5) d.setDate(d.getDate() - 1);
  while (prayedCount(days[dateKey(d)]) === 5) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/** Resolves once the saved tracker log has loaded (needed in the background task). */
export function trackerReady(): Promise<void> {
  if (useTracker.persist.hasHydrated()) return Promise.resolve();
  return new Promise((resolve) => {
    const unsub = useTracker.persist.onFinishHydration(() => {
      unsub();
      resolve();
    });
  });
}
