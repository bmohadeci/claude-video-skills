// node render.mjs <film folder> stills 0,1.5,3 [samples]     -> stills/ and stills/sheet.jpg
// node render.mjs <film folder> video [samples] [from] [to]  -> picture.mp4 (silent, 30 fps). 24 samples = final, 8 = draft
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENGINE = path.join(HERE, 'engine'), WIN = process.platform === 'win32';
const [dir, mode, a, b, c] = process.argv.slice(2);
if (!dir || !['stills', 'video'].includes(mode)) { console.error('usage: render.mjs <film folder> stills t1,t2 [samples] | video [samples] [from] [to]'); process.exit(1); }
if (!fs.existsSync(path.join(ENGINE, 'node_modules'))) { console.error('run first: node setup.mjs'); process.exit(1); }
const puppeteer = (m => m.default || m)(createRequire(path.join(ENGINE, 'package.json'))('puppeteer-core'));
const DIR = path.resolve(dir);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname), [root, rel] = u.startsWith('/engine/') ? [ENGINE, u.slice(8)] : [DIR, u.slice(1)];
  const p = path.join(root, rel);
  if (rel === 'words.json' && !fs.existsSync(p)) { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end('null'); }      // words.json is optional
  if (!p.startsWith(root + path.sep) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const pf = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
const chrome = [process.env.CHROME_PATH, ...pf.map(p => path.join(p, 'Google/Chrome/Application/chrome.exe')), ...pf.map(p => path.join(p, 'Microsoft/Edge/Application/msedge.exe')),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));
if (!chrome) { console.error('Chrome or Edge not found; set CHROME_PATH'); process.exit(1); }
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, protocolTimeout: 180000, args: [...(WIN ? ['--use-angle=d3d11'] : []), '--ignore-gpu-blocklist', '--force-color-profile=srgb', '--force_high_performance_gpu'] });
try {
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error') console.error('PAGE', m.text().slice(0, 700)); });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`, { waitUntil: 'load' });
  await page.waitForFunction('window.isReady === true', { timeout: 90000, polling: 250 });
  console.log('GPU:', await page.evaluate('window.GPU'));
  const grab = async (t, n) => Buffer.from(await page.evaluate((t, n) => window.renderFrame(t, n), t, n), 'base64');
  if (mode === 'stills') {
    const out = path.join(DIR, 'stills'); fs.mkdirSync(out, { recursive: true });
    const times = a.split(',').map(Number);
    for (const [i, t] of times.entries()) fs.writeFileSync(path.join(out, `s${String(i).padStart(2, '0')}.jpg`), await grab(t, +(b || 16)));
    const cols = Math.min(6, times.length), rows = Math.ceil(times.length / cols);
    spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(out, 's%02d.jpg'), '-frames:v', '1', '-vf', `trim=end_frame=${times.length},scale=270:480,tile=${cols}x${rows}:padding=4:color=white`, path.join(out, 'sheet.jpg')], { stdio: 'inherit' });
    console.log(`${times.length} stills in ${out}`);
  } else {
    const n = +(a || 24), dur = await page.evaluate('window.DURATION'), f0 = Math.round(+(b || 0) * 30), f1 = Math.round(Math.min(+(c || dur), dur) * 30), t0 = Date.now();
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(DIR, 'picture.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = f0; f < f1; f++) {
      if (!ff.stdin.write(await grab(f / 30, n))) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 30 === 0) console.log(`frame ${f}/${f1} ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log(`picture.mp4: ${f1 - f0} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
} finally { await browser.close(); server.close(); }
