import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Notifications from 'expo-notifications';
import { create } from 'zustand';
import { useSettings } from '../store/settings';
import { getVoice } from './sounds';
import type { DayEvent } from './types';

/**
 * In-app Azan: shown as an overlay with the dua after the Azan.
 * - `withAudio`: the app plays the full recording itself (iOS, or a preview).
 * - `playing`: the Azan can be heard, so the overlay offers Stop. On Android
 *   the notification channel plays it, so this is true without `withAudio`.
 */
interface AzanState {
  active: { event: DayEvent; playing: boolean; notificationId?: string } | null;
  show: (event: DayEvent, opts: { withAudio: boolean; playing?: boolean; notificationId?: string }) => void;
  stop: () => void;
  close: () => void;
}

let player: AudioPlayer | null = null;

function releasePlayer() {
  player?.pause();
  player?.remove();
  player = null;
}

export const useAzan = create<AzanState>((set, get) => ({
  active: null,
  show: (event, { withAudio, playing = withAudio, notificationId }) => {
    releasePlayer();
    set({ active: { event, playing, notificationId } });
    if (!withAudio) return;
    const s = useSettings.getState();
    const voice = getVoice(s.voice);
    void setAudioModeAsync({
      playsInSilentMode: false,
      shouldPlayInBackground: true,
      interruptionMode: 'duckOthers',
    }).catch(() => undefined);
    player = createAudioPlayer((event === 'fajr' && s.fajrVoice && voice.fajr) || voice.full);
    player.addListener('playbackStatusUpdate', (status) => {
      if (status.didJustFinish) {
        releasePlayer();
        const a = get().active;
        if (a) set({ active: { ...a, playing: false } });
      }
    });
    player.play();
  },
  stop: () => {
    releasePlayer();
    const a = get().active;
    // Dismissing the notification stops a channel sound that is still playing (Android).
    if (a?.notificationId) void Notifications.dismissNotificationAsync(a.notificationId).catch(() => undefined);
    if (a) set({ active: { ...a, playing: false } });
  },
  close: () => {
    get().stop();
    set({ active: null });
  },
}));
