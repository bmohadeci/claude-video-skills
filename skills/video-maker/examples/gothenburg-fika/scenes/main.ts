// One page, many shots: ?scene=<name>&dur=<seconds>&tag=<seconds>&debug  (debug = deterministic stepping for capture).
// Each scene is scenes/<name>.ts and exports build(r) → { draw(t, dt) }. Files starting with _ are helpers.
//
// How a frame is made: the scene paints ink densities into r.ctx (one RGB canvas: red = ink a, green = ink b,
// blue = ink c) in 540 × 960 scene units, then _riso.ts prints that onto paper at 1080 × 1920 (see _riso.ts).
import { run } from '../../lib/ink.ts';
import { W, H, PX } from './common.ts';
import { SET, THEME } from './theme.ts';
import { compositor } from './_riso.ts';
import type { Riso } from './_draw.ts';

type Scene = { draw: (t: number, dt: number) => void };
const mods = import.meta.glob<{ build: (r: Riso) => Scene }>('./scenes/*.ts');
const Q = new URLSearchParams(location.search);
const name = Q.get('scene') || 'cove';
const WP = W * PX, HP = H * PX;

const out = document.createElement('canvas'); out.width = WP; out.height = HP;
document.body.appendChild(out);
const octx = out.getContext('2d')!;
const plates = document.createElement('canvas'); plates.width = WP; plates.height = HP;
const ctx = plates.getContext('2d', { alpha: false, willReadFrequently: true })!;

async function start() {
  if (!SET) { document.body.innerHTML = '<p style="font:24px system-ui;padding:40px">Set the account\'s inks and tag font in theme.ts (and SET = true) before drawing.</p>'; throw new Error('theme not set'); }
  await document.fonts.load(`${THEME.tagWeight} 40px "${THEME.tagFont}"`);
  const m = mods[`./scenes/${name}.ts`]; if (!m) throw new Error('no scene ' + name);
  const comp = compositor(WP, HP);
  const img = octx.createImageData(WP, HP);
  img.data.fill(255);
  const r: Riso = { ctx, W, H };
  const scene = (await m()).build(r);
  (window as any).__scene = scene;
  let last = 0;
  const present = () => { comp.render(ctx.getImageData(0, 0, WP, HP).data, last, img.data); octx.putImageData(img, 0, 0); };
  const frame = (t: number, dt: number) => {
    last = t;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, WP, HP);
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    scene.draw(t, dt);
  };
  const debug = Q.has('debug');
  run((t, dt) => { frame(t, dt); if (!debug) present(); });
  if (debug) {
    // __step advances in 1/60 s ticks; print once per call, not once per tick (printing is the expensive part)
    const step = window.__step!;
    window.__step = (s = 1) => { const t = step(s); present(); return t; };
    present();
  }
}
start();
