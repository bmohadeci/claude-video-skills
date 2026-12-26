// usage: node render.mjs stills 1.2,3.5,...  |  node render.mjs layout [step]  |  node render.mjs video [out.mp4] [from] [to] [--final]
// video renders a 720p draft by default (faster, for review rounds); add --final only when the cut is signed off and 1080p is asked for.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const BUILD = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(BUILD, '..');
const OUT = path.join(ROOT, 'out');
const FPS = 30;
const FINAL = process.argv.includes('--final');
const ARGV = process.argv.filter(a => !a.startsWith('--'));
const TYPES = { '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const port = server.address().port;

const CHROME = (() => { const pf = process.env.PROGRAMFILES, pf86 = process.env['PROGRAMFILES(X86)'], la = process.env.LOCALAPPDATA;
  return [process.env.CHROME_PATH, pf && path.join(pf, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
    la && path.join(la, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'), pf && path.join(pf, 'Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p))
    || (console.error('No Chrome or Edge found: install Google Chrome or set CHROME_PATH'), process.exit(1)); })();
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true, args: ['--force-color-profile=srgb', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : process.platform === 'win32' ? ['--use-angle=d3d11'] : []), '--enable-gpu-rasterization', '--ignore-gpu-blocklist']
});
const page = await browser.newPage();
await page.setViewport({ width: 1000, height: 600 });
page.on('response', r => { if (r.status() >= 400) console.error('HTTP', r.status(), r.url()); });
page.on('pageerror', e => console.error('PAGE ERROR', e.message));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('CONSOLE', m.text()); });
await page.goto(`http://127.0.0.1:${port}/${path.basename(BUILD)}/video.html`, { waitUntil: 'networkidle0' });
await page.evaluate(() => window.ready);

const grab = (t, fmt, scale = 1) => page.evaluate(async (t, fmt, scale) => {
  await renderAt(t); const c = document.getElementById('c');
  if (scale === 1) return c.toDataURL(fmt, 0.93).split(',')[1];
  const o = window.__oc || (window.__oc = document.createElement('canvas'));
  o.width = Math.round(c.width * scale); o.height = Math.round(c.height * scale);
  const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height);
  return o.toDataURL(fmt, 0.9).split(',')[1];
}, t, fmt, scale);

const TLD = await page.evaluate(() => window.TIMELINE);
fs.writeFileSync(path.join(BUILD, 'timeline.json'), JSON.stringify(TLD, null, 1));
const cues = { duration: TLD.duration };
const mode = ARGV[2];
if (mode === 'timeline') { console.log('timeline written', TLD.duration, 's,', TLD.shots.length, 'shots,', TLD.fx.length, 'fx'); }
else if (mode === 'layout') {
  // samples every 0.2 s and reports text that crosses the edge of the card under it, sits on an icon or logo, or sits on a photo
  const step = Number(ARGV[3] || 0.2), seen = new Map(), area = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const inside = (a, b, tol = 3) => a.x >= b.x - tol && a.y >= b.y - tol && a.x + a.w <= b.x + b.w + tol && a.y + a.h <= b.y + b.h + tol;
  for (let t = 0; t < TLD.duration; t += step) {
    const L = await page.evaluate(async t => { LAYOUT = []; await renderAt(t); const r = LAYOUT; LAYOUT = null; return r; }, t);
    const shot = TLD.shots.find(s => t >= s.start && t < s.end)?.id || '?';
    L.forEach((e, i) => {
      if (e.kind !== 'text' || e.w < 4) return;
      const under = L.slice(0, i).filter(c => c.kind === 'card' && area(e, c) > 0).pop();
      if (under && !inside(e, under) && !inside(under, e)) note('crosses the edge of its card', e);
      L.filter(c => c.kind === 'icon' && Math.min(e.x + e.w, c.x + c.w) - Math.max(e.x, c.x) > 4 && Math.min(e.y + e.h, c.y + c.h) - Math.max(e.y, c.y) > 4).forEach(c => note(`overlaps ${c.s || 'an icon'}`, e));
      const photo = L.slice(0, i).filter(c => c.kind === 'photo' && area(e, c) > 0.2 * e.w * e.h).pop();
      if (photo && !(under && L.indexOf(under) > L.indexOf(photo))) note('sits on a photo (check contrast)', e);
    });
    function note(why, e) { const k = shot + '|' + e.s + '|' + why; if (!seen.has(k)) seen.set(k, { t: +t.toFixed(1), shot, text: e.s, why }); }
  }
  const out = [...seen.values()];
  fs.writeFileSync(path.join(OUT, 'layout_report.json'), JSON.stringify(out, null, 1));
  out.forEach(r => console.log(`${String(Math.floor(r.t / 60))}:${(r.t % 60).toFixed(1).padStart(4, '0')}  ${r.shot.padEnd(12)} "${r.text}" ${r.why}`));
  console.log(out.length ? `${out.length} layout issue(s); report in out/layout_report.json` : 'layout: no issues');
}
else if (mode === 'stills') {
  const dir = path.join(OUT, 'stills'); fs.mkdirSync(dir, { recursive: true });
  for (const t of ARGV[3].split(',').map(Number)) {
    fs.writeFileSync(path.join(dir, `t${t.toFixed(2).padStart(6, '0')}.jpg`), Buffer.from(await grab(t, 'image/jpeg'), 'base64'));
  }
} else {
  const file = ARGV[3] || path.join(OUT, FINAL ? 'video_noaudio.mp4' : 'draft_noaudio.mp4');
  const from = Number(ARGV[4] || 0), to = Number(ARGV[5] || cues.duration);
  const scale = FINAL ? 1 : 2 / 3, crf = FINAL ? '17' : '20';
  console.log(FINAL ? 'final render: 1080p' : 'draft render: 720p (add --final for 1080p)');
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', FINAL ? 'medium' : 'veryfast', '-crf', crf, '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round((to - from) * FPS), t0 = Date.now();
  for (let f = 0; f < N; f++) {
    const buf = Buffer.from(await grab(from + f / FPS, 'image/jpeg', scale), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`frame ${f}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log('wrote', file);
}
await browser.close();
server.close();
