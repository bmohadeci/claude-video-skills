// Watercolour travel-sketchbook style. One page, many shots: ?scene=<name>&dur=<seconds>&tag=<seconds>&debug
// (debug = deterministic stepping for capture). Each scene is scenes/<name>.ts and exports build(svg, ink) → { draw(t, dt) };
// ink = { defs, filter } where filter is the loose-ink wobble. Files starting with _ are helpers.
// Layers: the SVG painting (camera moves its viewBox) under a frame-locked paper canvas (multiply), so the tooth never swims.
import { el, run } from '../../lib/ink.ts';
import { W, H, THEME } from './common.ts';
import { SET } from './theme.ts';
import { inkFilter } from './_wash.ts';
import { paperCanvas } from './_paper.ts';

type Scene = { draw: (t: number, dt: number) => void };
type Builder = (svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) => Scene;
const mods = import.meta.glob<{ build: Builder }>('./scenes/*.ts');

const name = new URLSearchParams(location.search).get('scene') || 'cove';
const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice', role: 'img' });
svg.style.color = THEME.ink;
svg.style.setProperty('--paper', THEME.paper);
document.body.style.background = THEME.paper;
document.body.appendChild(svg);
const defs = el('defs', {}, svg);
const ink = { defs, filter: inkFilter(defs) };

async function start() {
  if (!SET) { document.body.innerHTML = '<p style="font:24px system-ui;padding:40px">Set the account\'s colours and tag font in theme.ts (and SET = true) before drawing.</p>'; throw new Error('theme not set'); }
  await document.fonts.load(`${THEME.tagWeight} 40px "${THEME.tagFont}"`);
  const dpr = window.devicePixelRatio || 1;
  const paper = paperCanvas(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr));
  paper.className = 'paper';
  document.body.appendChild(paper);
  const m = mods[`./scenes/${name}.ts`]; if (!m) throw new Error('no scene ' + name);
  const scene = (await m()).build(svg, ink);
  (window as any).__scene = scene;
  run((t, dt) => scene.draw(t, dt));
}
start();
