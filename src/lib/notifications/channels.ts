import {
  AndroidAudioContentType,
  AndroidAudioUsage,
  AndroidImportance,
  AndroidNotificationVisibility,
  deleteNotificationChannelAsync,
  setNotificationChannelAsync,
} from 'expo-notifications';
import { Platform } from 'react-native';
import i18n from '../../i18n';
import { AZAN_VOICES, BEEP_SOUND, azanSoundFile } from '../sounds';
import { BEEP_CHANNEL, REMINDER_CHANNEL, RETIRED_CHANNELS, SILENT_CHANNEL, azanChannelId } from './channelIds';

export async function ensureChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  const t = i18n.t.bind(i18n);
  const azanBase = {
    importance: AndroidImportance.MAX,
    vibrationPattern: [0, 500, 300, 500],
    lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
    audioAttributes: {
      usage: AndroidAudioUsage.NOTIFICATION_EVENT,
      contentType: AndroidAudioContentType.MUSIC,
    },
  };
  const jobs: Promise<unknown>[] = RETIRED_CHANNELS.map((id) => deleteNotificationChannelAsync(id));
  for (const v of AZAN_VOICES) {
    const suffix = AZAN_VOICES.length > 1 ? ` (${v.name[i18n.language === 'ar' ? 'ar' : 'en']})` : '';
    jobs.push(
      setNotificationChannelAsync(azanChannelId(v.id, false), {
        ...azanBase,
        name: t('notif.channelAzan') + suffix,
        sound: azanSoundFile(v.id, false, 'android'),
      }),
    );
    if (!v.fajr) continue;
    jobs.push(
      setNotificationChannelAsync(azanChannelId(v.id, true), {
        ...azanBase,
        name: t('notif.channelAzanFajr') + suffix,
        sound: azanSoundFile(v.id, true, 'android'),
      }),
    );
  }
  jobs.push(
    setNotificationChannelAsync(BEEP_CHANNEL, {
      name: t('notif.channelBeep'),
      importance: AndroidImportance.HIGH,
      sound: BEEP_SOUND,
      vibrationPattern: [0, 250, 250, 250],
    }),
    setNotificationChannelAsync(SILENT_CHANNEL, {
      name: t('notif.channelSilent'),
      importance: AndroidImportance.DEFAULT,
      sound: null,
      enableVibrate: false,
    }),
    setNotificationChannelAsync(REMINDER_CHANNEL, {
      name: t('notif.channelReminders'),
      importance: AndroidImportance.HIGH,
      sound: BEEP_SOUND,
    }),
  );
  await Promise.all(jobs);
}
