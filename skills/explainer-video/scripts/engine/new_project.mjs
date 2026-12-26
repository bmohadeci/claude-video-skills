// Scaffold a video project on the local disk (never inside a synced cloud folder: renders are gigabytes).
// usage: node ~/.explainer-video/engine/new_project.mjs <slug> --profile <page id> [--root "~/Explainer Videos"]
// The page's brand.json and logos are copied from ~/.claude/video-profiles/<id>/ into the project.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const slug = (args[0] || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
if (!slug) { console.error('usage: new_project.mjs <slug>'); process.exit(1); }
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > -1 ? args[i + 1] : d; };
const root = opt('root', path.join(os.homedir(), 'Explainer Videos')).replace(/^~/, os.homedir());
const proj = path.join(root, slug);
if (fs.existsSync(path.join(proj, 'script.json'))) { console.log('project already exists:', proj); process.exit(0); }
for (const d of ['chapters', 'research', 'assets/img', 'assets/clips', 'assets/music', 'assets/_src', 'assets/_sheets', 'vo', 'renders', 'qa', 'output']) fs.mkdirSync(path.join(proj, d), { recursive: true });
const engine = path.dirname(fileURLToPath(import.meta.url));
// a junction needs no admin rights on Windows; elsewhere it is an ordinary directory symlink
try { fs.symlinkSync(engine, path.join(proj, 'engine'), 'junction'); } catch (e) { if (e.code !== 'EEXIST') throw e; }
const profile = opt('profile', null), PROFILES = process.env.VIDEO_PROFILES || path.join(os.homedir(), '.claude', 'video-profiles');
if (profile) {
  const PD = path.join(PROFILES, profile);
  if (!fs.existsSync(path.join(PD, 'brand.json'))) { console.error(`profile "${profile}" not found in ${PROFILES}`); process.exit(1); }
  fs.copyFileSync(path.join(PD, 'brand.json'), path.join(proj, 'brand.json'));
  if (fs.existsSync(path.join(PD, 'assets'))) fs.cpSync(path.join(PD, 'assets'), path.join(proj, 'assets'), { recursive: true, force: false });
} else console.error('note: no --profile given, so the video has no page branding (brand.json missing)');
const tpl = path.join(engine, 'templates');
fs.copyFileSync(path.join(tpl, 'chapter.html'), path.join(proj, 'chapters', '_template.html'));
fs.writeFileSync(path.join(proj, 'script.json'), JSON.stringify({ title: '', voice: 'af_heart', speed: 0.97, gap: 0.42, chapters: [{ id: 'ch0', name: 'Cold open', lines: [['a1', 'First narration line.'], ['a2', 'A line followed by an extra pause.', 0.6]] }] }, null, 1));
fs.writeFileSync(path.join(proj, 'project.json'), JSON.stringify({ slug, title: '', tone: 'neutral', music: { default: 'km_lightless_dawn.mp3' }, musicGain: {}, musicLevel: 0.45 }, null, 1));
fs.writeFileSync(path.join(proj, 'assets', 'manifest.json'), '[]');
console.log(proj);
