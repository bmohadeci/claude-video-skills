// Krabi line-art example shots. ?scene=<name>&dur=<s>&tag=<s>&debug for deterministic capture.
// Each scene lives in scenes/<name>.ts and exports build(svg, ink) → { draw(t, dt) }.
import { el, inkDefs, run } from '../../../lib/ink.ts';
import { W, H, PAPER_HEX, INK_HEX } from './common.ts';
import { buildCove } from './cove.ts';
import { buildMarket } from './market.ts';

type Scene = { draw: (t: number, dt: number) => void };
type Builder = (svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) => Scene;
const mods = import.meta.glob<{ build: Builder }>('./scenes/*.ts');

const q = new URLSearchParams(location.search);
const name = q.get('scene') || ({ s01: 'cove', s02: 'market' } as Record<string, string>)[q.get('shot') || 's01'] || 'cove';
const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid slice', role: 'img' });
svg.style.color = INK_HEX;
svg.style.setProperty('--paper', PAPER_HEX);
document.body.appendChild(svg);
const ink = inkDefs(svg, 'k');

async function start() {
  await document.fonts.load('700 40px "Space Mono"');
  let build: Builder;
  if (name === 'cove') build = buildCove; else if (name === 'market') build = buildMarket;
  else { const m = mods[`./scenes/${name}.ts`]; if (!m) throw new Error('no scene ' + name); build = (await m()).build; }
  const scene = build(svg, ink);
  (window as any).__scene = scene;
  run((t, dt) => scene.draw(t, dt));
}
start();
