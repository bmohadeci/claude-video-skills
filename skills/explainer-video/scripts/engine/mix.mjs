// Final assembly: joins chapter renders, lays the narration, a per-act music bed with crossfades
// that ducks under the voice, sound effects from each render's event list, loudness to -14 LUFS,
// captions (.srt), plus a 1080p share copy and a small 720p preview.
//
// usage: node engine/mix.mjs <project> [--chapters ch0,ch1] [--out name]
// Music plan lives in project.json: { "music": { "ch0": "track.mp3", "ch1": "other.mp3", ... },
// "musicGain": { "track.mp3": 1.2 } }. Tracks are looked up in <project>/assets/music, then in
// ~/.explainer-video/music.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { SR, decode, writeWav, probeDuration, smooth } from './audio.mjs';

const args = process.argv.slice(2);
const proj = path.resolve(args[0] || '.');
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
const P = fs.existsSync(path.join(proj, 'project.json')) ? JSON.parse(fs.readFileSync(path.join(proj, 'project.json'), 'utf8')) : {};
const S = JSON.parse(fs.readFileSync(path.join(proj, 'script.json'), 'utf8'));
const timing = JSON.parse(fs.readFileSync(path.join(proj, 'timing.json'), 'utf8'));
const slug = opt('out', P.slug || path.basename(proj));
let CH = (opt('chapters') || S.chapters.map(c => c.id).join(',')).split(',');
CH = CH.filter(c => fs.existsSync(path.join(proj, 'renders', c + '.mp4')));
const missing = S.chapters.map(c => c.id).filter(c => !CH.includes(c));
if (missing.length) console.warn('warning: no render yet for', missing.join(', '));
const run = (cmd, a) => { const r = spawnSync(cmd, a, { stdio: ['ignore', 'inherit', 'inherit'] }); if (r.status !== 0) throw new Error(cmd + ' failed'); };
const out = p => path.join(proj, 'output', p); fs.mkdirSync(path.join(proj, 'output'), { recursive: true });

// ---- video ----
const offs = {}; let total = 0;
const list = CH.map(c => { const f = path.join(proj, 'renders', c + '.mp4'); offs[c] = total; total += probeDuration(f); return `file '${f.replace(/'/g, "'\\''")}'`; }).join('\n');
fs.writeFileSync(path.join(proj, 'renders', 'concat.txt'), list);
run('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(proj, 'renders', 'concat.txt'), '-c', 'copy', out('video_only.mp4')]);
const N = Math.ceil(total * SR) + SR;
console.log(`chapters ${CH.join(' ')}  total ${total.toFixed(1)} s`);

// ---- narration ----
const vo = new Float32Array(N);
for (const c of CH) { const f = path.join(proj, 'vo', c + '.wav'); if (!fs.existsSync(f)) continue; const x = decode(f); const i = Math.round(offs[c] * SR); vo.set(x.subarray(0, Math.min(x.length, N - i)), i); }

// ---- music: one continuous bed per act, 2.5 s crossfades, ducked under the voice ----
const findTrack = f => [path.join(proj, 'assets', 'music', f), path.join(os.homedir(), '.explainer-video', 'music', f)].find(p => fs.existsSync(p));
const plan = P.music || {}; const defTrack = plan.default || Object.values(plan)[0];
const segs = [];
for (const c of CH) { const tr = plan[c] || defTrack; if (!tr) continue; const s0 = offs[c], s1 = offs[c] + probeDuration(path.join(proj, 'renders', c + '.mp4')); if (segs.length && segs.at(-1)[0] === tr) segs.at(-1)[2] = s1; else segs.push([tr, s0, s1]); }
const mus = new Float32Array(N); const XF = 2.5;
segs.forEach(([tr, s0, s1], k) => {
  const src = findTrack(tr); if (!src) { console.warn('music not found:', tr); return; }
  const a = Math.max(0, s0 - (k ? XF : 0)); const dur = s1 - a + (k < segs.length - 1 ? XF : 0); const L = probeDuration(src);
  let x = decode(src, { dur: Math.min(dur, L) });
  while (dur - x.length / SR > .05) { const more = decode(src, { dur: Math.min(L, dur - x.length / SR) }); const y = new Float32Array(x.length + more.length); y.set(x); y.set(more, x.length); x = y; }
  x = x.subarray(0, Math.round(dur * SR)); const g = (P.musicGain || {})[tr] ?? 1;
  const fi = Math.round((k ? XF : 1) * SR), fo = Math.round((k < segs.length - 1 ? XF : 4) * SR);
  const i0 = Math.round(a * SR);
  for (let i = 0; i < x.length && i0 + i < N; i++) { let v = x[i] * g; if (i < fi) v *= i / fi; if (i > x.length - fo) v *= (x.length - i) / fo; mus[i0 + i] += v; }
});
const absVo = new Float32Array(N); let mx = 0; for (let i = 0; i < N; i++) { absVo[i] = Math.abs(vo[i]); }
const env = smooth(absVo, Math.round(.25 * SR)); for (let i = 0; i < N; i++) mx = Math.max(mx, env[i]);
const duckRaw = new Float32Array(N); for (let i = 0; i < N; i++) duckRaw[i] = 1 - .55 * Math.min(1, env[i] / (mx * .25 + 1e-6));
const duck = smooth(duckRaw, Math.round(.12 * SR));
const MUSIC_LEVEL = P.musicLevel ?? .45;

// ---- sound effects ----
const sfxDir = path.join(path.dirname(new URL(import.meta.url).pathname), 'sfx');
const bank = {}; for (const f of fs.readdirSync(sfxDir)) if (f.endsWith('.wav')) bank[f.slice(0, -4)] = decode(path.join(sfxDir, f));
const G = { pop: .35, key: .3, tick: .35, whoosh: .7, stamp: .75, marker: .45, drop: .45, slide: .4, draw: .3, hit: .9, boom: .8, riser: .6 };
const mix = new Float32Array(N); const last = {};
for (const c of CH) {
  const mp = path.join(proj, 'renders', c + '.json'); if (!fs.existsSync(mp)) continue;
  for (const e of (JSON.parse(fs.readFileSync(mp, 'utf8')).sfx || []).sort((a, b) => a.t - b.t)) {
    const s = bank[e.name]; if (!s) continue; const at = offs[c] + e.t;
    if (at - (last[e.name] ?? -9) < (['key', 'tick'].includes(e.name) ? .06 : .12)) continue;
    last[e.name] = at; const i0 = Math.round(at * SR); const g = (e.gain ?? 1) * (G[e.name] ?? .5) * .8;
    for (let i = 0; i < s.length && i0 + i < N; i++) mix[i0 + i] += s[i] * g;
  }
}
let peak = 0; for (let i = 0; i < N; i++) { mix[i] += vo[i] + mus[i] * duck[i] * MUSIC_LEVEL; peak = Math.max(peak, Math.abs(mix[i])); }
if (peak > .97) for (let i = 0; i < N; i++) mix[i] *= .97 / peak;
writeWav(out('mix.wav'), mix);

// ---- captions ----
const text = {}; for (const c of S.chapters) for (const [id, t] of c.lines) text[id] = t;
const ts = x => { let ms = Math.round(x * 1000); const h = Math.floor(ms / 3600000); ms -= h * 3600000; const m = Math.floor(ms / 60000); ms -= m * 60000; const s = Math.floor(ms / 1000); ms -= s * 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`; };
let n = 1, srt = '';
for (const c of CH) for (const [id, [s, e]] of Object.entries(timing[c].lines)) srt += `${n++}\n${ts(offs[c] + s)} --> ${ts(offs[c] + e)}\n${text[id]}\n\n`;
fs.writeFileSync(out(`${slug}_captions.srt`), srt);

// ---- mux, then share + preview copies ----
const master = out(`${slug}_master.mp4`);
run('ffmpeg', ['-loglevel', 'error', '-y', '-i', out('video_only.mp4'), '-i', out('mix.wav'), '-filter_complex', '[1:a]pan=stereo|c0=c0|c1=c0,loudnorm=I=-14:TP=-1.2:LRA=11,aresample=48000[a]',
  '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', master]);
if (!args.includes('--no-copies')) {
  run('ffmpeg', ['-loglevel', 'error', '-y', '-i', master, '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out(`${slug}.mp4`)]);
  const vb = Math.min(2500, Math.max(200, Math.floor((27 * 8 * 1024) / total - 64)));   // aim for ~27 MB so it can be sent to phones
  run('ffmpeg', ['-loglevel', 'error', '-y', '-i', master, '-vf', 'scale=1280:-2', '-c:v', 'libx264', '-preset', 'slow', '-b:v', vb + 'k', '-maxrate', Math.round(vb * 1.5) + 'k', '-bufsize', vb * 3 + 'k', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', '-movflags', '+faststart', out(`${slug}_preview_720p.mp4`)]);
}
const lufs = spawnSync('ffmpeg', ['-hide_banner', '-i', master, '-vn', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/I:\s+(-?[\d.]+) LUFS/);
console.log(`master ${master}\nduration ${total.toFixed(1)} s, integrated loudness ${lufs ? lufs[1] : '?'} LUFS`);
