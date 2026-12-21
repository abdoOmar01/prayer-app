export const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type Prayer = (typeof PRAYERS)[number];

/** Prayers plus sunrise: the six rows shown on the Today screen. */
export const DAY_EVENTS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type DayEvent = (typeof DAY_EVENTS)[number];

export const METHODS = [
  'MuslimWorldLeague',
  'Egyptian',
  'Karachi',
  'UmmAlQura',
  'Dubai',
  'MoonsightingCommittee',
  'NorthAmerica',
  'Kuwait',
  'Qatar',
  'Singapore',
  'Tehran',
  'Turkey',
] as const;
export type Method = (typeof METHODS)[number];

export type Madhab = 'shafi' | 'hanafi';
export type HighLatRule = 'auto' | 'middleofthenight' | 'seventhofthenight' | 'twilightangle';

export interface Coords {
  latitude: number;
  longitude: number;
}

export interface CalcSettings {
  /** 'auto' picks a method from the location's country code. */
  method: Method | 'auto';
  madhab: Madhab;
  highLatRule: HighLatRule;
  /** Minutes added to each computed time. */
  adjustments: Record<DayEvent, number>;
}

export interface DayTimes {
  date: Date;
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  sunset: Date;
  maghrib: Date;
  isha: Date;
  /** Islamic midnight: halfway between sunset and the next Fajr. */
  midnight: Date;
  lastThird: Date;
}
