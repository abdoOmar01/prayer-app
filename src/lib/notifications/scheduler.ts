import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import i18n from '../../i18n';
import { useSettings } from '../../store/settings';
import { trackerReady, useTracker } from '../../store/tracker';
import type { Prayer } from '../types';
import { azanSoundFile } from '../sounds';
import { ensureChannels } from './channels';
import { azanChannelId } from './channelIds';
import { planNotifications, trackerPromptId, type PlannedNotification } from './plan';

const SIGNATURE_KEY = 'notif-plan-signature';
/** Raise this when a change in what a notification holds should replace the ones already scheduled. */
const PLAN_VERSION = 2;
let running: Promise<void> = Promise.resolve();

function toRequest(n: PlannedNotification): Notifications.NotificationRequestInput {
  return {
    identifier: n.id,
    content: {
      title: n.title,
      body: n.body,
      sound: n.sound,
      data: n.data,
      priority: n.kind === 'azan' ? 'max' : 'high',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: n.date,
      channelId: n.channelId,
      delivery: n.alarmClock ? 'alarmClock' : 'bestEffort',
    },
  };
}

async function doReschedule(force: boolean): Promise<void> {
  if (Platform.OS === 'web') return;
  const s = useSettings.getState();
  if (i18n.language !== s.language) await i18n.changeLanguage(s.language);

  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  await ensureChannels();
  await trackerReady();

  const plan = planNotifications(
    new Date(),
    s,
    Platform.OS as 'ios' | 'android',
    i18n.t.bind(i18n),
    useTracker.getState().days,
  );
  // Android fixes how exact an alarm is when it's scheduled, so getting (or losing)
  // the exact-alarm permission means scheduling everything again.
  const signature = JSON.stringify([
    PLAN_VERSION,
    await exactAlarmGranted(),
    plan.map((n) => [n.id, n.date.getTime(), n.channelId, n.title, n.body, n.alarmClock]),
  ]);
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const stored = await AsyncStorage.getItem(SIGNATURE_KEY);
  if (!force && stored === signature && scheduled.length === plan.length) return;

  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const n of plan) {
    await Notifications.scheduleNotificationAsync(toRequest(n));
  }
  await AsyncStorage.setItem(SIGNATURE_KEY, signature);
}

/**
 * Recomputes the next ~2 weeks of Azan and reminder notifications and replaces
 * whatever is scheduled. Calls are serialized; it's a no-op if nothing changed.
 */
export function rescheduleAll(force = false): Promise<void> {
  running = running.then(() => doReschedule(force)).catch((e) => console.warn('reschedule failed', e));
  return running;
}

/**
 * Drops the "Did you pray …?" prompt for a prayer that was just marked, both
 * pending and already shown. The next reschedule leaves it out too.
 */
export async function cancelTrackerPrompt(dateKey: string, prayer: Prayer): Promise<void> {
  if (Platform.OS === 'web') return;
  const id = trackerPromptId(dateKey, prayer);
  await Promise.allSettled([
    Notifications.cancelScheduledNotificationAsync(id),
    Notifications.dismissNotificationAsync(id),
  ]);
}

/** Fires the selected Azan in 10 seconds, to check sound and lock-screen behavior. */
export async function scheduleTestAzan(): Promise<void> {
  const s = useSettings.getState();
  await ensureChannels();
  const prayer = i18n.t('prayers.dhuhr');
  await Notifications.scheduleNotificationAsync({
    identifier: 'test-azan',
    content: {
      title: i18n.t('notif.azanTitle', { prayer }),
      body: i18n.t(Platform.OS === 'android' ? 'notif.azanBody' : 'notif.azanBodyIos', { prayer }),
      sound: azanSoundFile(s.voice, false, Platform.OS === 'ios' ? 'ios' : 'android'),
      data: { kind: 'azan', event: 'dhuhr', date: Date.now() + 10_000, test: true },
      priority: 'max',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: Date.now() + 10_000,
      channelId: azanChannelId(s.voice, false),
    },
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  // Android 13+ only shows the prompt once a channel exists.
  await ensureChannels();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const res = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return res.granted;
}

export async function exactAlarmGranted(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    return (await Notifications.getExactAlarmPermissionsAsync()).granted;
  } catch {
    return true;
  }
}

export async function requestExactAlarm(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    return (await Notifications.requestExactAlarmPermissionsAsync()).granted;
  } catch {
    return false;
  }
}
