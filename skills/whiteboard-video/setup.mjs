// One-time setup: a small Python env (~/.venv/whiteboard) with OpenCV, PyAV, NumPy and Pillow.
// Everything is local and free; nothing else is downloaded. Re-run safely; `--check` only reports.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const venv = process.env.WHITEBOARD_VENV || path.join(os.homedir(), '.venv', 'whiteboard');
const py = path.join(venv, process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python3');
const run = (cmd, args) => spawnSync(cmd, args, { stdio: 'inherit' }).status === 0;
const ok = () => fs.existsSync(py) &&
  spawnSync(py, ['-c', 'import cv2, av, numpy, PIL'], { stdio: 'ignore' }).status === 0;
const ff = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0;

if (process.argv.includes('--check')) {
  console.log(JSON.stringify({ venv, python: ok(), ffmpeg: ff }));
  process.exit(ok() && ff ? 0 : 1);
}
if (!ok()) {
  const req = path.join(here, 'requirements.txt');
  const uv = spawnSync('uv', ['--version'], { stdio: 'ignore' }).status === 0;
  const made = uv
    ? run('uv', ['venv', venv, '--python', '3.12']) && run('uv', ['pip', 'install', '--python', py, '-r', req])
    : run(process.platform === 'win32' ? 'py' : 'python3', [...(process.platform === 'win32' ? ['-3.12'] : []), '-m', 'venv', venv]) &&
      run(py, ['-m', 'pip', 'install', '-r', req]);
  if (!made || !ok()) { console.error('Setup failed.'); process.exit(1); }
}
if (!ff) console.error('ffmpeg is not on PATH; renders need it.');
console.log(`READY python=${py}`);
