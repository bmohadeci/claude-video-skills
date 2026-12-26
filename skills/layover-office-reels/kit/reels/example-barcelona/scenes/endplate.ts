// s22 endplate — "Follow Layover Office.": the last bursts over the city from a rooftop. The page lays a white logo over y 300 to
// 460 and the follow pill at y 530, so the middle of the sky stays a clear, slightly deeper blue; bursts keep to the edges.
// Rooftop 52 units per metre (near). City far: palace 1.0, basilica 0.72 units per metre.
import { W, H, camera, DUR } from '../common.ts';
import * as K from './_bcn.ts';
import { shells } from './_c_fire.ts';
import { basilica, roofs } from './_c_city.ts';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, C, FW } = K, defs = ink.defs;
  const sky = K.duskSky(svg, defs, { horizon: 806, seed: 40, clouds: false });
  el('rect', { x: -40, y: 200, width: 620, height: 400, fill: K.linGrad(defs, [[0, '#4A6FC2', 0], [0.35, '#4A6BBF', 0.55], [0.75, '#5B6DBE', 0.45], [1, '#6F77C4', 0]]) }, svg);
  const cl = [K.cloud(svg, 108, 640, 120, 0.5), K.cloud(svg, 452, 612, 96, 0.4)];
  const show = g(svg, { opacity: 0.86 }), fire = shells(show, defs, [
    { t0: -0.55, x: 62, y: 214, r: 78, col: FW.sun, core: FW.tang, tip: FW.white, n: 96, life: 3, seed: 3 },
    { t0: 0.15, x: 488, y: 236, r: 84, col: FW.rose, core: '#D84C86', tip: FW.white, pistil: FW.sun, n: 100, life: 3, seed: 8 },
    { t0: 0.85, x: 34, y: 520, r: 72, col: FW.white, core: '#FFC3A0', tip: FW.sun, n: 90, life: 3, seed: 13, from: [92, 690] },
    { t0: 1.5, x: 512, y: 548, r: 76, col: FW.tang, core: FW.rose, tip: FW.sun, n: 90, life: 3, seed: 19 },
    { t0: 1.95, x: 76, y: 196, r: 80, col: FW.rose, core: '#D84C86', tip: FW.white, n: 96, life: 3, seed: 27 },
    { t0: 2.4, x: 480, y: 206, r: 82, col: FW.sun, core: FW.tang, tip: FW.white, n: 96, life: 3, seed: 36 },
  ]);
  const G = g(svg, { filter: ink.filter }), hz: [string, number] = ['#F2B9AE', 0.34];
  // ---- far: hills, palace, basilica ----
  K.fill(G, K.spline([[-40, 800], [-40, 764], [30, 752], [110, 748], [190, 758], [262, 782], [330, 786], [420, 782], [580, 776], [580, 830], [-40, 830]]), '#C9A3AC');
  K.foliage(G, defs, { x0: -20, x1: 214, y: 772, size: 15, seed: 5, fade: ['#D8B4A0', 0.4], line: 0.55 });
  const pal = K.palauNacional(G, defs, { x: 96, y: 757, ppm: 1.02, detail: 'small', line: 0.7, fade: hz });
  K.foliage(G, defs, { x0: -20, x1: 236, y: 786, size: 13, seed: 15, fade: ['#D8B4A0', 0.24], line: 0.55 });
  basilica(G, defs, { x: 448, y: 792, ppm: 0.74, fade: hz });
  // ---- the city's roofs, two depths ----
  roofs(G, defs, { y: 806, h: [14, 30], w: [24, 44], seed: 11, fade: ['#F2B9AE', 0.4], line: 0.6, win: 0.5 });
  roofs(G, defs, { y: 842, h: [22, 44], w: [38, 64], seed: 29, fade: ['#F2B9AE', 0.12], line: 0.8, win: 0.62 });
  // ---- near: rooftop terrace with the traveller at the rail ----
  const c = K.ctx(defs, 1, 1.35, K.OUT), M = 52, yR = 852;
  el('rect', { x: -40, y: yR + 44, width: 620, height: 160, fill: K.linGrad(defs, [[0, '#DE9A75'], [0.6, '#C9805E']]) }, G);
  let tl = ''; for (let y = yR + 46, k = 0; y < 1010; y += 10 + k * 1.6, k++) tl += `M-40 ${f(y)}H580`; for (let i = -12; i <= 12; i++) tl += `M${270 + i * 34} ${yR + 44}L${270 + i * 54} 1010`;
  K.line(G, tl, 0.6, '#B06A4C', { opacity: 0.7 });
  let b = ''; for (let x = -30; x < 575; x += 15) b += `M${f(x - 2.6)} ${yR + 42}C${f(x - 6)} ${yR + 32} ${f(x - 1.8)} ${yR + 22} ${f(x - 2.2)} ${yR + 9}H${f(x + 2.2)}C${f(x + 1.8)} ${yR + 22} ${f(x + 6)} ${yR + 32} ${f(x + 2.6)} ${yR + 42}Z`;
  el('path', { d: b, fill: C.stone, stroke: '#7A6654', 'stroke-width': 0.8 }, G);
  K.shape(G, c, `M-40 ${yR + 9}V${yR}H580V${yR + 9}Z`, C.stoneL, C.stoneD, [0, 3], 1.2); K.shape(G, c, `M-40 ${yR + 48}V${yR + 41}H580V${yR + 48}Z`, C.stoneL, C.stoneD, [0, 3], 1.1);
  // two clay pots with rosemary
  for (const [x, s] of [[92, 1], [456, 1.12]]) {
    const P = g(G, { transform: `translate(${x} ${yR + 60}) scale(${s})` }), q = K.ctx(defs, 1, 1.2);
    K.shadow(P, defs, 2, 0, 20, 3, 0.4); let lf = ''; const r = K.seeded(x); for (let i = 0; i < 26; i++) { const a = -1.57 + r(-0.95, 0.95), L = r(18, 34); lf += `M${f(r(-6, 6))} -22Q${f(Math.cos(a) * L * 0.4)} ${f(-22 + Math.sin(a) * L * 0.6)} ${f(Math.cos(a) * L)} ${f(-22 + Math.sin(a) * L)}`; }
    K.line(P, lf, 2.6, '#5F7A64'); K.line(P, lf, 1.3, '#93AC8E');
    K.shape(P, q, 'M-12 -19L-9 0H9L12 -19Z', C.brick, C.brickD, [5, 0]); K.shape(P, q, K.rr(-14, -25, 28, 7, 1.5), C.brickL, C.brickD, [5, 0]);
  }
  const you = K.hero(G, { view: 'back', x: 270, y: yR + 62, ppm: M });
  const cam = camera(svg, [0, 0, W, H], [9, 26, W - 18, H - 32], DUR);   // a slow settle down toward the city
  return {
    draw(t: number) {
      cam(t); sky(t); const fl = fire(t); pal.lit(0.4 + 0.6 * fl);
      cl.forEach((q, i) => q.setAttribute('transform', `translate(${f(t * (2.4 + i))} 0)`));
      you.draw({ l: 'pocket', r: 'down', sway: Math.sin(t * 1.4) * 0.5, turn: 0.5 * Math.sin(t * 0.9), scarf: 0.3 + 0.22 * Math.sin(t * 3.2) });
    },
  };
}
