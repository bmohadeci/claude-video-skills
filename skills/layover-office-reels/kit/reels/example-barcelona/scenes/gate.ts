// s03 — "But in winter, the top is fenced off from 5:30 pm." The path to the top of the hill, a mesh fence across it.
// The gate swings shut (0 to 0.36 s), the padlock clicks (0.5 s); the traveller stands in front of it and looks up at the top.
// Fence and people 88 units per metre on the ground line y 646 / 656. Hilltop behind at 2.5 units per metre.
import { W, H, camera, DUR, smooth, priceTag, clamp } from '../common.ts';
import * as K from './_bcn.ts';
import * as A from './_a_hill.ts';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, lerp, fill, line, shape, detail } = K, defs = ink.defs, GY = 646, PPM = 88;
  const sky = K.duskSky(svg, defs, { horizon: 566, top: -60, seed: 17 });
  K.glow(svg, defs, 60, 540, 240, '#FFDDA6', 0.7, 120);
  const G = g(svg, { filter: ink.filter }), far = g(G), c = K.ctx(defs, 1, 1.1, '#4F4A42');

  // ---- city low on the left, then the hill with its path ----
  A.sea(far, defs, 512, 526);
  const city = A.cityCarpet(far, defs, { x0: -60, x1: 330, y0: 527, y1: 610, rows: 7, s0: 5, s1: 15, seed: 23, haze: '#F0BDB4', hazeAmt: 0.6 });
  const hill = g(far), crest: K.P[] = [[-60, 640], [20, 612], [90, 566], [160, 512], [236, 462], [306, 424], [366, 403], [440, 397], [500, 404], [560, 424], [640, 470]];
  const hd = K.spline(crest, false) + 'V720H-60Z';
  shape(hill, c, hd, '#C3B182', '#A2946F', [0, -9]);
  el('path', { d: hd, fill: K.linGrad(defs, [[0, '#F3C9A0', 0.35], [0.4, '#B9A77C', 0], [1, '#7C8261', 0.35]]) }, hill);
  A.hilltop(hill, defs, { x: 424, y: 401, ppm: 2.6, line: 0.95, fade: ['#D9A9B4', 0.12], mast: 42 });
  // zigzag path to the top, wider as it comes nearer
  const way: [number, number, number][] = [[306, 656, 200], [300, 628, 120], [300, 600, 44], [330, 580, 25], [392, 560, 18], [438, 540, 14], [404, 514, 11], [336, 494, 9], [312, 476, 7.5], [350, 456, 6.4], [408, 440, 5.4], [432, 424, 4.4], [414, 410, 3.6]];
  const pathD = K.tube(way.map((p) => [p[0], p[1]] as K.P), way.map((p) => p[2]), false, false);
  shape(hill, c, pathD, A.EARTH.path, A.EARTH.pathD, [0, -2], 0.8);
  const r = K.seeded(9), pts = (n: number, y0: number, y1: number): K.P[] => Array.from({ length: n }, () => { const y = r(y0, y1), x = r(clamp(lerp(330, -10, (y - 420) / 170), 0, 330), 545); return [x, y] as K.P; });
  A.tufts(hill, pts(26, 430, 500), 6, 4, '#A89C68', 0.5); A.tufts(hill, pts(30, 500, 600), 9, 6, '#9A9562', 0.65);
  const F: [string, number] = ['#D8B79C', 0.22];
  for (const [x, y, s, sd] of [[470, 412, 9, 3], [506, 420, 11, 5], [380, 418, 7, 9], [268, 452, 8, 8], [250, 474, 10, 12], [462, 466, 11, 14], [520, 474, 14, 18], [372, 476, 8, 21], [196, 508, 11, 24], [250, 528, 13, 28], [344, 530, 11, 31], [494, 534, 15, 35], [150, 552, 13, 39], [214, 574, 16, 44]] as number[][]) { K.shadow(hill, defs, x, y + 1, s * 1.5, s * 0.25, 0.3); K.foliage(hill, defs, { x0: x - s * 0.7, x1: x + s * 0.7, y: y - s * 0.4, size: s, seed: sd, fade: F, line: 0.6 }); }
  K.tree(hill, defs, { x: 508, y: 604, ppm: 11, kind: 'pine', h: 11, seed: 5 }); K.tree(hill, defs, { x: 128, y: 608, ppm: 9.5, kind: 'oak', h: 8, seed: 8 }); K.tree(hill, defs, { x: 66, y: 624, ppm: 10, kind: 'pine', h: 10, seed: 2 });
  K.foliage(hill, defs, { x0: -30, x1: 170, y: 632, size: 24, seed: 51, line: 0.85 }); K.foliage(hill, defs, { x0: 404, x1: 570, y: 630, size: 26, seed: 61, line: 0.85 });

  // ---- ground in front: packed earth, path through the gate ----
  const gd = el('path', { d: 'M-60 634Q130 628 270 632T600 634V1000H-60Z', fill: K.linGrad(defs, [[0, '#D9C49C'], [0.25, '#E2CDA8'], [1, '#D8BE98']]) }, G); void gd;
  shape(G, c, 'M213 640C200 700 138 810 48 1000H540C500 870 430 730 409 640Z', A.EARTH.path, A.EARTH.pathD, [-6, 0], 0.9);
  line(G, 'M222 690Q300 700 366 688M176 790Q300 806 418 792M150 880Q290 898 440 884', 0.8, '#D3B793', { opacity: 0.8 });
  let peb = ''; for (let i = 0; i < 46; i++) { const y = r(668, 940), x = r(20, 520), s = lerp(1.2, 3.4, (y - 660) / 280); peb += K.ell(x, y, s * 1.4, s * 0.7); } fill(G, peb, '#C4A684', { opacity: 0.75 });
  A.tufts(G, Array.from({ length: 14 }, () => [r(-5, 176), r(660, 684)] as K.P), 13, 31, '#98955F', 0.9); A.tufts(G, Array.from({ length: 14 }, () => [r(410, 545), r(652, 684)] as K.P), 13, 37, '#98955F', 0.9);
  A.tufts(G, [[20, 846], [70, 866], [34, 902], [480, 850], [524, 872], [500, 912]], 24, 41, '#98955F', 1.1);

  // ---- fence, gate, traveller ----
  el('ellipse', { cx: 280, cy: GY + 5, rx: 330, ry: 8, fill: K.radGrad(defs, [[0, '#6B5650', 0.28], [1, '#6B5650', 0]]) }, G);
  const gate = K.hillGate(G, defs, { x: 214, y: GY, ppm: PPM, left: 3, right: 2 });
  A.tufts(G, [[2, 650], [196, 650], [228, 651], [420, 650], [512, 651], [470, 650]], 15, 47, '#98955F', 0.9);
  const you = K.hero(G, { view: 'side', x: 128, y: GY + 12, ppm: PPM });
  const [lx, ly] = gate.lockAt, clickRing = line(svg, '', 2, '#FFF6E6');
  const tag = priceTag(svg, { text: '5:30 PM', sub: 'TOP CLOSED', x: 206, y: 306, size: 50 });
  const cam = camera(svg, [0, 0, W, H], [34, 62, W * 0.9, H * 0.9], DUR);
  return {
    draw(t: number) {
      cam(t); sky(t); city.lights(0.4 + t * 0.25); tag.draw(t);
      const sw = clamp(t / 0.36, 0, 1), open = t < 0.36 ? 0.85 * (1 - sw * sw) : 0;
      // a short rattle after the leaf hits the post
      const rat = t >= 0.36 ? Math.sin((t - 0.36) * 60) * 1.1 * Math.exp(-(t - 0.36) * 11) : 0;
      gate.G.setAttribute('transform', `translate(${f(rat)} 0)`);
      gate.set({ open, lock: smooth(0.46, 0.54, t) });
      const u = (t - 0.52) / 0.3; let d = '';
      if (u > 0 && u < 1) for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.3, r0 = 16 + u * 12, r1 = r0 + 9 * (1 - u); d += `M${f(lx + Math.cos(a) * r0)} ${f(ly + Math.sin(a) * r0)}L${f(lx + Math.cos(a) * r1)} ${f(ly + Math.sin(a) * r1)}`; }
      clickRing.setAttribute('d', d); clickRing.setAttribute('opacity', f(clamp(1 - u, 0, 1)));
      const flinch = t > 0.36 ? Math.exp(-(t - 0.36) * 6) * Math.sin(Math.min(1, (t - 0.36) * 9) * Math.PI) : 0;
      you.draw({ near: 'hip', far: 'pocket', lean: -1.5 * smooth(0.8, 1.4, t) - flinch * 4, head: -11 * smooth(0.75, 1.3, t) + 1.2 * Math.sin(t * 2), t, wind: 0 });
    },
  };
}
