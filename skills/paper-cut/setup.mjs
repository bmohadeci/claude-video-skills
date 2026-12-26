// node setup.mjs            three.js, GSAP, puppeteer-core (into engine/node_modules)
// node setup.mjs --cutter   also the cut-out model (BiRefNet, MIT, ~490 MB) and a small Python environment
// node setup.mjs --check    only reports        node setup.mjs new <folder>   copies the demo film to start from
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENGINE = path.join(HERE, 'engine'), WIN = process.platform === 'win32';
const MODEL = process.env.PAPER_CUT_MODEL || path.join(os.homedir(), '.claude', 'video-skills', 'models', 'birefnet_fp16.onnx');
const VENV = path.join(os.homedir(), '.venv', 'paper-cut'), PY = path.join(VENV, WIN ? 'Scripts/python.exe' : 'bin/python3');
const URL_ = 'https://huggingface.co/onnx-community/BiRefNet-ONNX/resolve/main/onnx/model_fp16.onnx', SHA = '3654c741eb80bd926ada8fed1713b506ccf8d30eb1f6487e87eb9f234f33df09';
const run = (c, a, o = {}) => spawnSync(c, a, { stdio: 'inherit', ...o }).status === 0;
const engineOk = () => ['three', 'gsap', 'puppeteer-core'].every(m => fs.existsSync(path.join(ENGINE, 'node_modules', m)));
const pyOk = () => fs.existsSync(PY) && spawnSync(PY, ['-c', 'import cv2, numpy, onnxruntime']).status === 0;
const [arg, dir] = process.argv.slice(2);

if (arg === '--check') { console.log(JSON.stringify({ engine: engineOk(), cutter: pyOk() && fs.existsSync(MODEL), python: PY, model: MODEL }, null, 1)); process.exit(engineOk() ? 0 : 1); }
if (arg === 'new') {
  if (!dir) { console.error('usage: node setup.mjs new <folder>'); process.exit(1); }
  if (fs.existsSync(path.join(dir, 'main.js'))) { console.error('there is already a film in ' + dir); process.exit(1); }
  fs.cpSync(path.join(HERE, 'template'), dir, { recursive: true }); console.log('film ready in ' + path.resolve(dir)); process.exit(0);
}
if (!engineOk() && !run('npm install --silent --no-audit --no-fund', [], { cwd: ENGINE, shell: true })) process.exit(1);
if (arg === '--cutter') {
  if (!pyOk()) {
    const base = ['python', 'python3', 'py'].find(p => spawnSync(p, ['-c', 'import sys; assert sys.version_info >= (3, 10)']).status === 0);
    if (!base) { console.error('Python 3.10+ is missing'); process.exit(1); }
    if (!run(base, ['-m', 'venv', VENV]) || !run(PY, ['-m', 'pip', 'install', '-q', 'opencv-python', 'numpy', 'onnxruntime'])) process.exit(1);
  }
  if (!fs.existsSync(MODEL)) {
    console.log('downloading the cut-out model (~490 MB, once)');
    fs.mkdirSync(path.dirname(MODEL), { recursive: true });
    const r = await fetch(URL_); if (!r.ok) throw new Error('download failed: ' + r.status);
    const part = MODEL + '.part', h = createHash('sha256');
    await pipeline(Readable.fromWeb(r.body), async function* (s) { for await (const c of s) { h.update(c); yield c; } }, fs.createWriteStream(part));
    if (h.digest('hex') !== SHA) { fs.unlinkSync(part); throw new Error('the downloaded model does not match its checksum'); }
    fs.renameSync(part, MODEL);
  }
}
console.log('READY');
