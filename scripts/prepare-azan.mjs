#!/usr/bin/env node
/**
 * Converts an Azan recording into the files the app expects (needs ffmpeg).
 *
 *   node scripts/prepare-azan.mjs <input-audio> <voice-id> [--fajr]
 *
 * Writes to assets/sounds:
 *   azan_<id>[_fajr].mp3       full recording, mono 64 kbps (Android + in-app)
 *   azan_<id>[_fajr]_ios.wav   first 29.5 s with a 2 s fade-out (iOS notification limit is 30 s)
 *
 * Use a new voice id for a new recording: Android never changes the sound of a
 * notification channel that already exists on a phone.
 *
 * Then add the voice to AZAN_VOICES in src/lib/sounds.ts and the files to the
 * expo-notifications "sounds" list in app.json.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [input, id, flag] = process.argv.slice(2);
if (!input || !id || !/^[a-z0-9]+$/.test(id)) {
  console.error('usage: node scripts/prepare-azan.mjs <input-audio> <voice-id: lowercase a-z0-9> [--fajr]');
  process.exit(1);
}
const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds');
mkdirSync(outDir, { recursive: true });
const base = join(outDir, `azan_${id}${flag === '--fajr' ? '_fajr' : ''}`);

const ff = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });

ff(['-i', input, '-ac', '1', '-ar', '44100', '-b:a', '64k', `${base}.mp3`]);
ff(['-i', input, '-t', '29.5', '-af', 'afade=t=out:st=27.5:d=2', '-ac', '1', '-ar', '22050', '-c:a', 'pcm_s16le', `${base}_ios.wav`]);
console.log(`wrote ${base}.mp3 and ${base}_ios.wav`);
