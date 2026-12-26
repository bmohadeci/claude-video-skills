// s07 drones — "You get drones, music and": close on the sky. Sixty light drones glide from a loose cloud into a star over the
// palace dome; a speaker tower on the terrace sends soft sound waves out. Speaker 30 units per metre (near), palace 4.4 (far).
import { W, H, camera, DUR, smooth } from '../common.ts';
import * as K from './_bcn.ts';
import { speakerTower } from './_c_props.ts';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, C, clamp } = K, defs = ink.defs;
  const sky = K.duskSky(svg, defs, { horizon: 745, seed: 22, top: -120 });
  K.glow(svg, defs, 352, 640, 260, '#FFE3B0', 0.6, 120);
  const halo = K.glow(svg, defs, 282, 318, 230, '#FFF2D0', 0.34);
  const G = g(svg, { filter: ink.filter }), waves = g(svg);
  // far: the palace roofline and dome
  const pal = K.palauNacional(G, defs, { x: 352, y: 822, ppm: 4.4, line: 1.1, fade: ['#F0C4B4', 0.12] });
  K.foliage(G, defs, { x0: -20, x1: 560, y: 716, size: 27, seed: 12, fade: ['#D9A9A6', 0.18], line: 0.85 });
  // near: the terrace, plain stone where the caption sits
  const c = K.ctx(defs, 1, 1.4, K.OUT);
  let b = ''; for (let x = -26; x < 570; x += 13.5) b += `M${f(x - 2.4)} 700C${f(x - 5)} 692 ${f(x - 1.6)} 686 ${f(x - 2)} 679H${f(x + 2)}C${f(x + 1.6)} 686 ${f(x + 5)} 692 ${f(x + 2.4)} 700Z`;
  el('path', { d: b, fill: C.stone, stroke: '#7A6654', 'stroke-width': 0.8 }, G);
  K.shape(G, c, 'M-60 679V671H600V679Z', C.stoneL, C.stoneD, [0, 2.4], 1.2);
  el('rect', { x: -60, y: 700, width: 660, height: 360, fill: K.linGrad(defs, [[0, '#F0D3B4'], [0.4, '#E6C1A3'], [1, '#D8AB93']]) }, G);
  K.shape(G, c, 'M-60 708V699H600V708Z', C.stoneL, C.stoneD, [0, 3], 1.2);
  let j = 'M-60 792H600M-60 856H600M-60 930H600'; for (let i = 0; i < 9; i++) j += `M${i * 74 - 20} 792v64M${i * 74 + 18} 856v74`; K.line(G, j, 0.7, '#C79A83', { opacity: 0.7 });
  const sp = [speakerTower(G, defs, { x: 74, y: 700, ppm: 30, dir: 1 })];
  // the drones, over everything
  const N = 60, D = K.drones(svg, defs, { from: K.dronePoints.cloud(N, 268, 318, 226, 160, 31), to: K.dronePoints.star(N, 282, 318, 176), size: 13, seed: 4 });
  const rings = [0, 1, 2, 3].map((i) => ({ i, e: K.line(waves, '', 3, '#FFFFFF') }));
  const cam = camera(svg, [14, 70, W - 28, H - 49.8], [0, 0, W, H], DUR);   // tilts up and eases out as the star opens
  return {
    draw(t: number) {
      cam(t); sky(t); const u = smooth(-0.25, 1.15, t);
      D(t, u); halo.setAttribute('opacity', f(0.35 + 0.65 * u)); pal.lit(0.6 + 0.2 * Math.sin(t * 9));
      const beat = Math.pow(0.5 + 0.5 * Math.cos(t * Math.PI * 4), 3);
      sp.forEach((q) => q.pulse(beat));
      for (const { i, e } of rings) {
        const q = (t * 0.9 + i / 4) % 1, R = 44 + q * 130, x = 74, y = 586, a0 = -48, a1 = 4, P = (a: number) => `${f(x + Math.cos(a * Math.PI / 180) * R)} ${f(y + Math.sin(a * Math.PI / 180) * R)}`;
        e.setAttribute('d', `M${P(a0)}A${f(R)} ${f(R)} 0 0 1 ${P(a1)}`); e.setAttribute('opacity', f(0.95 * clamp(q / 0.15, 0, 1) * (1 - q)));
      }
    },
  };
}
