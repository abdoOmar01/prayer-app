import type { AudioSource } from 'expo-audio';

/**
 * Azan recordings bundled with the app.
 *
 * Each voice needs four files in assets/sounds (see scripts/prepare-azan.mjs):
 *   azan_<id>.mp3            full Azan: in-app playback + Android notification sound
 *   azan_<id>_fajr.mp3       full Fajr Azan
 *   azan_<id>_ios.wav        ≤30 s clip: iOS notification sound (Apple's limit)
 *   azan_<id>_fajr_ios.wav   ≤30 s Fajr clip
 * Every file must also be listed in the expo-notifications plugin in app.json.
 */
export interface AzanVoice {
  id: string;
  name: { en: string; ar: string };
  full: AudioSource;
  fajr: AudioSource;
}

export const AZAN_VOICES: AzanVoice[] = [
  {
    id: 'voice1',
    name: { en: 'Default', ar: 'الافتراضي' },
    full: require('../../assets/sounds/azan_voice1.mp3'),
    fajr: require('../../assets/sounds/azan_voice1_fajr.mp3'),
  },
];

export const BEEP_SOUND = 'beep.wav';

export function getVoice(id: string): AzanVoice {
  return AZAN_VOICES.find((v) => v.id === id) ?? AZAN_VOICES[0];
}

/** Notification sound file name (as registered with the expo-notifications plugin). */
export function azanSoundFile(voiceId: string, fajr: boolean, platform: 'ios' | 'android') {
  const base = `azan_${getVoice(voiceId).id}${fajr ? '_fajr' : ''}`;
  return platform === 'ios' ? `${base}_ios.wav` : `${base}.mp3`;
}
