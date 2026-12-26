// s06 elevation — "the wide street below the palace on Montjuic."
// A section cut along the middle of the avenue, seen from the side: the far Venetian tower, the wide flat street with people
// heading for the palace, the stairs climbing the hill, the palace in side view on top. The camera pulls back from the street.
// Street level is seen from 3 m up: horizon y 608, so feet at y stand at (y - 608) / 3 units per metre.
import { DUR, smooth } from '../common.ts';
import * as K from './_bcn.ts';

const at = (y: number) => (y - 608) / 3;
const CUT = 664, X0 = 300;                      // near (cut) edge of the street; foot of the stairs
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, C, FW, lerp } = K, defs = ink.defs;
  const sky = K.duskSky(svg, defs, { horizon: 640, top: -260, bottom: 1130, seed: 3 });
  const warm = K.glow(svg, defs, 520, 430, 260, '#FFE3B0', 0.75, 190);
  const show = g(svg), roof: K.P = [530, 400];
  const fire = K.fireworks(show, defs, [
    { t0: -0.45, x: 250, y: 268, r: 74, col: FW.rose, col2: FW.white, kind: 'peony' },
    { t0: 0.35, x: 470, y: 170, r: 104, col: FW.sun, col2: FW.tang, kind: 'chrys', from: roof },
    { t0: 0.95, x: 612, y: 232, r: 80, col: FW.white, col2: FW.rose, kind: 'peony', from: roof },
    { t0: 1.15, x: 316, y: 214, r: 86, col: FW.tang, col2: FW.sun, kind: 'chrys' },
    { t0: 1.42, x: 500, y: 138, r: 100, col: FW.rose, col2: FW.sun, kind: 'peony', from: roof },
  ], { pw: 1.25 });

  const G = g(svg, { filter: ink.filter }), haze: [string, number] = ['#E9BDB8', 0.34], c = K.ctx(defs, 1, 1.2, K.OUT), cs = K.ctx(defs, 1, 0.95, '#6B594C');
  // ---- hill behind the stairs, palace on its terrace ----
  K.foliage(G, defs, { x0: 90, x1: 460, y: 606, size: 24, seed: 8, fade: ['#CFC0A8', 0.4], line: 0.7, rise: (x) => Math.max(0, x - 280) * 0.42 });
  K.foliage(G, defs, { x0: 284, x1: 460, y: 612, size: 22, seed: 12, fade: ['#CFC0A8', 0.4], line: 0.7, rise: (x) => Math.max(0, x - 300) * 0.16 });
  K.palauSide(G, defs, { x: 452, y: 506, ppm: 2.25, line: 1.1 });
  el('path', { d: 'M330 640L450 512H800V670H330Z', fill: K.linGrad(defs, [[0, '#93AA8B'], [1, '#7C967B']]) }, G);
  // terrace wall under the palace with a balustrade
  K.shape(G, cs, 'M436 540V506H800V540Z', C.stone, C.stoneD, [0, 6]);
  K.shape(G, cs, 'M432 506V500H800V506Z', C.stoneL, null, [0, 0], 0.8);
  let bal = ''; for (let x = 438; x < 800; x += 4.6) bal += `M${f(x)} 499V492`;
  K.line(G, bal, 1.5, '#CDB08A'); K.line(G, 'M432 491H800', 2.4, C.stoneL); K.line(G, 'M432 489.6H800M432 492.6H800', 0.55, '#6B594C');
  let ar = ''; for (let x = 462; x < 800; x += 26) ar += `M${x - 6} 540V524A6 6 0 0 1 ${x + 6} 524V540Z`;
  el('path', { d: ar, fill: C.stoneD, stroke: '#8D7560', 'stroke-width': 0.6 }, G);
  K.foliage(G, defs, { x0: 440, x1: 790, y: 566, size: 20, seed: 17, line: 0.8 });
  K.foliage(G, defs, { x0: 424, x1: 790, y: 604, size: 23, seed: 23, line: 0.85 });
  K.foliage(G, defs, { x0: 412, x1: 790, y: 645, size: 25, seed: 38, line: 0.9 });
  for (const [x, y, h] of [[470, 552, 11], [566, 556, 12], [650, 552, 11]]) K.tree(G, defs, { x, y, ppm: 4, kind: 'cypress', h, line: 0.8 });

  // ---- exhibition hall along the far kerb, trees and lamps ----
  const hall = g(G), hf = (q: string) => K.mix(q, haze[0], haze[1]);
  K.shape(hall, cs, 'M124 624V574H306V624Z', hf(C.stone), hf(C.stoneD), [0, 0], 0.8);
  K.shape(hall, cs, 'M120 574V567H310V574Z', hf(C.stoneL), null, [0, 0], 0.7);
  K.shape(hall, cs, 'M196 567V556Q215 546 234 556V567Z', hf(C.stoneL), hf(C.stoneD), [4, 0], 0.7);
  let a = '', p = ''; for (let x = 136; x < 304; x += 15.8) { a += `M${f(x - 4.6)} 622V594A4.6 4.6 0 0 1 ${f(x + 4.6)} 594V622Z`; p += `M${f(x + 7.9)} 622V577`; }
  el('path', { d: a, fill: C.lit, stroke: '#A78871', 'stroke-width': 0.6 }, hall); K.line(hall, p + 'M124 580H306', 0.55, '#C2A48C');
  // ---- the street: a strip of paving, then the cut ----
  el('rect', { x: -220, y: 621, width: 1040, height: CUT - 620, fill: K.linGrad(defs, [[0, '#F6DABD'], [1, '#E9C4AA']]) }, G);
  let j = 'M-220 621H330'; for (const y of [627, 636, 648]) j += `M-220 ${y}H330`;
  for (let k = -12; k < 16; k++) j += `M${f(205 + k * 17)} 622L${f(205 + k * 41)} ${CUT}`;
  K.line(G, j, 0.55, '#CDA18E', { opacity: 0.55 });
  const lamps = [134, 178, 236, 284].map((x) => K.lampPost(G, defs, { x, y: 628, ppm: at(628), h: 7.2, line: 0.8 }));
  K.shadow(G, defs, 62, 625, 44, 4, 0.36); K.venetianTower(G, defs, { x: 58, y: 624.5, ppm: 5.5, line: 1.15 });
  for (const [x, h] of [[-14, 11], [-44, 13], [4, 8]]) K.tree(G, defs, { x, y: 630, ppm: 5.2, kind: 'oak', h, seed: 4 + h, line: 0.85 });

  // planting at the foot of the hill, behind the stairs
  el('path', { d: `M430 610H820V${CUT}H430Z`, fill: '#7C967B' }, G);
  K.foliage(G, defs, { x0: 440, x1: 800, y: 634, size: 22, seed: 51, line: 0.9 });
  K.foliage(G, defs, { x0: 440, x1: 800, y: 656, size: 22, seed: 57, line: 0.9 });
  // ---- stairs in profile: three flights with landings, stone side walls with arches ----
  const fl: K.P[][] = [[[X0, CUT], [342, 612]], [[358, 612], [396, 560]], [[410, 560], [440, 506]]];
  let prof = `M${X0} ${CUT}`; const steps = 13;
  for (const [q0, q1] of fl) { prof += `L${q0[0]} ${q0[1]}`; for (let i = 0; i < steps; i++) { const x = lerp(q0[0], q1[0], (i + 1) / steps), y0 = lerp(q0[1], q1[1], (i + 1) / steps); prof += `V${f(y0)}H${f(x)}`; } }
  K.shape(G, c, `${prof}H452V${CUT}Z`, C.stone, K.mix(C.stoneD, C.brick, 0.2), [0, 5], 1.2);
  let co = ''; for (let y = 656; y > 512; y -= 8.6) { const x = y > 612 ? lerp(X0, 342, (CUT - y) / 52) : y > 560 ? lerp(358, 396, (612 - y) / 52) : lerp(410, 440, (560 - y) / 54); co += `M${f(x + 5)} ${f(y)}H452`; }
  K.line(G, co, 0.55, '#CFAF88');
  const arc = (x: number, y: number, w: number, h: number) => `M${x - w} ${y}V${y - h}A${w} ${w} 0 0 1 ${x + w} ${y - h}V${y}Z`;
  el('path', { d: arc(368, CUT - 2, 9, 24) + arc(396, CUT - 2, 9, 24) + arc(424, CUT - 2, 9, 24) + arc(412, 610, 8, 18) + arc(436, 610, 8, 18), fill: K.mix(C.brickD, C.stoneD, 0.4), stroke: '#8D7560', 'stroke-width': 0.8 }, G);
  el('path', { d: arc(370, CUT - 2, 7.4, 23) + arc(398, CUT - 2, 7.4, 23) + arc(426, CUT - 2, 7.4, 23) + arc(413.6, 610, 6.5, 17) + arc(437.6, 610, 6.5, 17), fill: K.mix(C.brick, C.stoneD, 0.45) }, G);
  K.line(G, 'M346 616H452M400 564H452', 1.6, C.stoneL); K.line(G, 'M346 617.4H452M400 565.4H452', 0.6, '#8D7560');

  // ---- people: all in profile, heading for the stairs ----
  const r = K.seeded(41), ppl: { q: ReturnType<typeof K.personSide>; x: number; ppm: number; walk: boolean; ph: number; v: number; near?: K.P }[] = [];
  const spots: [number, number, boolean][] = [];
  for (const [y, gap] of [[633, 24], [642, 33], [652, 44]] as number[][]) for (let x = 102 + r(0, 10); x < 296; x += gap * r(0.75, 1.35)) spots.push([x, y, r() < 0.6]);
  const PH = g(G);
  let last = -1;
  for (const [x, y, walk] of spots) {
    let i = Math.floor(r(0, 6)); if (i === last) i = (i + 1) % 6; last = i;
    if (y >= 640 && Math.abs(x - 164) < 22) continue;
    const pm = at(y); ppl.push({ q: K.personSide(PH, { x, y, ppm: pm, look: K.winterLook(i), h: r(1.58, 1.84)}), x, ppm: pm, walk, ph: r(), v: r(0.72, 0.95) });
  }
  // a few already on the stairs, smaller as they climb
  const on = (k: number, j: number): K.P => { const [q0, q1] = fl[k]; return [lerp(q0[0], q1[0], (j + 0.42) / steps), lerp(q0[1], q1[1], (j + 1) / steps)]; };   // middle of tread j of flight k
  for (const [[x, y], pm, i] of [[on(0, 3), 14, 2], [on(0, 9), 13, 0], [[351, 612], 12, 4], [on(1, 4), 11.2, 5], [on(1, 10), 10.4, 1], [on(2, 5), 9.4, 0]] as [K.P, number, number][]) { const q = K.personSide(G, { x, y, ppm: pm, look: K.winterLook(i) }); q.draw({ near: i % 2 ? 'pocket' : 'down', far: 'down', head: -8 }); }
  const you = K.hero(G, { view: 'side', x: 150, y: 661, ppm: at(661) });

  // ---- the cut: paving slab, sand, clay ----
  const E = g(G);
  el('rect', { x: -220, y: CUT, width: 1040, height: 520, fill: K.linGrad(defs, [[0, '#E9C3A2'], [0.24, '#E0B495'], [1, '#CF9E86']]) }, E);
  el('rect', { x: -220, y: CUT, width: 1040, height: 5.5, fill: C.stoneL }, E);
  K.line(E, `M-220 ${CUT}H820`, 1.3, K.OUT); K.line(E, `M-220 ${CUT + 5.5}H820`, 0.7, '#A9826B');
  let jn = ''; for (let x = -214; x < 820; x += 13) jn += `M${x} ${CUT}v5.5`; K.line(E, jn, 0.55, '#C6A084');
  K.fill(E, 'M-220 846C-60 834 120 858 300 844S640 830 820 846V1190H-220Z', '#C99680', { opacity: 0.55 });
  K.line(E, 'M-220 846C-60 834 120 858 300 844S640 830 820 846', 0.8, '#B58068');
  let st = ''; for (let i = 0; i < 46; i++) { const x = r(-200, 800), y = r(800, 1060), w = r(3, 7); st += K.ell(x, y, w, w * 0.6); } K.fill(E, st, '#DDB39B', { opacity: 0.7 });
  // light detail deep in the cut: a second layer, flecks, outlined stones
  K.fill(E, 'M-220 948C-80 962 60 934 240 950S620 964 820 942V1190H-220Z', '#BE8872', { opacity: 0.4 }); K.line(E, 'M-220 948C-80 962 60 934 240 950S620 964 820 942', 0.8, '#B07A64');
  const rk = K.ctx(defs, 1, 0.9, '#A06E5A'); let fk = '';
  for (let i = 0; i < 150; i++) { const x = r(-60, 770), y = r(790, 1070), w = r(3, 9); fk += `M${f(x)} ${f(y)}q${f(w / 2)} ${f(r(-1.4, 1.4))} ${f(w)} 0`; } K.line(E, fk, 0.8, '#B9826B', { opacity: 0.55 });
  for (let i = 0; i < 24; i++) { const x = -20 + i * 32 + r(-9, 9), y = 872 + ((i * 67) % 170) + r(-8, 8), w = r(6, 13), n = 7, pt = Array.from({ length: n }, (_, k) => { const an = (k / n) * 6.283, q = r(0.82, 1.1); return [x + Math.cos(an) * w * q, y + Math.sin(an) * w * 0.62 * q] as K.P; }); K.shape(E, rk, K.spline(pt), i % 3 ? '#DDB79F' : '#CFA9A0', i % 3 ? '#C4967E' : '#B78C86', [w * 0.2, w * 0.2]); }
  // dimension line under the street, from the tower to the stairs
  const DM = g(G), y = 682, ext = K.line(DM, '', 1.1, K.OUT), arrow = K.line(DM, '', 2.1, K.OUT), hd = K.fill(DM, '', K.OUT);

  // whole section at the end; street and tower first
  return {
    draw(t: number) {
      { // the whole palace is in frame by 1.15 s, then a slow drift
        const u = 0.75 * smooth(0, 1.15, t) + 0.25 * Math.sin(Math.min(1, t / 1.15) * Math.PI / 2), dr = t / DUR;
        svg.setAttribute('viewBox', [[4, 12], [148, -194], [424, 706]].map(([p0, p1]) => p0 + (p1 - p0) * u).concat(0).map((v, i, q) => (i === 0 ? v - 4 * dr : i === 1 ? v - 12 * dr : i === 2 ? v + 14 * dr : ((q[2] + 14 * dr) * 16) / 9)).map((v) => v.toFixed(3)).join(' '));
      }
      sky(t); const fl2 = fire(t); warm.setAttribute('opacity', f(0.6 + 0.4 * fl2));
      lamps.forEach((l, i) => l.lit(0.8 + 0.07 * Math.sin(t * 3 + i)));
      ppl.forEach((q) => { if (q.walk) { const u = t * q.v; q.q.draw({ x: q.x + u * K.STRIDE.walk * q.ppm, legs: 'walk', u: u + q.ph, t }); } else q.q.draw({ near: q.ph < 0.3 ? 'phone' : q.ph < 0.65 ? 'pocket' : 'clasp', far: q.ph < 0.3 ? 'pocket' : 'clasp', head: -6 + 2 * Math.sin(t * 2 + q.ph * 9), t }); });
      const u = t * 0.95; you.draw({ x: 150 + u * K.STRIDE.walk * at(661) * 0.988, legs: 'walk', u: u + 0.12, wind: 0.45, t });
      const o = smooth(0.05, 0.75, t), mid = 203, L = lerp(16, 92, o), a0 = mid - L, a1 = mid + L;
      ext.setAttribute('d', `M${f(a0)} 674V690M${f(a1)} 674V690`); arrow.setAttribute('d', `M${f(a0 + 4)} ${y}H${f(a1 - 4)}`);
      hd.setAttribute('d', `M${f(a0)} ${y}l9 -4.6v9.2ZM${f(a1)} ${y}l-9 -4.6v9.2Z`);
    },
  };
}
