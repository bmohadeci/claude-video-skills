// A starter shot: open sea at golden hour, a sailboat riding the swell, gulls, drifting clouds, a slow push-in and a tag.
// Replace it with the reel's first real scene; keep the shape (build → draw) and the rules in SKILL.md.
import { el, pen, paint, f } from '../../../lib/ink.ts';
import { spring } from '../../../lib/motion.ts';
import { W, H, SP, THEME, tone, camera, DUR, priceTag } from '../common.ts';

const HORIZON = 520;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const sky = el('linearGradient', { id: 'f-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, ink.defs);
  el('stop', { offset: 0, 'stop-color': THEME.paper }, sky);
  el('stop', { offset: 1, 'stop-color': tone(THEME.paper, THEME.accent2, 0.35) }, sky);
  el('rect', { x: -60, y: -60, width: W + 120, height: HORIZON + 62, fill: 'url(#f-sky)' }, svg);
  el('path', { d: `M-60 ${HORIZON} L${W + 60} ${HORIZON} L${W + 60} ${H + 60} L-60 ${H + 60}Z`, fill: THEME.water }, svg);
  const g = el('g', { filter: ink.filter }, svg);
  el('circle', { cx: 380, cy: HORIZON - 34, r: 30, fill: tone(THEME.paper, THEME.accent2, 0.6) }, g);
  pen(g, SP).setAttribute('d', `M-60 ${HORIZON} L${W + 60} ${HORIZON}`);
  const waves = Array.from({ length: 26 }, () => pen(g, SP * 0.5));
  const clouds = [[90, 120], [330, 80], [460, 190]].map(([x, y]) => ({ n: pen(g, SP * 0.6), x, y }));
  const gulls = [0, 1, 2].map((i) => ({ n: pen(g, SP * 0.8), x: 80 + i * 60, y: 230 + i * 22 }));
  const boat = el('g', {}, g);
  paint(boat, THEME.paper, SP).setAttribute('d', 'M-46 0 L46 0 L34 16 L-34 16Z');
  paint(boat, THEME.paper, SP).setAttribute('d', 'M2 -4 L2 -96 L44 -8Z');
  paint(boat, THEME.accent, SP).setAttribute('d', 'M-4 -6 L-4 -80 L-38 -8Z');
  pen(boat, SP).setAttribute('d', 'M0 0 L0 -100');
  const heave = spring(18, 3), roll = spring(14, 2.5);
  const tag = priceTag(svg, { text: '$99', x: 270, y: 300 });
  const cam = camera(svg, [0, 0, W, H], [24, 40, W - 48, H - 72], DUR);
  return {
    draw(t: number, dt: number) {
      cam(t);
      waves.forEach((w, i) => { const y = HORIZON + 18 + (i * 37) % 420, x = ((i * 97 + t * (10 + (i % 4) * 4)) % 620) - 60, l = 14 + (y - HORIZON) * 0.08;
        w.setAttribute('d', `M${f(x)} ${f(y)} q${f(l / 2)} -2 ${f(l)} 0`); });
      clouds.forEach((c) => { const x = c.x + t * 4; c.n.setAttribute('d', `M${f(x - 40)} ${c.y} a14 11 0 0 1 26 -4 a18 14 0 0 1 34 0 a12 10 0 0 1 20 4 Z`); });
      gulls.forEach((b, i) => { const x = b.x + t * 22, y = b.y - t * 3, fl = Math.sin(t * 6 + i * 2) * 3;
        b.n.setAttribute('d', `M${f(x - 8)} ${f(y + fl)} Q${f(x - 4)} ${f(y - 3)} ${f(x)} ${f(y + 1)} Q${f(x + 4)} ${f(y - 3)} ${f(x + 8)} ${f(y + fl)}`); });
      const swell = Math.sin(t * 1.6) * 4 + Math.sin(t * 2.7 + 1) * 2;
      const y = heave.step(swell, dt), r = roll.step(Math.cos(t * 1.6) * 3, dt);
      boat.setAttribute('transform', `translate(${f(250 + t * 6)} ${f(640 + y)}) rotate(${f(r)})`);
      tag.draw(t);
    },
  };
}
