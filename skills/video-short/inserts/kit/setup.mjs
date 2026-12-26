#!/usr/bin/env node
// One-time setup for the video-short inserts (Windows-first): three.js into kit/node_modules, GSAP into kit/vendor.
// HyperFrames is fetched by npx on the first render. Safe to run again.
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const KIT = dirname(fileURLToPath(import.meta.url));
const sh = (c) => execSync(c, { cwd: KIT, stdio: 'inherit', shell: true });
for (const t of ['ffmpeg -version', 'npm -v']) { try { execSync(t, { stdio: 'ignore', shell: true }); } catch { console.error(`missing: ${t.split(' ')[0]}`); process.exit(1); } }
if (!existsSync(join(KIT, 'node_modules', 'three', 'build', 'three.module.js'))) {
  console.log('installing three.js 0.169.0 into kit/node_modules');
  sh('npm install --no-audit --no-fund --silent');
}
const g = join(KIT, 'vendor', 'gsap.min.js');
if (!existsSync(g)) {
  console.log('fetching GSAP 3.12.5 (cdnjs)');
  mkdirSync(dirname(g), { recursive: true });
  const r = await fetch('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js');
  if (!r.ok) { console.error('GSAP download failed', r.status); process.exit(1); }
  writeFileSync(g, Buffer.from(await r.arrayBuffer()));
}
console.log('ready');
