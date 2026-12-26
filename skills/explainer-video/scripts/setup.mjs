// One-time (and repeatable) setup for the explainer-video skill. Windows first; macOS and Linux work too.
//   node setup.mjs           install or update the engine, then run a self-test (first run downloads ~350 MB)
//   node setup.mjs --check   fast check only; prints what is missing
// Installs to ~/.explainer-video (engine, libraries, voice model, music). Nothing heavy goes to a synced cloud folder.
// Node, ffmpeg, yt-dlp and Chrome are not installed here: missing ones are printed with their winget (or brew) command for a person to approve.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOME = path.join(os.homedir(), '.explainer-video'), ENGINE = path.join(HOME, 'engine');
const WIN = process.platform === 'win32', CHECK = process.argv.includes('--check');
const run = (c, a, o = {}) => spawnSync(c, a, { encoding: 'utf8', ...o });
const INSTALL = { node: ['OpenJS.NodeJS.LTS', 'node'], ffmpeg: ['Gyan.FFmpeg', 'ffmpeg'], ffprobe: ['Gyan.FFmpeg', 'ffmpeg'], 'yt-dlp': ['yt-dlp.yt-dlp', 'yt-dlp'] };
let ok = true;
for (const t of ['ffmpeg', 'ffprobe', 'yt-dlp']) if (run(t, ['-version']).error) { ok = false; console.log(`missing: ${t} (${WIN ? 'winget install ' + INSTALL[t][0] : 'brew install ' + INSTALL[t][1]})`); }
const pf = process.env.PROGRAMFILES, pf86 = process.env['PROGRAMFILES(X86)'], la = process.env.LOCALAPPDATA;
const chrome = [process.env.CHROME_PATH, pf && path.join(pf, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
  la && path.join(la, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(p => p && fs.existsSync(p));
if (!chrome) { ok = false; console.log(`missing: Google Chrome (${WIN ? 'winget install Google.Chrome' : 'brew install --cask google-chrome'})`); }

if (CHECK) {
  const libs = ['kokoro-js', 'puppeteer-core'].every(m => fs.existsSync(path.join(ENGINE, 'node_modules', m)));
  if (!libs) { ok = false; console.log('missing: engine libraries (run node setup.mjs)'); }
  const a = path.join(SKILL, 'scripts/engine/engine.js'), b = path.join(ENGINE, 'engine.js');
  if (fs.existsSync(b) && fs.readFileSync(a, 'utf8') !== fs.readFileSync(b, 'utf8')) { ok = false; console.log('outdated: engine (run node setup.mjs to update)'); }
  console.log(ok ? 'explainer-video: ready' : 'explainer-video: setup needed');
  process.exit(ok ? 0 : 1);
}
if (!ok) { console.log('Install the missing tools above first (they need your yes), then run this again.'); process.exit(1); }

fs.mkdirSync(path.join(HOME, 'music'), { recursive: true });
fs.cpSync(path.join(SKILL, 'scripts/engine'), ENGINE, { recursive: true, filter: s => !s.includes('node_modules') });
const r = spawnSync('npm install --no-audit --no-fund --loglevel=error', { cwd: ENGINE, stdio: 'inherit', shell: true });
if (r.status !== 0) { console.log('npm install failed'); process.exit(1); }
fs.cpSync(path.join(SKILL, 'assets/music'), path.join(HOME, 'music'), { recursive: true });

console.log('self-test (first run downloads the voice model, a few minutes)...');
const t = spawnSync(process.execPath, [path.join(ENGINE, 'selftest.mjs')], { stdio: 'inherit' });
console.log(t.status === 0 ? `explainer-video: ready. Projects are created in ${path.join(os.homedir(), 'Explainer Videos')}` : 'explainer-video: self-test failed, see the messages above');
process.exit(t.status ?? 1);
