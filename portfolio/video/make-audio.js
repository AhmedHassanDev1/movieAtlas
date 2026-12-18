// Synthesises the original score (public/score.wav): a slow pad, a soft pulse and an accent on each scene cut.
// Nothing is sampled, so there is no third-party licence to track.
const fs = require('fs');
const path = require('path');
const timeline = require('./src/timeline.json');

const RATE = 44100;
const seconds = timeline.reduce((n, s) => n + s[1], 0);
const n = seconds * RATE;
const left = new Float32Array(n);
const right = new Float32Array(n);
const cuts = timeline.map((_, i) => timeline.slice(0, i).reduce((a, s) => a + s[1], 0)).slice(1);
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
// Am, F, C, G, one chord per 8 s
const chords = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]];
const BAR = 8;
let seed = 1;
const noise = () => ((seed = (seed * 48271) % 2147483647) / 1073741823.5) - 1;
let low = 0;

for (let i = 0; i < n; i++) {
  const t = i / RATE;
  let l = 0, r = 0;
  // Neighbouring chords cross-fade over two seconds.
  for (const k of [Math.floor(t / BAR) - 1, Math.floor(t / BAR)]) {
    if (k < 0) continue;
    const age = t - k * BAR;
    const env = Math.min(1, age / 2) * Math.max(0, Math.min(1, (BAR + 2 - age) / 2));
    if (!env) continue;
    chords[k % 4].forEach((m, v) => {
      const f = hz(m);
      const g = env * (v === 0 ? 0.11 : 0.05);
      l += g * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * 1.002 * t));
      r += g * (Math.sin(2 * Math.PI * f * 1.003 * t) + 0.3 * Math.sin(4 * Math.PI * f * 0.998 * t));
    });
  }
  // Pulse from the second scene to the closing one, 72 bpm.
  if (t > timeline[0][1] && t < seconds - timeline[timeline.length - 1][1]) {
    const beat = t % (60 / 72);
    const kick = 0.22 * Math.sin(2 * Math.PI * (48 * beat + 3 * (1 - Math.exp(-beat * 30)))) * Math.exp(-beat * 11);
    l += kick; r += kick;
  }
  // A filtered-noise swell that peaks on each cut.
  low += 0.08 * (noise() - low);
  for (const c of cuts) {
    const d = t - (c + 0.3);
    if (d > -0.9 && d < 0.7) {
      const a = d < 0 ? ((d + 0.9) / 0.9) ** 3 : Math.exp(-d * 6);
      l += low * a * 0.35 * (1 - d); r += low * a * 0.35 * (1 + d);
    }
  }
  const master = Math.min(1, t / 1.5) * Math.min(1, (seconds - t) / 3);
  left[i] = l * master; right[i] = r * master;
}

let peak = 0;
for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
const data = Buffer.alloc(n * 4);
for (let i = 0; i < n; i++) {
  data.writeInt16LE(Math.round((left[i] / peak) * 0.7 * 32767), i * 4);
  data.writeInt16LE(Math.round((right[i] / peak) * 0.7 * 32767), i * 4 + 2);
}
const header = Buffer.alloc(44);
header.write('RIFF', 0); header.writeUInt32LE(36 + data.length, 4); header.write('WAVEfmt ', 8);
header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(2, 22);
header.writeUInt32LE(RATE, 24); header.writeUInt32LE(RATE * 4, 28); header.writeUInt16LE(4, 32); header.writeUInt16LE(16, 34);
header.write('data', 36); header.writeUInt32LE(data.length, 40);
fs.writeFileSync(path.join(__dirname, 'public/score.wav'), Buffer.concat([header, data]));
console.log('score', seconds, 's');
