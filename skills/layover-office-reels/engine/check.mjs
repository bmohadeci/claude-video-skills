// node check.mjs : says what is installed and what is missing. Installs nothing.
import { spawnSync } from 'node:child_process';
import { findBrowser } from './lib.mjs';
const win = process.platform === 'win32';
let missing = 0;
const row = (ok, name, fix) => { console.log(`${ok ? 'ok      ' : 'MISSING '} ${name}${ok ? '' : `   -> ${fix}`}`); if (!ok) missing++; };
const [a, b] = process.versions.node.split('.').map(Number);
row(a > 22 || (a === 22 && b >= 18), `Node ${process.versions.node} (22.18 or newer)`, win ? 'winget install OpenJS.NodeJS.LTS' : 'install Node LTS');
row(spawnSync('ffmpeg', ['-version']).status === 0, 'ffmpeg', win ? 'winget install Gyan.FFmpeg, then open a new terminal' : 'install ffmpeg');
row(!!findBrowser(), 'Chrome or Edge', win ? 'winget install Google.Chrome' : 'install Chrome');
console.log(process.env.ELEVENLABS_API_KEY ? 'ok       ELEVENLABS_API_KEY is set' : 'note     no ELEVENLABS_API_KEY: only needed for voiceover reels');
process.exit(missing ? 1 : 0);
