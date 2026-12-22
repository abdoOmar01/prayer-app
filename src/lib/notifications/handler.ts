import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Platform } from 'react-native';
import { useAzan } from '../audio';
import type { DayEvent } from '../types';
import type { PlannedNotification } from './plan';

type Data = Partial<PlannedNotification['data']> & { test?: boolean };

/** Azan notifications older than this are not replayed when tapped. */
const REPLAY_WINDOW_MS = 5 * 60_000;

/**
 * Foreground behavior:
 * - iOS: the notification would only play a 30 s clip, so silence it and
 *   play the full Azan in the app instead.
 * - Android: the channel already plays the full Azan; just show the overlay
 *   with a Stop button.
 */
export function installNotificationHandlers(): () => void {
  Notifications.setNotificationHandler({
    handleNotification: async (n) => {
      const data = n.request.content.data as Data;
      const isAzan = data?.kind === 'azan';
      return {
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: !(isAzan && Platform.OS === 'ios'),
        shouldSetBadge: false,
      };
    },
  });

  const received = Notifications.addNotificationReceivedListener((n) => {
    const data = n.request.content.data as Data;
    if (data?.kind !== 'azan' || !data.event) return;
    useAzan.getState().show(data.event as DayEvent, {
      withAudio: Platform.OS === 'ios',
      playing: true,
      notificationId: n.request.identifier,
    });
  });

  return () => received.remove();
}

function openFromTap(response: Notifications.NotificationResponse) {
  const { request } = response.notification;
  const data = request.content.data as Data;
  if (data?.kind === 'tracker') return router.navigate({ pathname: '/tracker', params: data.day ? { day: data.day } : {} });
  if (data?.kind === 'adhkar') {
    if (!data.category) return router.navigate('/adhkar');
    return router.navigate({ pathname: '/adhkar/[category]', params: { category: data.category } });
  }
  if (data?.kind !== 'azan' || !data.event) return;
  const fresh = Date.now() - (data.date ?? 0) < REPLAY_WINDOW_MS;
  // On Android, tapping dismisses the notification, which stops the Azan:
  // show the dua without restarting the audio.
  useAzan.getState().show(data.event as DayEvent, {
    withAudio: Platform.OS === 'ios' && fresh,
    notificationId: request.identifier,
  });
}

/**
 * Opens the right screen when a notification is tapped. Call it once the
 * navigator is mounted. A tap that launched the app happened before any
 * listener existed, so it's read from getLastNotificationResponse().
 */
export function handleNotificationTaps(): () => void {
  if (Platform.OS === 'web') return () => undefined;
  const handle = (response: Notifications.NotificationResponse) => {
    Notifications.clearLastNotificationResponse();
    openFromTap(response);
  };
  const launchedBy = Notifications.getLastNotificationResponse();
  if (launchedBy) handle(launchedBy);
  const sub = Notifications.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}
