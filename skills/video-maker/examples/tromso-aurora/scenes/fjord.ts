// b5 — closing wide: the aurora at full strength over jagged fjord mountains, mirrored in still water; a small figure
// with a tripod on the snowy shore gives the scale. The camera pulls back.
import { el, f } from '../../../lib/ink.ts';
import { seeded } from '../../../lib/motion.ts';
import { W, H, SP, camera, DUR, smoothPath, oval } from '../common.ts';
import { g, sky, stars, aurora, reflect, peaks, spruce, NINK, DEEP, NAVY, DUSK, SNOW, SNOW_SH, ROCK, WARM, type P } from './_arctic.ts';

const HZ = 560, SHORE = 772;

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(6505), defs = ink.defs;
  sky(svg, defs, 'fj-sky', [[0, DEEP], [0.45, NAVY], [0.85, DUSK], [1, '#2c4470']], -80, HZ + 2);
  const twinkle = stars(svg, rnd, 200, -70, HZ - 40);
  const all = g(svg, { id: 'fj-all' });
  const a3 = aurora(all, defs, 'fj-a3', rnd, { x0: -80, x1: 620, base: 150, slope: 0.08, h: 140, amp: 14, fold: 12, speed: 0.9, rays: 70, seed: 9, width: 1.2 });
  a3.g.setAttribute('opacity', '0.55');
  const a2 = aurora(all, defs, 'fj-a2', rnd, { x0: -80, x1: 620, base: 300, slope: -0.12, h: 200, amp: 18, fold: 16, speed: 1.1, rays: 110, seed: 7 });
  const a1 = aurora(all, defs, 'fj-a1', rnd, { x0: -80, x1: 620, base: 380, slope: 0.1, h: 240, amp: 24, fold: 20, speed: 1.3, rays: 140, seed: 8 });

  const scene = g(svg, { filter: ink.filter, style: `color:${NINK}` });
  const mtns = g(scene, { id: 'fj-m' });
  peaks(mtns, rnd, [[-80, 470], [-40, 430], [0, 396], [30, 420], [62, 372], [96, 410], [130, 448], [170, 500], [210, 530], [250, HZ]], HZ + 1, { fill: ROCK, cap: 0.5, hatch: 10 });
  peaks(mtns, rnd, [[180, HZ], [230, 540], [280, 520], [320, 532], [360, 500], [400, 452], [430, 470], [460, 418], [496, 380], [530, 420], [570, 400], [620, 440]], HZ + 1, { fill: '#1d2a52', cap: 0.48, hatch: 10 });
  el('path', { d: `M-80 ${HZ} L620 ${HZ}`, stroke: NINK, 'stroke-width': SP * 0.8, fill: 'none', opacity: 0.8 }, scene);
  const lights: string[] = []; for (let i = 0; i < 10; i++) lights.push(`M${f(rnd(200, 380))} ${f(HZ - rnd(1, 5))} l0.01 0`);
  el('path', { d: lights.join(' '), stroke: WARM, 'stroke-width': 2, 'stroke-linecap': 'round', fill: 'none' }, scene);

  // still water mirroring sky and peaks
  const wg = el('linearGradient', { id: 'fj-w', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#1c2d5a' }, wg); el('stop', { offset: 1, 'stop-color': '#0b1430' }, wg);
  const water = g(svg);
  el('rect', { x: -80, y: HZ, width: 700, height: SHORE - HZ + 30, fill: 'url(#fj-w)' }, water);
  const clip = `M-80 ${HZ + 1} L620 ${HZ + 1} L620 ${SHORE + 30} L-80 ${SHORE + 30}Z`;
  reflect(water, defs, 'fj-ra', all, HZ, clip, 0.55, 2.5, 0.62);
  reflect(water, defs, 'fj-rm', mtns, HZ, clip, 0.7, 1.5, 0.62);
  const rip = Array.from({ length: 46 }, () => ({ x: rnd(-60, 600), y: HZ + 6 + Math.pow(rnd(0, 1), 1.2) * (SHORE - HZ - 6), n: el('path', { stroke: NINK, 'stroke-width': SP * 0.4, opacity: 0.4, fill: 'none', 'stroke-linecap': 'round' }, water) }));

  // snowy shore with rocks, spruces at the edges, a photographer and tripod
  const front = g(svg, { filter: ink.filter, style: `color:${NINK}` });
  el('path', { d: smoothPath([[-80, SHORE + 10], [80, SHORE - 6], [220, SHORE + 4], [380, SHORE - 2], [620, SHORE + 12]], false) + ` L620 ${H + 80} L-80 ${H + 80}Z`, fill: SNOW_SH, stroke: NINK, 'stroke-width': SP * 0.9 }, front);
  el('path', { d: smoothPath([[-80, SHORE + 70], [200, SHORE + 44], [420, SHORE + 60], [620, SHORE + 40]], false) + ` L620 ${H + 80} L-80 ${H + 80}Z`, fill: SNOW, opacity: 0.6 }, front);
  [[300, SHORE + 8, 30, 12], [348, SHORE + 14, 18, 8], [90, SHORE + 30, 24, 10]].forEach(([x, y, rx, ry]) => {
    el('path', { d: `M${x - rx} ${y} Q${x - rx * 0.8} ${y - ry * 1.6} ${x} ${y - ry * 1.7} Q${x + rx * 0.9} ${y - ry * 1.5} ${x + rx} ${y}Z`, fill: '#2b3458', stroke: NINK, 'stroke-width': SP * 0.7 }, front);
    el('path', { d: `M${x - rx * 0.7} ${y - ry * 1.2} Q${x} ${y - ry * 2} ${x + rx * 0.7} ${y - ry * 1.2} Q${x} ${y - ry * 1.5} ${x - rx * 0.7} ${y - ry * 1.2}Z`, fill: SNOW }, front);
  });
  spruce(front, rnd, -6, 1000, 230); spruce(front, rnd, 70, 990, 150); spruce(front, rnd, 530, 1010, 250); spruce(front, rnd, 462, 990, 140);
  // the photographer: a dark silhouette in a parka beside a tripod, facing the aurora
  const ph = g(front, { transform: `translate(236 ${SHORE + 22})` });
  el('path', { d: 'M-6 0 L-5 -14 M3 0 L2 -14', stroke: '#1b2140', 'stroke-width': 3.4, 'stroke-linecap': 'round', fill: 'none' }, ph);
  el('path', { d: 'M-8 -12 Q-10 -30 -4 -36 Q2 -38 6 -34 Q9 -26 7 -12Z', fill: '#C2492F', stroke: NINK, 'stroke-width': SP * 0.6 }, ph);
  el('path', { d: oval(1, -41, 4.6, 5), fill: '#1b2140', stroke: NINK, 'stroke-width': SP * 0.6 }, ph);
  el('path', { d: 'M-3 -45 Q1 -50 5 -45Z', fill: '#FFC93C', stroke: NINK, 'stroke-width': SP * 0.4 }, ph);
  el('path', { d: 'M5 -30 L16 -32', stroke: NINK, 'stroke-width': 2.6, 'stroke-linecap': 'round', fill: 'none' }, ph);
  el('path', { d: 'M22 -30 L14 0 M22 -30 L22 0 M22 -30 L30 0', stroke: NINK, 'stroke-width': SP * 0.7, fill: 'none' }, ph);
  el('path', { d: 'M16 -36 L28 -36 L28 -29 L16 -29Z', fill: '#1b2140', stroke: NINK, 'stroke-width': SP * 0.6 }, ph);

  const cam = camera(svg, [40, 60, W - 80, H - 142], [0, 0, W, H], DUR);
  return {
    draw(t: number, dt: number) {
      cam(t);
      twinkle(t, 0.75);
      a3.draw(t * 0.8 + 11); a2.draw(t + 5); a1.draw(t * 1.1);
      rip.forEach((r) => { let xx = r.x + t * 2.5; xx = ((xx + 60) % 680) - 60; const u = (r.y - HZ) / (SHORE - HZ), l = 5 + u * 18; r.n.setAttribute('d', `M${f(xx)} ${f(r.y)} q${f(l / 2)} ${f(-0.8 - u)} ${f(l)} 0`); });
      void dt; void (0 as unknown as P);
    },
  };
}
