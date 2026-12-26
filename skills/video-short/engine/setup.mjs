// One-time setup for the video skills (Windows first; macOS and Linux work too). Claude runs it; the person only says yes.
//   node setup.mjs --check   reports what is missing, installs nothing
//   node setup.mjs           creates the Python environment (~/.venv/video-skills) with numpy, scipy, soundfile, pillow
// Node, ffmpeg, Google Chrome and Python are not installed here: the script prints the winget (or brew) command and a person approves it.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const WIN = process.platform === 'win32', MAC = process.platform === 'darwin';
const VENV = process.env.VIDEO_VENV || path.join(os.homedir(), '.venv', 'video-skills');
const VPY = path.join(VENV, WIN ? 'Scripts/python.exe' : 'bin/python3');
const CHECK = process.argv.includes('--check');
let missing = 0;
const ok = s => console.log('  ok       ' + s), miss = s => { console.log('  MISSING  ' + s); missing = 1; };
const run = (cmd, args, o = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...o });
const how = (win, mac) => WIN ? win : MAC ? mac : '';

function chromePath() {
  const pf = process.env.PROGRAMFILES, pf86 = process.env['PROGRAMFILES(X86)'], la = process.env.LOCALAPPDATA;
  return [process.env.CHROME_PATH,
    pf && path.join(pf, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
    la && path.join(la, 'Google/Chrome/Application/chrome.exe'),
    pf86 && path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'), pf && path.join(pf, 'Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));
}

console.log('Video skills tools:');
const nv = +process.versions.node.split('.')[0];
nv >= 18 ? ok('node ' + process.version) : miss('node 18+ (' + how('winget install OpenJS.NodeJS.LTS', 'brew install node') + ')');
run('ffmpeg', ['-version']).status === 0 ? ok('ffmpeg') : miss('ffmpeg (' + how('winget install Gyan.FFmpeg', 'brew install ffmpeg') + ')');
run('ffprobe', ['-version']).status === 0 ? ok('ffprobe') : miss('ffprobe (comes with ffmpeg)');
const ch = chromePath(); ch ? ok('browser for rendering: ' + ch) : miss('Google Chrome (' + how('winget install Google.Chrome', 'brew install --cask google-chrome') + ', or set CHROME_PATH)');
const sysPy = ['python', 'python3', 'py'].find(p => run(p, ['-c', 'import sys; assert sys.version_info >= (3, 9)']).status === 0);
sysPy ? ok('python (' + run(sysPy, ['-V']).stdout.trim() + ')') : miss('python 3.9+ (' + how('winget install Python.Python.3.13', 'brew install python') + ')');
let needVenv = false;
if (fs.existsSync(VPY) && run(VPY, ['-c', 'import numpy, scipy, soundfile, PIL']).status === 0) ok('python environment ' + VENV);
else { miss('python environment ' + VENV + ' (this script creates it)'); needVenv = true; }
const keyFile = process.env.ELEVENLABS_ENV || path.join(os.homedir(), '.config', 'claude-secrets', '.env');
console.log('  note     the voice comes from the ElevenLabs MCP connector (Claude checks it is connected); an API key is only the fallback');
const hasKey = process.env.ELEVENLABS_API_KEY || (fs.existsSync(keyFile) && /^elevenlabs/im.test(fs.readFileSync(keyFile, 'utf8')));
hasKey ? ok('ElevenLabs API key found (fallback)') : console.log('  none     ElevenLabs API key (fine while the MCP works)');
const prof = path.join(os.homedir(), '.claude', 'video-profiles');
const profs = fs.existsSync(prof) ? fs.readdirSync(prof).filter(d => !d.startsWith('_') && fs.existsSync(path.join(prof, d, 'brand.json'))) : [];
profs.length ? ok('page profiles: ' + profs.join(', ')) : console.log('  none     page profiles yet (the video-profile skill makes one)');

if (CHECK) { console.log(missing ? 'Something is missing: run "node setup.mjs" for the Python part; the install commands above need a person\'s yes.' : 'Everything is in place.'); process.exit(0); }
if (needVenv) {
  if (!sysPy) { console.log('Install Python first (command above), then run this again.'); process.exit(1); }
  console.log('Creating ' + VENV + ' ...');
  const PKGS = ['numpy', 'scipy', 'soundfile', 'pillow'];
  // uv (if installed) is faster and avoids ensurepip failures seen on some Windows Python builds.
  if (run('uv', ['--version']).status === 0) {
    fs.rmSync(VENV, { recursive: true, force: true });
    if (run('uv', ['venv', '--python', run(sysPy, ['-c', 'import sys; print(sys.executable)']).stdout.trim(), VENV], { stdio: 'inherit' }).status !== 0) process.exit(1);
    if (run('uv', ['pip', 'install', '--python', VPY, ...PKGS], { stdio: 'inherit' }).status !== 0) process.exit(1);
  } else {
    if (run(sysPy, ['-m', 'venv', VENV], { stdio: 'inherit' }).status !== 0) process.exit(1);
    if (run(VPY, ['-m', 'pip', 'install', '--quiet', '--upgrade', 'pip', ...PKGS], { stdio: 'inherit' }).status !== 0) process.exit(1);
  }
  console.log('  done');
}
