// s10 dial — "It starts at 11:50, and the show's over by 12:10."
// The tower clock in close-up. The minute hand lands on 11:50 (0.39 s), sweeps the sun arc over the 12 while small fireworks
// follow it, lands on 12:10 (2.06 s), then the rest of the hour greys out. Hour hand: 355° to 5°.
import { W, H, camera, DUR, smooth, priceTag } from '../common.ts';
import * as K from './_bcn.ts';
import { clockTower, ringSeg } from './_d_kit.ts';

const CX = 270, CY = 458, R = 126, T0 = 0.39, T1 = 2.06;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, lerp, FW } = K, defs = ink.defs;
  const sky = K.duskSky(svg, defs, { horizon: 860, seed: 21 });
  const warm = K.glow(svg, defs, CX, CY - 40, 330, '#FFDFA8', 0.55, 300), show = g(svg);
  const minAt = (t: number) => (t < T0 ? lerp(41, 50, smooth(0, T0 - 0.04, t)) : 50 + 20 * smooth(T0 + 0.18, T1, t) * 0.55 + 20 * 0.45 * K.clamp((t - T0 - 0.18) / (T1 - T0 - 0.18), 0, 1));
  const when = (m: number) => { let a = T0, b = T1; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (minAt(c) < m) a = c; else b = c; } return a; };
  const cols = [FW.tang, FW.white, FW.sun, FW.rose, FW.white, FW.tang], kinds = ['peony', 'chrys', 'peony', 'chrys', 'peony', 'chrys'] as const;
  const fire = K.fireworks(show, defs, [51.6, 54.3, 57, 63, 65.7, 68.4].map((m, i) => {
    const a = ((m - 60) * 6 * Math.PI) / 180 * 0.72, q = R * (i === 2 || i === 3 ? 2.34 : 2.26);
    return { t0: when(m) - 0.12, x: CX + Math.sin(a) * q, y: CY - Math.cos(a) * q, r: 44, col: cols[i], col2: cols[(i + 2) % 6], kind: kinds[i], smoke: false };
  }), { pw: 1.05 });
  const G = g(svg, { filter: ink.filter });
  K.foliage(G, defs, { x0: -20, x1: 560, y: 880, size: 34, seed: 8, fade: ['#D9B6BE', 0.35], line: 0.8 });
  const tw = clockTower(G, defs, { x: CX, y: CY, r: R, foot: 1010, line: 1.7, numerals: true });
  // arched window under the caption band, so the plain stone carries the words
  const c = K.ctx(defs, 1, 1.5, '#5E5046');
  K.shape(G, c, 'M216 1000V880A54 54 0 0 1 324 880V1000Z', K.C.stoneL, K.C.stoneD, [5, 4]); K.shape(G, c, 'M230 1000V882A40 40 0 0 1 310 882V1000Z', K.C.lit, '#F2BE7C', [4, 4]); K.detail(G, c, 'M270 842V1000M230 910H310', K.C.lit, 1.6);
  // ---- the ring that carries the 20 minutes ----
  const r0 = R * 1.17, r1 = R * 1.4;
  K.shape(tw.band, c, K.ell(CX, CY, r1, r1), '#F1DDBB', '#DDC198', [3, 3], 1); let tick = ''; for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30, l = i % 5 ? 0.35 : 0.8; tick += `M${f(CX + Math.sin(a) * r1)} ${f(CY - Math.cos(a) * r1)}L${f(CX + Math.sin(a) * lerp(r1, r0, l))} ${f(CY - Math.cos(a) * lerp(r1, r0, l))}`; } K.line(tw.band, tick, 0.8, '#B9977C');
  const grey = el('path', { fill: '#9196AE', stroke: '#6F748E', 'stroke-width': 0.9 }, tw.band), sun = el('path', { fill: '#FFD23F', stroke: '#3A3630', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, tw.band), sunHi = el('path', { fill: '#FFE88F' }, tw.band);
  const hands = tw.face.children, wedge = el('path', { fill: '#FFD23F', opacity: 0.5 }); tw.face.insertBefore(wedge, hands[2]);
  const dim = el('path', { fill: '#9196AE', opacity: 0.4 }); tw.face.insertBefore(dim, wedge);
  const spark = K.glow(svg, defs, 0, 0, 30, '#FFF3C4', 0.95), head = g(svg);
  for (let i = 0; i < 8; i++) el('path', { d: 'M0 -7V-15', stroke: '#FFFDF4', 'stroke-width': 1.8, 'stroke-linecap': 'round', transform: `rotate(${i * 45})` }, head); el('circle', { r: 5, fill: '#FFFDF4', stroke: '#E8A93A', 'stroke-width': 1.2 }, head);
  const a1 = priceTag(svg, { text: '11:50', x: 98, y: 283, t0: T0, size: 32, rot: -4 }), a2 = priceTag(svg, { text: '12:10', x: 442, y: 283, t0: T1, size: 32, rot: 4 });
  const cam = camera(svg, [0, 0, W, H], [9, 14, W - 18, H - 32], DUR);
  return {
    draw(t: number) {
      cam(t); sky(t); const m = minAt(t), ang = (m - 60) * 6; tw.set(11, m); tw.bell(Math.sin(t * 5) * 3);
      const on = t >= T0; sun.setAttribute('d', on ? ringSeg(CX, CY, r0, r1, -60, Math.max(-59, ang)) : ''); sunHi.setAttribute('d', on && ang > -56 ? ringSeg(CX, CY, r1 - 7, r1 - 3.4, -58, ang - 1.6) : ''); wedge.setAttribute('d', on ? ringSeg(0, 0, 0, R * 0.98, -60, ang) : '');
      const q = smooth(T1 + 0.12, T1 + 0.95, t), ge = 60 + 240 * q; grey.setAttribute('d', q > 0 ? ringSeg(CX, CY, r0, r1, 60, ge) : ''); dim.setAttribute('d', q > 0 ? ringSeg(0, 0, 0, R * 0.98, 60, ge) : '');
      const sx = CX + Math.sin((ang * Math.PI) / 180) * (r0 + r1) / 2, sy = CY - Math.cos((ang * Math.PI) / 180) * (r0 + r1) / 2, so = on ? 1 - smooth(T1 + 0.05, T1 + 0.4, t) : 0, p = 1 + 0.16 * Math.sin(t * 26);
      spark.setAttribute('cx', f(sx)); spark.setAttribute('cy', f(sy)); spark.setAttribute('opacity', f(so)); head.setAttribute('opacity', f(so)); head.setAttribute('transform', `translate(${f(sx)} ${f(sy)}) rotate(${f(t * 90)}) scale(${f(p)})`);
      const fl = fire(t); warm.setAttribute('opacity', f(0.5 + 0.4 * fl)); a1.draw(t); a2.draw(t);
    },
  };
}
