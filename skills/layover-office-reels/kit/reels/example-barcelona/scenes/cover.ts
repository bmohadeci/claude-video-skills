// s01 cover (frame 0 is the thumbnail) — "Midnight is too late for Barcelona's New Year show."
// The avenue front on at dusk: both Venetian towers, the palace glowing at the top, drones and fireworks over it, people
// in winter coats already watching, and the traveller hurrying in from the foreground. The street clock says 11:50.
// The hook covers y 190 to 430; the caption band (y 700 to 780) is bare paving. Eye level: horizon y 655, 1 m up, so
// anything standing on the avenue at `ppm` has its feet at 655 + ppm. Towers 5.6, palace 1.75, hero 60 to 50 units per metre.
import { W, H, camera, DUR, smooth } from '../common.ts';
import * as K from './_bcn.ts';

const HZ = 655, VX = 270;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, lerp, C, FW } = K, defs = ink.defs, foot = (ppm: number) => HZ + ppm;
  const sky = K.duskSky(svg, defs, { horizon: HZ, seed: 12 });
  const warm = K.glow(svg, defs, 270, 560, 230, '#FFE3B0', 0.6, 130);
  const show = g(svg);
  const top: K.P = [270, 580], fire = K.fireworks(show, defs, [
    { t0: -0.62, x: 146, y: 452, r: 72, col: FW.rose, col2: FW.white, kind: 'peony' },
    { t0: -0.8, x: 398, y: 442, r: 84, col: FW.tang, col2: FW.sun, kind: 'chrys' },
    { t0: -1.0, x: 268, y: 424, r: 88, col: FW.sun, kind: 'willow' },
    { t0: -0.55, x: 48, y: 158, r: 42, smoke: false, col: FW.tang, col2: FW.white, kind: 'peony' },
    { t0: -0.5, x: 528, y: 452, r: 56, col: FW.white, col2: FW.rose, kind: 'peony' },
    { t0: -0.45, x: 12, y: 446, r: 58, col: FW.sun, col2: FW.white, kind: 'chrys' },
    { t0: 0.45, x: 206, y: 440, r: 70, col: FW.white, col2: FW.tang, kind: 'chrys', from: top },
    { t0: 0.75, x: 344, y: 456, r: 74, col: FW.rose, col2: FW.sun, kind: 'peony', from: top },
    { t0: 0.95, x: 496, y: 162, r: 40, smoke: false, col: FW.sun, col2: FW.white, kind: 'peony' },
    { t0: 1.1, x: 132, y: 440, r: 80, col: FW.sun, col2: FW.tang, kind: 'chrys', from: top },
    { t0: 1.4, x: 408, y: 440, r: 82, col: FW.tang, col2: FW.white, kind: 'peony', from: top },
    { t0: 1.65, x: 268, y: 432, r: 86, col: FW.white, col2: FW.rose, kind: 'chrys', from: top },
    { t0: 1.9, x: 50, y: 160, r: 40, smoke: false, col: FW.rose, col2: FW.sun, kind: 'peony' },
    { t0: 2.05, x: 170, y: 452, r: 76, col: FW.rose, col2: FW.sun, kind: 'peony', from: top },
    { t0: 2.2, x: 372, y: 446, r: 84, col: FW.sun, kind: 'chrys', from: top },
    { t0: 2.35, x: 526, y: 446, r: 56, col: FW.tang, kind: 'peony' },
  ], { pw: 1.15 });
  const N = 44, drone = K.drones(show, defs, { from: K.dronePoints.sparkle(N, 384, 138, 46), to: K.dronePoints.star(N, 384, 138, 44), size: 3.4 });

  const G = g(svg, { filter: ink.filter }), haze: [string, number] = ['#F6C6B4', 0.3];
  // ---- the hill: palace, cascades, trees ----
  const back = g(G); K.foliage(back, defs, { x0: -20, x1: 560, y: 610, size: 26, seed: 5, fade: ['#D9B6BE', 0.5], line: 0.6, rise: (x) => -Math.abs(x - 270) * 0.02 });
  const pal = K.palauNacional(G, defs, { x: 270, y: 606, ppm: 1.75, line: 0.9 });
  K.foliage(G, defs, { x0: -14, x1: 210, y: 618, size: 17, seed: 9, fade: haze, line: 0.65, rise: (x) => (x > 110 ? 5 : 0) });
  K.foliage(G, defs, { x0: 332, x1: 556, y: 618, size: 17, seed: 31, fade: haze, line: 0.65, rise: (x) => (x < 430 ? 5 : 0) });
  K.cascadeStairs(G, defs, { x: 270, y: 660, w: 122, wTop: 92, h: 54, flights: 4, line: 0.7 });
  K.foliage(G, defs, { x0: -14, x1: 200, y: 640, size: 16, seed: 14, line: 0.7 }); K.foliage(G, defs, { x0: 342, x1: 556, y: 640, size: 16, seed: 45, line: 0.7 });
  K.fourColumns(G, defs, { x: 270, y: 652, ppm: 2.1, gap: 9.5, line: 0.8 });
  // ---- the avenue ----
  el('rect', { x: -60, y: HZ, width: 660, height: 380, fill: K.linGrad(defs, [[0, '#F7D9B8'], [0.14, '#EFCDB3'], [0.5, '#E3BDA9'], [1, '#D6ADA0']]) }, G);
  let lines = '', dash = '';
  for (let k = -11; k <= 11; k++) lines += `M${f(VX + k * 9)} ${HZ + 3}L${f(VX + k * 430)} 1035`;
  for (const p of [9, 13, 19, 28, 41, 60, 88, 129, 189, 277, 330]) lines += `M-60 ${f(foot(p))}H600`;
  for (const s of [-1, 1]) { for (let p = 34; p < 330; p *= 1.42) { const q = p * 1.16, u = 1.9; dash += `M${f(VX + s * u * p - p * 0.05)} ${f(foot(p))}L${f(VX + s * u * q - q * 0.05)} ${f(foot(q))}L${f(VX + s * u * q + q * 0.05)} ${f(foot(q))}L${f(VX + s * u * p + p * 0.05)} ${f(foot(p))}Z`; } }
  K.line(G, lines, 0.6, '#C99C8C', { opacity: 0.5 }); K.fill(G, dash, '#FFF3E0', { opacity: 0.75 });
  // exhibition halls either side, then towers
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -40 : 470, hall = g(G), c = K.ctx(defs, 1, 0.9, '#6B594C');
    K.shape(hall, c, `M${x0} 662V606H${x0 + 110}V662Z`, C.stone, C.stoneD, [6, 0]);
    K.shape(hall, c, `M${x0 - 4} 606V600H${x0 + 114}V606Z`, C.stoneL, null, [0, 0], 0.7);
    let a = '', b = ''; for (let x = x0 + 10; x < x0 + 106; x += 18) { a += `M${x - 5} 658V626A5 5 0 0 1 ${x + 5} 626V658Z`; b += `M${x - 9} 658V608`; }
    el('path', { d: a, fill: C.lit, stroke: '#9A7A62', 'stroke-width': 0.6 }, hall); K.line(hall, b + `M${x0} 612H${x0 + 110}`, 0.5, '#B9977C');
  }
  const lamps = [3.6, 5.2, 7.6, 11.5].flatMap((p) => [-1, 1].map((s) => ({ p, x: VX + s * 17.5 * p }))).map((l) => K.lampPost(G, defs, { x: l.x, y: foot(l.p), ppm: l.p, h: 7, line: 0.55 + l.p * 0.03 }));
  for (const x of [84, 456]) { K.shadow(G, defs, x + 6, foot(5.6), 40, 3, 0.35); K.venetianTower(G, defs, { x, y: foot(5.6), ppm: 5.6, line: 1.05, side: { vx: VX, vy: HZ } }); }
  // ---- people already there; a gap opens where the traveller heads in ----
  const HX = 296, crowd = K.crowdBack(G, {
    seed: 77, phones: 0.3, rows: [6, 8.5, 12, 16.5, 22].map((p) => ({ y: foot(p), ppm: p, x0: -8, x1: 552, gap: p * (p > 15 ? 0.95 : 0.72) })),
    fade: (y) => (y < HZ + 10 ? ['#D9AFA6', 0.35] : y < HZ + 14 ? ['#D9AFA6', 0.18] : undefined),
    skip: (x, y) => (y > HZ + 10 && Math.abs(x - HX) < 26 + (y - HZ)) || (y > HZ + 14 && x < 62),
  });
  const clock = K.streetClock(G, defs, { x: 36, y: foot(39), ppm: 39, line: 1.3 });
  const you = K.hero(G, { view: 'back', x: HX, y: foot(60), ppm: 60 });
  // coloured light on the paving
  const pool = K.glow(svg, defs, 270, 700, 300, '#FFB98A', 0.5, 70);

  const cam = camera(svg, [5, 9, W - 10, H - 17.8], [0, 0, W, H], DUR);
  return {
    draw(t: number) {
      cam(t); sky(t);
      const fl = fire(t);
      warm.setAttribute('opacity', f(0.65 + 0.35 * fl)); pool.setAttribute('opacity', f(0.15 + 0.5 * fl)); pal.lit(0.35 + 0.65 * fl);
      drone(t, smooth(0.5, 2.2, t));
      lamps.forEach((l, i) => l.lit(0.75 + 0.08 * Math.sin(t * 3 + i)));
      crowd(t);
      clock.set(11, 50 + smooth(0.15, 0.4, t) * 0.5 + smooth(1.15, 1.4, t) * 0.5 + smooth(2.15, 2.4, t) * 0.5);
      const p = lerp(60, 50, t / 3.02);   // walking away: smaller, and up the frame
      you.draw({ x: HX - t * 1.2, y: foot(p), ppm: p, walk: t * 1.55 + 0.17, scarf: 0.55 + 0.35 * Math.sin(t * 7.5), l: 'down', r: 'down' });
    },
  };
}
