// node engine/shot.mjs <slug> all | s01,s04      captures the shots in shots.json to assets/frames/<prefix>-<id>/ and checks them for jumps
// node engine/shot.mjs <slug> s04 --peek         only first, middle and last frame, to shorts/<slug>/peek/ (quick look while drawing)
// node engine/shot.mjs --gallery                 the parts library as one picture, parts-gallery.jpg
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, FPS, openPage, reelDir, readJson, writeJson, die } from './lib.mjs';

const args = process.argv.slice(2), gallery = args.includes('--gallery'), peek = args.includes('--peek');
const [slug, which] = args.filter(a => !a.startsWith('--'));
const kit = path.join(ROOT, 'kit'), need = createRequire(path.join(kit, 'package.json'));
const viteDir = path.dirname(need.resolve('vite/package.json'));
const { createServer } = await import(pathToFileURL(path.join(viteDir, 'dist', 'node', 'index.js')).href);
// live reload off: a reload in the middle of a capture restarts the scene and leaves a visible jump
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { hmr: false, watch: null, host: '127.0.0.1', port: 5199 } });
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;

function jumps(dir) {
  const W = 135, H = 240, n = W * H;
  const raw = spawnSync('ffmpeg', ['-v', 'error', '-start_number', '1', '-i', path.join(dir, '%04d.jpg'), '-vf', `scale=${W}:${H},format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 2 ** 30 }).stdout;
  const d = [];
  for (let i = n; i + n <= raw.length; i += n) { let s = 0; for (let k = 0; k < n; k++) s += Math.abs(raw[i + k] - raw[i + k - n]); d.push(s / n); }
  const med = [...d].sort((a, b) => a - b)[d.length >> 1];
  return d.flatMap((v, i) => v > Math.max(4 * med, 3) ? [((i + 1) / FPS).toFixed(2)] : []);
}

let failed = 0;
if (gallery) {
  const page = await openPage(1080, 3280);
  await page.goto(`${base}/kit/parts/gallery/index.html?debug`, "typeof __step === 'function'");
  await page.run('__step(1/30)'); fs.writeFileSync(path.join(ROOT, 'parts-gallery.jpg'), await page.shot()); await page.close(); console.log('wrote parts-gallery.jpg');
} else {
  const d = reelDir(slug), plan = readJson(path.join(d, 'shots.json'));
  if (!which) die('say which shots: all, or ids such as s01,s04');
  const list = plan.shots.filter(s => which === 'all' || which.split(',').includes(s.id));
  if (!list.length) die(`no shot called ${which} in shots.json`);
  const page = await openPage(1080, 1920);
  for (const s of list) {
    const dur = s.end - s.start, n = Math.ceil(dur * FPS) + 2, name = `${plan.prefix}-${s.id}`;
    const out = peek ? path.join(d, 'peek') : path.join(ROOT, 'assets', 'frames', name);
    const q = new URLSearchParams({ scene: s.scene, dur: dur.toFixed(3), tag: String(s.tag_t ?? -1), debug: '1' });
    try { await page.goto(`${base}/kit/reels/${plan.reel}/index.html?${q}`, "typeof __step === 'function' && window.__scene"); }
    catch (e) { console.error(`${s.id} ${s.scene}: ${e.message}`); failed++; continue; }
    if (!peek) fs.rmSync(out, { recursive: true, force: true });
    fs.mkdirSync(out, { recursive: true });
    const pick = new Set([0, n >> 1, n - 3]);
    for (let i = 0; i < n; i++) {
      if (i) await page.run(`__step(${1 / FPS})`);
      if (!peek) fs.writeFileSync(path.join(out, `${String(i + 1).padStart(4, '0')}.jpg`), await page.shot());
      else if (pick.has(i)) fs.writeFileSync(path.join(out, `${s.id}-${String(i).padStart(3, '0')}.jpg`), await page.shot(90));
    }
    if (page.errors.size) { console.error(`${s.id} page errors:\n${[...page.errors].join('\n')}`); failed++; }
    if (peek) { console.log(`${s.id} ${s.scene}: peek saved`); continue; }
    const j = jumps(out);
    console.log(`${s.id} ${s.scene}: ${n} frames, ${j.length ? `check these times for a jump: ${j.join(', ')} s (a tag popping in is fine)` : 'smooth'}`);
  }
  await page.close();
  if (!peek) {
    const frames = path.join(ROOT, 'assets', 'frames'), man = {};
    for (const s of plan.shots) { const f = path.join(frames, `${plan.prefix}-${s.id}`); if (fs.existsSync(f)) man[`${plan.prefix}-${s.id}`] = fs.readdirSync(f).filter(x => x.endsWith('.jpg')).length; }
    writeJson(path.join(frames, `${plan.prefix}-manifest.json`), man);
  }
}
await server.close();
process.exit(failed ? 1 : 0);
