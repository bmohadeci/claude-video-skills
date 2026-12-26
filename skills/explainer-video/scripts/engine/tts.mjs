// Narration: one Kokoro clip per script line, cleaned and trimmed, joined into one wav per chapter
// with natural pauses, plus timing.json (line start/end per chapter) that every chapter animates to.
//
// usage: node engine/tts.mjs <project> [--voice af_heart] [--speed 0.97]
// Re-running only regenerates lines whose text changed (cache in vo/raw/index.json).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { SR, decode, writeWav, trim } from './audio.mjs';

const args = process.argv.slice(2);
const proj = path.resolve(args[0] || '.');
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
const S = JSON.parse(fs.readFileSync(path.join(proj, 'script.json'), 'utf8'));
const voice = opt('voice', S.voice || 'af_heart');
const speed = Number(opt('speed', S.speed || 0.97));
const GAP = S.gap ?? 0.42, LEAD = 0.8, TAIL = 0.6;
const rawDir = path.join(proj, 'vo', 'raw'); fs.mkdirSync(rawDir, { recursive: true });
const idxFile = path.join(rawDir, 'index.json');
const idx = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, 'utf8')) : {};
const hash = t => crypto.createHash('sha1').update(`${voice}|${speed}|${t}`).digest('hex').slice(0, 12);

// 1. synthesise missing or changed lines
const todo = [];
for (const ch of S.chapters) for (const [id, text] of ch.lines) {
  const f = path.join(rawDir, id + '.wav');
  if (!fs.existsSync(f) || idx[id] !== hash(text)) todo.push([id, text, f]);
}
if (todo.length) {
  console.log(`synthesising ${todo.length} line(s) with ${voice} at speed ${speed}...`);
  const { KokoroTTS } = await import('kokoro-js');
  const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
  for (const [id, text, f] of todo) {
    const a = await tts.generate(text, { voice, speed });
    await a.save(f); idx[id] = hash(text); fs.writeFileSync(idxFile, JSON.stringify(idx, null, 1));
    process.stdout.write(id + ' ');
  }
  console.log();
}

// 2. clean, trim and lay out each chapter
const CLEAN = 'highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80,volume=1.6';
const timing = {};
let total = 0, words = 0;
for (const ch of S.chapters) {
  const parts = []; let t = LEAD; const lines = {};
  parts.push(new Float32Array(Math.round(LEAD * SR)));
  for (const [id, text, pause = 0] of ch.lines) {
    const x = trim(decode(path.join(rawDir, id + '.wav'), { filter: CLEAN }));
    lines[id] = [+t.toFixed(3), +(t + x.length / SR).toFixed(3)];
    parts.push(x); t += x.length / SR;
    const g = GAP + pause; parts.push(new Float32Array(Math.round(g * SR))); t += g;
    words += text.split(/\s+/).length;
  }
  parts.push(new Float32Array(Math.round(TAIL * SR))); t += TAIL;
  const n = parts.reduce((a, p) => a + p.length, 0); const y = new Float32Array(n); let o = 0;
  for (const p of parts) { y.set(p, o); o += p.length; }
  for (let i = 0; i < y.length; i++) y[i] = Math.max(-1, Math.min(1, y[i]));
  writeWav(path.join(proj, 'vo', ch.id + '.wav'), y);
  timing[ch.id] = { duration: +t.toFixed(3), lines };
  total += t; console.log(`${ch.id}  ${t.toFixed(1)} s`);
}
fs.writeFileSync(path.join(proj, 'timing.json'), JSON.stringify(timing, null, 1));
console.log(`narration total ${(total / 60).toFixed(2)} min, ${words} words -> timing.json`);
