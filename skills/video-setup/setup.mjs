#!/usr/bin/env node
// Checks this computer for everything the video skills use, and installs only what the person picked.
//   node setup.mjs check            human-readable list
//   node setup.mjs check --json     the same as JSON (Claude reads this)
//   node setup.mjs install <id...>  installs the picked features, one by one
//   node setup.mjs remember --declined <id,...>   saves the choice so the skills don't ask again
// Nothing is installed by "check". Secrets are never read out: only "found" / "not found".
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILLS = path.dirname(HERE);                       // the plugin's skills/ folder
const WIN = process.platform === 'win32', MAC = process.platform === 'darwin';
const HOME = os.homedir();
const DATA = path.join(HOME, '.claude', 'video-skills'); // setup.json + downloaded fonts
const FONTS = process.env.VIDEO_FONTS || path.join(DATA, 'fonts');
const VENV = process.env.VIDEO_VENV || path.join(HOME, '.venv', 'video-skills');
const VPY = path.join(VENV, WIN ? 'Scripts/python.exe' : 'bin/python3');
const SECRETS = process.env.VIDEO_SECRETS_ENV || path.join(HOME, '.config', 'claude-secrets', '.env');
const USER_SKILLS = path.join(HOME, '.claude', 'skills');
const KIT = path.join(SKILLS, 'video-short', 'inserts', 'kit');
const STYLE_KIT = path.join(path.dirname(SKILLS), 'kit');   // shared by the code-drawn styles

const run = (cmd, args = [], o = {}) => spawnSync(cmd, args, { encoding: 'utf8', shell: false, ...o });
const has = (cmd, args = ['--version']) => { try { return run(cmd, args).status === 0; } catch { return false; } };
const pkg = (win, mac, linux) => WIN ? win : MAC ? mac : linux;
const secretHas = re => { try { return re.test(fs.readFileSync(SECRETS, 'utf8')); } catch { return false; } };

function chromePath() {
  const pf = process.env.PROGRAMFILES, pf86 = process.env['PROGRAMFILES(X86)'], la = process.env.LOCALAPPDATA;
  return [process.env.CHROME_PATH,
    pf && path.join(pf, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
    la && path.join(la, 'Google/Chrome/Application/chrome.exe'),
    pf86 && path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'), pf && path.join(pf, 'Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && fs.existsSync(p));
}
function sysPython() {
  return ['python', 'python3', 'py'].find(p => has(p, ['-c', 'import sys; assert sys.version_info >= (3, 9)']));
}
function blenderPath() {
  if (process.env.BLENDER_PATH && fs.existsSync(process.env.BLENDER_PATH)) return process.env.BLENDER_PATH;
  if (has('blender', ['--version'])) return 'blender';
  const roots = WIN ? [process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, 'Blender Foundation')] : MAC ? ['/Applications'] : [];
  for (const r of roots.filter(Boolean)) {
    if (!fs.existsSync(r)) continue;
    for (const d of fs.readdirSync(r).sort().reverse()) {
      const exe = WIN ? path.join(r, d, 'blender.exe') : path.join(r, d, 'Contents/MacOS/Blender');
      if (/blender/i.test(d) && fs.existsSync(exe)) return exe;
    }
  }
  return null;
}
function blenderVersion(exe) {
  const m = (run(exe, ['--version']).stdout || '').match(/Blender (\d+)\.(\d+)/);
  return m ? [+m[1], +m[2]] : null;
}

// Each feature: id, group (core | optional), what it's for (one short line), how to check, how to install.
// install.kind: "pkg" (system package manager command), "script" (done here), "manual" (the person does it; Claude guides).
function features() {
  const F = [];
  const add = f => F.push(f);
  const nodeOk = +process.versions.node.split('.')[0] >= 18;
  add({ id: 'node', group: 'core', name: 'Node.js 18+', why: 'Runs every video script (scaffold, render, checks).',
    ok: nodeOk, detail: process.version, install: { kind: 'pkg', cmd: pkg('winget install -e --id OpenJS.NodeJS.LTS', 'brew install node', 'sudo apt install nodejs npm') } });
  const ff = has('ffmpeg', ['-version']) && has('ffprobe', ['-version']);
  add({ id: 'ffmpeg', group: 'core', name: 'ffmpeg', why: 'Cuts, joins and encodes the video and sound.',
    ok: ff, install: { kind: 'pkg', cmd: pkg('winget install -e --id Gyan.FFmpeg', 'brew install ffmpeg', 'sudo apt install ffmpeg'), restart: true } });
  const ch = chromePath();
  add({ id: 'browser', group: 'core', name: 'Google Chrome or Microsoft Edge', why: 'Draws every frame of the video (runs hidden in the background).',
    ok: !!ch, detail: ch || '', install: { kind: 'pkg', cmd: pkg('winget install -e --id Google.Chrome', 'brew install --cask google-chrome', 'sudo apt install chromium') } });
  const py = sysPython();
  add({ id: 'python', group: 'core', name: 'Python 3.9+', why: 'Times the captions to the voice and mixes the sound.',
    ok: !!py, detail: py ? (run(py, ['-V']).stdout || run(py, ['-V']).stderr || '').trim() : '', install: { kind: 'pkg', cmd: pkg('winget install -e --id Python.Python.3.13', 'brew install python', 'sudo apt install python3 python3-venv'), restart: true } });
  const envOk = fs.existsSync(VPY) && has(VPY, ['-c', 'import numpy, scipy, soundfile, PIL']);
  add({ id: 'python-env', group: 'core', name: 'Python packages (numpy, scipy, soundfile, pillow)', why: 'Audio and image maths, kept in their own folder so nothing else on the computer changes.',
    ok: envOk, detail: VENV, needs: ['python'], install: { kind: 'script' } });
  const elKey = !!process.env.ELEVENLABS_API_KEY || secretHas(/^\s*eleven_?labs[a-z_]*\s*=\s*\S+/im);
  add({ id: 'voice', group: 'core', name: 'ElevenLabs voice', why: 'Records the narration. Connect the ElevenLabs connector in Claude, or keep an API key in your own secrets file.',
    ok: elKey ? true : null, detail: elKey ? 'API key found' : 'no API key file; Claude checks the connector', install: { kind: 'manual', guide: 'voice' } });

  const clash = fs.existsSync(path.join(FONTS, 'ClashDisplay-700.woff2'));
  add({ id: 'fonts', group: 'optional', name: 'Clash Display headline font', why: 'The default bold title look (free from Fontshare; without it titles fall back to Arial Black).',
    ok: clash, detail: FONTS, install: { kind: 'script' } });
  const vaz = fs.existsSync(path.join(FONTS, 'Vazirmatn-Variable.ttf'));
  add({ id: 'font-farsi', group: 'optional', name: 'Vazirmatn (Farsi font)', why: 'Only for Farsi videos; Arabic uses the bundled Cairo font.',
    ok: vaz, detail: FONTS, install: { kind: 'script' } });
  const kitOk = fs.existsSync(path.join(KIT, 'node_modules', 'three', 'build', 'three.module.js')) && fs.existsSync(path.join(KIT, 'vendor', 'gsap.min.js'));
  add({ id: 'inserts', group: 'optional', name: 'Animated inserts (three.js + GSAP)', why: 'Graphs, 3D part breakdowns and map routes inside a Short.',
    ok: kitOk, needs: ['ffmpeg'], install: { kind: 'script' } });
  const yt = has('yt-dlp', ['--version']) || (fs.existsSync(VPY) && has(VPY, ['-m', 'yt_dlp', '--version']));
  add({ id: 'yt-dlp', group: 'optional', name: 'yt-dlp', why: 'Downloads short excerpts of YouTube clips to use as footage (check each clip\'s rights).',
    ok: yt, install: { kind: 'pkg', cmd: pkg('winget install -e --id yt-dlp.yt-dlp', 'brew install yt-dlp', 'pipx install yt-dlp'), restart: true } });
  const bl = blenderPath(), bv = bl && blenderVersion(bl);
  const blOk = !!(bv && (bv[0] > 5 || (bv[0] === 5 && bv[1] >= 2)));
  add({ id: 'blender', group: 'optional', name: 'Blender 5.2+', why: '3D shots: mechanisms, cut-aways, product-style close-ups (big download, ~400 MB).',
    ok: blOk, detail: bv ? `found ${bv.join('.')}${blOk ? '' : ' (too old)'}` : '', install: { kind: 'pkg', cmd: pkg('winget install -e --id BlenderFoundation.Blender', 'brew install --cask blender', 'sudo snap install blender --classic') } });
  const skNode = path.join(STYLE_KIT, 'node_modules');
  add({ id: 'style-kit', group: 'optional', name: 'Style kit (three.js, Playwright, GSAP)', why: 'Needed by the breakdown, dan-koe, graph, kurzgesagt, low-poly, map-route, minecraft, minimalistic-graphics, stick-figure and zach-d-films styles.',
    ok: fs.existsSync(path.join(skNode, 'three')) && fs.existsSync(path.join(skNode, 'playwright')) && fs.existsSync(path.join(STYLE_KIT, 'vendor', 'gsap.min.js')), needs: ['ffmpeg', 'python'], install: { kind: 'script' } });
  const wbPy = path.join(process.env.WHITEBOARD_VENV || path.join(HOME, '.venv', 'whiteboard'), WIN ? 'Scripts/python.exe' : 'bin/python3');
  add({ id: 'whiteboard', group: 'optional', name: 'Whiteboard renderer (OpenCV)', why: 'Draws hand-drawn whiteboard scenes (Python 3.12 packages in their own folder).',
    ok: fs.existsSync(wbPy) && has(wbPy, ['-c', 'import cv2, av, numpy, PIL']), needs: ['python', 'ffmpeg'], install: { kind: 'script' } });
  const pc = path.join(SKILLS, 'paper-cut', 'engine', 'node_modules');
  add({ id: 'paper-cut', group: 'optional', name: 'Paper cut engine (three.js)', why: 'Renders paper cut-out films. Cutting pictures out needs one more download (~490 MB), offered by the skill.',
    ok: ['three', 'gsap', 'puppeteer-core'].every(m => fs.existsSync(path.join(pc, m))), needs: ['ffmpeg'], install: { kind: 'script' } });
  add({ id: 'remotion-skills', group: 'optional', name: 'Remotion skills (from Remotion)', why: 'Teach Claude to make videos with Remotion (React). Fetched from remotion-dev/skills; Remotion has its own licence.',
    ok: fs.existsSync(path.join(USER_SKILLS, 'remotion-best-practices', 'SKILL.md')), needs: ['git'], install: { kind: 'script' } });
  const hf = !!process.env.HF_TOKEN || secretHas(/^\s*HF_TOKEN\s*=\s*\S+/m);
  add({ id: 'hf-token', group: 'optional', name: 'Hugging Face token', why: 'Free AI 3D model from a picture (for 3D shots); works without it, but with a smaller daily quota.',
    ok: hf, install: { kind: 'manual', guide: 'hf-token' } });
  add({ id: 'sume', group: 'optional', name: 'Sume connector (paid)', why: 'Generates short AI video clips, priced and approved before each spend.',
    ok: null, detail: 'Claude checks the connector', install: { kind: 'manual', guide: 'sume' } });
  const igDir = path.join(HOME, '.config', 'video-skills');
  const ig = fs.existsSync(igDir) && fs.readdirSync(igDir).some(f => /^instagram.*\.env$/.test(f));
  add({ id: 'instagram', group: 'optional', name: 'Instagram posting', why: 'Posts finished Reels and reads their views and comments (one Meta app token per page).',
    ok: ig, install: { kind: 'manual', guide: 'instagram' } });
  const git = has('git', ['--version']);
  add({ id: 'git', group: 'helper', name: 'git', why: 'Only to fetch the Remotion skills.', ok: git, install: { kind: 'pkg', cmd: pkg('winget install -e --id Git.Git', 'xcode-select --install', 'sudo apt install git'), restart: true } });
  return F;
}

function readState() { try { return JSON.parse(fs.readFileSync(path.join(DATA, 'setup.json'), 'utf8')); } catch { return null; } }
function writeState(patch) {
  fs.mkdirSync(DATA, { recursive: true });
  const s = { ...(readState() || {}), ...patch, checked: new Date().toISOString().slice(0, 10) };
  fs.writeFileSync(path.join(DATA, 'setup.json'), JSON.stringify(s, null, 2));
  return s;
}

async function download(url, dst) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`download failed (${r.status}): ${url}`);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, Buffer.from(await r.arrayBuffer()));
}
function unzipOne(zip, inner, dst) {
  // tar (bsdtar) ships with Windows 10+ and macOS and reads zip files
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vs-font-'));
  const sysTar = WIN && path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');   // not Git's GNU tar, which reads C: as a host
  const r = run(sysTar && fs.existsSync(sysTar) ? sysTar : 'tar', ['-xf', zip, '-C', tmp], { shell: false });
  if (r.status !== 0) throw new Error('could not unpack ' + zip + ': ' + (r.stderr || ''));
  const find = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { const x = find(p); if (x) return x; } else if (e.name === inner) return p; } return null; };
  const src = find(tmp); if (!src) throw new Error(inner + ' not in the zip');
  fs.copyFileSync(src, dst); fs.rmSync(tmp, { recursive: true, force: true });
}

const installers = {
  'python-env': () => {
    const r = run(process.execPath, [path.join(SKILLS, 'video-short', 'engine', 'setup.mjs')], { stdio: 'inherit', shell: false });
    if (r.status !== 0) throw new Error('Python environment setup failed');
  },
  fonts: async () => {
    const zip = path.join(os.tmpdir(), 'clash-display.zip');
    await download('https://api.fontshare.com/v2/fonts/download/clash-display', zip);
    fs.mkdirSync(FONTS, { recursive: true });
    unzipOne(zip, 'ClashDisplay-Bold.woff2', path.join(FONTS, 'ClashDisplay-700.woff2'));
    unzipOne(zip, 'ClashDisplay-Semibold.woff2', path.join(FONTS, 'ClashDisplay-600.woff2'));
    fs.rmSync(zip, { force: true });
    fs.writeFileSync(path.join(FONTS, 'ClashDisplay-LICENSE.txt'), 'Clash Display by Indian Type Foundry, downloaded from fontshare.com under the ITF Free Font License (free for personal and commercial use). Not redistributed with the video-skills plugin.\n');
  },
  'font-farsi': async () => {
    await download('https://raw.githubusercontent.com/rastikerdar/vazirmatn/master/fonts/variable/Vazirmatn%5Bwght%5D.ttf', path.join(FONTS, 'Vazirmatn-Variable.ttf'));
    fs.writeFileSync(path.join(FONTS, 'Vazirmatn-LICENSE.txt'), 'Vazirmatn by Saber Rastikerdar, SIL Open Font License 1.1 (github.com/rastikerdar/vazirmatn).\n');
  },
  inserts: () => {
    const r = run(process.execPath, [path.join(KIT, 'setup.mjs')], { stdio: 'inherit', shell: false });
    if (r.status !== 0) throw new Error('inserts setup failed');
  },
  'style-kit': () => {
    const r = WIN ? run('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(STYLE_KIT, 'setup.ps1')], { stdio: 'inherit' })
      : run('bash', [path.join(STYLE_KIT, 'setup.sh')], { stdio: 'inherit' });
    if (r.status !== 0) throw new Error('style kit setup failed');
  },
  whiteboard: () => {
    if (run(process.execPath, [path.join(SKILLS, 'whiteboard-video', 'setup.mjs')], { stdio: 'inherit' }).status !== 0) throw new Error('whiteboard setup failed (it needs Python 3.12 or uv)');
  },
  'paper-cut': () => {
    if (run(process.execPath, [path.join(SKILLS, 'paper-cut', 'setup.mjs')], { stdio: 'inherit' }).status !== 0) throw new Error('paper-cut setup failed');
  },
  'remotion-skills': () => {
    if (run('npx --yes skills add remotion-dev/skills --global --agent claude-code --skill "*" --yes', [], { stdio: 'inherit', shell: true }).status !== 0) throw new Error('could not fetch remotion-dev/skills');
    console.log('  restart Claude so it sees the new skills');
  },
};

function printList(F) {
  const mark = f => f.ok === true ? 'ok      ' : f.ok === null ? 'check   ' : 'MISSING ';
  for (const g of ['core', 'optional']) {
    console.log(g === 'core' ? '\nNeeded for any video:' : '\nOptional extras:');
    for (const f of F.filter(x => x.group === g)) console.log(`  ${mark(f)} ${f.id.padEnd(15)} ${f.name}${f.detail ? '  [' + f.detail + ']' : ''}`);
  }
}

const [cmd = 'check', ...rest] = process.argv.slice(2);
if (cmd === 'check') {
  const F = features();
  if (rest.includes('--json')) console.log(JSON.stringify({ platform: process.platform, state: readState(), secretsFile: SECRETS, features: F }, null, 2));
  else printList(F);
} else if (cmd === 'install') {
  const F = features(), byId = Object.fromEntries(F.map(f => [f.id, f]));
  let failed = 0;
  for (const id of rest) {
    const f = byId[id];
    if (!f) { console.log(`? unknown feature "${id}"`); failed = 1; continue; }
    if (f.ok === true) { console.log(`= ${id}: already in place`); continue; }
    const missingNeeds = (f.needs || []).filter(n => byId[n] && byId[n].ok === false && !rest.includes(n));
    if (missingNeeds.length) { console.log(`! ${id}: needs ${missingNeeds.join(', ')} first`); failed = 1; continue; }
    console.log(`> ${id}: ${f.name}`);
    try {
      if (f.install.kind === 'script') await installers[id]();
      else if (f.install.kind === 'pkg') {
        if (!f.install.cmd) throw new Error('no package command for this system');
        const r = run(f.install.cmd, [], { stdio: 'inherit', shell: true });
        if (r.status !== 0) throw new Error('"' + f.install.cmd + '" failed (exit ' + r.status + ')');
        if (f.install.restart) console.log('  installed; a new terminal (or restarting Claude) may be needed before it is found');
      } else { console.log(`  ${id} is set up by hand: see guides.md "${f.install.guide}"`); continue; }
      console.log(`  done`);
    } catch (e) { console.log(`  FAILED: ${e.message}`); failed = 1; }
  }
  writeState({});
  process.exit(failed);
} else if (cmd === 'remember') {
  const i = rest.indexOf('--declined'), declined = i >= 0 ? (rest[i + 1] || '').split(',').filter(Boolean) : [];
  console.log(JSON.stringify(writeState({ declined })));
} else {
  console.log('usage: node setup.mjs check [--json] | install <id...> | remember --declined <id,...>');
  process.exit(1);
}
