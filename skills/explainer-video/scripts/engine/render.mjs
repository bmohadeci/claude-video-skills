// Deterministic HTML -> MP4 renderer.
// The page must expose window.__ready (bool), window.__duration (seconds)
// and window.__seek(t) (may return a promise). Each frame is seeked, then
// captured via CDP and piped into ffmpeg.
//
// usage: node render.mjs <page.html> <out.mp4> [--fps 30] [--from s] [--to s] [--scale 1] [--preview]
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';

const args = process.argv.slice(2);
const [input, output] = args;
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
const fps = Number(opt('fps', 30));
const scale = Number(opt('scale', 1));
const blend = args.includes('--blend');  // render at fps (e.g. 60) and blend pairs to 30 fps motion blur
const W = 1920, H = 1080;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-'));
const CHROME = (() => { const pf = process.env.PROGRAMFILES, pf86 = process.env['PROGRAMFILES(X86)'], la = process.env.LOCALAPPDATA;
  return [process.env.CHROME_PATH, pf && path.join(pf, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
    la && path.join(la, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'), pf && path.join(pf, 'Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p))
    || (console.error('No Chrome or Edge found: install Google Chrome or set CHROME_PATH'), process.exit(1)); })();
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  timeout: 60000, protocolTimeout: 900000,
  args: ['--no-first-run', '--no-default-browser-check', '--disable-gpu', '--run-all-compositor-stages-before-draw',
    `--user-data-dir=${profile}`,'--allow-file-access-from-files', '--disable-web-security', '--hide-scrollbars',
    '--force-color-profile=srgb', '--disable-background-timer-throttling', '--mute-audio',
    '--disable-renderer-backgrounding', '--font-render-hinting=none'],
  defaultViewport: { width: W, height: H, deviceScaleFactor: scale },
});
const page = await browser.newPage();
page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
page.on('pageerror', e => console.error('[pageerror]', e.message));
await page.goto(pathToFileURL(path.resolve(input)).href, { waitUntil: 'networkidle0', timeout: 120000 });
await page.waitForFunction('window.__ready === true', { timeout: 120000 });
const duration = await page.evaluate('window.__duration');
const meta = await page.evaluate('({ duration: window.__duration, cues: window.__cues, sfx: window.__sfx })');
fs.writeFileSync(output.replace(/\.mp4$/, '') + '.json', JSON.stringify(meta));
const from = Number(opt('from', 0));
const to = Math.min(Number(opt('to', duration)), duration);
const frames = Math.round((to - from) * fps);
console.log(`${path.basename(input)}: ${duration.toFixed(2)}s total, rendering ${from}-${to}s = ${frames} frames`);

const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
  '-vf', (blend ? `tmix=frames=2:weights='1 1',fps=${fps / 2},` : '') + `scale=${W}:${H}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
  '-r', String(blend ? fps / 2 : fps), '-movflags', '+faststart', output], { stdio: ['pipe', 'inherit', 'inherit'] });
ff.on('close', c => { if (c) { console.error('ffmpeg exited', c); process.exit(1); } });
const t0 = Date.now();
for (let i = 0; i < frames; i++) {
  const t = from + i / fps;
  await page.evaluate(async t => { const r = window.__seek(t); if (r instanceof Promise) await r; }, t);
  const buf = await page.screenshot({ type: 'jpeg', quality: 93, optimizeForSpeed: true });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % (fps * 10) === 0) console.log(`  ${(t).toFixed(1)}s  (${((Date.now() - t0) / 1000).toFixed(0)}s elapsed)`);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await browser.close();
fs.rmSync(profile, { recursive: true, force: true });
console.log(`done ${output} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
