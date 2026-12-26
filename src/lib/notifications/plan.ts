import type { TFunction } from 'i18next';
import type { SettingsState } from '../../store/settings';
import type { DayLog } from '../../store/tracker';
import { dayAt } from '../clock';
import { calcContextFor, ramadanActive } from '../context';
import { minutesKey, toArabicDigits } from '../digits';
import { addDays, getDayTimes } from '../prayerTimes';
import { BEEP_SOUND, azanSoundFile, hasFajrRecording } from '../sounds';
import { DAY_EVENTS, type DayEvent, type Prayer } from '../types';
import { channelFor, REMINDER_CHANNEL } from './channelIds';

export type NotificationKind = 'azan' | 'beep' | 'silent' | 'reminder' | 'suhoor' | 'tracker' | 'adhkar';

export interface PlannedNotification {
  id: string;
  date: Date;
  kind: NotificationKind;
  channelId: string;
  title: string;
  body: string;
  /** iOS sound (Android plays the channel's sound). */
  sound: string | false;
  /** Use Android's alarm-clock delivery. */
  alarmClock: boolean;
  data: {
    kind: NotificationKind;
    event?: DayEvent;
    date: number;
    /** Tracker prompt: the day being asked about (YYYY-MM-DD). */
    day?: string;
    /** Adhkar reminder: the list to open. */
    category?: 'morning' | 'evening';
  };
}

export type PlanSettings = Pick<
  SettingsState,
  | 'location' | 'calc' | 'ramadan' | 'hijriOffset' | 'alerts' | 'voice' | 'fajrVoice'
  | 'reminderMinutes' | 'preciseAlarms' | 'imsakMinutes' | 'suhoorAlert' | 'trackerPrompt'
  | 'adhkarReminders' | 'arabicNumerals'
>;

/** iOS keeps at most 64 pending notifications per app; leave room for a test one. */
export const IOS_MAX_PENDING = 60;
export const ANDROID_DAYS = 14;
const MIN = 60_000;
/** How long before the end of a prayer's time to ask "Did you pray …?". */
const PROMPT_BEFORE = 20;

const pad = (n: number) => String(n).padStart(2, '0');
const dayId = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;

/** Id of the "Did you pray …?" prompt for a prayer, given the tracker's YYYY-MM-DD key. */
export const trackerPromptId = (dateKey: string, prayer: Prayer) =>
  `${dateKey.replace(/-/g, '')}-track-${prayer}`;

export function planNotifications(
  now: Date,
  s: PlanSettings,
  platform: 'ios' | 'android',
  t: TFunction,
  /** Tracker log keyed by YYYY-MM-DD: prayers already marked get no prompt. */
  logged: Record<string, DayLog> = {},
): PlannedNotification[] {
  if (!s.location) return [];
  const out: PlannedNotification[] = [];
  const days = platform === 'ios' ? 14 : ANDROID_DAYS;

  const minutes = (n: number) => t(minutesKey(n), { n: s.arabicNumerals ? toArabicDigits(String(n)) : n });

  const today = dayAt(now, s.location.timeZone);
  // Start from yesterday: its Isha (or the prompt for it) can fall after midnight.
  for (let i = -1; i <= days; i++) {
    const day = addDays(today, i);
    const ctx = calcContextFor(day, s)!;
    const times = getDayTimes(day, ctx);
    const nextDay = getDayTimes(addDays(day, 1), calcContextFor(addDays(day, 1), s)!);
    const friday = day.getDay() === 5;
    const id = dayId(day);
    const key = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
    const name = (e: DayEvent) =>
      t(e === 'dhuhr' && friday ? 'prayers.jumuah' : `prayers.${e}`);

    for (const event of DAY_EVENTS) {
      const mode = s.alerts[event];
      if (mode === 'off') continue;
      const at = times[event];
      const kind: NotificationKind = event === 'sunrise' && mode === 'azan' ? 'beep' : mode;
      const fajr = event === 'fajr' && s.fajrVoice && hasFajrRecording(s.voice);
      out.push({
        id: `${id}-${event}`,
        date: at,
        kind,
        channelId: channelFor(kind, s.voice, fajr),
        title: t('notif.azanTitle', { prayer: name(event) }),
        body:
          event === 'sunrise'
            ? t('notif.sunriseBody')
            : t(kind === 'azan' && platform === 'android' ? 'notif.azanBody' : 'notif.azanBodyIos', {
                prayer: name(event),
              }),
        sound:
          kind === 'azan' ? azanSoundFile(s.voice, fajr, platform) : kind === 'beep' ? BEEP_SOUND : false,
        alarmClock: s.preciseAlarms,
        data: { kind, event, date: at.getTime() },
      });

      if (s.reminderMinutes > 0 && event !== 'sunrise') {
        const when = new Date(at.getTime() - s.reminderMinutes * MIN);
        out.push(extra(`${id}-rem-${event}`, when, 'reminder', event,
          t('notif.reminderTitle', { prayer: name(event), time: minutes(s.reminderMinutes) }),
          t('notif.reminderBody')));
      }
    }

    if (s.suhoorAlert && ramadanActive(day, s)) {
      const when = new Date(times.fajr.getTime() - s.imsakMinutes * MIN);
      out.push(extra(`${id}-suhoor`, when, 'suhoor', 'fajr',
        s.imsakMinutes ? t('notif.suhoorTitle', { time: minutes(s.imsakMinutes) }) : t('notif.suhoorNow'),
        t('notif.suhoorBody')));
    }

    if (s.trackerPrompt) {
      const ends: Record<Prayer, Date> = {
        fajr: times.sunrise,
        dhuhr: times.asr,
        asr: times.maghrib,
        maghrib: times.isha,
        // On short nights midnight comes just after Isha starts (or before it), too early to ask.
        isha: times.midnight.getTime() - PROMPT_BEFORE * MIN > times.isha.getTime() ? times.midnight : nextDay.fajr,
      };
      for (const [prayer, end] of Object.entries(ends) as [Prayer, Date][]) {
        if (logged[key]?.[prayer]) continue;
        const when = new Date(end.getTime() - PROMPT_BEFORE * MIN);
        // Isha can still be prayed until Fajr; midnight only ends its preferred time.
        const body = end === times.midnight ? 'notif.trackerBodyPreferred' : 'notif.trackerBody';
        out.push(extra(trackerPromptId(key, prayer), when, 'tracker', prayer,
          t('notif.trackerTitle', { prayer: name(prayer) }),
          t(body, { prayer: name(prayer), time: minutes(PROMPT_BEFORE) }), { day: key }));
      }
    }

    if (s.adhkarReminders) {
      out.push(extra(`${id}-adhkar-am`, new Date(times.fajr.getTime() + 20 * MIN), 'adhkar', undefined,
        t('notif.morningTitle'), t('notif.adhkarBody'), { category: 'morning' }));
      out.push(extra(`${id}-adhkar-pm`, new Date(times.asr.getTime() + 30 * MIN), 'adhkar', undefined,
        t('notif.eveningTitle'), t('notif.adhkarBody'), { category: 'evening' }));
    }
  }

  const upcoming = out
    .filter((n) => n.date.getTime() > now.getTime() + 5_000)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  return platform === 'ios' ? upcoming.slice(0, IOS_MAX_PENDING) : upcoming;
}

function extra(
  id: string,
  date: Date,
  kind: NotificationKind,
  event: DayEvent | undefined,
  title: string,
  body: string,
  data: Pick<PlannedNotification['data'], 'day' | 'category'> = {},
): PlannedNotification {
  return {
    id,
    date,
    kind,
    channelId: REMINDER_CHANNEL,
    title,
    body,
    sound: BEEP_SOUND,
    alarmClock: false,
    data: { kind, event, date: date.getTime(), ...data },
  };
}
