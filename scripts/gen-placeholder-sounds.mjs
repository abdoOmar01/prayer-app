#!/usr/bin/env node
/**
 * Generates the notification chime (beep.wav) and PLACEHOLDER Azan files made of
 * soft tones, so the app builds before real recordings are added with
 * scripts/prepare-azan.mjs. Needs ffmpeg for the mp3 versions.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds');
mkdirSync(outDir, { recursive: true });
const RATE = 22050;

/** notes: [frequencyHz, seconds][] → 16-bit mono WAV buffer with soft bell envelopes. */
function render(notes) {
  const total = notes.reduce((s, [, d]) => s + d, 0);
  const samples = new Int16Array(Math.ceil(total * RATE));
  let offset = 0;
  for (const [freq, dur] of notes) {
    const n = Math.floor(dur * RATE);
    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      const env = Math.min(1, t / 0.02) * Math.exp(-3 * t / dur);
      const v = freq ? (Math.sin(2 * Math.PI * freq * t) + 0.3 * Math.sin(4 * Math.PI * freq * t)) * env : 0;
      samples[offset + i] = Math.max(-1, Math.min(1, v * 0.45)) * 32767;
    }
    offset += n;
  }
  const data = Buffer.from(samples.buffer);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

const write = (name, buf) => { writeFileSync(join(outDir, name), buf); console.log('wrote', name); };
const toMp3 = (wav, mp3) =>
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', join(outDir, wav), '-b:a', '64k', join(outDir, mp3)]);

// Two-note chime for "beep" alerts and reminders.
write('beep.wav', render([[880, 0.35], [659.25, 0.9]]));

// Placeholder "Azan": a slow descending phrase, repeated.
const phrase = [[587.33, 1.2], [659.25, 0.8], [587.33, 0.8], [523.25, 1.6], [0, 0.6]];
const long = Array(5).fill(phrase).flat();
for (const name of ['azan_voice1', 'azan_voice1_fajr']) {
  write(`${name}_ios.wav`, render(long.slice(0, 20)));
  write(`${name}_tmp.wav`, render(long));
  toMp3(`${name}_tmp.wav`, `${name}.mp3`);
}
for (const f of ['azan_voice1_tmp.wav', 'azan_voice1_fajr_tmp.wav']) rmSync(join(outDir, f));
