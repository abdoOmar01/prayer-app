import type { NotificationKind } from './plan';

/*
 * Android plays the sound configured on a notification's channel, and a
 * channel's sound can't change after it's created. So each Azan voice gets
 * its own channel (plus a Fajr one), and chime/silent/reminders get theirs.
 */

export const BEEP_CHANNEL = 'prayer_beep';
export const SILENT_CHANNEL = 'prayer_silent';
export const REMINDER_CHANNEL = 'reminders';

export const azanChannelId = (voice: string, fajr: boolean) => `azan_${voice}${fajr ? '_fajr' : ''}`;

export function channelFor(kind: NotificationKind, voice: string, fajr: boolean): string {
  if (kind === 'azan') return azanChannelId(voice, fajr);
  if (kind === 'beep') return BEEP_CHANNEL;
  if (kind === 'silent') return SILENT_CHANNEL;
  return REMINDER_CHANNEL;
}
