import type { AudioSource } from 'expo-audio';

/**
 * Azan recordings bundled with the app.
 *
 * Files in assets/sounds for each voice (see scripts/prepare-azan.mjs):
 *   azan_<id>.mp3            full Azan: in-app playback + Android notification sound
 *   azan_<id>_ios.wav        ≤30 s clip: iOS notification sound (Apple's limit)
 * and optionally a Fajr version: azan_<id>_fajr.mp3 and azan_<id>_fajr_ios.wav.
 * Every file must also be listed in the expo-notifications plugin in app.json.
 *
 * Give a changed recording a new id: Android never changes the sound of a
 * notification channel that already exists on the phone.
 */
export interface AzanVoice {
  id: string;
  name: { en: string; ar: string };
  full: AudioSource;
  /** Fajr recording; without it, Fajr uses the regular one. */
  fajr?: AudioSource;
}

export const AZAN_VOICES: AzanVoice[] = [
  {
    id: 'azeez',
    name: { en: 'Aaqib Azeez', ar: 'عاقب عزيز' },
    full: require('../../assets/sounds/azan_azeez.mp3'),
  },
];

export const BEEP_SOUND = 'beep.wav';

export function getVoice(id: string): AzanVoice {
  return AZAN_VOICES.find((v) => v.id === id) ?? AZAN_VOICES[0];
}

export const hasFajrRecording = (id: string) => getVoice(id).fajr !== undefined;

/** Notification sound file name (as registered with the expo-notifications plugin). */
export function azanSoundFile(voiceId: string, fajr: boolean, platform: 'ios' | 'android') {
  const base = `azan_${getVoice(voiceId).id}${fajr ? '_fajr' : ''}`;
  return platform === 'ios' ? `${base}_ios.wav` : `${base}.mp3`;
}
