// One page, many shots: ?scene=<name>&dur=<seconds>&tag=<seconds>&debug  (debug = deterministic stepping for capture).
// Each scene is scenes/<name>.ts and exports build(svg, kit) → { draw(t, dt) }. Files starting with _ are helpers.
// The print look comes from two layers: an SVG filter applied by CSS to the whole <svg> (rough printed edges plus a
// slight ink-registration fringe; _poster.ts → printDefs) and a print-texture canvas painted once over the page
// (_poster.ts → grainOverlay).
import { el, run } from '../../lib/ink.ts';
import { W, H, THEME } from './common.ts';
import { SET } from './theme.ts';
import { printDefs, grainOverlay, type Kit } from './_poster.ts';

type Scene = { draw: (t: number, dt: number) => void };
type Builder = (svg: SVGSVGElement, kit: Kit) => Scene;
const mods = import.meta.glob<{ build: Builder }>('./scenes/*.ts');

const name = new URLSearchParams(location.search).get('scene') || 'cove';
const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice', role: 'img' });
document.body.style.background = THEME.paper;
document.body.appendChild(svg);
const kit = printDefs(svg);
grainOverlay(document.body);

async function start() {
  if (!SET) { document.body.innerHTML = '<p style="font:24px system-ui;padding:40px">Set the account\'s colours and tag font in theme.ts (and SET = true) before drawing.</p>'; throw new Error('theme not set'); }
  await document.fonts.load(`${THEME.tagWeight} 40px "${THEME.tagFont}"`);
  const m = mods[`./scenes/${name}.ts`]; if (!m) throw new Error('no scene ' + name);
  const scene = (await m()).build(svg, kit);
  (window as any).__scene = scene;
  run((t, dt) => scene.draw(t, dt));
}
start();
