#!/usr/bin/env node
// Seedance video through BytePlus ModelArk (international), guarded to the free quota.
//
//   node seedance.mjs status
//   node seedance.mjs gen "<prompt>" <out.mp4> [--first img] [--last img] [--ratio 9:16] [--res 720p]
//        [--dur 5] [--seed N] [--camera-fixed] [--model seedance-1-0-pro-250528] [--dry] [--allow-paid]
//
// Key: env MODELARK_API_KEY, else "ModelArk_API_KEY=" / "MODELARK_API_KEY=" in
//   %USERPROFILE%\.config\claude-secrets\.env.
// Free quota (new users): 2M tokens on seedance-1-0-pro (byteplus.com/en/activity/free). Tokens are
//   duration x width x height x 24 / 1024 (5 s 9:16 720p = 102,960). Ledger:
//   %USERPROFILE%\.config\video-skills\modelark-tokens.json. A request that would pass FREE_CAP is refused
//   unless --allow-paid (only after the person says yes to paying).
// Images (first/last frame) are sent inline as base64, so no upload step.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = 'https://ark.ap-southeast.bytepluses.com/api/v3/contents/generations/tasks';
const FREE_CAP = 1_950_000; // 2M free, keep a margin for estimate error
const LEDGER = path.join(os.homedir(), '.config', 'video-skills', 'modelark-tokens.json');
// output size per resolution for 9:16 / 16:9 / 1:1 (Seedance 1.0 pro table)
const DIMS = {
  '480p': { '16:9': [864, 480], '9:16': [480, 864], '1:1': [640, 640], '4:3': [736, 544], '3:4': [544, 736] },
  '720p': { '16:9': [1248, 704], '9:16': [704, 1248], '1:1': [960, 960], '4:3': [1120, 832], '3:4': [832, 1120] },
  '1080p': { '16:9': [1920, 1088], '9:16': [1088, 1920], '1:1': [1440, 1440], '4:3': [1664, 1248], '3:4': [1248, 1664] },
};

const die = (m) => { console.error(m); process.exit(1); };
function key() {
  if (process.env.MODELARK_API_KEY) return process.env.MODELARK_API_KEY.trim();
  const files = [path.join(os.homedir(), '.config', 'claude-secrets', '.env')];
  for (const f of files) {
    if (!fs.existsSync(f)) continue;
    const m = fs.readFileSync(f, 'utf8').match(/^\s*(?:ModelArk_API_KEY|MODELARK_API_KEY)\s*=\s*(.+)$/m);
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  }
  die('No ModelArk key: set MODELARK_API_KEY or add ModelArk_API_KEY= to claude-secrets\\.env');
}
const ledger = () => (fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, 'utf8')) : { free_tokens: 2_000_000, entries: [] });
const used = (L) => L.entries.reduce((s, e) => s + (e.tokens || 0), 0);
function saveLedger(L) { fs.mkdirSync(path.dirname(LEDGER), { recursive: true }); fs.writeFileSync(LEDGER, JSON.stringify(L, null, 2)); }
function dataUri(f) {
  const ext = path.extname(f).slice(1).toLowerCase().replace('jpg', 'jpeg');
  return `data:image/${ext};base64,${fs.readFileSync(f).toString('base64')}`;
}
async function api(url, init = {}) {
  const r = await fetch(url, { ...init, headers: { Authorization: `Bearer ${key()}`, 'Content-Type': 'application/json', ...(init.headers || {}) } });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = { raw: t }; }
  if (!r.ok) die(`HTTP ${r.status}: ${t.slice(0, 800)}`);
  return j;
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'status') {
  const L = ledger(); const u = used(L);
  console.log(`ModelArk free tokens used: ${u.toLocaleString()} of ${L.free_tokens.toLocaleString()} (guard stops at ${FREE_CAP.toLocaleString()}); left ~${(L.free_tokens - u).toLocaleString()}`);
  for (const e of L.entries.slice(-10)) console.log(`  ${e.date}  ${String(e.tokens).padStart(8)}  ${e.model}  ${e.what}`);
} else if (cmd === 'gen') {
  const pos = []; const o = { ratio: '9:16', res: '720p', dur: 5, model: 'seedance-1-0-pro-250528' };
  for (let i = 0; i < rest.length; i++) {
    const x = rest[i];
    if (x === '--camera-fixed') o.cameraFixed = true;
    else if (x === '--dry') o.dry = true;
    else if (x === '--allow-paid') o.allowPaid = true;
    else if (x.startsWith('--')) o[x.slice(2).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = rest[++i];
    else pos.push(x);
  }
  const [prompt, out] = pos;
  if (!prompt || !out) die('usage: gen "<prompt>" <out.mp4> [--first img] [--last img] [--ratio 9:16] [--res 720p] [--dur 5] ...');
  const dim = DIMS[o.res]?.[o.ratio];
  if (!dim) die(`unknown res/ratio ${o.res} ${o.ratio}`);
  const est = Math.round((+o.dur * dim[0] * dim[1] * 24) / 1024);
  const L = ledger(); const u = used(L);
  console.log(`estimate: ${est.toLocaleString()} tokens (${o.model}, ${o.res} ${o.ratio}, ${o.dur}s); used so far ${u.toLocaleString()}`);
  if (u + est > FREE_CAP && !o.allowPaid) die('Refused: this would go past the free quota. Ask the person before using --allow-paid.');
  const content = [{ type: 'text', text: prompt }];
  if (o.first) content.push({ type: 'image_url', image_url: { url: dataUri(o.first) }, role: 'first_frame' });
  if (o.last) content.push({ type: 'image_url', image_url: { url: dataUri(o.last) }, role: 'last_frame' });
  const body = { model: o.model, content, ratio: o.ratio, resolution: o.res, duration: +o.dur, watermark: false };
  if (o.seed) body.seed = +o.seed;
  if (o.cameraFixed) body.camera_fixed = true;
  if (o.dry) { console.log(JSON.stringify({ ...body, content: content.map((c) => (c.image_url ? { ...c, image_url: { url: `${c.image_url.url.slice(0, 40)}…` } } : c)) }, null, 2)); process.exit(0); }
  const { id } = await api(BASE, { method: 'POST', body: JSON.stringify(body) });
  console.log(`task ${id} submitted`);
  let t; const t0 = Date.now();
  for (;;) {
    await new Promise((r) => setTimeout(r, 8000));
    t = await api(`${BASE}/${id}`);
    if (['succeeded', 'failed', 'cancelled', 'expired'].includes(t.status)) break;
    if (Date.now() - t0 > 15 * 60_000) die(`still ${t.status} after 15 min; check later: GET ${BASE}/${id}`);
  }
  if (t.status !== 'succeeded') die(`task ${id} ${t.status}: ${JSON.stringify(t.error || t).slice(0, 800)}`);
  const tokens = t.usage?.completion_tokens ?? t.usage?.total_tokens ?? est;
  L.entries.push({ date: new Date().toISOString().slice(0, 10), tokens, model: o.model, what: `${path.basename(out)}: ${prompt.slice(0, 80)}`, task: id });
  saveLedger(L);
  const url = t.content?.video_url;
  if (!url) die(`no video_url in ${JSON.stringify(t).slice(0, 600)}`);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, Buffer.from(await (await fetch(url)).arrayBuffer()));
  console.log(`saved ${out} (${tokens.toLocaleString()} tokens, ${Math.round((Date.now() - t0) / 1000)} s); free left ~${(L.free_tokens - used(L)).toLocaleString()}`);
} else {
  die('commands: status, gen (see the top of this file)');
}
