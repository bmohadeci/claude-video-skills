// b3 — polar night: midday twilight over the frozen fjord. The sun's path (dashed) arcs from left to right but stays
// under the horizon; the sun slides along it as a ghost, only its glow tints the sky. Snowy shore with lit windows at noon.
import { el, f } from '../../../lib/ink.ts';
import { seeded } from '../../../lib/motion.ts';
import { W, H, SP, camera, DUR, smoothPath, priceTag, TAG_T, oval, clamp, smooth } from '../common.ts';
import { g, sky, stars, peaks, spruce, house, NINK, SNOW, SNOW_SH, WARM, type P } from './_arctic.ts';

const HZ = 506, SHORE = 712;
const arcPt = (u: number): P => { const x = -40 + 620 * u, y = HZ + 34 + 150 * Math.pow((u - 0.5) * 2, 2); return [x, y]; };

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(4303), defs = ink.defs;
  sky(svg, defs, 'ps-sky', [[0, '#111a3c'], [0.5, '#1f2b5c'], [0.74, '#3c4478'], [0.87, '#7a6290'], [0.95, '#d48a82'], [1, '#f0ae88']], -80, HZ + 2);
  const twinkle = stars(svg, rnd, 110, -70, 330);
  // the sun's glow, rising and falling with the hidden sun
  const glowG = el('radialGradient', { id: 'ps-gl' }, defs);
  el('stop', { offset: 0, 'stop-color': '#ffd7a0', 'stop-opacity': 0.85 }, glowG);
  el('stop', { offset: 0.5, 'stop-color': '#f7a07a', 'stop-opacity': 0.35 }, glowG);
  el('stop', { offset: 1, 'stop-color': '#f7a07a', 'stop-opacity': 0 }, glowG);
  const skyGlow = el('ellipse', { ry: 90, rx: 230, fill: 'url(#ps-gl)' }, svg);

  // the hidden sun and its dashed day-path, below the horizon, seen through a frosted sea
  const under = g(svg);
  const cp = el('clipPath', { id: 'ps-cp' }, defs); el('rect', { x: -80, y: HZ + 1, width: 700, height: SHORE - HZ + 40 }, cp);
  under.setAttribute('clip-path', 'url(#ps-cp)');
  const sunBody = el('circle', { r: 26, fill: '#ffcf7a' }, under);
  const sea = el('linearGradient', { id: 'ps-sea', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#c98a8c' }, sea); el('stop', { offset: 0.25, 'stop-color': '#5d5b88' }, sea); el('stop', { offset: 1, 'stop-color': '#1f2a58' }, sea);
  el('rect', { x: -80, y: HZ, width: 700, height: SHORE - HZ + 30, fill: 'url(#ps-sea)', opacity: 0.82 }, under);
  const top = g(svg, { 'clip-path': 'url(#ps-cp)', filter: ink.filter, style: `color:${NINK}` });
  const arcPts: P[] = []; for (let i = 0; i <= 24; i++) arcPts.push(arcPt(i / 24));
  el('path', { d: smoothPath(arcPts, false), fill: 'none', stroke: '#ffe2b0', 'stroke-width': SP * 1.1, 'stroke-dasharray': '5 7', 'stroke-linecap': 'round', opacity: 0.85 }, top);
  const sunRing = el('path', { fill: 'none', stroke: '#ffe2b0', 'stroke-width': SP * 1.2, 'stroke-dasharray': '4 4' }, top);
  const rays = el('path', { fill: 'none', stroke: '#ffe2b0', 'stroke-width': SP * 0.9, 'stroke-linecap': 'round', opacity: 0.8 }, top);
  // ice floes and ripples on the frozen fjord
  const ice: string[] = []; for (let i = 0; i < 26; i++) { const y = HZ + 10 + Math.pow(rnd(0, 1), 1.4) * (SHORE - HZ - 20), u = (y - HZ) / (SHORE - HZ), x = rnd(-40, 580), l = 8 + u * 40; ice.push(`M${f(x)} ${f(y)} q${f(l / 2)} ${f(-1 - u * 2)} ${f(l)} 0`); }
  el('path', { d: ice.join(' '), fill: 'none', stroke: NINK, 'stroke-width': SP * 0.5, opacity: 0.45, 'stroke-linecap': 'round' }, top);

  const scene = g(svg, { filter: ink.filter, style: `color:${NINK}` });
  el('path', { d: `M-80 ${HZ} L620 ${HZ}`, stroke: '#ffe8c8', 'stroke-width': SP * 1.1, fill: 'none' }, scene);
  // peaks frame the gap where the sun stays hidden
  peaks(scene, rnd, [[-80, 470], [-30, 420], [20, 384], [70, 432], [110, 452], [150, 488], [190, HZ]], HZ + 1, { fill: '#2a2f5c', cap: 0.45 });
  peaks(scene, rnd, [[360, HZ], [400, 476], [440, 440], [482, 400], [530, 430], [580, 410], [620, 440]], HZ + 1, { fill: '#2a2f5c', cap: 0.45 });
  // snowy shore, a row of red and ochre houses with lit windows at noon, spruces, a lamp
  el('path', { d: smoothPath([[-80, SHORE + 6], [120, SHORE - 4], [300, SHORE + 2], [460, SHORE - 6], [620, SHORE]], false) + ` L620 ${H + 80} L-80 ${H + 80}Z`, fill: SNOW_SH, stroke: NINK, 'stroke-width': SP * 0.9 }, scene);
  el('path', { d: smoothPath([[-80, SHORE + 40], [160, SHORE + 20], [360, SHORE + 34], [620, SHORE + 18]], false) + ` L620 ${H + 80} L-80 ${H + 80}Z`, fill: SNOW, opacity: 0.6 }, scene);
  const wg = el('radialGradient', { id: 'ps-wg' }, defs); el('stop', { offset: 0, 'stop-color': WARM, 'stop-opacity': 0.4 }, wg); el('stop', { offset: 1, 'stop-color': WARM, 'stop-opacity': 0 }, wg);
  el('ellipse', { cx: 140, cy: 840, rx: 170, ry: 70, fill: 'url(#ps-wg)' }, scene);
  house(scene, 20, 860, 86, 66, '#8e3a31', { lit: [1, 1, 0, 1], win: 2, door: true });
  house(scene, 120, 850, 70, 58, '#b07a3a', { lit: [1, 0, 1, 1], win: 2 });
  house(scene, 204, 864, 80, 62, '#c5c2bb', { lit: [0, 1, 1, 1], win: 2, door: true });
  spruce(scene, rnd, 420, 880, 150); spruce(scene, rnd, 486, 900, 120); spruce(scene, rnd, 368, 900, 96);
  el('path', { d: 'M318 900 L318 836 M312 836 L324 836', stroke: NINK, 'stroke-width': SP * 1.1, fill: 'none' }, scene);
  el('circle', { cx: 318, cy: 832, r: 30, fill: 'url(#ps-wg)' }, scene);
  el('circle', { cx: 318, cy: 832, r: 3.4, fill: WARM, stroke: NINK, 'stroke-width': SP * 0.5 }, scene);
  const flakes = Array.from({ length: 40 }, () => ({ x: rnd(-20, 560), y: rnd(-40, 960), v: rnd(10, 22), ph: rnd(0, 6.28), r: rnd(0.8, 1.8), n: el('path', { fill: '#eef2fb', opacity: 0.7 }, scene) }));

  const tag = priceTag(svg, { text: 'LATE NOV TO MID JAN', x: 270, y: 300, t0: TAG_T, size: 34, rot: -3 });
  const cam = camera(svg, [24, 30, W - 48, H - 85], [0, 0, W, H], DUR);
  return {
    draw(t: number, dt: number) {
      cam(t);
      // the sun slides along its path: up toward the horizon, never crossing it, then back down
      const u = 0.22 + 0.56 * clamp(t / DUR, 0, 1), [sx, sy] = arcPt(u), lift = 1 - smooth(0, 1, Math.abs(u - 0.5) / 0.28);
      twinkle(t, 0.7 - 0.3 * lift);
      skyGlow.setAttribute('cx', f(sx)); skyGlow.setAttribute('cy', f(HZ + 10)); skyGlow.setAttribute('opacity', f(0.45 + 0.55 * lift));
      sunBody.setAttribute('cx', f(sx)); sunBody.setAttribute('cy', f(sy));
      sunRing.setAttribute('d', oval(sx, sy, 26, 26));
      const rs: string[] = []; for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + t * 0.4, r0 = 32, r1 = 38 + 3 * Math.sin(t * 3 + k); rs.push(`M${f(sx + Math.cos(a) * r0)} ${f(sy + Math.sin(a) * r0)} L${f(sx + Math.cos(a) * r1)} ${f(sy + Math.sin(a) * r1)}`); }
      rays.setAttribute('d', rs.join(' '));
      flakes.forEach((fl) => { const y = ((fl.y + t * fl.v) % 1000) - 40, x = fl.x + Math.sin(t * 0.9 + fl.ph) * 6; fl.n.setAttribute('d', oval(x, y, fl.r, fl.r)); });
      tag.draw(t); void dt;
    },
  };
}
