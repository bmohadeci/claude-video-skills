// QA material for the critic: per-chapter contact sheets (one frame every 2 s), motion strips
// (8 consecutive frames around each scene change, so a reviewer can judge movement, transitions
// and lingering text), plus loudness and duration of the master if it exists.
//
// usage: node engine/qa.mjs <project> [--round 1] [--chapters ch0,ch3] [--every 2]
// Writes <project>/qa/round-<n>/ and an index.md listing every file for the critic subagent.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { probeDuration } from './audio.mjs';

const args = process.argv.slice(2);
const proj = path.resolve(args[0] || '.');
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
const round = opt('round', '1'); const every = Number(opt('every', 2));
const S = JSON.parse(fs.readFileSync(path.join(proj, 'script.json'), 'utf8'));
const CH = (opt('chapters') || S.chapters.map(c => c.id).join(',')).split(',').filter(c => fs.existsSync(path.join(proj, 'renders', c + '.mp4')));
const dir = path.join(proj, 'qa', 'round-' + round); fs.mkdirSync(dir, { recursive: true });
const ff = a => spawnSync('ffmpeg', ['-loglevel', 'error', '-y', ...a]);
const idx = [`# QA round ${round}`, '', 'Contact sheets: one frame every ' + every + ' s, left to right, top to bottom.', 'Motion strips: 8 consecutive frames (about a quarter second) straddling a scene change or line start.', ''];

for (const c of CH) {
  const f = path.join(proj, 'renders', c + '.mp4'); const dur = probeDuration(f);
  const rows = Math.ceil(dur / every / 6);
  ff(['-i', f, '-vf', `fps=1/${every},scale=384:-1,tile=6x${rows}`, '-frames:v', '1', path.join(dir, `${c}_sheet.jpg`)]);
  idx.push(`## ${c} (${dur.toFixed(1)} s)`, `- sheet: ${c}_sheet.jpg (frame k is at ${every / 2}+${every}k s)`);
  // strips at line starts (where cuts and entrances happen): every other line, 0.2 s before it starts
  const meta = path.join(proj, 'renders', c + '.json');
  const cues = fs.existsSync(meta) ? JSON.parse(fs.readFileSync(meta, 'utf8')).cues : [];
  const times = cues.filter((_, k) => k % 2 === 0).map(q => Math.max(0, q.start - .2)).slice(0, 12);
  for (const t of times) {
    const name = `${c}_motion_${t.toFixed(1).padStart(5, '0')}.jpg`;
    ff(['-ss', String(t), '-i', f, '-frames:v', '8', '-vf', 'scale=480:-1,tile=4x2', path.join(dir, name)]);
    idx.push(`- motion from ${t.toFixed(1)} s: ${name}`);
  }
  idx.push('');
}
const outDir = path.join(proj, 'output');
const master = fs.existsSync(outDir) && fs.readdirSync(outDir).find(f => f.endsWith('_master.mp4'));
if (master) {
  const m = path.join(proj, 'output', master);
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', m, '-vn', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const I = (r.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], LRA = (r.match(/LRA:\s+([\d.]+) LU/) || [])[1];
  idx.push('## Master', `- ${master}: ${probeDuration(m).toFixed(1)} s, integrated ${I} LUFS (target -14), loudness range ${LRA} LU`);
}
fs.writeFileSync(path.join(dir, 'index.md'), idx.join('\n'));
console.log('QA material in', dir);
