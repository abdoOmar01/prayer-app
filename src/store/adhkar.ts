import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { placeDay } from '../lib/clock';
import { dateKey } from './tracker';

/** Adhkar counts start over at 3 am, so the ones before sleep survive midnight. */
const RESET_HOUR = 3;

export function adhkarDay(now: Date): string {
  return dateKey(placeDay(new Date(now.getTime() - RESET_HOUR * 3600_000)));
}

interface AdhkarState {
  /** The day `counts` belongs to; older counts no longer apply. */
  day: string;
  /** Times said, by dhikr id. */
  counts: Record<string, number>;
  setCount: (id: string, count: number, now?: Date) => void;
  reset: (ids: string[]) => void;
}

const NONE: Record<string, number> = {};

export const useAdhkar = create<AdhkarState>()(
  persist(
    (set) => ({
      day: '',
      counts: {},
      setCount: (id, count, now = new Date()) =>
        set((s) => {
          const day = adhkarDay(now);
          return { day, counts: { ...(s.day === day ? s.counts : {}), [id]: count } };
        }),
      reset: (ids) =>
        set((s) => ({ counts: Object.fromEntries(Object.entries(s.counts).filter(([id]) => !ids.includes(id))) })),
    }),
    { name: 'adhkar', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);

/** Selector for today's counts. */
export const countsOn = (now: Date) => (s: Pick<AdhkarState, 'day' | 'counts'>) =>
  s.day === adhkarDay(now) ? s.counts : NONE;

interface TasbeehState {
  count: number;
  target: number;
  phrase: number;
  /** All taps on `day`. */
  day: string;
  total: number;
  tap: () => void;
  setTarget: (target: number) => void;
  setPhrase: (phrase: number) => void;
  reset: () => void;
}

export const useTasbeeh = create<TasbeehState>()(
  persist(
    (set) => ({
      count: 0,
      target: 33,
      phrase: 0,
      day: '',
      total: 0,
      tap: () =>
        set((s) => {
          const day = dateKey(placeDay());
          return { count: s.count + 1, day, total: (s.day === day ? s.total : 0) + 1 };
        }),
      setTarget: (target) => set({ target, count: 0 }),
      setPhrase: (phrase) => set({ phrase, count: 0 }),
      reset: () => set({ count: 0 }),
    }),
    { name: 'tasbeeh', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);
