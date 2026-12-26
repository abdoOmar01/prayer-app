import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { timeZoneNear } from '../lib/cities';
import type { CalcSettings, DayEvent, Prayer } from '../lib/types';

export type Language = 'en' | 'ar';
/** silent = a notification without sound; off = no notification. */
export type AlertMode = 'azan' | 'beep' | 'silent' | 'off';
export type ThemePref = 'system' | 'light' | 'dark';
export type RamadanPref = 'auto' | 'on' | 'off';

export interface SavedLocation {
  latitude: number;
  longitude: number;
  name: string;
  countryCode: string | null;
  /** Set for a place chosen by hand, which can be far from the phone. Without it, the phone's own time zone is used. */
  timeZone?: string;
  source: 'gps' | 'manual';
  updatedAt: number;
}

export interface SettingsState {
  onboarded: boolean;
  language: Language;
  theme: ThemePref;
  timeFormat: '12h' | '24h';
  arabicNumerals: boolean;

  location: SavedLocation | null;
  calc: CalcSettings;

  /** Alert per prayer; sunrise is off by default and never uses the Azan. */
  alerts: Record<DayEvent, AlertMode>;
  /** Id from AZAN_VOICES in src/lib/sounds.ts. */
  voice: string;
  /** Use the voice's Fajr recording ("prayer is better than sleep"), if it has one. */
  fajrVoice: boolean;
  /** Minutes before each prayer to send a reminder; 0 = off. */
  reminderMinutes: number;
  /** Android: use setAlarmClock so OEM battery savers can't delay the Azan. */
  preciseAlarms: boolean;

  hijriOffset: number;
  ramadan: RamadanPref;
  /** Minutes before Fajr for the suhoor (imsak) alert. */
  imsakMinutes: number;
  suhoorAlert: boolean;

  /** Ask "did you pray?" when a prayer's time is ending. */
  trackerPrompt: boolean;
  adhkarReminders: boolean;
  /** Font size of the Arabic text on the adhkar screens. */
  adhkarFontSize: number;

  set: (patch: Partial<Omit<SettingsState, 'set' | 'setAlert' | 'setCalc'>>) => void;
  setCalc: (patch: Partial<CalcSettings>) => void;
  setAlert: (event: DayEvent, mode: AlertMode) => void;
}

const deviceLanguage = (): Language =>
  getLocales()[0]?.languageCode === 'ar' ? 'ar' : 'en';

/**
 * v1 → v2: the placeholder Azan voice was replaced by a real recording.
 * v2 → v3: a place chosen by hand has its time zone.
 */
export function migrateSettings(persisted: unknown, version: number): SettingsState {
  let s = persisted as SettingsState;
  if (version < 2 && s.voice === 'voice1') s = { ...s, voice: 'azeez' };
  if (version < 3 && s.location?.source === 'manual') {
    s = { ...s, location: { ...s.location, timeZone: timeZoneNear(s.location, s.location.countryCode) } };
  }
  return s;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      onboarded: false,
      language: deviceLanguage(),
      theme: 'system',
      timeFormat: '12h',
      arabicNumerals: false,
      location: null,
      calc: {
        method: 'auto',
        madhab: 'shafi',
        highLatRule: 'auto',
        adjustments: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
      },
      alerts: {
        fajr: 'azan',
        sunrise: 'off',
        dhuhr: 'azan',
        asr: 'azan',
        maghrib: 'azan',
        isha: 'azan',
      },
      voice: 'azeez',
      fajrVoice: true,
      reminderMinutes: 0,
      preciseAlarms: false,
      hijriOffset: 0,
      ramadan: 'auto',
      imsakMinutes: 10,
      suhoorAlert: true,
      trackerPrompt: false,
      adhkarReminders: false,
      adhkarFontSize: 26,
      set: (patch) => set(patch),
      setCalc: (patch) => set((s) => ({ calc: { ...s.calc, ...patch } })),
      setAlert: (event, mode) => set((s) => ({ alerts: { ...s.alerts, [event]: mode } })),
    }),
    {
      name: 'settings',
      version: 3,
      migrate: migrateSettings,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/** Resolves once persisted settings are loaded (needed in background tasks). */
export function settingsReady(): Promise<void> {
  if (useSettings.persist.hasHydrated()) return Promise.resolve();
  return new Promise((resolve) => {
    const unsub = useSettings.persist.onFinishHydration(() => {
      unsub();
      resolve();
    });
  });
}

export const isPrayer = (e: DayEvent): e is Prayer => e !== 'sunrise';
