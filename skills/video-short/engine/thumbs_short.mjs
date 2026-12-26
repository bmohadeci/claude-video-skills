// usage: node build/thumbs_short.mjs <slug>
// Renders every option in shorts/<slug>/thumbs.html to shorts/<slug>/thumbs/thumb-<id>.png (1080x1920),
// plus thumbs/shelf.jpg: all options side by side at Shorts-shelf size (~200 px wide) to check they read small.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..');
const puppeteer = createRequire(path.join(HERE, 'package.json'))('puppeteer-core');
const slug = process.argv[2];
if (!slug) { console.error('usage: thumbs_short.mjs <slug>'); process.exit(1); }
const TYPES = { '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const CHROME = (() => { const pf = process.env.PROGRAMFILES, pf86 = process.env['PROGRAMFILES(X86)'], la = process.env.LOCALAPPDATA;
  return [process.env.CHROME_PATH, pf && path.join(pf, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
    la && path.join(la, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'), pf && path.join(pf, 'Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p))
    || (console.error('No Chrome or Edge found: install Google Chrome or set CHROME_PATH'), process.exit(1)); })();
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--force-color-profile=srgb'] });
const page = await browser.newPage(); await page.setViewport({ width: 1080, height: 1920 });
page.on('pageerror', e => console.error('PAGE ERROR', e.message));
page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) console.error('HTTP', r.status(), r.url()); });
page.on('console', m => { if (m.text().startsWith('missing')) console.log(m.text()); });
await page.goto(`http://127.0.0.1:${server.address().port}/shorts/${slug}/thumbs.html`, { waitUntil: 'networkidle0' });
await page.evaluate(() => window.ready);
const ids = await page.evaluate(() => OPTIONS.map(o => o.id));
const out = path.join(ROOT, 'shorts', slug, 'thumbs'); fs.mkdirSync(out, { recursive: true });
const files = [];
for (let i = 0; i < ids.length; i++) {
  const data = await page.evaluate(async i => { await drawOption(i); return document.getElementById('c').toDataURL('image/png'); }, i);
  const f = path.join(out, `thumb-${ids[i]}.png`); fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64')); files.push(f); console.log('wrote', path.relative(ROOT, f));
}
await browser.close(); server.close();
const args = ['-v', 'error', '-y']; files.forEach(f => args.push('-i', f));
args.push('-filter_complex', files.map((_, i) => `[${i}]scale=200:-1,pad=216:372:8:8:white[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') + `hstack=inputs=${files.length}`, path.join(out, 'shelf.jpg'));
if (files.length > 1) spawnSync('ffmpeg', args, { stdio: 'inherit' });
console.log('wrote', path.relative(ROOT, path.join(out, 'shelf.jpg')));
