#!/usr/bin/env node
/** Generates the notification chime (assets/sounds/beep.wav). */
import { mkdirSync, writeFileSync } from 'node:fs';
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

// Two-note chime for "beep" alerts and reminders.
writeFileSync(join(outDir, 'beep.wav'), render([[880, 0.35], [659.25, 0.9]]));
console.log('wrote beep.wav');
