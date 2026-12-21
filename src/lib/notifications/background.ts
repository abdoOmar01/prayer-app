import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { settingsReady } from '../../store/settings';
import { rescheduleAll } from './scheduler';

/*
 * Notifications are scheduled about two weeks ahead (iOS: the next 60). This
 * task tops the schedule up so the Azan keeps working even if the app isn't
 * opened for a while. It must be defined at module scope, so this file is
 * imported from the root layout.
 */
const TASK = 'reschedule-prayer-notifications';

TaskManager.defineTask(TASK, async () => {
  try {
    await settingsReady();
    await rescheduleAll();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

export async function registerBackgroundReschedule(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const status = await BackgroundTask.getStatusAsync();
    if (status !== BackgroundTask.BackgroundTaskStatus.Available) return;
    if (await TaskManager.isTaskRegisteredAsync(TASK)) return;
    await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 12 * 60 });
  } catch (e) {
    console.warn('background task registration failed', e);
  }
}
