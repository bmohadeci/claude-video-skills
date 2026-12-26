// Runs a build script with the Python that has numpy, scipy, soundfile and pillow (setup.mjs makes it), in UTF-8 mode
// so Arabic and Farsi files read correctly on Windows. Shares ~/.venv/video-skills with video-short.
// usage: node build/py.mjs build/tts_short.py <slug> --silent
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VENV = process.env.VIDEO_VENV || path.join(os.homedir(), '.venv', 'video-skills');
const cands = [process.env.SHORT_PY, path.join(VENV, 'Scripts', 'python.exe'), path.join(VENV, 'bin', 'python3'), 'python', 'python3'].filter(Boolean);
const env = { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' };
const has = p => (path.isAbsolute(p) ? fs.existsSync(p) : true) &&
  spawnSync(p, ['-c', 'import numpy, scipy, soundfile, PIL'], { env, stdio: 'ignore' }).status === 0;
const py = cands.find(has);
if (!py) { console.error(`No Python with numpy, scipy, soundfile and pillow. Run: node "${path.join(path.dirname(fileURLToPath(import.meta.url)), 'setup.mjs')}"`); process.exit(1); }
const r = spawnSync(py, process.argv.slice(2), { env, stdio: 'inherit' });
process.exit(r.status ?? 1);
