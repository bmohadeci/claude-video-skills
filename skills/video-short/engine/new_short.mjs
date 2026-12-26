// usage: node new_short.mjs "<project folder>" <slug> [--profile <id>]
// Creates <project>/shorts/<slug>/ with the page template, and <project>/build/ with the Short engine (reused by every Short in the project).
// The page's look comes from its profile (~/.claude/video-profiles/<id>/): brand.json is copied to <project>/brand.json and the
// profile's assets/ (logos, fonts) into <project>/assets/. Inside a long-film project the existing build/, assets/ and brand.json are reused;
// nothing there is overwritten.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const E = path.dirname(fileURLToPath(import.meta.url)), SK = path.dirname(E);
const args = process.argv.slice(2), pi = args.indexOf('--profile'), profile = pi >= 0 ? args.splice(pi, 2)[1] : null;
const [P, SLUG] = args;
if (!P || !SLUG) { console.error('usage: node new_short.mjs <project folder> <slug> [--profile <id>]'); process.exit(1); }
const PROFILES = process.env.VIDEO_PROFILES || path.join(os.homedir(), '.claude', 'video-profiles');
const mk = d => fs.mkdirSync(path.join(P, d), { recursive: true });
const copyNew = (src, dst) => { if (!fs.existsSync(dst)) fs.cpSync(src, dst, { recursive: true }); };

// brand: the project's own copy wins; otherwise the named profile
const brandDst = path.join(P, 'brand.json');
if (!fs.existsSync(brandDst)) {
  if (!profile) { console.error(`no brand.json in ${P}: pass --profile <id> (profiles in ${PROFILES}; the video-profile skill makes one)`); process.exit(1); }
  const PD = path.join(PROFILES, profile);
  if (!fs.existsSync(path.join(PD, 'brand.json'))) { console.error(`profile "${profile}" not found in ${PROFILES}`); process.exit(1); }
  mk('.'); fs.copyFileSync(path.join(PD, 'brand.json'), brandDst);
  if (fs.existsSync(path.join(PD, 'assets'))) for (const sub of fs.readdirSync(path.join(PD, 'assets'))) {
    const s = path.join(PD, 'assets', sub); if (!fs.statSync(s).isDirectory()) continue;
    mk('assets/' + sub); for (const f of fs.readdirSync(s)) copyNew(path.join(s, f), path.join(P, 'assets', sub, f));
  }
}

// a logo path in brand.json whose file isn't in the project is cleared, so the engines use the text mark instead of a missing picture
{ const b = JSON.parse(fs.readFileSync(brandDst, 'utf8')); let changed = false;
  for (const k of ['light', 'dark']) if (b.logo && b.logo[k] && !fs.existsSync(path.join(P, b.logo[k]))) { b.logo[k] = ''; changed = true; }
  if (changed) fs.writeFileSync(brandDst, JSON.stringify(b, null, 2)); }
for (const d of ['build', `shorts/${SLUG}/img`, 'assets/photos', 'assets/broll', 'assets/frames', 'assets/music', 'assets/sfx', 'assets/fonts', 'assets/logos', 'out/vo']) mk(d);
for (const f of ['tts_short.py', 'render_short.mjs', 'mix_short.py', 'frames_short.py', 'thumbs_short.mjs', 'build_review.py', 'review.html', 'py.mjs', 'setup.mjs', 'interleave_duo.py'])
  fs.copyFileSync(path.join(E, f), path.join(P, 'build', f));
copyNew(path.join(E, 'package.json'), path.join(P, 'build', 'package.json'));
for (const f of fs.readdirSync(path.join(SK, 'assets', 'fonts'))) copyNew(path.join(SK, 'assets', 'fonts', f), path.join(P, 'assets', 'fonts', f));
// fonts the video-setup skill downloaded on this computer (Clash Display, Vazirmatn): not shipped with the plugin
{ const UF = process.env.VIDEO_FONTS || path.join(os.homedir(), '.claude', 'video-skills', 'fonts');
  if (fs.existsSync(UF)) for (const f of fs.readdirSync(UF)) copyNew(path.join(UF, f), path.join(P, 'assets', 'fonts', f)); }
const sd = path.join(P, 'shorts', SLUG);
copyNew(path.join(E, 'short.html'), path.join(sd, 'page.html'));
const brand = JSON.parse(fs.readFileSync(brandDst, 'utf8'));
const lang = Object.keys(brand.voices || {})[0] || 'en';
if (!fs.existsSync(path.join(sd, 'handoff.md'))) fs.writeFileSync(path.join(sd, 'handoff.md'), `# Handoff: ${SLUG}

## Page settings

## Approved

## Notes

## Decisions

## Open
`);
if (!fs.existsSync(path.join(sd, 'script.txt'))) fs.writeFileSync(path.join(sd, 'script.txt'), `# lang: ${lang}\nh1 | [excited] First line, the hook, about the viewer!\n`);
if (!fs.existsSync(path.join(P, 'build', 'node_modules', 'puppeteer-core'))) {
  const r = spawnSync('npm install --silent --no-audit --no-fund', { cwd: path.join(P, 'build'), stdio: 'inherit', shell: true });
  if (r.status !== 0) { console.error('npm install failed in ' + path.join(P, 'build')); process.exit(1); }
}
console.log(`Ready: ${sd}  (handoff.md, script.txt, page.html, img/). Page: ${brand.name || '(unnamed)'} ${brand.handle || ''}. Engine in ${path.join(P, 'build')}, assets in ${path.join(P, 'assets')}.`);
