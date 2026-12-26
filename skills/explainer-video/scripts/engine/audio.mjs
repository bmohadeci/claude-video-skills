// Small audio helpers shared by tts.mjs and mix.mjs. Everything goes through ffmpeg as raw
// 32-bit float mono PCM, so no native audio libraries are needed.
import { spawnSync } from 'node:child_process';

export const SR = 48000;

export function decode(file, { start = 0, dur, filter } = {}) {
  const args = ['-loglevel', 'error', '-ss', String(start), '-i', file];
  if (dur) args.push('-t', String(dur));
  if (filter) args.push('-af', filter);
  args.push('-ac', '1', '-ar', String(SR), '-f', 'f32le', '-');
  const r = spawnSync('ffmpeg', args, { maxBuffer: 2 ** 32 });
  if (r.status !== 0) throw new Error(`ffmpeg decode failed for ${file}: ${r.stderr}`);
  const b = r.stdout; return new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4).slice();
}

export function writeWav(file, samples) {
  const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', file],
    { input: Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength), maxBuffer: 2 ** 32 });
  if (r.status !== 0) throw new Error(`ffmpeg encode failed for ${file}: ${r.stderr}`);
}

export function probeDuration(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  return parseFloat(String(r.stdout).trim());
}

// trim leading/trailing silence, keeping a short breath either side
export function trim(x, thr = .004) {
  let a = 0, b = x.length - 1;
  while (a < x.length && Math.abs(x[a]) < thr) a++;
  while (b > a && Math.abs(x[b]) < thr) b--;
  return x.slice(Math.max(0, a - 800), Math.min(x.length, b + 2400));
}

// moving average (box filter) with a running sum, O(n)
export function smooth(x, win) {
  const out = new Float32Array(x.length); let acc = 0; const h = Math.floor(win / 2);
  for (let i = 0; i < x.length + h; i++) {
    if (i < x.length) acc += x[i];
    if (i - win >= 0) acc -= x[i - win];
    const j = i - h; if (j >= 0 && j < x.length) out[j] = acc / win;
  }
  return out;
}
