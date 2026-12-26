// node <skill>/engine/new.mjs <project folder> <slug> [--example]
// First run copies the drawing kit, engine, fonts and brand files into the project. Each run adds shorts/<slug>/ and kit/reels/<slug>/. Never overwrites a file.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const SKILL = path.resolve(import.meta.dirname, '..');
const [dir, slug] = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!dir || !/^[\w-]+$/.test(slug || '')) { console.error('usage: new.mjs <project folder> <slug> [--example]'); process.exit(1); }
const P = path.resolve(dir), example = process.argv.includes('--example');
const copy = (from, to) => fs.cpSync(path.join(SKILL, from), path.join(P, to), { recursive: true, force: false, filter: s => !s.includes('node_modules') });
for (const d of ['engine', 'assets', 'kit']) copy(d, d);
for (const d of ['assets/music', 'assets/sfx', 'assets/frames', `shorts/${slug}`]) fs.mkdirSync(path.join(P, d), { recursive: true });
if (!example) fs.mkdirSync(path.join(P, 'kit', 'reels', slug, 'scenes'), { recursive: true });
copy('template/page.html', `shorts/${slug}/page.html`);
const put = (f, s) => { const p = path.join(P, 'shorts', slug, f); if (!fs.existsSync(p)) fs.writeFileSync(p, s); };
if (example) copy('samples/example-shots.json', `shorts/${slug}/shots.json`);
else {
  copy('kit/reels/_template', `kit/reels/${slug}`);
  put('script.txt', '# voice: PUT_AN_ELEVENLABS_VOICE_ID_HERE\nh1 | [conversational] The claim, first.\n');
  put('facts.md', `# Facts: ${slug}\n\nEvery claim, price and time with its source link and check date.\n`);
}
if (!fs.existsSync(path.join(P, 'kit', 'node_modules'))) {
  // npm is a .cmd file on Windows, which Node only starts through a shell; the command is fixed text
  const r = spawnSync('npm install --no-audit --no-fund', { cwd: path.join(P, 'kit'), stdio: 'inherit', shell: true });
  if (r.status !== 0) { console.error('npm install failed in kit/'); process.exit(1); }
}
console.log(`Ready: ${path.join(P, 'shorts', slug)}${example ? '' : `\nScenes go in ${path.join(P, 'kit', 'reels', slug, 'scenes')}`}`);
