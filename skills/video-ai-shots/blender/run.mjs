// Run a Blender Python shot script headless and turn its frames into an MP4.
//   node run.mjs <shot.py> <out.mp4> [--w 1080 --h 1920 --fps 30 --sec 4 --brand <brand.json> --preview]
// The script receives everything after "--": --frames <dir> --w --h --fps --sec --brand --preview.
// It must render PNG frames to <dir>/####.png (template.py shows how). --preview renders at half size and low samples.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [script, out, ...rest] = process.argv.slice(2);
if (!script || !out) { console.error('usage: node run.mjs <shot.py> <out.mp4> [--w --h --fps --sec --brand --preview]'); process.exit(1); }
const opt = (k, d) => { const i = rest.indexOf('--' + k); return i >= 0 ? rest[i + 1] : d; };

function blenderPath() {
  if (process.env.BLENDER_PATH && fs.existsSync(process.env.BLENDER_PATH)) return process.env.BLENDER_PATH;
  const roots = [process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, 'Blender Foundation'), '/Applications/Blender.app/Contents/MacOS'].filter(Boolean);
  for (const r of roots) {
    if (!fs.existsSync(r)) continue;
    if (fs.existsSync(path.join(r, 'Blender'))) return path.join(r, 'Blender');
    const vers = fs.readdirSync(r).filter(d => /^Blender/.test(d)).sort().reverse();
    for (const v of vers) { const p = path.join(r, v, 'blender.exe'); if (fs.existsSync(p)) return p; }
  }
  return spawnSync('blender', ['--version']).status === 0 ? 'blender' : null;
}
const B = blenderPath();
if (!B) { console.error('Blender not found: install it (winget install BlenderFoundation.Blender, ask first) or set BLENDER_PATH'); process.exit(1); }

const fps = opt('fps', '30');
const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'blender-shot-'));
const args = ['-b', '--factory-startup', '-P', path.resolve(script), '--', '--frames', frames,
  '--w', opt('w', '1080'), '--h', opt('h', '1920'), '--fps', fps, '--sec', opt('sec', '4')];
if (opt('brand')) args.push('--brand', path.resolve(opt('brand')));
if (rest.includes('--preview')) args.push('--preview');
console.log('Blender:', B);
const t0 = Date.now();
const r = spawnSync(B, args, { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', maxBuffer: 1 << 28 });
const log = (r.stdout || '') + (r.stderr || '');
const pngs = fs.readdirSync(frames).filter(f => f.endsWith('.png')).sort();
if (r.status !== 0 || !pngs.length) { console.error(log.split('\n').filter(l => /Error|Traceback|error/i.test(l)).slice(-15).join('\n') || log.slice(-3000)); process.exit(1); }
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const f = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', fps, '-i', path.join(frames, '%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', out], { encoding: 'utf8' });
if (f.status !== 0) { console.error(f.stderr); process.exit(1); }
fs.rmSync(frames, { recursive: true, force: true });
console.log(`wrote ${out}: ${pngs.length} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
