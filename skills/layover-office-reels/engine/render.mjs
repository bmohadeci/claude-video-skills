// node engine/render.mjs <slug> layout             text outside the safe area or crossing its box
// node engine/render.mjs <slug> stills 0,1.2,3.5   stills plus contact sheets (12 each); no times = the middle of every shot
// node engine/render.mjs <slug> video              1080x1920 picture track, then run mix.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { FPS, openPage, serve, reelDir, writeJson, ffmpeg, die } from './lib.mjs';
const [slug, mode, arg] = process.argv.slice(2), d = reelDir(slug);
if (!['layout', 'stills', 'video'].includes(mode)) die('usage: render.mjs <slug> layout | stills [times] | video');
const web = await serve(), page = await openPage(1080, 1920);
await page.goto(`${web.url}/shorts/${slug}/page.html`, 'window.ready');
await page.run('window.ready.then(() => true)');
const TL = await page.run('window.TIMELINE'); writeJson(path.join(d, 'timeline.json'), TL);
const grab = async t => Buffer.from(await page.run(`renderAt(${t}).then(() => document.getElementById('c').toDataURL('image/jpeg', 0.93).split(',')[1])`), 'base64');

if (mode === 'layout') {
  const seen = new Map();
  for (let t = 0; t < TL.duration; t += 0.2) {
    const L = await page.run(`(async () => { LAYOUT = []; await renderAt(${t}); const L = LAYOUT; LAYOUT = null; return L; })()`);
    L.forEach((e, i) => {
      if (e.kind !== 'text') return;
      const inside = (a, b) => a.x >= b.x - 3 && a.y >= b.y - 3 && a.x + a.w <= b.x + b.w + 3 && a.y + a.h <= b.y + b.h + 3;
      const over = b => Math.min(e.x + e.w, b.x + b.w) - Math.max(e.x, b.x) > 4 && Math.min(e.y + e.h, b.y + b.h) - Math.max(e.y, b.y) > 4;
      const box = L.slice(0, i).filter(b => b.kind === 'card' && over(b)).pop();
      const why = [box && !inside(e, box) && !inside(box, e) && 'crosses the edge of its box', L.some(b => b.kind === 'icon' && over(b)) && 'overlaps the corner tag',
        (e.y < 290 || e.y + e.h > 1550 || e.x < 30 || e.x + e.w > 1050) && 'outside the safe area'].filter(Boolean);
      why.forEach(w => { if (!seen.has(e.s + w)) seen.set(e.s + w, `${t.toFixed(1).padStart(5)} s  "${e.s}" ${w}`); });
    });
  }
  console.log(seen.size ? [...seen.values()].join('\n') : 'layout: no issues');
} else if (mode === 'stills') {
  const times = arg ? arg.split(',').map(Number) : [0, ...TL.scenes.map(([a, b]) => (a + b) / 2)], out = path.join(d, 'stills');
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  for (const [i, t] of times.entries()) { fs.writeFileSync(path.join(out, `${String(i + 1).padStart(3, '0')}-${t.toFixed(2)}s.jpg`), await grab(t)); fs.copyFileSync(path.join(out, `${String(i + 1).padStart(3, '0')}-${t.toFixed(2)}s.jpg`), path.join(out, `_${String(i + 1).padStart(3, '0')}.jpg`)); }
  ffmpeg(['-framerate', '1', '-start_number', '1', '-i', path.join(out, '_%03d.jpg'), '-vf', 'scale=270:480,tile=6x2:padding=6:color=white', path.join(out, 'sheet-%d.jpg')]);
  for (const f of fs.readdirSync(out)) if (f.startsWith('_')) fs.unlinkSync(path.join(out, f));
  console.log(`${times.length} stills and contact sheets in ${out}`);
} else {
  const N = Math.round(TL.duration * FPS);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', path.join(d, 'picture.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(r => ff.on('close', r));
  for (let f = 0; f < N; f++) { if (!ff.stdin.write(await grab(f / FPS))) await new Promise(r => ff.stdin.once('drain', r)); if (f % 150 === 0) console.log(`frame ${f}/${N}`); }
  ff.stdin.end(); if (await done) die('ffmpeg could not write picture.mp4');
  console.log('picture.mp4 ready; now run mix.mjs');
}
if (page.errors.size) console.error('page errors:\n' + [...page.errors].join('\n'));
await page.close(); web.close();
process.exit(0);
