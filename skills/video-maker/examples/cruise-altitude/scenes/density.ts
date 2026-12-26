// b2 — "the air is less than a third as dense": a cut-away view from the ground to cruise height.
// Two round magnifiers sample the air: crowded near the fields, sparse beside the cruising jet (31 % as many dots).
// A dashed sight line joins each lens to where it samples. Tag "31%" pops on "third".
import { el, f } from '../../../lib/ink.ts';
import { seeded } from '../../../lib/motion.ts';
import { W, H, SP, camera, DUR, priceTag, oval } from '../common.ts';
import { g, sky, puff, jet, stars, INK, CREAM } from './_air.ts';

const GROUND = 430;

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(3502), defs = ink.defs;
  sky(svg, defs, 'dn-sky', [[0, '#1B2A4C'], [0.3, '#34558A'], [0.62, '#7FB3D9'], [0.8, '#BFDDF0'], [1, '#E7F2F8']]);
  const twinkle = stars(svg, rnd, 30, -40, 90);
  // faint altitude rungs across the sky: equal height steps from the ground up
  const rungs: string[] = []; for (let i = 1; i <= 7; i++) { const y = GROUND - i * 52; rungs.push(`M-60 ${y} L${W + 60} ${y}`); }
  el('path', { d: rungs.join(' '), stroke: '#ffffff', 'stroke-width': 0.8, 'stroke-dasharray': '2 8', opacity: 0.35, fill: 'none' }, svg);
  const clouds = g(svg, { filter: ink.filter });
  puff(clouds, 120, 300, 120, '#F4F8FB', 0.95); puff(clouds, 470, 340, 90, '#F4F8FB', 0.9); puff(clouds, 760, 315, 140, '#F4F8FB', 0.95);

  // ground: rolling fields, a road, a small town and trees
  const land = g(svg, { filter: ink.filter });
  el('path', { d: `M-60 ${GROUND + 6} C120 ${GROUND - 14} 300 ${GROUND + 8} 480 ${GROUND - 4} C660 ${GROUND - 16} 820 ${GROUND + 4} ${W + 60} ${GROUND - 6} L${W + 60} ${H + 60} L-60 ${H + 60}Z`, fill: '#B9CF8E', stroke: INK, 'stroke-width': SP * 0.8 }, land);
  el('path', { d: `M-60 ${GROUND + 40} C200 ${GROUND + 26} 420 ${GROUND + 48} 640 ${GROUND + 34} C780 ${GROUND + 26} 880 ${GROUND + 36} ${W + 60} ${GROUND + 30} L${W + 60} ${H + 60} L-60 ${H + 60}Z`, fill: '#CFDDA6', stroke: INK, 'stroke-width': SP * 0.6 }, land);
  el('path', { d: `M560 ${H + 60} C600 ${GROUND + 60} 660 ${GROUND + 20} 720 ${GROUND - 2}`, fill: 'none', stroke: '#F3EBDD', 'stroke-width': 7, 'stroke-linecap': 'round' }, land);
  const roofs = ['#C9634A', '#D9A441', '#8FA6C4', '#C9634A', '#E2D6C2'];
  for (let i = 0; i < 9; i++) { const x = 650 + i * 26 + rnd(-4, 4), y = GROUND - 4 + (i % 3) * 10, w = 18 + rnd(0, 6), h = 12 + rnd(0, 6);
    el('path', { d: `M${f(x)} ${f(y)} L${f(x)} ${f(y - h)} L${f(x + w)} ${f(y - h)} L${f(x + w)} ${f(y)}Z`, fill: CREAM, stroke: INK, 'stroke-width': SP * 0.6 }, land);
    el('path', { d: `M${f(x - 2)} ${f(y - h)} L${f(x + w / 2)} ${f(y - h - 9)} L${f(x + w + 2)} ${f(y - h)}Z`, fill: roofs[i % roofs.length], stroke: INK, 'stroke-width': SP * 0.6 }, land); }
  for (let i = 0; i < 14; i++) { const x = rnd(-20, 600), y = GROUND + rnd(2, 30), r = rnd(6, 11);
    el('path', { d: `M${f(x)} ${f(y)} L${f(x)} ${f(y - r)}`, stroke: INK, 'stroke-width': SP * 0.6 }, land);
    el('path', { d: oval(x, y - r - r * 0.6, r * 0.8, r), fill: i % 2 ? '#7FA65A' : '#93B867', stroke: INK, 'stroke-width': SP * 0.6 }, land); }

  // the cruising jet high on the right, small, with contrails
  const plane = jet(svg, defs, 'dn-jet', { contrail: 260, filter: ink.filter });

  // two magnifiers: air near the ground (left, low) and at cruise (right, high)
  const lens = (cx: number, cy: number, r: number, n: number, id: string, tx: number, ty: number) => {
    const L = g(svg);
    el('path', { d: `M${f(cx + (tx - cx) * (r / Math.hypot(tx - cx, ty - cy)))} ${f(cy + (ty - cy) * (r / Math.hypot(tx - cx, ty - cy)))} L${tx} ${ty}`, stroke: '#ffffff', 'stroke-width': 1.4, 'stroke-dasharray': '4 5', fill: 'none', opacity: 0.9 }, L);
    el('circle', { cx: tx, cy: ty, r: 5, fill: 'none', stroke: '#ffffff', 'stroke-width': 1.4 }, L);
    const clip = el('clipPath', { id }, defs); el('circle', { cx, cy, r }, clip);
    el('circle', { cx, cy, r, fill: 'rgba(245,250,255,0.92)' }, L);
    const dotsG = g(L, { 'clip-path': `url(#${id})` });
    const D = Array.from({ length: n }, () => { const a = rnd(0, 6.283), q = Math.sqrt(rnd(0, 1)) * (r - 6);
      return { x: cx + Math.cos(a) * q, y: cy + Math.sin(a) * q, ph: rnd(0, 6.28), sp: rnd(1.4, 2.6), n: el('path', { fill: '#3D6FB0' }, dotsG) }; });
    const rim = g(L, { filter: ink.filter });
    el('circle', { cx, cy, r, fill: 'none', stroke: INK, 'stroke-width': SP * 2.6 }, rim);
    el('circle', { cx, cy, r: r + 5, fill: 'none', stroke: CREAM, 'stroke-width': SP * 3.2 }, rim);
    el('circle', { cx, cy, r: r + 8.5, fill: 'none', stroke: INK, 'stroke-width': SP * 1.1 }, rim);
    el('path', { d: `M${f(cx - r * 0.55)} ${f(cy - r * 0.62)} A${r * 0.8} ${r * 0.8} 0 0 1 ${f(cx + r * 0.1)} ${f(cy - r * 0.82)}`, fill: 'none', stroke: '#ffffff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.8 }, L);
    return (t: number) => D.forEach((d) => { const x = d.x + Math.sin(t * d.sp + d.ph) * 3, y = d.y + Math.cos(t * d.sp * 1.3 + d.ph) * 3; d.n.setAttribute('d', oval(x, y, 3.6, 3.6)); });
  };
  const near = lens(250, 300, 78, 96, 'dn-c1', 300, GROUND + 10);
  const high = lens(570, 150, 78, 30, 'dn-c2', 712, 134);

  const tag = priceTag(svg, { text: 'AIR: 31%', sub: 'OF SEA-LEVEL DENSITY', x: 330, y: 120, size: 40, rot: -3 });
  const cam = camera(svg, [24, 14, W - 48, H - 27], [0, 0, W, H], DUR);
  return {
    draw(t: number) {
      cam(t);
      twinkle(t, 0.8);
      clouds.setAttribute('transform', `translate(${f(-t * 4)} 0)`);
      plane.g.setAttribute('transform', `translate(${f(760 + t * 14)} ${f(112 + Math.sin(t * 0.8) * 1.5)}) scale(0.62)`);
      plane.draw(t);
      near(t); high(t);
      tag.draw(t);
    },
  };
}
