// Render still frames for QA, plus a contact sheet.
// usage: node snap.mjs <page.html> <outdir> [--every 2] [--at 1.5,3,7.2] [--sheet]
// Prints the chapter duration and cue timings.
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const [input, outdir] = args;
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
fs.mkdirSync(outdir, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-'));
const CHROME = (() => { const pf = process.env.PROGRAMFILES, pf86 = process.env['PROGRAMFILES(X86)'], la = process.env.LOCALAPPDATA;
  return [process.env.CHROME_PATH, pf && path.join(pf, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
    la && path.join(la, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'), pf && path.join(pf, 'Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p))
    || (console.error('No Chrome or Edge found: install Google Chrome or set CHROME_PATH'), process.exit(1)); })();
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: true, timeout: 60000, protocolTimeout: 900000,
  args: ['--no-first-run', '--disable-gpu', '--run-all-compositor-stages-before-draw', `--user-data-dir=${profile}`, '--allow-file-access-from-files', '--disable-web-security', '--hide-scrollbars', '--force-color-profile=srgb', '--mute-audio'],
  defaultViewport: { width: 1920, height: 1080 },
});
const page = await browser.newPage();
page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
page.on('pageerror', e => console.error('[pageerror]', e.message));
await page.goto(pathToFileURL(path.resolve(input)).href, { waitUntil: 'networkidle0', timeout: 120000 });
await page.waitForFunction('window.__ready === true', { timeout: 120000 });
const duration = await page.evaluate('window.__duration');
const cues = await page.evaluate('window.__cues.map(c => [c.id, +c.start.toFixed(2), +c.end.toFixed(2)])');
console.log('duration', duration.toFixed(2));
console.log('cues', JSON.stringify(cues));
let times = opt('at') ? opt('at').split(',').map(Number) : [];
if (!times.length) { const ev = Number(opt('every', 2)); for (let t = 0.5; t < duration; t += ev) times.push(+t.toFixed(2)); }
times.sort((a, b) => a - b);
const files = [];
for (const t of times) {
  await page.evaluate(async t => { const r = window.__seek(t); if (r instanceof Promise) await r; }, t);
  const f = path.join(outdir, `t${String(t.toFixed(1)).padStart(6, '0')}.jpg`);
  await page.screenshot({ path: f, type: 'jpeg', quality: 80 });
  files.push(f);
}
await browser.close();
fs.rmSync(profile, { recursive: true, force: true });
if (args.includes('--sheet') && files.length) {
  const cols = 4; const list = path.join(outdir, 'list.txt');
  // build sheet with ffmpeg: scale each to 480x270 and tile
  const rows = Math.ceil(files.length / cols);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-pattern_type', 'glob', '-i', path.join(outdir, 't*.jpg'), '-vf', `scale=480:270,tile=${cols}x${rows}`, '-frames:v', '1', path.join(outdir, 'sheet.jpg')]);
  console.log('sheet', path.join(outdir, 'sheet.jpg'));
}
console.log('frames', files.length);
