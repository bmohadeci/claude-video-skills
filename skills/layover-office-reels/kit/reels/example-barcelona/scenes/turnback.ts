// s21 — "Send this to whoever's planning to climb that hill." Same locked gate, now at the left edge; the traveller turns
// away from it and walks along the hillside towards the fireworks over far Montjuïc.
// Path and people 66 units per metre (feet on y(x)); the palace, about 6 km off, 0.8.
import { W, H, camera, DUR, smooth, clamp } from '../common.ts';
import * as K from './_bcn.ts';
import * as A from './_a_hill.ts';

const PPM = 66, gy = (x: number) => 652 + Math.max(0, x - 250) ** 2 * 0.00016;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, lerp, line, shape, FW } = K, defs = ink.defs, HZ = 500, MX = 408;
  const sky = K.duskSky(svg, defs, { horizon: HZ + 8, top: -80, seed: 63 });
  const warm = K.glow(svg, defs, MX, 470, 230, '#FFDFA8', 0.8, 150);
  const top: K.P = [MX, 452], fire = K.fireworks(g(svg), defs, [
    { t0: -0.55, x: 352, y: 330, r: 74, col: FW.tang, col2: FW.sun, kind: 'chrys' },
    { t0: -0.9, x: 470, y: 360, r: 58, col: FW.rose, col2: FW.white, kind: 'peony' },
    { t0: 0.3, x: 442, y: 268, r: 84, col: FW.white, col2: FW.rose, kind: 'chrys', from: top },
    { t0: 0.75, x: 320, y: 372, r: 54, col: FW.sun, col2: FW.white, kind: 'peony', from: top },
    { t0: 1.05, x: 500, y: 350, r: 62, col: FW.tang, col2: FW.white, kind: 'peony', from: top },
    { t0: 1.3, x: 386, y: 286, r: 88, col: FW.sun, kind: 'willow', from: top },
    { t0: 1.65, x: 470, y: 322, r: 72, col: FW.rose, col2: FW.sun, kind: 'chrys', from: top },
    { t0: 1.9, x: 330, y: 318, r: 66, col: FW.white, col2: FW.tang, kind: 'peony', from: top },
  ], { pw: 1.1 });
  const G = g(svg, { filter: ink.filter }), far = g(G), c = K.ctx(defs, 1, 1.1, '#4F4A42');
  // ---- far: sea, Montjuïc, city ----
  const swell = A.sea(far, defs, HZ, HZ + 12, 9);
  const hz: [string, number] = ['#E6A9B4', 0.34];
  shape(far, c, K.spline([[236, 524], [280, 512], [326, 498], [370, 490], [440, 489], [500, 496], [560, 508], [640, 520]], false) + 'V540H236Z', K.mix('#9FB08F', hz[0], 0.34), K.mix('#7F9679', hz[0], 0.34), [0, -4], 0.7);
  K.foliage(far, defs, { x0: 300, x1: 540, y: 498, size: 9, seed: 5, fade: ['#D9B6BE', 0.45], line: 0.45, rise: (x) => -Math.abs(x - MX) * 0.06 });
  const pal = K.palauNacional(far, defs, { x: MX, y: 494, ppm: 0.8, detail: 'small', line: 0.6, fade: ['#F2C4A8', 0.12] });
  K.foliage(far, defs, { x0: 292, x1: 392, y: 507, size: 9, seed: 15, fade: ['#D9B6BE', 0.38], line: 0.45 }); K.foliage(far, defs, { x0: 424, x1: 560, y: 507, size: 9, seed: 25, fade: ['#D9B6BE', 0.38], line: 0.45 });
  K.cascadeStairs(far, defs, { x: MX, y: 517, w: 40, wTop: 30, h: 24, flights: 3, line: 0.4 });
  const city = A.cityCarpet(far, defs, { x0: -40, x1: 640, y0: 520, y1: 690, rows: 10, s0: 5, s1: 23, seed: 87, haze: '#EDB4B8', hazeAmt: 0.5, between: (i, P) => { if (i === 1) for (const s of [-1, 1]) K.venetianTower(P, defs, { x: MX + s * 17, y: 529, ppm: 0.62, line: 0.45, fade: ['#EDB4B8', 0.2] }); } });

  // ---- near: hillside, path, gate ----
  const run = (dy: number, a = -60, b = 640): K.P[] => { const o: K.P[] = []; for (let x = a; x <= b; x += 20) o.push([x, gy(x) + dy]); return o; };
  K.foliage(G, defs, { x0: 236, x1: 620, y: 654, size: 17, seed: 71, line: 0.8, rise: (x) => 652 - gy(x) - 2 });
  // rising bank behind the fence
  shape(G, c, 'M-60 446C-20 436 40 432 72 440C116 452 150 520 196 566Q226 600 246 664H-60Z', '#C3B182', '#A2946F', [5, -6], 1);
  A.hilltop(G, defs, { x: 54, y: 439, ppm: 2.0, line: 0.85, platforms: false, fade: ['#D9A9B4', 0.1], mast: 40 });
  shape(G, c, 'M30 664C70 640 150 620 134 596S60 570 74 540S112 508 92 484S66 462 70 444L74 444C78 462 104 470 108 486S96 516 92 544S160 566 164 598S130 650 120 664Z', A.EARTH.path, A.EARTH.pathD, [3, 0], 0.8);
  for (const [x, y, s, sd] of [[24, 470, 9, 1], [118, 474, 7, 2], [40, 520, 11, 3], [132, 524, 9, 4], [22, 566, 13, 5], [118, 566, 9, 6]] as number[][]) { K.shadow(G, defs, x, y + 1, s * 1.5, s * 0.25, 0.3); K.foliage(G, defs, { x0: x - s * 0.7, x1: x + s * 0.7, y: y - s * 0.4, size: s, seed: 130 + sd, line: 0.6 }); }
  A.tufts(G, [[52, 588], [26, 604], [180, 632], [60, 496], [150, 552]], 11, 8, '#9A9562', 0.8);
  K.foliage(G, defs, { x0: -10, x1: 30, y: 638, size: 17, seed: 91, line: 0.85 });
  // ground
  const gd = K.poly([...run(-6), [640, 1100], [-60, 1100]]);
  shape(G, c, gd, '#D9C49C', null, [0, 0], 1.1);
  el('path', { d: K.poly([...run(-5), [640, 1100], [-60, 1100]]), fill: K.linGrad(defs, [[0, '#CDB78B'], [0.12, '#DEC9A2'], [1, '#D3B98F']]) }, G);
  shape(G, c, K.poly([...run(-1), ...run(34).reverse()]), A.EARTH.path, A.EARTH.pathD, [0, -4], 0.9);
  line(G, K.poly(run(12), false), 0.7, '#D3B793', { 'stroke-dasharray': '40 22 12 30' }); line(G, K.poly(run(24), false), 0.7, '#D3B793', { 'stroke-dasharray': '18 34 60 16' });
  const r = K.seeded(6); let peb = ''; for (let i = 0; i < 34; i++) { const x = r(0, 560), y = gy(x) + r(4, 260), s = 1 + (y - 650) / 170; peb += K.ell(x, y, s * 1.4, s * 0.7); } K.fill(G, peb, '#BFA27F', { opacity: 0.75 });
  A.tufts(G, Array.from({ length: 16 }, () => { const x = r(-10, 560); return [x, gy(x) + r(40, 50)] as K.P; }), 11, 31, '#98955F', 0.85);
  A.tufts(G, Array.from({ length: 16 }, () => [r(-10, 560), r(850, 960)] as K.P), 24, 41, '#98955F', 1.1);
  el('ellipse', { cx: 90, cy: 654, rx: 180, ry: 6, fill: K.radGrad(defs, [[0, '#6B5650', 0.3], [1, '#6B5650', 0]]) }, G);
  const gate = K.hillGate(G, defs, { x: 4, y: 652, ppm: PPM, left: 1, right: 0 }); gate.set({ open: 0, lock: 1 });
  // the old concrete wall the gate closes against
  { const x0 = 154, x1 = 214, t0 = 652 - 2.2 * PPM; K.shadow(G, defs, 192, 655, 48, 5, 0.4); shape(G, c, `M${x0} 654V${t0 + 5}L${x0 + 6} ${t0}H${x0 + 32}L${x0 + 38} ${t0 + 7}L${x0 + 47} ${t0 + 5}L${x1 - 6} ${t0 + 12}L${x1} ${t0 + 26}L${x1 + 4} 654Z`, A.CON.light, A.CON.dark, [9, -2], 1.4); K.detail(G, c, `M${x0} ${t0 + 44}H${x1 + 1}M${x0} ${t0 + 92}H${x1 + 2}M${x0 + 12} ${t0 + 14}l5 9l-3 8M${x1 - 14} ${t0 + 60}l-4 10l5 8`, A.CON.light, 1.2); K.fill(G, `M${x0 + 16} ${t0 + 1}q3 30 5 52q3 -26 5 -52ZM${x0 + 44} ${t0 + 10}q2 34 4 66q3 -30 4 -65Z`, '#8E7B84', { opacity: 0.22 }); shape(G, c, `M${x0 + 14} ${t0 + 58}h22v13h-22Z`, '#7D6E7C', '#5D5266', [0, -4], 0.9); A.tufts(G, [[158, 656], [194, 657], [217, 656]], 13, 19, '#98955F', 0.9); }

  const you0 = K.hero(G, { view: 'side', dir: -1, x: 252, y: 660, ppm: PPM }), you1 = K.hero(G, { view: 'back', x: 252, y: 660, ppm: PPM }), you2 = K.hero(G, { view: 'side', x: 252, y: 660, ppm: PPM });
  const show = (n: Element, on: boolean) => n.setAttribute('display', on ? 'inline' : 'none');
  const cam = camera(svg, [0, 0, W, H], [38, 34, W * 0.93, H * 0.93], DUR);
  const X0 = 264, T1 = 0.34, T2 = 0.52, v = 0.98;
  return {
    draw(t: number) {
      cam(t); sky(t); swell(t); city.lights(0.55 + t * 0.25);
      const fl = fire(t); warm.setAttribute('opacity', f(0.6 + 0.4 * fl)); pal.lit(0.5 + 0.5 * fl);
      const a = t < T1, b = t >= T1 && t < T2; show(you0.G, a); show(you1.G, b); show(you2.G, !a && !b);
      const fy = (x: number) => gy(x) + 10;
      if (a) you0.draw({ x: X0, y: fy(X0), near: 'hip', far: 'down', head: lerp(-9, 6, smooth(0.05, 0.3, t)), lean: lerp(-1, 1.5, smooth(0.05, 0.3, t)), t });
      else if (b) you1.draw({ x: X0 + 1, y: fy(X0), l: 'down', r: 'down', turn: lerp(-1, 1, (t - T1) / (T2 - T1)), sway: 0.6, scarf: 0.3 * ((t - T1) / (T2 - T1)) });
      else {
        const q = t - T2, u = 0.3 + v * (q - 0.12 * (1 - Math.exp(-q / 0.12))), x = X0 + 1.24 * PPM * (u - 0.3);
        you2.draw({ x, y: fy(x), legs: 'walk', u, head: -7 * smooth(0.2, 0.7, q), wind: clamp(0.2 + 0.35 * smooth(0, 0.6, q), 0, 1), t });
      }
    },
  };
}
