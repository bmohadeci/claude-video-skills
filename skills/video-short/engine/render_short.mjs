// usage: node build/render_short.mjs <slug> stills 1.2,3.5,...   |   node build/render_short.mjs <slug> layout   |   node build/render_short.mjs <slug> video [--draft] [--thumbs]
// Renders shorts/<slug>/page.html frame by frame in headless Chrome. video: 1080x1920 by default, --draft = 720x1280 (faster render, same tokens).
// --thumbs also renders the thumbnails (thumbs_short.mjs); it stops first if thumbs.html is still the blank template.
// Also writes shorts/<slug>/timeline.json (duration, sound cues, scenes) for mix_short.py.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const puppeteer = createRequire(path.join(HERE, 'package.json'))('puppeteer-core');
const FPS = 30, FINAL = !process.argv.includes('--draft'), THUMBS = process.argv.includes('--thumbs');
const [slug, mode, arg] = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!slug || !mode) { console.error('usage: render_short.mjs <slug> stills t1,t2 | layout | video [--draft] [--thumbs]'); process.exit(1); }
if (mode === 'video' && THUMBS) {
  const th = path.join(ROOT, 'shorts', slug, 'thumbs.html');
  const thSrc = fs.existsSync(th) ? fs.readFileSync(th, 'utf8') : '';
  // placeholders only matter while the default layouts are in use (OPTIONS = [...]); a page using OPTIONS_DARK or its own set may keep the unused COPY block
  if (!thSrc || (/const OPTIONS = \[/.test(thSrc) && /'LINE ONE'|'QUESTION LINE'/.test(thSrc)) || (/const OPTIONS = OPTIONS_DARK/.test(thSrc) && /l1: ''/.test(thSrc.split('const DARKCOPY')[1]?.split('};')[0] || ''))) {
    console.error(`thumbnails come with the draft: fill shorts/${slug}/thumbs.html (SRC pictures + COPY words, or DARK + DARKCOPY for the dark covers) before rendering the video`); process.exit(1);
  }
}
const TYPES = { '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.js': 'text/javascript', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));

const CHROME = (() => { const pf = process.env.PROGRAMFILES, pf86 = process.env['PROGRAMFILES(X86)'], la = process.env.LOCALAPPDATA;
  return [process.env.CHROME_PATH, pf && path.join(pf, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
    la && path.join(la, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'), pf && path.join(pf, 'Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p))
    || (console.error('No Chrome or Edge found: install Google Chrome or set CHROME_PATH'), process.exit(1)); })();
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--force-color-profile=srgb'] });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
page.on('response', r => { if (r.status() >= 400) console.error('HTTP', r.status(), r.url()); });
page.on('pageerror', e => console.error('PAGE ERROR', e.message));
page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
const dir = path.join(ROOT, 'shorts', slug);
await page.goto(`http://127.0.0.1:${server.address().port}/shorts/${slug}/page.html`, { waitUntil: 'networkidle0' });
await page.evaluate(() => window.ready);
const TL = await page.evaluate(() => window.TIMELINE), dur = TL.duration;
fs.writeFileSync(path.join(dir, 'timeline.json'), JSON.stringify(TL, null, 1));

const grab = (t, scale) => page.evaluate(async (t, scale) => {
  await renderAt(t); const c = document.getElementById('c');
  if (scale === 1) return c.toDataURL('image/jpeg', 0.92).split(',')[1];
  const o = window.__oc || (window.__oc = document.createElement('canvas'));
  o.width = Math.round(c.width * scale); o.height = Math.round(c.height * scale);
  const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height);
  return o.toDataURL('image/jpeg', 0.9).split(',')[1];
}, t, scale);

if (mode === 'layout') {
  // every 0.2 s: text crossing the edge of the box under it, text on the corner logo or an icon, text outside the safe area
  const seen = new Map(), ov = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 4 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 4;
  const inside = (a, b, tol = 3) => a.x >= b.x - tol && a.y >= b.y - tol && a.x + a.w <= b.x + b.w + tol && a.y + a.h <= b.y + b.h + tol;
  for (let t = 0; t < dur; t += 0.2) {
    const L = await page.evaluate(async t => { LAYOUT = []; await renderAt(t); const r = LAYOUT; LAYOUT = null; return r; }, t);
    const note = (why, e) => { const k = e.s + '|' + why; if (!seen.has(k)) seen.set(k, { t: +t.toFixed(1), text: e.s, why }); };
    L.forEach((e, i) => {
      if (e.kind !== 'text' || e.w < 4) return;
      const under = L.slice(0, i).filter(c => c.kind === 'card' && ov(e, c)).pop();
      if (under && !inside(e, under) && !inside(under, e)) note('crosses the edge of its box', e);
      L.filter(c => c.kind === 'icon' && ov(e, c)).forEach(c => note(`overlaps ${c.s || 'an icon'}`, e));
      if (e.y < 300 - 10 || e.y + e.h > 1920 - 520 + 10 || e.x < 40 - 10 || e.x + e.w > 1040 + 10) note('outside the safe area (top 300, bottom 520, sides 40 px)', e);
    });
  }
  const out = [...seen.values()]; fs.writeFileSync(path.join(dir, 'layout_report.json'), JSON.stringify(out, null, 1));
  out.forEach(r => console.log(`${r.t.toFixed(1).padStart(5)} s  "${r.text}" ${r.why}`));
  console.log(out.length ? `${out.length} layout issue(s); report in shorts/${slug}/layout_report.json` : 'layout: no issues');
} else if (mode === 'stills') {
  fs.mkdirSync(path.join(dir, 'stills'), { recursive: true });
  const times = [...new Set(arg.split(',').map(Number))].sort((a, b) => a - b), shots = times.map(t => `t${t.toFixed(2).padStart(5, '0')}.jpg`);
  for (const [i, f] of shots.entries()) fs.writeFileSync(path.join(dir, 'stills', f), Buffer.from(await grab(times[i], 0.5), 'base64'));
  // contact sheets, 12 stills each, so a review looks at one picture instead of many
  const list = path.join(dir, 'stills', 'sheet-list.txt');
  for (const old of fs.readdirSync(path.join(dir, 'stills')).filter(f => /^sheet-\d+\.jpg$/.test(f))) fs.unlinkSync(path.join(dir, 'stills', old));
  fs.writeFileSync(list, shots.map(f => `file '${path.join(dir, 'stills', f).replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n') + '\n');
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-vf', 'scale=270:480,tile=6x2:padding=6:color=white', path.join(dir, 'stills', 'sheet-%d.jpg')], { stdio: 'inherit' });
  fs.unlinkSync(list);
  console.log('stills in', path.join(dir, 'stills'));
  console.log('contact sheets stills/sheet-N.jpg, left to right, top to bottom, 12 per sheet:', shots.map(f => f.slice(1, -4)).join(' '));
} else {
  const file = path.join(dir, FINAL ? 'video_noaudio_1080.mp4' : 'video_noaudio.mp4');
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', FINAL ? 'medium' : 'veryfast', '-crf', FINAL ? '17' : '20', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(dur * FPS), t0 = Date.now();
  for (let f = 0; f < N; f++) {
    const buf = Buffer.from(await grab(f / FPS, FINAL ? 1 : 2 / 3), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`${slug} frame ${f}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('wrote', file, `(${dur.toFixed(1)} s)`);
}
await browser.close(); server.close();
if (mode === 'video' && THUMBS) {
  const r = spawnSync(process.execPath, [path.join(HERE, 'thumbs_short.mjs'), slug], { stdio: 'inherit' });
  if (r.status !== 0) { console.error('thumbnail render failed: fix it before handing over the draft'); process.exit(1); }
}
