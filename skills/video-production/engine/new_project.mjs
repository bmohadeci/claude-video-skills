// usage: node new_project.mjs "<project folder>" --profile <page id> [--script-only]
// Creates the project folder for a long film. The page's look comes from its profile (~/.claude/video-profiles/<id>/):
// brand.json is copied to <project>/brand.json and the profile's assets/ (logos, fonts) into <project>/assets/, plus the default fonts.
// --script-only (used by video-script): just the folder, research/ and brand.json. Without it, also build/ with the engine and npm install.
// Nothing that already exists is overwritten.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const E = path.dirname(fileURLToPath(import.meta.url));
const FONTS = path.resolve(E, '..', '..', 'video-short', 'assets', 'fonts');   // default fonts live with the Shorts skill
const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const profile = opt('profile'), scriptOnly = args.includes('--script-only'), P = args.filter(a => !a.startsWith('--'))[0];
if (!P) { console.error('usage: node new_project.mjs <project folder> --profile <page id> [--script-only]'); process.exit(1); }
const PROFILES = process.env.VIDEO_PROFILES || path.join(os.homedir(), '.claude', 'video-profiles');
const mk = d => fs.mkdirSync(path.join(P, d), { recursive: true });
const copyNew = (s, d) => { if (!fs.existsSync(d)) fs.cpSync(s, d, { recursive: true }); };

mk('research');
const brandDst = path.join(P, 'brand.json');
if (!fs.existsSync(brandDst)) {
  if (!profile) { console.error(`no brand.json in ${P}: pass --profile <id> (profiles in ${PROFILES}; the video-profile skill makes one)`); process.exit(1); }
  const PD = path.join(PROFILES, profile);
  if (!fs.existsSync(path.join(PD, 'brand.json'))) { console.error(`profile "${profile}" not found in ${PROFILES}`); process.exit(1); }
  fs.copyFileSync(path.join(PD, 'brand.json'), brandDst);
  if (fs.existsSync(path.join(PD, 'assets'))) for (const sub of fs.readdirSync(path.join(PD, 'assets'))) {
    const s = path.join(PD, 'assets', sub); if (!fs.statSync(s).isDirectory()) continue;
    mk('assets/' + sub); for (const f of fs.readdirSync(s)) copyNew(path.join(s, f), path.join(P, 'assets', sub, f));
  }
}
// a logo path in brand.json whose file isn't in the project is cleared, so the engines use the text mark instead of a missing picture
{ const b = JSON.parse(fs.readFileSync(brandDst, 'utf8')); let changed = false;
  for (const k of ['light', 'dark']) if (b.logo && b.logo[k] && !fs.existsSync(path.join(P, b.logo[k]))) { b.logo[k] = ''; changed = true; }
  if (changed) fs.writeFileSync(brandDst, JSON.stringify(b, null, 2)); }
if (scriptOnly) { console.log(`Ready for scripting: ${P} (brand.json from ${profile || 'existing copy'}, research/).`); process.exit(0); }

for (const d of ['build', 'assets/photos', 'assets/broll', 'assets/frames', 'assets/music', 'assets/sfx', 'assets/fonts', 'assets/logos', 'assets/maps', 'out']) mk(d);
for (const f of ['core.js', 'render.mjs', 'frames.py', 'qa.py', 'srt.py', 'tts_elevenlabs.py', 'tts_kokoro.py', 'mix.py', 'video.html', 'package.json'])
  copyNew(path.join(E, f), path.join(P, 'build', f));
for (const f of ['py.mjs', 'setup.mjs']) copyNew(path.resolve(E, '..', '..', 'video-short', 'engine', f), path.join(P, 'build', f));
if (fs.existsSync(FONTS)) for (const f of fs.readdirSync(FONTS)) copyNew(path.join(FONTS, f), path.join(P, 'assets', 'fonts', f));
const scenes = path.join(P, 'build', 'scenes.js');
if (!fs.existsSync(scenes)) fs.writeFileSync(scenes, "let LN = {}, DATA = null;\nfunction shot(id, start, end, fn) { TL.shots.push({ id, start: +start.toFixed(3), end: +end.toFixed(3), fn }); }\nfunction buildTimeline() { TL.shots = []; TL.fx = []; TL.music = []; TL.clips = []; TL.duration = 10; }\n");
if (!fs.existsSync(path.join(P, 'build', 'node_modules', 'puppeteer-core'))) {
  const r = spawnSync('npm install --silent --no-audit --no-fund', { cwd: path.join(P, 'build'), stdio: 'inherit', shell: true });
  if (r.status !== 0) { console.error('npm install failed in ' + path.join(P, 'build')); process.exit(1); }
}
console.log(`Scaffolded ${P}: engine in build/, brand.json from ${profile || 'existing copy'}, fonts and logos in assets/.`);
