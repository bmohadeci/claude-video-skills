// Image -> 3D model through Tencent's free Hunyuan3D Hugging Face Spaces (ZeroGPU, daily quota). --space hy2|hy21
//   node ai3d.mjs <image.png|jpg> <out_dir> [--seed 1234] [--steps 30] [--octree 256|384|512] [--shape-only] [--faces 40000]
// Writes <out_dir>/shape.glb (untextured, full detail), textured.glb (with its generated texture) and stats.json.
// Optional: HF_TOKEN in the environment (a free Hugging Face account gives more GPU quota than anonymous use).
// Uploading sends the image to Hugging Face/Tencent: only images the person has OKed for that.
import fs from 'node:fs';
import path from 'node:path';

const [img, outDir, ...rest] = process.argv.slice(2);
if (!img || !outDir) { console.error('usage: node ai3d.mjs <image> <out_dir> [--seed N --steps 30 --octree 256 --shape-only --faces 40000]'); process.exit(1); }
const opt = (k, d) => { const i = rest.indexOf('--' + k); return i >= 0 ? rest[i + 1] : d; };
const SPACES = { 'hy21': 'https://tencent-hunyuan3d-2-1.hf.space', 'hy2': 'https://tencent-hunyuan3d-2.hf.space' };
const SPACE = opt('space', 'hy2');      // hy2 = Hunyuan3D-2 (worked 2026-11-09), hy21 = 2.1 (GPU calls failing since mid-2026)
const HOST = opt('host', SPACES[SPACE]);
// HF_TOKEN: from the environment, else from %USERPROFILE%\.config\claude-secrets\.env (never printed)
let TOKEN = process.env.HF_TOKEN;
if (!TOKEN) {
  try {
    const env = fs.readFileSync(path.join(process.env.USERPROFILE || process.env.HOME, '.config', 'claude-secrets', '.env'), 'utf8');
    TOKEN = (env.match(/^HF_TOKEN=(\S+)/m) || [])[1];
  } catch {}
}
const H = TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {};
console.log(TOKEN ? 'Hugging Face token: found' : 'Hugging Face token: none (anonymous quota)');
fs.mkdirSync(outDir, { recursive: true });

async function upload(file) {
  const fd = new FormData();
  fd.append('files', new Blob([fs.readFileSync(file)]), path.basename(file));
  const r = await fetch(`${HOST}/upload`, { method: 'POST', body: fd, headers: H });
  if (!r.ok) throw new Error(`upload ${r.status}: ${await r.text()}`);
  return (await r.json())[0];
}

async function call(fn, data) {
  const r = await fetch(`${HOST}/call/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...H }, body: JSON.stringify({ data }) });
  if (!r.ok) throw new Error(`${fn} ${r.status}: ${await r.text()}`);
  const { event_id } = await r.json();
  const s = await fetch(`${HOST}/call/${fn}/${event_id}`, { headers: H });
  const text = await s.text();                       // SSE: event: complete|error, data: [...]
  const blocks = text.split('\n\n').filter(Boolean);
  for (const b of blocks.reverse()) {
    const ev = (b.match(/^event: (.*)$/m) || [])[1], d = (b.match(/^data: (.*)$/m) || [])[1];
    if (ev === 'complete') return JSON.parse(d);
    if (ev === 'error') throw new Error(`${fn} failed: ${d} (often the ZeroGPU quota: wait, or set HF_TOKEN)`);
  }
  throw new Error(`${fn}: no result\n${text.slice(-800)}`);
}

async function save(fileData, name) {
  const url = `${HOST}/file=${fileData.path}`;   // the returned .url is malformed on gradio 4.x (/call/<fn>/file=...)
  const r = await fetch(url, { headers: H });
  if (!r.ok) throw new Error(`download ${r.status} ${url}`);
  const p = path.join(outDir, name); fs.writeFileSync(p, Buffer.from(await r.arrayBuffer())); return p;
}

const t0 = Date.now();
const up = await upload(img);
const image = { path: up, meta: { _type: 'gradio.FileData' } };
const seed = Number(opt('seed', 1234)), steps = Number(opt('steps', 30)), oct = Number(opt('octree', 256));
const shapeOnly = rest.includes('--shape-only');
const fn = shapeOnly ? 'shape_generation' : 'generation_all';
console.log(`${SPACE}: ${fn}, seed ${seed}, steps ${steps}, octree ${oct} ...`);
const args = [image, null, null, null, null, steps, 5.0, seed, oct, true, 8000, false];
if (SPACE === 'hy2') args.unshift(null);            // Hunyuan3D-2 takes a text caption first
const raw = await call(fn, args);
fs.writeFileSync(path.join(outDir, 'response.json'), JSON.stringify(raw, null, 1));
const unwrap = x => (x && typeof x === 'object' && x.__type__ === 'update') ? x.value : x;   // gr.update(value=...)
const out = raw.map(unwrap);
const files = out.filter(x => x && typeof x === 'object' && (x.path || x.url));
const stats = out.find(x => x && typeof x === 'object' && !x.path && !x.url && !Array.isArray(x));
if (!files.length) throw new Error('no model file in the response: see response.json');
const written = [await save(files[0], 'shape.glb')];
if (!shapeOnly && files[1]) written.push(await save(files[1], 'textured.glb'));
fs.writeFileSync(path.join(outDir, 'stats.json'), JSON.stringify({ seed, steps, octree: oct, source: path.resolve(img), host: HOST, stats }, null, 2));
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s:\n` + written.map(p => `${p} (${(fs.statSync(p).size / 1e6).toFixed(1)} MB)`).join('\n'));
