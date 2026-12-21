import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { PRAYERS, type Prayer } from '../lib/types';

export type PrayerMark = 'onTime' | 'late' | 'missed';
export type DayLog = Partial<Record<Prayer, PrayerMark>>;

interface TrackerState {
  /** Keyed by local date, YYYY-MM-DD. */
  days: Record<string, DayLog>;
  /** Missed prayers made up so far (qada). */
  qadaDone: number;
  mark: (date: string, prayer: Prayer, mark: PrayerMark | null) => void;
  cycle: (date: string, prayer: Prayer) => void;
  addQada: (n: number) => void;
}

const ORDER: (PrayerMark | undefined)[] = [undefined, 'onTime', 'late', 'missed'];

export const useTracker = create<TrackerState>()(
  persist(
    (set) => ({
      days: {},
      qadaDone: 0,
      mark: (date, prayer, mark) =>
        set((s) => {
          const day = { ...s.days[date] };
          if (mark) day[prayer] = mark;
          else delete day[prayer];
          return { days: { ...s.days, [date]: day } };
        }),
      cycle: (date, prayer) =>
        set((s) => {
          const day = { ...s.days[date] };
          const next = ORDER[(ORDER.indexOf(day[prayer]) + 1) % ORDER.length];
          if (next) day[prayer] = next;
          else delete day[prayer];
          return { days: { ...s.days, [date]: day } };
        }),
      addQada: (n) => set((s) => ({ qadaDone: Math.max(0, s.qadaDone + n) })),
    }),
    { name: 'tracker', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);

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

export const missedTotal = (days: Record<string, DayLog>) =>
  Object.values(days).reduce(
    (n, log) => n + PRAYERS.filter((p) => log[p] === 'missed').length,
    0,
  );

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
