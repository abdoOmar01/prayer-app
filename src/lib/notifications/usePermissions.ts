import * as Notifications from 'expo-notifications';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import { exactAlarmGranted, requestExactAlarm, requestNotificationPermission, rescheduleAll } from './scheduler';

/** Whether the phone lets the Azan through, and how to fix it. Rechecked whenever the screen or app is reopened. */
export function useAlertPermissions() {
  const [notifications, setNotifications] = useState(true);
  const [exact, setExact] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'web') return;
      const check = () => {
        void Notifications.getPermissionsAsync().then((p) => setNotifications(p.granted));
        void exactAlarmGranted().then(setExact);
      };
      check();
      const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
      return () => sub.remove();
    }, []),
  );

  const allowNotifications = async () => {
    const granted = await requestNotificationPermission();
    setNotifications(granted);
    if (granted) void rescheduleAll();
    else void Linking.openSettings();
  };

  const allowExact = async () => {
    const granted = await requestExactAlarm();
    setExact(granted);
    if (granted) void rescheduleAll();
  };

  return { notifications, exact, allowNotifications, allowExact };
}
