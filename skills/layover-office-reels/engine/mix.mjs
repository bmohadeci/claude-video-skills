// node engine/mix.mjs <slug> <music file name in assets/music, or none> [music start in seconds]
// Voice + quiet music + sound cues at -14 LUFS, joined to picture.mp4 -> <slug>.mp4 (master) and <slug>-ig.mp4 (upload copy).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, reelDir, readJson, ffmpeg, die } from './lib.mjs';
const SR = 48000, UNDER = -20, TAIL = -9;   // music level against the voice, in dB: while speaking, and after the last word
const [slug, music, offset = '0'] = process.argv.slice(2), d = reelDir(slug);
if (!music) die('usage: mix.mjs <slug> <music file | none> [start]');
const TL = readJson(path.join(d, 'timeline.json')), words = readJson(path.join(d, 'words.json')).words, N = Math.round(TL.duration * SR), db = x => 10 ** (x / 20);
const pic = path.join(d, 'picture.mp4'); if (!fs.existsSync(pic)) die('render the picture first: render.mjs <slug> video');
const pcm = (file, from = 0) => { const b = ffmpeg(['-v', 'error', '-ss', String(from), '-i', file, '-t', String(TL.duration), '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-']).stdout; return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); };
const rms = (a, floor = 0) => { let s = 0, n = 0; for (const v of a) if (Math.abs(v) > floor) { s += v * v; n++; } return n ? Math.sqrt(s / n) : 0; };

let seed = 7; const noise = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 31 - 1; };
const make = (sec, fn) => Float32Array.from({ length: Math.round(sec * SR) }, (_, i) => fn(i / SR, i / SR / sec));
const sine = (f, t) => Math.sin(2 * Math.PI * f * t), fade = (t, k) => Math.exp(-t / k);
const sweep = (sec, lo, hi) => { let a = 0, b = 0; return make(sec, (t, u) => { const c = lo * (hi / lo) ** u / SR * 6, x = noise(); a += Math.min(c, 1) * (x - a); b += Math.min(c / 6, 1) * (a - b); return (a - b) * Math.sin(Math.PI * u) ** 2; }); };
const drop = (sec, f0, f1, k, hit) => { let ph = 0; return make(sec, t => { ph += (f0 + f1 * fade(t, 0.04)) / SR; return Math.sin(2 * Math.PI * ph) * fade(t, k) + hit * noise() * fade(t, 0.012); }); };
const CUES = {
  whoosh: () => sweep(0.42, 250, 4000), swish: () => sweep(0.26, 900, 7000), train: () => sweep(0.9, 120, 2500),
  pop: () => make(0.09, t => sine(380 + 2600 * t, t) * fade(t, 0.03)), click: () => make(0.012, t => noise() * fade(t, 0.003)),
  thud: () => drop(0.5, 45, 70, 0.16, 0.25), stamp: () => drop(0.3, 90, 120, 0.07, 0.4),
  ding: () => make(1, t => (sine(1568, t) + 0.6 * sine(2093, t) + 0.25 * sine(3136, t)) * fade(t, 0.28)),
  cash: () => make(0.8, t => (t < 0.07 ? noise() * fade(t, 0.008) : 0) + (t > 0.07 ? sine(2637, t) * fade(t - 0.07, 0.18) : 0) + (t > 0.14 ? sine(3520, t) * fade(t - 0.14, 0.22) : 0)),
};
const out = new Float32Array(N), add = (a, at, g) => { for (let i = 0; i < a.length && at + i < N; i++) out[at + i] += a[i] * (typeof g === 'function' ? g(i / SR) : g); };
const voice = pcm(path.join(d, 'voice.wav')), vr = rms(voice, 0.01), base = db(-20);
if (vr) add(voice, 0, base / vr);
for (const c of TL.fx || []) {
  const own = path.join(ROOT, 'assets', 'sfx', `${c.n}.wav`), known = fs.existsSync(own) || CUES[c.n];
  if (!known) { console.log(`no sound called ${c.n}; skipped`); continue; }
  const a = fs.existsSync(own) ? pcm(own) : CUES[c.n](), peak = a.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9);
  add(a, Math.round(c.t * SR), db(-12 + (c.g || 0)) / peak);
}
if (music !== 'none') {
  const file = path.join(ROOT, 'assets', 'music', path.basename(music)); if (!fs.existsSync(file)) die(`no file assets/music/${path.basename(music)}`);
  const m = pcm(file, +offset), end = words.at(-1).e, len = m.length / SR, k = base / (rms(m) || 1), solo = !vr;
  add(m, 0, t => k * db(solo ? 0 : UNDER + (TAIL - UNDER) * Math.min(1, Math.max(0, (t - end) / 0.3))) * Math.min(1, t / 0.05) * Math.min(1, Math.max(0, (Math.min(len, TL.duration) - t) / 0.5)));
}
const raw = path.join(d, 'mix-raw.wav'), mix = path.join(d, 'mix.wav');
ffmpeg(['-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_f32le', raw], { input: Buffer.from(out.buffer) });
const measure = (file, af = '') => +(String(ffmpeg(['-i', file, '-af', `${af}ebur128`, '-f', 'null', '-']).stderr).match(/I:\s+(-?[\d.]+) LUFS/g).at(-1).match(/-?[\d.]+/)[0]);
let af = '';
if (rms(out)) {   // raise to -14 LUFS under a -1.5 dB limiter; the limiter takes a little back, so adjust the gain a few times
  let gain = -14 - measure(raw);
  for (let i = 0; i < 4; i++) { af = `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=${db(-1.5).toFixed(4)}:level=0:attack=3:release=60,aresample=${SR},`; const miss = -14 - measure(raw, af); if (Math.abs(miss) < 0.15) break; gain += miss; }
}
ffmpeg(['-i', raw, ...(af ? ['-af', af.slice(0, -1)] : []), '-ar', String(SR), '-ac', '2', mix]);
fs.unlinkSync(raw);
const master = path.join(d, `${slug}.mp4`), ig = path.join(d, `${slug}-ig.mp4`), sound = ['-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart'];
ffmpeg(['-i', pic, '-i', mix, '-c:v', 'copy', ...sound, master]);
ffmpeg(['-i', pic, '-i', mix, '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '19', '-maxrate', '8M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', ...sound, ig]);
console.log(`${af ? `loudness ${measure(ig)} LUFS` : 'silent'}, wrote ${path.basename(master)} and ${path.basename(ig)} (${(fs.statSync(ig).size / 1e6).toFixed(0)} MB)`);
