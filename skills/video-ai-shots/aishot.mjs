// Helpers for AI and 3D shots. Windows first; macOS works.
//   node aishot.mjs fetch <https url | local file> <dest.mp4> [--model <id>] [--via Sume|"Gemini (by hand)"] [--prompt "<text>"] [--rights <rights-log.md>]
//        downloads (or copies) a generated clip, prints its length/size/fps, appends an "AI-generated" line to the project's rights-log.md
//        (default: the rights-log.md two folders above dest, i.e. <project>/rights-log.md for <project>/assets/broll/x.mp4)
//   node aishot.mjs frame <clip> first|last|<seconds> <out.jpg>   one frame as a still (for the freeze-and-build handover)
//   node aishot.mjs contact <clip> <out.jpg> [n=6]                 a contact sheet of n frames, to look for AI glitches
//   node aishot.mjs probe <clip>                                   length, size, fps
//   node aishot.mjs spend [add <usd> "<what>" | budget <usd>]      the paid-AI ledger (default budget $5), shows what's left
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const [cmd, ...a] = process.argv.slice(2);
const opt = k => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : undefined; };
const die = m => { console.error(m); process.exit(1); };
const ff = (bin, args) => { const r = spawnSync(bin, args, { encoding: 'utf8' }); if (r.status !== 0) die(bin + ' failed: ' + (r.stderr || '').trim().split('\n').slice(-3).join(' ')); return r.stdout; };

function probe(f) {
  const j = JSON.parse(ff('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate:format=duration', '-of', 'json', f]));
  const s = j.streams[0], [n, d] = s.r_frame_rate.split('/').map(Number);
  return { width: s.width, height: s.height, fps: +(n / (d || 1)).toFixed(2), duration: +(+j.format.duration).toFixed(2) };
}
const fmt = p => `${p.width}x${p.height}, ${p.fps} fps, ${p.duration} s`;

if (cmd === 'fetch') {
  const [url, dest] = a; if (!url || !dest) die('usage: fetch <url> <dest.mp4> [--model id] [--prompt text]');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (/^https:\/\//.test(url)) {
    const res = await fetch(url); if (!res.ok) die('download failed: HTTP ' + res.status);
    fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  } else if (fs.existsSync(url)) {
    fs.copyFileSync(url, dest);   // a file the person made by hand (e.g. in Gemini) and saved locally
  } else die('need an https url or an existing local file');
  const p = probe(dest); console.log('saved', dest, '(' + fmt(p) + ')');
  const log = opt('rights') || path.join(path.dirname(dest), '..', '..', 'rights-log.md');
  const line = `- \`${path.basename(dest)}\`: AI-generated (${opt('model') || 'model?'}, via ${opt('via') || 'Sume'}, ${new Date().toISOString().slice(0, 10)}). Prompt: "${(opt('prompt') || '').replace(/\s+/g, ' ')}". Disclose as AI if it looks real.\n`;
  if (fs.existsSync(path.dirname(log))) { fs.appendFileSync(log, line); console.log('logged in', path.resolve(log)); }
  else console.log('no project folder for the rights log; add this line yourself:\n' + line);
} else if (cmd === 'frame') {
  const [clip, at, out] = a; if (!clip || !at || !out) die('usage: frame <clip> first|last|<s> <out.jpg>');
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  const args = at === 'last' ? ['-sseof', '-0.1'] : ['-ss', at === 'first' ? '0' : String(+at)];
  ff('ffmpeg', ['-v', 'error', '-y', ...args, '-i', clip, '-frames:v', '1', '-update', '1', '-q:v', '2', out]);
  console.log('wrote', out);
} else if (cmd === 'contact') {
  const [clip, out, n0] = a; if (!clip || !out) die('usage: contact <clip> <out.jpg> [n]');
  const n = +(n0 || 6), p = probe(clip), step = p.duration / n;
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  const w = p.width >= p.height ? 640 : 360;
  ff('ffmpeg', ['-v', 'error', '-y', '-i', clip, '-vf', `fps=1/${step.toFixed(3)},scale=${w}:-2,tile=${n}x1:padding=6:color=white`, '-frames:v', '1', '-update', '1', '-q:v', '3', out]);
  console.log('wrote', out, `(${n} frames, every ${step.toFixed(2)} s; ${fmt(p)})`);
} else if (cmd === 'spend') {
  // ledger of paid AI generations: ~/.config/video-skills/ai-spend.json  { budget_usd, entries: [{date, usd, what}] }
  const f = path.join(os.homedir(), '.config', 'video-skills', 'ai-spend.json');
  const L = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { budget_usd: 5, entries: [] };
  const save = () => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(L, null, 1)); };
  if (a[0] === 'add') { const usd = +a[1]; if (!(usd >= 0)) die('usage: spend add <usd> "<what>"'); L.entries.push({ date: new Date().toISOString().slice(0, 10), usd, what: a[2] || '' }); save(); }
  else if (a[0] === 'budget') { const usd = +a[1]; if (!(usd >= 0)) die('usage: spend budget <total usd>'); L.budget_usd = usd; save(); }
  const used = L.entries.reduce((s, e) => s + e.usd, 0);
  for (const e of L.entries.slice(-5)) console.log(`  ${e.date}  $${e.usd.toFixed(2)}  ${e.what}`);
  console.log(`AI spend: $${used.toFixed(2)} of $${L.budget_usd.toFixed(2)}; left $${(L.budget_usd - used).toFixed(2)}`);
} else if (cmd === 'probe') {
  if (!a[0]) die('usage: probe <clip>'); console.log(fmt(probe(a[0])));
} else {
  die('commands: fetch, frame, contact, probe, spend (see the top of this file)');
}
