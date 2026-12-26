// Find and download images from Wikimedia Commons (free licences, no API key), record licence and
// author in assets/manifest.json, and build a contact sheet to choose from.
// usage: node engine/fetch_commons.mjs <project> "<search query>" [--n 6] [--prefix nepal_quake] [--width 1600]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const proj = path.resolve(args[0]); const query = args[1];
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
const n = Number(opt('n', 6)), width = Number(opt('width', 1600));
const prefix = opt('prefix', query.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 24));
const UA = { 'User-Agent': 'explainer-video/1.0 (personal video tool)' };
const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: query + ' filetype:bitmap', gsrnamespace: 6, gsrlimit: String(n * 2), prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: String(width), format: 'json' });
const r = await (await fetch(u, { headers: UA })).json();
const pages = Object.values(r.query?.pages || {}).filter(p => p.imageinfo?.[0]?.thumburl).slice(0, n);
const manPath = path.join(proj, 'assets', 'manifest.json');
const man = fs.existsSync(manPath) ? JSON.parse(fs.readFileSync(manPath, 'utf8')) : [];
const got = [];
for (const [k, p] of pages.entries()) {
  const ii = p.imageinfo[0]; const md = ii.extmetadata || {};
  const id = `${prefix}_${k + 1}`; const file = path.join(proj, 'assets', 'img', id + '.jpg');
  const buf = Buffer.from(await (await fetch(ii.thumburl, { headers: UA })).arrayBuffer());
  fs.writeFileSync(file, buf);
  const strip = s => (s || '').replace(/<[^>]+>/g, '').trim();
  const entry = { id, type: 'img', path: `img/${id}.jpg`, title: p.title, width: ii.thumbwidth, height: ii.thumbheight, license: strip(md.LicenseShortName?.value), author: strip(md.Artist?.value).slice(0, 120), description: strip(md.ImageDescription?.value).slice(0, 200), source_url: ii.descriptionurl };
  const i = man.findIndex(m => m.id === id); if (i > -1) man[i] = entry; else man.push(entry);
  got.push(file); console.log(`${id}  ${entry.license || '?'}  ${p.title}`);
}
fs.writeFileSync(manPath, JSON.stringify(man, null, 1));
if (got.length) {
  const sheet = path.join(proj, 'assets', '_sheets', prefix + '.jpg'); fs.mkdirSync(path.dirname(sheet), { recursive: true });
  const inputs = got.flatMap(f => ['-i', f]); const f = got.map((_, k) => `[${k}]scale=480:320:force_original_aspect_ratio=decrease,pad=480:320:(ow-iw)/2:(oh-ih)/2[v${k}]`).join(';');
  const cols = Math.min(3, got.length), rows = Math.ceil(got.length / cols);
  const pads = cols * rows - got.length; let fc = f; let labels = got.map((_, k) => `[v${k}]`).join('');
  for (let k = 0; k < pads; k++) { fc += `;color=black:s=480x320:d=1[p${k}]`; labels += `[p${k}]`; }
  fc += `;${labels}xstack=inputs=${cols * rows}:layout=${Array.from({ length: cols * rows }, (_, k) => `${(k % cols) * 480}_${Math.floor(k / cols) * 320}`).join('|')}[o]`;
  spawnSync('ffmpeg', ['-loglevel', 'error', '-y', ...inputs, '-filter_complex', fc, '-map', '[o]', '-frames:v', '1', sheet]);
  console.log('contact sheet', sheet);
}
