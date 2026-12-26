// Proves the toolchain works on this computer: renders one still of a test chapter (Chrome, fonts,
// maps, 3D) and, unless --no-voice, synthesises one narration line (downloads the voice model once).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const engine = path.dirname(fileURLToPath(import.meta.url));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'explainer-selftest-'));
fs.mkdirSync(path.join(dir, 'chapters')); fs.mkdirSync(path.join(dir, 'assets'));
fs.symlinkSync(engine, path.join(dir, 'engine'), 'junction');
fs.writeFileSync(path.join(dir, 'timing.json'), JSON.stringify({ ch0: { duration: 2, lines: { a1: [0.2, 1.2], a2: [1.3, 1.9] } } }));
fs.copyFileSync(path.join(engine, 'templates', 'chapter.html'), path.join(dir, 'chapters', 'ch0.html'));
const r = spawnSync(process.execPath, [path.join(engine, 'snap.mjs'), path.join(dir, 'chapters', 'ch0.html'), path.join(dir, 'out'), '--at', '1.0'], { encoding: 'utf8' });
const still = path.join(dir, 'out', 't0001.0.jpg');
const okRender = fs.existsSync(still) && fs.statSync(still).size > 20000 && !/pageerror/.test(r.stderr + r.stdout);
console.log(okRender ? `render OK (${still})` : `render FAILED\n${r.stdout}\n${r.stderr}`);
let okVoice = true;
if (!process.argv.includes('--no-voice')) {
  try {
    const { KokoroTTS } = await import('kokoro-js');
    const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
    const a = await tts.generate('Setup complete. Ready to make an explainer.', { voice: 'af_heart', speed: 0.97 });
    const f = path.join(dir, 'voice.wav'); await a.save(f); okVoice = fs.statSync(f).size > 50000;
    console.log(okVoice ? `voice OK (${f})` : 'voice FAILED');
  } catch (e) { okVoice = false; console.log('voice FAILED: ' + e.message); }
}
// set the exit code instead of process.exit(): the voice runtime aborts if torn down mid-flight
process.exitCode = okRender && okVoice ? 0 : 1;
