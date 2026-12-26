// usage: node new_short.mjs "<project folder>" <slug> [--profile <id>] [--pro] [--wide|--tall|--square]
//   --profile  the person's page profile (~/.claude/video-profiles/<id>/): brand.json is made from it (brand_from_profile.mjs) and its
//              fonts/logos copied in. Without it the first video gets the placeholder brand.json to fill in with the person (references/brand.md).
//   --pro      the professional starter page (pro.html: crossfades, clean titles, charts, subtitles; horizontal unless --tall or --square)
//   --wide     1920x1080; --tall 1080x1920 (the social page's default); --square 1080x1080
// Creates <project>/shorts/<slug>/ with the page template, and <project>/build/ with the engine (shared by every video in the project).
// Inside an existing project nothing is overwritten.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const E = path.dirname(fileURLToPath(import.meta.url)), SK = path.dirname(E);
const args = process.argv.slice(2); let profile = null, TPL = 'short.html', SHAPE = null; const pos = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--profile') profile = args[++i];
  else if (a === '--pro') TPL = 'pro.html';
  else if (a === '--wide') SHAPE = [1920, 1080]; else if (a === '--tall') SHAPE = [1080, 1920]; else if (a === '--square') SHAPE = [1080, 1080];
  else if (a.startsWith('--')) { console.error('unknown option ' + a); process.exit(1); } else pos.push(a);
}
const [P, SLUG] = pos;
if (!P || !SLUG) { console.error('usage: node new_short.mjs <project folder> <slug> [--profile <id>] [--pro] [--wide|--tall|--square]'); process.exit(1); }
const PROFILES = process.env.VIDEO_PROFILES || path.join(os.homedir(), '.claude', 'video-profiles');
const VS_FONTS = path.join(os.homedir(), '.claude', 'skills', 'video-short', 'assets', 'fonts');
const mk = d => fs.mkdirSync(path.join(P, d), { recursive: true });
const copyNew = (src, dst) => { if (fs.existsSync(src) && !fs.existsSync(dst)) fs.cpSync(src, dst, { recursive: true }); };

for (const d of ['build', `shorts/${SLUG}/img`, 'assets/photos', 'assets/broll', 'assets/frames', 'assets/music', 'assets/sfx', 'assets/fonts', 'assets/brand', 'out/vo']) mk(d);
for (const f of ['tts_short.py', 'local_tts.py', 'render_short.mjs', 'short-engine.js', 'mix_short.py', 'frames_short.py', 'thumbs_short.mjs', 'py.mjs', 'setup.mjs'])
  fs.copyFileSync(path.join(E, f), path.join(P, 'build', f));
copyNew(path.join(E, 'package.json'), path.join(P, 'build', 'package.json'));
for (const f of fs.readdirSync(path.join(SK, 'assets', 'fonts'))) copyNew(path.join(SK, 'assets', 'fonts', f), path.join(P, 'assets', 'fonts', f));

const brandDst = path.join(P, 'brand.json');
if (!fs.existsSync(brandDst)) {
  if (profile) {
    const PD = path.join(PROFILES, profile);
    if (!fs.existsSync(path.join(PD, 'brand.json'))) { console.error(`profile "${profile}" not found in ${PROFILES}`); process.exit(1); }
    const r = spawnSync(process.execPath, [path.join(E, 'brand_from_profile.mjs'), profile, brandDst], { stdio: 'inherit' });
    if (r.status !== 0) process.exit(1);
    if (fs.existsSync(path.join(PD, 'assets'))) for (const sub of fs.readdirSync(path.join(PD, 'assets'))) {
      const s = path.join(PD, 'assets', sub); if (!fs.statSync(s).isDirectory()) continue;
      mk('assets/' + sub); for (const f of fs.readdirSync(s)) copyNew(path.join(s, f), path.join(P, 'assets', sub, f));
    }
    // profile fonts that live with video-short (e.g. Clash Display) are copied from there
    const b = JSON.parse(fs.readFileSync(brandDst, 'utf8'));
    for (const list of Object.values(b.fonts || {})) for (const [file] of list) {
      if (String(file).startsWith('local:') || fs.existsSync(path.join(P, file))) continue;
      copyNew(path.join(VS_FONTS, path.basename(file)), path.join(P, file));
      if (!fs.existsSync(path.join(P, file))) console.error('font missing, fix brand.json: ' + file);
    }
  } else {
    fs.copyFileSync(path.join(SK, 'brand', 'brand.json'), brandDst);
    for (const f of fs.readdirSync(path.join(SK, 'brand'))) if (f.endsWith('.png')) copyNew(path.join(SK, 'brand', f), path.join(P, 'assets', 'brand', f));
    console.log('Placeholder brand.json: fill it in with the person (references/brand.md), or rerun with --profile <id>.');
  }
}
{ const b = JSON.parse(fs.readFileSync(brandDst, 'utf8')); let changed = false;   // a logo that isn't there falls back to the handle
  for (const k of ['light', 'dark']) if (b.logo && b.logo[k] && !fs.existsSync(path.join(P, b.logo[k]))) { b.logo[k] = ''; changed = true; }
  if (changed && b.corner === 'logo' && !b.logo.light && !b.logo.dark) b.corner = b.handle ? 'handle' : 'none';
  if (changed) fs.writeFileSync(brandDst, JSON.stringify(b, null, 1)); }

const sd = path.join(P, 'shorts', SLUG);
if (!fs.existsSync(path.join(sd, 'page.html'))) {
  let html = fs.readFileSync(path.join(E, TPL), 'utf8');
  if (SHAPE) html = html.replace(/<canvas id="c" width="\d+" height="\d+">/, `<canvas id="c" width="${SHAPE[0]}" height="${SHAPE[1]}">`);
  fs.writeFileSync(path.join(sd, 'page.html'), html);
}
copyNew(path.join(E, 'thumbs.html'), path.join(sd, 'thumbs.html'));
const w = (f, s) => { if (!fs.existsSync(path.join(sd, f))) fs.writeFileSync(path.join(sd, f), s); };
w('handoff.md', `# Handoff: ${SLUG} (current state only; overwrite, don't append)\n\n## Account settings\n\n## Approved\n\n## Decisions in force\n\n## Open notes\n`);
w('history.md', `# History: ${SLUG} (dated log; agents don't read it)\n`);
w('script.txt', '# lang: en\nh1 | [excited] First line, the hook, about the viewer!\n');
if (!fs.existsSync(path.join(P, 'build', 'node_modules', 'puppeteer-core'))) {
  const r = spawnSync('npm install --silent --no-audit --no-fund', { cwd: path.join(P, 'build'), stdio: 'inherit', shell: true });
  if (r.status !== 0) { console.error('npm install failed in ' + path.join(P, 'build')); process.exit(1); }
}
console.log(`Ready: ${sd}  (handoff.md, script.txt, page.html, thumbs.html, img/). Engine in ${path.join(P, 'build')}, assets in ${path.join(P, 'assets')}, brand profile in ${brandDst}.`);
