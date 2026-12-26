// One-time setup (Windows first; macOS works). Claude runs it; the person only says yes.
//   node setup.mjs --check   reports what is missing, installs nothing
//   node setup.mjs           makes the shared Python env (~/.venv/video-skills: numpy, scipy, soundfile, pillow) if it isn't there
//   node setup.mjs --voices  free local voices: ~/.venv/video-maker-voices (Python 3.12 via uv) with kokoro-onnx, piper-tts, num2words and
//                            faster-whisper (word timings), plus the Kokoro model files (~350 MB, GitHub release of kokoro-onnx) in ~/.cache/kokoro.
// Node, ffmpeg, Chrome and Blender are not installed here: the script names the winget command and a person approves it.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const WIN = process.platform === 'win32', bin = (v, n) => path.join(v, WIN ? `Scripts/${n}.exe` : `bin/${n}`);
const VENV = process.env.VIDEO_VENV || path.join(os.homedir(), '.venv', 'video-skills'), VPY = bin(VENV, 'python');
const VV = path.join(os.homedir(), '.venv', 'video-maker-voices'), VVPY = bin(VV, 'python');
const KM = process.env.KOKORO_MODELS || path.join(os.homedir(), '.cache', 'kokoro');
const run = (c, a, o = {}) => spawnSync(c, a, { encoding: 'utf8', ...o });
let missing = 0; const ok = s => console.log('  ok       ' + s), miss = s => { console.log('  MISSING  ' + s); missing = 1; }, opt = s => console.log('  optional ' + s);
const pf = process.env.PROGRAMFILES, pf86 = process.env['PROGRAMFILES(X86)'], la = process.env.LOCALAPPDATA;
const chrome = [process.env.CHROME_PATH, pf && path.join(pf, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
  la && path.join(la, 'Google/Chrome/Application/chrome.exe'), pf86 && path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
console.log('video-maker tools:');
const [maj, min] = process.versions.node.split('.').map(Number);
maj > 22 || (maj === 22 && min >= 18) ? ok('node ' + process.version) : miss('node 22.18+ (winget install OpenJS.NodeJS.LTS)');
run('ffmpeg', ['-version']).status === 0 ? ok('ffmpeg') : miss('ffmpeg (winget install Gyan.FFmpeg)');
chrome ? ok('browser ' + chrome) : miss('Google Chrome (winget install Google.Chrome) or set CHROME_PATH');
const venvOk = fs.existsSync(VPY) && run(VPY, ['-c', 'import numpy, scipy, soundfile, PIL']).status === 0;
venvOk ? ok('python environment ' + VENV) : miss('python environment ' + VENV + ' (this script makes it)');
const bv = run('blender', ['--version']).stdout?.split('\n')[0];
bv ? ok(bv + ' (3D diorama and collage styles want 5.3+)') : opt('blender, only for the 3D diorama and collage styles');
run('yt-dlp', ['--version']).status === 0 ? ok('yt-dlp') : opt('yt-dlp, for Creative Commons YouTube clips (winget install yt-dlp.yt-dlp)');
const keyFile = process.env.ELEVENLABS_ENV || path.join(os.homedir(), '.config', 'claude-secrets', '.env');
process.env.ELEVENLABS_API_KEY || (fs.existsSync(keyFile) && /^elevenlabs[_a-z]*\s*=/im.test(fs.readFileSync(keyFile, 'utf8')))
  ? ok('ElevenLabs key (environment or ' + keyFile + ')') : opt('no ElevenLabs key: use the ElevenLabs connector, a free local voice or --silent');
const voicesOk = fs.existsSync(VVPY) && fs.existsSync(path.join(KM, 'voices-v1.0.bin'));
voicesOk ? ok('free local voices in ' + VV) : opt('free local voices not set up (node setup.mjs --voices, ~1 GB with models)');

if (process.argv.includes('--check')) { console.log(missing ? 'Something required is missing (see above).' : 'Everything required is in place.'); process.exit(0); }
if (!venvOk) {
  const sysPy = ['python', 'python3', 'py'].find(p => run(p, ['-V']).status === 0);
  if (run('uv', ['--version']).status === 0) {
    if (run('uv', ['venv', VENV], { stdio: 'inherit' }).status || run('uv', ['pip', 'install', '--python', VPY, 'numpy', 'scipy', 'soundfile', 'pillow'], { stdio: 'inherit' }).status) process.exit(1);
  } else if (sysPy) {
    if (run(sysPy, ['-m', 'venv', VENV], { stdio: 'inherit' }).status || run(VPY, ['-m', 'pip', 'install', 'numpy', 'scipy', 'soundfile', 'pillow'], { stdio: 'inherit' }).status) process.exit(1);
  } else { console.log('Install Python 3 first (winget install Python.Python.3.12).'); process.exit(1); }
}
if (process.argv.includes('--voices') && !voicesOk) {
  if (run('uv', ['--version']).status !== 0) { console.log('The voices need uv (winget install astral-sh.uv) for Python 3.12.'); process.exit(1); }
  if (!fs.existsSync(VVPY) && run('uv', ['venv', '--python', '3.12', VV], { stdio: 'inherit' }).status) process.exit(1);
  if (run('uv', ['pip', 'install', '--python', VVPY, 'kokoro-onnx', 'soundfile', 'piper-tts', 'num2words', 'faster-whisper'], { stdio: 'inherit' }).status) process.exit(1);
  fs.mkdirSync(KM, { recursive: true });
  const U = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0';
  for (const f of ['kokoro-v1.0.onnx', 'voices-v1.0.bin']) if (!fs.existsSync(path.join(KM, f)))
    if (run('curl', ['-fL', '--progress-bar', '-o', path.join(KM, f), `${U}/${f}`], { stdio: 'inherit' }).status) process.exit(1);
  console.log('  free voices ready: node build/py.mjs build/tts_short.py <slug> --local kokoro');
}
console.log('Done.');
