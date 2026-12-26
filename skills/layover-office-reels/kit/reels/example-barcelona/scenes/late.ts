// s09 late — "Just don't arrive at midnight."
// Section through the pavement: the traveller runs up out of the metro stairs, scarf flying, as the station clock ticks to 12:00 and everyone else walks the other way.
// Planes: hero 100 units per metre (feet y 620), walkers 78 (feet y 609), station front 42 (door 2.4 m, clock 2.4 m across). Steps 30 × 17 cm.
import { W, H, camera, DUR, smooth } from '../common.ts';
import * as K from './_bcn.ts';

const GY = 620, SX = 214, PP = 100;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, C, FW } = K, defs = ink.defs;
  const sky = K.duskSky(svg, defs, { horizon: 640, seed: 17 }), show = g(svg), fire = K.fireworks(show, defs, [
    { t0: -0.6, x: 96, y: 258, r: 76, col: FW.tang, col2: FW.white, kind: 'chrys' }, { t0: -0.35, x: 640, y: 250, r: 70, col: FW.rose, col2: FW.white, kind: 'peony' }, { t0: 0.4, x: 170, y: 190, r: 60, col: FW.white, col2: FW.rose, kind: 'peony' }, { t0: 0.6, x: 632, y: 330, r: 72, col: FW.sun, col2: FW.white, kind: 'chrys' },
  ]);
  const G = g(svg, { filter: ink.filter }), haze: [string, number] = ['#F3BFB2', 0.4];
  K.palauNacional(G, defs, { x: 92, y: 560, ppm: 1.25, detail: 'small', line: 0.6, fade: haze }); K.venetianTower(G, defs, { x: 664, y: 606, ppm: 5.4, line: 0.8, fade: ['#F3BFB2', 0.2] });
  K.foliage(G, defs, { x0: -40, x1: 270, y: 606, size: 26, seed: 6, fade: ['#D9B6BE', 0.34], line: 0.7 }); K.foliage(G, defs, { x0: 560, x1: 760, y: 606, size: 24, seed: 16, fade: ['#D9B6BE', 0.34], line: 0.7 });
  // ---- station front with the wall clock ----
  const c = K.ctx(defs, 1, 1.2, '#5E5046'), S = g(G), x0 = 238, x1 = 562, cx = 400, box = (a: number, b: number, y0: number, y1: number) => `M${a} ${y1}V${y0}H${b}V${y1}Z`;
  K.shape(S, c, `M${cx - 92} 402V286Q${cx - 92} 268 ${cx - 76} 262A104 104 0 0 1 ${cx + 76} 262Q${cx + 92} 268 ${cx + 92} 286V402Z`, C.stoneL, K.mix(C.stoneL, C.stoneD, 0.55), [-9, 3]);
  K.shape(S, c, box(x0, x1, 404, 606), C.stone, C.stoneD, [-10, 0]); K.shape(S, c, box(x0 - 8, x1 + 8, 392, 404), C.stoneL, C.stoneD, [0, -4]); K.fill(S, box(x0, x1, 404, 411), '#B08E6C', { opacity: 0.35 });
  K.shape(S, c, box(x0 - 4, x1 + 4, 594, 606), C.stoneL, C.stoneD, [0, -4], 0.9);
  for (const x of [292, 400, 508]) {
    K.shape(S, c, `M${x - 38} 594V478A38 38 0 0 1 ${x + 38} 478V594Z`, C.stoneL, C.stoneD, [4, 3], 0.9);
    K.shape(S, c, `M${x - 29} 594V480A29 29 0 0 1 ${x + 29} 480V594Z`, C.lit, '#F2BE7C', [4, 4]);
    K.line(S, `M${x} 451V594M${x - 29} 494H${x + 29}M${x - 29} 545H${x + 29}M${x} 480L${x - 20} 460M${x} 480L${x + 20} 460`, 0.9, '#A9825E');
    K.shape(S, c, `M${x - 6} 446L${x - 9} 432H${x + 9}L${x + 6} 446Z`, C.stoneL, C.stoneD, [-2, 0], 0.8);
  }
  for (const x of [346, 454]) K.shape(S, c, box(x - 9, x + 9, 414, 594), C.stoneL, C.stoneD, [-4, 0], 0.8);
  K.detail(S, c, `M${x0 + 4} 424H${x1 - 4}M${cx - 84} 384H${cx + 84}`, C.stone, 0.9);
  const halo = K.glow(S, defs, cx, 302, 110, '#FFF0C0', 0.6), clock = K.clockFace(S, defs, { x: cx, y: 302, r: 52, numerals: true, line: 1.9 });
  K.fill(S, `M${cx - 70} 386h140v4h-140Z`, C.stoneD);
  // ---- pavement: a strip of street, then the cut face; the stairwell is open to the left ----
  el('rect', { x: -80, y: 604, width: 900, height: 18, fill: '#F1D3B8' }, G); K.line(G, 'M-80 604H820', 0.8, '#B98F7E');
  const walkers = [[576, 1, 0.1], [636, 3, 0.55], [706, 0, 0.3], [768, 5, 0.8], [840, 2, 0.45]].map(([x, i, ph]) => { const b = K.winterLook(i), hz = (s: string) => K.mix(s, '#F1C9B4', 0.36), w = { ...b, skin: hz(b.skin), hair: hz(b.hair), coat: hz(b.coat), trousers: hz(b.trousers), shoes: hz(b.shoes), hat: b.hat && hz(b.hat), scarf: b.scarf && hz(b.scarf) }; return { x, ph, i, p: K.personSide(G, { x, y: 609, ppm: 78, look: w, dir: -1 }) }; });
  // far railing round the stairwell
  const RL = g(G); let bars = ''; for (let x = -34; x <= SX - 6; x += 13) bars += `M${x} 538V618`; K.line(RL, bars, 1.5, C.ironL); K.line(RL, `M-60 612H${SX}`, 2, C.iron); K.shape(RL, K.ctx(defs, 1, 1.2), K.rr(-60, 532, SX + 58, 6.5, 3), C.ironL, C.iron, [0, -2]);
  // stair hall below: tiled wall, handrail, steps
  const n = 4, step = (i: number): K.P => [SX - i * 30, GY + i * 17], hall = g(G);
  K.fill(hall, `M-80 ${GY}H${SX}V${GY + 3}L${step(n)[0]} ${step(n)[1] + 20}H-80Z`, K.linGrad(defs, [[0, '#FFE9C4'], [1, '#F0C99C']]));
  const cp = el('clipPath', { id: 'd-hall' }, defs); el('path', { d: `M-80 ${GY}H${SX}V${GY + 30}L${step(n)[0]} ${step(n)[1] + 30}H-80Z` }, cp); const tile = g(hall, { 'clip-path': 'url(#d-hall)' });
  let tl = ''; for (let y = GY + 11; y < 790; y += 11) tl += `M-80 ${y}H${SX}`; for (let k = 0, y = GY; y < 790; y += 11, k++) for (let x = -80 + (k % 2) * 11; x < SX; x += 22) tl += `M${x} ${y}v11`; K.line(tile, tl, 0.5, '#D9AE84', { opacity: 0.7 });
  K.fill(tile, `M-80 ${GY}H${SX}V${GY + 9}H-80Z`, '#A97F5B', { opacity: 0.28 });
  K.line(tile, `M${SX + 4} ${GY - 40 + 26}L${step(n)[0]} ${step(n)[1] - 66}H-80`, 4.6, C.iron); K.line(tile, `M${SX + 4} ${GY - 40 + 25}L${step(n)[0]} ${step(n)[1] - 67}H-80`, 1.6, '#9A9DB0');
  let cut = `M${SX} ${GY}H820V1040H-80V${step(n)[1]}`; for (let i = n; i > 0; i--) cut += `H${step(i - 1)[0] - 0} V${step(i - 1)[1]}`;
  const PV = g(G), pc = K.ctx(defs, 1, 1.5);
  K.shape(PV, pc, cut.replace(/ V/g, 'V') + 'Z', '#E3BEA8', '#D3A999', [0, -5]);
  K.fill(PV, `M${SX} ${GY + 0.8}H820V${GY + 13}H${SX}Z`, C.stoneL); K.line(PV, `M${SX} ${GY + 13}H820`, 0.9, '#A97F6E'); let sl = ''; for (let x = SX + 46; x < 820; x += 46) sl += `M${x} ${GY + 1}V${GY + 13}`; K.line(PV, sl, 0.8, '#C9A084');
  K.fill(PV, K.rr(-80, step(n)[1] + 0.9, 173, 4, 1), '#FBE6CB');
  for (let i = 1; i < n; i++) K.fill(PV, K.rr(step(i)[0] - 1, step(i)[1] + 0.9, 30, 4, 1), '#FBE6CB');
  // cut face: soft shadow under the paving, stone courses; plain at y 700 to 780 for the captions
  const from = (y: number) => y > 690 ? -80 : Math.max(-80, SX - (y - GY) / 0.567 + 34);
  K.fill(PV, `M${SX} ${GY + 13.6}H820V${GY + 62}H${f(from(GY + 62))}Z`, K.linGrad(defs, [[0, '#8E5F50', 0.34], [1, '#8E5F50', 0]]));
  let co = ''; for (const [k, y, y2] of [[0, 660, 686], [1, 686, 0], [0, 794, 834], [1, 834, 880], [0, 880, 934], [1, 934, 1000]]) { co += `M${f(from(y))} ${y}H820`; if (y2) for (let x = k ? -46 : -80; x < 820; x += 68) if (x > from(y) + 8) co += `M${x} ${y}V${y2}`; }
  K.line(PV, co, 0.9, '#B98A78', { opacity: 0.55 });
  // sign post at the head of the stairs: a plain round sign with a train
  const SG = g(G), ic = K.ctx(defs, 1, 1.3); K.shape(SG, ic, K.rr(SX + 5, 372, 5, 232, 1), C.ironL, C.iron, [-2, 0]); K.shape(SG, ic, K.rr(SX + 1, 598, 13, 7, 2), C.iron, null);
  K.shape(SG, ic, K.ell(SX + 7.5, 364, 21, 21), '#54607F', '#424C68', [3, 3]); K.shape(SG, { ...ic, line: 0.9 }, K.rr(SX - 2.5, 351, 20, 22, 6), C.white, '#E6D7C4', [-2, 0]); K.fill(SG, K.rr(SX + 0.5, 355, 14, 8, 2) + K.ell(SX + 2.8, 368.5, 1.6, 1.6) + K.ell(SX + 12.2, 368.5, 1.6, 1.6), '#54607F'); K.line(SG, `M${SX + 1} 375l-3 4M${SX + 14} 375l3 4`, 1.4, C.white);
  const you = K.hero(G, { view: 'side', x: 120, y: GY, ppm: PP });
  const v = 205, WV = 0.85, X0 = 100, cam = camera(svg, [16, 0, W, H], [150, 0, W, H], DUR);   // speeds chosen so nobody reaches the hero before the cut
  return {
    draw(t: number) {
      cam(t); sky(t); const fl = fire(t); halo.setAttribute('opacity', f(0.55 + 0.35 * fl)); clock.set(11, 59 + smooth(0.18, 0.42, t));
      walkers.forEach((w) => { const x = w.x - WV * 78 * t; w.p.draw({ x, legs: 'walk', u: (WV * t) / K.STRIDE.walk + w.ph, near: w.i === 3 ? 'phone' : 'swing', t: t + w.ph }); });
      const x = X0 + v * t, d = Math.max(0, SX - 6 - x); you.draw({ x, y: GY + d * 0.567, legs: 'run', u: (v * t) / (K.STRIDE.run * PP) + 0.02, wind: 1, t });
    },
  };
}
