// Shared pieces: paths, ffmpeg, a small static server and a headless browser driven over the DevTools protocol. No npm packages. Works on Windows and Mac.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const FPS = 30;
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));
export const writeJson = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 1)); };
export const die = m => { console.error(m); process.exit(1); };
export const reelDir = slug => {
  if (!slug || !/^[\w-]+$/.test(slug)) die('give the reel slug (letters, numbers and dashes)');
  const d = path.join(ROOT, 'shorts', slug);
  return fs.existsSync(d) ? d : die(`no reel folder shorts/${slug}: run new.mjs first`);
};

export function ffmpeg(args, opts = {}) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...args], { maxBuffer: 2 ** 30, ...opts });
  if (r.error) die('ffmpeg not found: run engine/check.mjs');
  if (r.status !== 0) die('ffmpeg failed:\n' + String(r.stderr).slice(-1500));
  return r;
}

export function findBrowser() {
  const env = process.env, win = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean);
  return [
    env.CHROME,
    ...win.map(d => path.join(d, 'Google', 'Chrome', 'Application', 'chrome.exe')),
    ...win.map(d => path.join(d, 'Microsoft', 'Edge', 'Application', 'msedge.exe')),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium',
  ].find(p => p && fs.existsSync(p));
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
export async function serve() {
  const server = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(ROOT + path.sep) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  }).listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

// Every run gets one throwaway folder: Chrome's profile, and in it Chrome's own temp files (extension installs leave ~15 MB scoped_dir folders there).
// Mac: /tmp, because Chrome's socket path must stay under 104 characters.
// Don't use --disable-extensions here: it made screenshots much slower on Windows (Dec 2026).
const TMP = process.platform === 'darwin' ? '/tmp' : os.tmpdir();
const dropDir = (d, maxRetries) => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries, retryDelay: 250 }); } catch { /* still held: a later run's sweep takes it */ } };
// folders left by runs that were killed outright: ours by name, and untouched for a day
function sweepOldProfiles() {
  const old = Date.now() - 864e5;
  for (const n of fs.readdirSync(TMP)) {
    if (!/^layover-\w{6}$/.test(n)) continue;
    try { const s = fs.lstatSync(path.join(TMP, n)); if (s.isDirectory() && s.mtimeMs < old) dropDir(path.join(TMP, n), 0); } catch { /* gone already */ }
  }
}

export async function openPage(width, height) {
  const exe = findBrowser() || die('No Chrome or Edge found: install Chrome, or set CHROME to its full path');
  sweepOldProfiles();
  const profile = fs.mkdtempSync(path.join(TMP, 'layover-')), temp = path.join(profile, 't');
  fs.mkdirSync(temp);
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, `--window-size=${width},${height}`,
    '--hide-scrollbars', '--force-device-scale-factor=1', '--force-color-profile=srgb', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore', env: { ...process.env, TEMP: temp, TMP: temp, TMPDIR: temp } });
  // a crash, die() or Ctrl+C must not leave Chrome or its folder behind
  const cleanup = () => { proc.kill(); dropDir(profile, 8); };
  const stop = () => process.exit(130), SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'];
  process.once('exit', cleanup); for (const s of SIGNALS) process.once(s, stop);
  const portFile = path.join(profile, 'DevToolsActivePort');
  let target;
  for (let i = 0; i < 100 && !target; i++) {
    await sleep(150);
    try {
      const port = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim();
      target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
    } catch { /* browser still starting */ }
  }
  if (!target) { proc.kill(); die('the browser did not start'); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0; const waiting = new Map(), errors = new Set();
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id) { const w = waiting.get(d.id); waiting.delete(d.id); d.error ? w.no(new Error(d.error.message)) : w.ok(d.result); }
    else if (d.method === 'Runtime.exceptionThrown') errors.add(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    else if (d.method === 'Network.responseReceived' && d.params.response.status >= 400 && !d.params.response.url.endsWith('favicon.ico')) errors.add(`HTTP ${d.params.response.status} ${d.params.response.url}`);
  };
  const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
  const run = async expression => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  return {
    run, errors,
    async goto(url, readyWhen) {
      errors.clear(); await send('Page.navigate', { url });
      for (let i = 0; i < 200; i++) { await sleep(100); try { if (await run(`location.href !== 'about:blank' && document.readyState === 'complete' && !!(${readyWhen})`)) { await run('document.fonts.ready.then(() => true)'); return; } } catch { /* navigating */ } }
      throw new Error(`page never became ready: ${url}\n${[...errors].join('\n')}`);
    },
    async shot(quality = 95) { return Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality })).data, 'base64'); },
    async close() {
      const gone = new Promise(r => proc.once('exit', r));
      send('Browser.close').catch(() => {}); await Promise.race([gone, sleep(4000)]); cleanup();
      process.removeListener('exit', cleanup); for (const s of SIGNALS) process.removeListener(s, stop);
    },
  };
}
