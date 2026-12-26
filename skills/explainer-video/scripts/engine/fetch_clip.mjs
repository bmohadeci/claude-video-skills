// Download a video (YouTube, archive.org or any yt-dlp source), look at it, and cut a short clip
// into a JPG sequence the engine can play frame-accurately.
//
//   node engine/fetch_clip.mjs <project> <url> --id pe_ad            download (<=720p) + contact sheet (1 frame / 2 s)
//   node engine/fetch_clip.mjs <project> --id pe_ad --cut 12.5 5      cut 5 s from 12.5 s into assets/clips/pe_ad/ (24 fps, 1280 wide)
//   add --name pe_ad_takeoff to cut several clips from one source.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const proj = path.resolve(args[0]);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
const id = opt('id'); if (!id) { console.error('--id required'); process.exit(1); }
const srcDir = path.join(proj, 'assets', '_src'); fs.mkdirSync(srcDir, { recursive: true });
const src = path.join(srcDir, id + '.mp4');
const url = args[1] && !args[1].startsWith('--') ? args[1] : null;
if (url) {
  const r = spawnSync('yt-dlp', ['-q', '--no-playlist', '-f', 'bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[height<=720][ext=mp4]/b[height<=720]', '--merge-output-format', 'mp4', '-o', src, url], { stdio: 'inherit' });
  if (r.status !== 0 || !fs.existsSync(src)) { console.error('download failed'); process.exit(1); }
  const dur = parseFloat(String(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]).stdout));
  const sheet = path.join(proj, 'assets', '_sheets', `${id}_src.jpg`); fs.mkdirSync(path.dirname(sheet), { recursive: true });
  const rows = Math.ceil(dur / 2 / 6);
  spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-vf', `fps=1/2,scale=320:-1,tile=6x${rows}`, '-frames:v', '1', sheet]);
  console.log(`downloaded ${src} (${dur.toFixed(1)} s). Contact sheet ${sheet}: frame k is at ${'1+2k'} s.`);
}
const ci = args.indexOf('--cut');
if (ci > -1) {
  const start = Number(args[ci + 1]), dur = Number(args[ci + 2]); const name = opt('name', id);
  const out = path.join(proj, 'assets', 'clips', name); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  spawnSync('ffmpeg', ['-loglevel', 'error', '-ss', String(start), '-t', String(dur), '-i', src, '-vf', 'fps=24,scale=1280:-2', '-q:v', '3', path.join(out, '%04d.jpg')], { stdio: 'inherit' });
  const frames = fs.readdirSync(out).filter(f => f.endsWith('.jpg')).length;
  const manPath = path.join(proj, 'assets', 'manifest.json'); const man = fs.existsSync(manPath) ? JSON.parse(fs.readFileSync(manPath, 'utf8')) : [];
  const entry = { id: name, type: 'clip', path: `clips/${name}/%04d.jpg`, frames, fps: 24, source_file: path.basename(src), source_in_s: start, source_url: url || (man.find(m => m.source_file === path.basename(src))?.source_url) || '' };
  const i = man.findIndex(m => m.id === name); if (i > -1) man[i] = { ...man[i], ...entry }; else man.push(entry);
  fs.writeFileSync(manPath, JSON.stringify(man, null, 1));
  console.log(`clip ${name}: ${frames} frames at 24 fps -> E.clip(S, '${name}', { frames: ${frames}, ... })`);
}
