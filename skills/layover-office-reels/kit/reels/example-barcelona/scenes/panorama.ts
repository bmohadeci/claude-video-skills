// s04 — "The real New Year show is down in the city. And it's free." A flat section across Barcelona: the fenced hill on the
// left, the streets with the Sagrada Família, then Montjuïc with the palace and the show. The camera follows a dotted route
// down the hill, across town, and lands on the fireworks. One scale for everything: 1.5 units per metre (fence and route are
// drawn larger, as map signs). The sky and tag stay put; the city moves in its own group (cam: world cx, scale, ground's screen y).
import { priceTag, smooth, clamp } from '../common.ts';
import * as K from './_bcn.ts';
import * as A from './_a_hill.ts';

const GY = 624, PX = 1120, LAND = 2.3;
const ground = (x: number) => { const v = clamp((x - 170) / 270, 0, 1); return x < 170 ? 392 + ((170 - x) / 230) ** 2 * 70 : K.lerp(392, GY, v * v * (3 - 2 * v)); };
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, lerp, fill, line, shape, FW } = K, defs = ink.defs, c = K.ctx(defs, 1, 1.0, '#4F4A42');
  svg.setAttribute('viewBox', '0 0 540 960');
  const sky = K.duskSky(svg, defs, { horizon: 640, seed: 44 });
  const farL = g(svg), WG = g(svg);
  // far ridge, slow parallax
  fill(farL, K.spline([[-60, 600], [60, 566], [170, 580], [300, 548], [430, 570], [560, 552], [700, 580], [860, 600]], false) + 'V760H-60Z', '#D9A6C0', { opacity: 0.55 });
  fill(farL, K.spline([[-60, 622], [90, 600], [240, 612], [420, 590], [600, 608], [860, 616]], false) + 'V760H-60Z', '#D79FB2', { opacity: 0.6 });

  const show = g(WG);
  const warm = K.glow(show, defs, PX, 500, 240, '#FFDCA8', 0.75, 170);
  const o: K.P = [PX, 470], fire = K.fireworks(show, defs, [
    { t0: 0.95, x: PX - 96, y: 402, r: 50, col: FW.rose, col2: FW.white, kind: 'peony', from: o },
    { t0: 1.2, x: PX + 90, y: 402, r: 54, col: FW.tang, col2: FW.sun, kind: 'chrys', from: o },
    { t0: 1.5, x: PX - 34, y: 396, r: 50, col: FW.sun, kind: 'willow', from: o },
    { t0: 1.75, x: PX - 142, y: 432, r: 44, col: FW.white, col2: FW.tang, kind: 'chrys', from: o },
    { t0: 1.95, x: PX + 42, y: 400, r: 50, col: FW.white, col2: FW.rose, kind: 'peony', from: o },
    { t0: 2.15, x: PX + 146, y: 426, r: 46, col: FW.rose, col2: FW.sun, kind: 'peony', from: o },
    { t0: 2.4, x: PX - 84, y: 402, r: 54, col: FW.tang, col2: FW.white, kind: 'chrys', from: o },
    { t0: 2.65, x: PX + 88, y: 404, r: 54, col: FW.sun, col2: FW.white, kind: 'peony', from: o },
    { t0: 2.8, x: PX - 4, y: 404, r: 36, col: FW.rose, col2: FW.white, kind: 'chrys', from: o },
  ], { pw: 0.95 });
  const G = g(WG), hz: [string, number] = ['#E9B0B8', 0.2];

  // ---- streets behind, in haze ----
  const town = A.cityCarpet(G, defs, { x0: 330, x1: 990, y0: 566, y1: 616, rows: 5, s0: 13, s1: 21, seed: 52, haze: '#EDB4B8', hazeAmt: 0.52, between: (i, P) => { if (i === 2) A.gloriesTower(P, defs, { x: 832, y: 606, ppm: 1.15, fade: ['#EDB4B8', 0.35] }); } });
  // ---- Montjuïc ----
  const mj: K.P[] = [[880, 626], [930, 604], [958, 572], [984, 554], [1050, 549], [1120, 548], [1190, 549], [1258, 554], [1290, 574], [1330, 596], [1420, 612], [1500, 628]];
  shape(G, c, K.spline(mj, false) + 'V640H880Z', '#9FB08F', '#7F9679', [0, -6], 0.8);
  K.foliage(G, defs, { x0: 930, x1: 1330, y: 562, size: 20, seed: 5, fade: ['#D9B6BE', 0.25], line: 0.6, rise: (x) => -Math.abs(x - PX) * 0.12 });
  const pal = K.palauNacional(G, defs, { x: PX, y: 552, ppm: 1.5, line: 0.8 });
  K.foliage(G, defs, { x0: 930, x1: 1078, y: 572, size: 15, seed: 9, fade: hz, line: 0.6, rise: (x) => (x - 1078) * 0.16 }); K.foliage(G, defs, { x0: 1162, x1: 1320, y: 572, size: 15, seed: 31, fade: hz, line: 0.6, rise: (x) => (1162 - x) * 0.16 });
  K.cascadeStairs(G, defs, { x: PX, y: 620, w: 104, wTop: 78, h: 66, flights: 4, line: 0.65 });
  K.foliage(G, defs, { x0: 912, x1: 1062, y: 604, size: 16, seed: 14, line: 0.7 }); K.foliage(G, defs, { x0: 1178, x1: 1400, y: 604, size: 16, seed: 45, line: 0.7 });
  // ---- Sagrada Família standing over the front street ----
  A.sagrada(G, defs, { x: 640, y: 624, ppm: 1.5, line: 0.95 });
  // ---- the hill ----
  const hp: K.P[] = []; for (let x = -160; x <= 470; x += 15) hp.push([x, ground(x)]);
  const hd = K.spline(hp, false) + 'V660H-160Z';
  shape(G, c, hd, '#C3B182', '#A2946F', [4, -7]);
  const r = K.seeded(15); A.tufts(G, Array.from({ length: 60 }, () => { const x = r(-60, 420); return [x, Math.min(628, ground(x) + r(12, 190))] as K.P; }), 7, 5, '#9A9562', 0.6);
  for (let i = 0; i < 26; i++) { const x = r(-60, 400), y = Math.min(618, ground(x) + r(16, 170)), s = r(6, 11); if (Math.abs(x - 170) < 60 && y < 440) continue; K.shadow(G, defs, x, y + 1, s * 1.6, s * 0.26, 0.28); K.foliage(G, defs, { x0: x - s * 0.7, x1: x + s * 0.7, y: y - s * 0.4, size: s, seed: 100 + i, line: 0.6 }); }
  A.hilltop(G, defs, { x: 116, y: ground(116) + 3, ppm: 1.5, line: 0.8, platforms: false });
  // the old gun platforms on the crest
  for (const [x, w, h] of [[158, 17, 8], [188, 11, 6]] as number[][]) { const y = ground(x) + 4; shape(G, c, `M${x - w} ${y}V${y - h - 4}H${x + w}V${y + 3}Z`, A.CON.light, A.CON.dark, [4, 0], 0.8); shape(G, c, `M${x - w - 1.2} ${y - h - 4}v-2.6H${x + w + 1.2}v2.6Z`, '#F6EBDB', A.CON.mid, [3, 0], 0.7); fill(G, `M${x - w * 0.55} ${y - h * 0.35}v${-h * 0.5}h${w * 0.7}v${h * 0.5}Z`, A.CON.deep); }
  // fence round the top, with its closed gate and red sign
  { const xs: number[] = []; for (let x = 62; x <= 214; x += 19) xs.push(x); const yy = (x: number) => ground(x) + 17, H = 12; let m = '', rail = '', post = '';
    for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1]; rail += `M${a} ${f(yy(a) - H)}L${b} ${f(yy(b) - H)}M${a} ${f(yy(a) - 1)}L${b} ${f(yy(b) - 1)}`; for (let k = 0; k < 9; k++) { const u = k / 9, v = (k + 1) / 9, x1 = lerp(a, b, u), x2 = lerp(a, b, v); m += `M${f(x1)} ${f(lerp(yy(a), yy(b), u) - H)}L${f(x2)} ${f(lerp(yy(a), yy(b), v) - 1)}M${f(x1)} ${f(lerp(yy(a), yy(b), u) - 1)}L${f(x2)} ${f(lerp(yy(a), yy(b), v) - H)}`; } }
    for (const x of xs) post += K.rr(x - 1, yy(x) - H - 2.5, 2, H + 4, 0.6);
    line(G, m, 0.45, '#7C8296'); line(G, rail, 1.7, '#4F4A52'); line(G, rail, 0.9, K.C.steel); el('path', { d: post, fill: K.C.steel, stroke: '#4F4A52', 'stroke-width': 0.5 }, G);
    const sx = xs[5] + 9.5, sy = yy(sx) - 7; shape(G, c, K.ell(sx, sy, 6.2, 6.2), K.C.warn, K.shadeOf(K.C.warn, 0.2), [1, 1], 0.8); fill(G, K.rr(sx - 4, sy - 1.3, 8, 2.6, 0.6), '#FFF6E6'); }
  // ---- front street in elevation ----
  A.facades(G, defs, { x0: 352, x1: 940, y: (x) => Math.max(ground(x), 598) > GY - 1 ? GY : ground(x) + 2, ppm: 1.5, seed: 33, skip: (x) => Math.abs(x - 640) < 58 });
  for (const [x, s] of [[588, 10], [606, 8.5], [676, 8.5], [694, 10]] as K.P[]) { K.foliage(G, defs, { x0: x - 4, x1: x + 4, y: 616, size: s, seed: x, line: 0.6 }); }
  // the avenue's two towers and the crowd in front of the stairs
  for (const s of [-1, 1]) { K.venetianTower(G, defs, { x: PX + s * 66, y: 628, ppm: 1.5, line: 0.75 }); K.shadow(G, defs, PX + s * 66, 628, 12, 1.6, 0.35); }
  K.fourColumns(G, defs, { x: PX, y: 622, ppm: 1.5, gap: 9.5, line: 0.6 });

  // ---- cut through the ground: street slab, then earth ----
  const slab = (dy: number): K.P[] => { const q: K.P[] = []; for (let x = -160; x <= 1600; x += 10) q.push([x, (x < 440 ? ground(x) + smoothCut(x) : GY) + dy]); return q; };
  function smoothCut(x: number) { return lerp(150, 0, smooth(-120, 460, x)); }
  const topL = slab(0), D = (p: K.P[], y: number) => K.poly([...p, [1600, y], [-160, y]]);
  el('path', { d: D(topL, 1300), fill: K.linGrad(defs, [[0, '#EBCFB0'], [0.35, '#DDB99A'], [1, '#C99F88']]) }, G);
  line(G, K.spline(topL, false), 1.1, '#4F4A42');
  fill(G, K.poly([...slab(0.6), ...slab(13).reverse()]), '#F6E6D0'); line(G, K.spline(slab(13), false), 0.8, '#B08E78');
  line(G, K.spline(slab(46), false), 0.7, '#C79F86', { 'stroke-dasharray': '26 9 60 12' }); line(G, K.spline(slab(118), false), 0.7, '#BF967F', { 'stroke-dasharray': '70 14 22 10' });
  let peb = ''; for (let i = 0; i < 150; i++) { const x = r(-120, 1500), y = (x < 440 ? ground(x) + smoothCut(x) : GY) + r(22, 330); peb += K.ell(x, y, r(1.4, 3.6), r(0.9, 2)); } fill(G, peb, '#C39A82', { opacity: 0.7 });

  // ---- the route ----
  const rt: K.P[] = [[172, 422], [214, 438], [262, 478], [306, 532], [350, 586], [396, 618], [440, 630.5]]; for (let x = 480; x <= PX - 20; x += 40) rt.push([x, 630.8]); rt.push([PX, 628], [PX, 606], [PX, 582], [PX, 562]);
  const rp = el('path', { d: K.spline(rt, false), fill: 'none', stroke: 'none' }, G) as SVGPathElement, len = rp.getTotalLength(), N = Math.floor(len / 13);
  const RG = g(WG), dots = Array.from({ length: N }, (_, i) => { const p = rp.getPointAtLength((i + 0.5) * 13); const e = el('circle', { cx: f(p.x), cy: f(p.y), r: 3.5, fill: K.C.hero, stroke: '#3A3630', 'stroke-width': 0.9 }, RG); return e; });
  const head = g(RG), halo = el('circle', { r: 12, fill: K.C.hero, opacity: 0.35 }, head); el('circle', { r: 6.6, fill: '#FFF6E6', stroke: '#3A3630', 'stroke-width': 1.1 }, head); el('circle', { r: 3.9, fill: K.C.hero, stroke: '#3A3630', 'stroke-width': 0.8 }, head);

  const tag = priceTag(svg, { text: 'FREE', x: 270, y: 262, size: 62 });
  return {
    draw(t: number) {
      sky(t); tag.draw(t); town.lights(0.5 + t * 0.2);
      const v = clamp(t / LAND, 0, 1), e = lerp(v, v * v * (3 - 2 * v), 0.8), tail = Math.max(0, t - LAND);
      const cx = lerp(172, PX, e), s = lerp(1.55, 1.0, smooth(0, 0.42, e)) + 0.3 * smooth(0.6, 1, e) + tail * 0.03, gy = lerp(806, 654, smooth(0, 0.5, e));
      WG.setAttribute('transform', `translate(${f(270 - cx * s)} ${f(gy - GY * s)}) scale(${f(s)})`);
      farL.setAttribute('transform', `translate(${f(-e * 170)} ${f((gy - 654) * 0.25)})`);
      const fl = fire(t); warm.setAttribute('opacity', f(0.55 + 0.45 * fl)); pal.lit(0.55 + 0.45 * fl);
      const L = len * clamp(lerp(0.02, 1, Math.min(1, e * 1.02)), 0, 1);
      dots.forEach((d, i) => { const u = clamp((L - (i + 0.5) * 13) / 10, 0, 1); d.setAttribute('r', f(3.5 * u * (1 + 0.35 * Math.sin(u * Math.PI)))); d.setAttribute('opacity', u > 0 ? '1' : '0'); });
      const p = rp.getPointAtLength(L); head.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)})`); halo.setAttribute('r', f(11 + 2.5 * Math.sin(t * 8)));
    },
  };
}
