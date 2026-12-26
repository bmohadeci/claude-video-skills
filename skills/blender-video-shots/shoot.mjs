// Run a hero.py shot script headless.
//   Stills to judge:  node shoot.mjs <shot.py> <out_dir>  --stills 1,60,120 [--quality draft|review]
//   Final clip:       node shoot.mjs <shot.py> <out.mp4>  --quality final [--sec 4 --fps 30 --w 1080 --h 1920]
// Common: --brand <brand.json>  --save <file.blend> (keeps the scene for later fixes)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [script, out, ...rest] = process.argv.slice(2);
if (!script || !out) { console.error('usage: node shoot.mjs <shot.py> <out_dir|out.mp4> [--stills 1,60] [--quality draft|review|final] [--sec --fps --w --h --brand --save]'); process.exit(1); }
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
if (!B) { console.error('Blender not found: set BLENDER_PATH'); process.exit(1); }

const stills = opt('stills');
const fps = opt('fps', '30');
const frames = stills ? path.resolve(out) : fs.mkdtempSync(path.join(os.tmpdir(), 'hero-'));
fs.mkdirSync(frames, { recursive: true });
const pass = ['--frames', frames, '--w', opt('w', '1080'), '--h', opt('h', '1920'), '--fps', fps, '--sec', opt('sec', '4'),
  '--quality', opt('quality', stills ? 'review' : 'final')];
if (stills) pass.push('--stills', stills);
if (opt('brand')) pass.push('--brand', path.resolve(opt('brand')));
if (opt('save')) pass.push('--save', path.resolve(opt('save')));
const t0 = Date.now();
const r = spawnSync(B, ['-b', '--factory-startup', '--python-exit-code', '1', '-P', path.resolve(script), '--', ...pass],
  { stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', maxBuffer: 1 << 28 });
const log = (r.stdout || '') + (r.stderr || '');
fs.writeFileSync(path.join(stills ? frames : path.dirname(path.resolve(out)), 'blender.log'), log);
const pngs = fs.readdirSync(frames).filter(f => f.endsWith('.png')).sort();
if (r.status !== 0 || !pngs.length) {
  console.error(log.split('\n').filter(l => /Error|Traceback|error|File "/i.test(l)).slice(-20).join('\n') || log.slice(-3000)); process.exit(1);
}
const secs = ((Date.now() - t0) / 1000).toFixed(0);
if (stills) { console.log(`wrote ${pngs.length} stills to ${frames} in ${secs} s:\n` + pngs.map(p => path.join(frames, p)).join('\n')); process.exit(0); }
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const f = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', fps, '-i', path.join(frames, '%04d.png'),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '14', '-preset', 'slow', out], { encoding: 'utf8' });
if (f.status !== 0) { console.error(f.stderr); process.exit(1); }
fs.rmSync(frames, { recursive: true, force: true });
console.log(`wrote ${out}: ${pngs.length} frames in ${secs} s (${(secs / pngs.length).toFixed(1)} s/frame)`);
