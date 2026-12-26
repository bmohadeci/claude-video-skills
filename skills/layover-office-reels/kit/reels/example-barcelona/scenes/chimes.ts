// s12 chimes — "In Spain, you eat one with each chime at midnight."
// Three friends in coats in front of the tower clock at 12:00. Twelve bell strokes: each sends a ring out and lights the next of twelve grapes.
// Planes: friends 92 units per metre (feet y 650), the clock is a street pillar just behind them (about 88, 3.8 m tall), lamps 60. A grape in each raised hand, chest height.
import { W, H, camera, DUR, smooth } from '../common.ts';
import * as K from './_bcn.ts';
import { clockTower, grape } from './_d_kit.ts';

const X = 270, Y = 398, R = 33, GY = 632, at = (i: number) => 0.1 + i * 0.2;
export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const { g, el, f, FW } = K, defs = ink.defs;
  const sky = K.duskSky(svg, defs, { horizon: 640, seed: 9 }), glow = K.glow(svg, defs, X, Y, 210, '#FFEBB8', 0.8);
  const fire = K.fireworks(g(svg, { opacity: 0.9 }), defs, [
    { t0: -0.6, x: 92, y: 392, r: 62, col: FW.rose, col2: FW.white, kind: 'peony' }, { t0: -0.4, x: 456, y: 404, r: 66, col: FW.tang, col2: FW.white, kind: 'chrys' },
    { t0: 0.7, x: 74, y: 412, r: 60, col: FW.white, col2: FW.tang, kind: 'chrys' }, { t0: 1.0, x: 470, y: 386, r: 64, col: FW.rose, col2: FW.white, kind: 'peony' }, { t0: 1.7, x: 100, y: 390, r: 64, col: FW.tang, col2: FW.white, kind: 'peony' }, { t0: 1.9, x: 446, y: 402, r: 62, col: FW.white, col2: FW.rose, kind: 'chrys' },
  ]);
  const rings = g(svg), G = g(svg, { filter: ink.filter });
  K.foliage(G, defs, { x0: -20, x1: 560, y: 616, size: 24, seed: 12, fade: ['#D9B6BE', 0.42], line: 0.6 });
  el('rect', { x: -60, y: 616, width: 660, height: 420, fill: K.linGrad(defs, [[0, '#F4D3B6'], [0.4, '#E6C1AB'], [1, '#D6ADA0']]) }, G);
  K.line(G, [623, 634, 652, 684, 796, 840, 900].map((y) => `M-60 ${y}H600`).join(''), 0.6, '#C99C8C', { opacity: 0.5 });
  let vj = ''; for (let k = -9; k <= 9; k++) vj += `M${f(270 + k * 62)} 796L${f(270 + k * 62 * 1.8)} 1010`; K.line(G, vj, 0.6, '#C99C8C', { opacity: 0.5 });
  for (const x of [36, 504]) K.lampPost(G, defs, { x, y: 630, ppm: 60, h: 4.7, heads: 1, line: 1 });
  K.shadow(G, defs, X + 6, GY + 1, 74, 4, 0.3);
  const tw = clockTower(G, defs, { x: X, y: Y, r: R, foot: GY, line: 1.1 }), c = K.ctx(defs, 1, 0.9, '#5E5046');
  // ---- pillar: a recessed panel, a two-step plinth ----
  K.shape(G, c, K.rr(X - 30, 484, 60, 100, 3), K.C.stoneL, K.C.stoneD, [-3, -3]); K.detail(G, c, K.rr(X - 24, 490, 48, 88, 2), K.C.stoneL, 1.2);
  K.shape(G, c, K.rr(X - 53, GY - 30, 106, 14, 1.5), K.C.stoneL, K.C.stoneD, [-6, 0]); K.shape(G, c, K.rr(X - 59, GY - 16, 118, 16, 1.5), K.C.stone, K.C.stoneD, [-7, 0]);
  const mk = (x: number, dir: 1 | -1, who: number, ph: number) => {
    const o = { x, y: 650, ppm: 92, dir }, p = who < 0 ? K.hero(G, { view: 'side', ...o }) : K.personSide(G, { ...o, look: K.winterLook(who) });
    return { p, dir, ph, gr: grape(g(G), defs, 2.5, { line: 0.55, stem: false }) };
  };
  const ppl = [mk(86, 1, 3, 0.4), mk(172, 1, -1, 0), mk(396, -1, 2, 0.8)];
  // ---- the twelve grapes ----
  const row = Array.from({ length: 12 }, (_, i) => { const x = 270 + (i - 5.5) * 39, y = 228 + ((i - 5.5) / 5.5) ** 2 * 16; return { x, y, gl: K.glow(svg, defs, x, y, 32, '#F2FFB4', 0.9), off: g(svg), on: g(svg), i }; });
  row.forEach((q) => { el('path', { d: K.ell(0, 0, 13.8, 15.4), fill: '#C3CBE2', 'fill-opacity': 0.45, stroke: '#F6F1EA', 'stroke-width': 1.4, 'stroke-dasharray': '4 3.2' }, q.off); q.off.setAttribute('transform', `translate(${f(q.x)} ${f(q.y)})`); grape(q.on, defs, 14.6, { tilt: (q.i % 3 - 1) * 12, tint: (q.i % 4) * 0.12 - 0.15, line: 1.3 }); });
  const rg = Array.from({ length: 12 }, () => el('circle', { cx: X, cy: Y, fill: 'none', stroke: '#FFF6DC' }, rings));
  const cam = camera(svg, [18, 40, W - 36, H - 64], [0, 6, W, H], DUR);
  return {
    draw(t: number) {
      cam(t); sky(t); fire(t); tw.set(12, 0); const n = Math.floor((t - at(0)) / 0.2), s = t < at(0) ? 9 : n > 11 ? t - at(11) : t - at(n), hit = Math.exp(-s * 9);
      glow.setAttribute('opacity', f(0.45 + 0.5 * hit)); tw.bell(t < at(0) ? -16 * smooth(0, at(0), t) : 17 * Math.cos(((t - at(0)) / 0.2) * Math.PI + Math.PI) * (t > at(11) ? Math.exp(-(t - at(11)) * 4) : 1));
      rg.forEach((e, i) => { const a = (t - at(i)) / 0.85, on = a > 0 && a < 1; e.setAttribute('r', f(R * 1.2 + (on ? a : 0) * 150)); e.setAttribute('stroke-width', f(3.2 * (1 - (on ? a : 0)) + 0.4)); e.setAttribute('opacity', on ? f(0.85 * (1 - a) ** 1.3) : '0'); });
      row.forEach((q) => { const a = t - at(q.i), u = K.clamp(a / 0.16, 0, 1), k = a < 0 ? 0 : 0.5 + 0.5 * u + 0.28 * Math.sin(u * Math.PI); q.on.setAttribute('transform', `translate(${f(q.x)} ${f(q.y)}) scale(${f(k)})`); q.on.setAttribute('opacity', a < 0 ? '0' : '1'); q.off.setAttribute('opacity', a < 0 ? '1' : '0'); q.gl.setAttribute('opacity', a < 0 ? '0' : f(0.25 + 0.75 * Math.exp(-a * 5))); });
      ppl.forEach(({ p, dir, ph, gr }) => {
        const up = smooth(0.12 + ph * 0.45, 0.75 + ph * 0.45, t), l = up * 0.03 * hit, w: K.P = [K.lerp(0.165, 0.2, up), K.lerp(-1.0, -1.225, up) - l];
        p.draw({ near: { to: w, hand: 'lap', ang: K.lerp(4, -26, up) }, far: 'pocket', head: K.lerp(6, -15, smooth(0.02 + ph * 0.3, 0.5 + ph * 0.3, t)) - 1.5 * hit, lean: K.lerp(1.5, -1.5, up), t }); gr.setAttribute('transform', `translate(${f(p.handAt[0] + dir * 8.2)} ${f(p.handAt[1] - K.lerp(2.6, 5.4, up))})`);
      });
    },
  };
}
