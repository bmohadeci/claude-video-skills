// Render chapters in parallel.
// usage: node engine/render_all.mjs <project> [ch0 ch1 ...]     (no chapters = every chapters/ch*.html)
// Logs: <project>/renders/<ch>.log. Prints one "done" or error line per chapter when finished.
// Keep the computer awake and plugged in while it runs (in the Claude desktop app, ask Claude to keep the computer awake).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [projArg, ...want] = process.argv.slice(2);
if (!projArg) { console.error('usage: node engine/render_all.mjs <project> [ch0 ch1 ...]'); process.exit(1); }
const PROJ = path.resolve(projArg), ENGINE = path.dirname(fileURLToPath(import.meta.url));
const chs = want.length ? want : fs.readdirSync(path.join(PROJ, 'chapters')).filter(f => /^ch.*\.html$/.test(f)).map(f => f.replace(/\.html$/, '')).sort();
const PAR = Math.max(1, os.cpus().length - 1);
fs.mkdirSync(path.join(PROJ, 'renders'), { recursive: true });
console.log(`rendering: ${chs.join(' ')}  (up to ${PAR} at once)`);
const queue = [...chs];
const one = ch => new Promise(done => {
  const log = fs.createWriteStream(path.join(PROJ, 'renders', ch + '.log'));
  const p = spawn(process.execPath, [path.join(ENGINE, 'render.mjs'), path.join('chapters', ch + '.html'), path.join('renders', ch + '.mp4'), '--fps', '30'], { cwd: PROJ });
  let last = ''; const take = d => { log.write(d); const s = d.toString().trim().split('\n').pop(); if (s) last = s; };
  p.stdout.on('data', take); p.stderr.on('data', take);
  p.on('close', code => { log.end(); console.log(`${ch}: ${code === 0 ? last || 'done' : 'FAILED (see renders/' + ch + '.log)'}`); done(); });
});
await Promise.all(Array.from({ length: Math.min(PAR, queue.length) }, async () => { while (queue.length) await one(queue.shift()); }));
