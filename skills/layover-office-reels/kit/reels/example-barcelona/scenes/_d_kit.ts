// _d_kit.ts — helpers for s09 to s12: the clock tower (dial close-up in s10, whole in s12) and the green grapes (s11, s12).
import * as K from './_bcn.ts';
const { g, f, C, shape, detail, line, fill, rr, ell, poly, mix, shadeOf, lightOf } = K;
type D = SVGDefsElement;

export const GRAPE = { base: '#B4CC63', dark: '#86A544', lite: '#DDEB9C', out: '#56682F', stem: '#8A6B45' };

/** One green grape centred at 0,0 with a short stem stub. `tilt` turns the grape and its stem, the light stays top left. */
export function grape(parent: Element, defs: D, r: number, o: { tilt?: number; tint?: number; line?: number; stem?: boolean } = {}) {
  const G = g(parent), c = K.ctx(defs, 1, o.line ?? Math.max(0.5, Math.min(1.5, r * 0.075)), GRAPE.out), base = mix(GRAPE.base, o.tint && o.tint > 0 ? '#D3DB78' : '#94B65A', Math.abs(o.tint ?? 0));
  const T = g(G, { transform: `rotate(${f(o.tilt ?? 0)})` });
  if (o.stem !== false) {
    shape(T, { ...c, line: c.line * 0.8 }, `M${f(-r * 0.09)} ${f(-r * 0.98)}L${f(-r * 0.05)} ${f(-r * 1.34)}L${f(r * 0.13)} ${f(-r * 1.4)}L${f(r * 0.1)} ${f(-r * 0.98)}Z`, GRAPE.stem, null);
  }
  const d = ell(0, 0, r * 0.95, r * 1.06);
  shape(T, c, d, base, mix(base, GRAPE.dark, 0.75), [r * 0.16, r * 0.2]);
  if (o.stem !== false) fill(T, ell(0, -r * 0.95, r * 0.2, r * 0.09), GRAPE.stem);
  fill(G, ell(r * 0.2, r * 0.42, r * 0.5, r * 0.3), lightOf(base, 0.3), { opacity: 0.5 });          // light through the skin
  fill(G, ell(0, 0, r * 0.27, r * 0.15), '#FBFFE8', { opacity: 0.92, transform: `translate(${f(-r * 0.36)} ${f(-r * 0.42)}) rotate(-38)` });
  fill(G, ell(-r * 0.62, -r * 0.02, r * 0.07, r * 0.1), '#FBFFE8', { opacity: 0.75 });
  return G;
}

/** Stone clock tower with an iron bell cage on top. x, y = centre of the dial, r = dial radius; `foot` = ground level (scene units). */
export function clockTower(parent: Element, defs: D, o: { x: number; y: number; r: number; foot: number; line: number; numerals?: boolean }) {
  const { x, y, r } = o, G = g(parent), c = K.ctx(defs, 1, o.line, '#5E5046'), I = K.ctx(defs, 1, o.line), hw = r * 1.52, X = (k: number) => f(x + k * r), Y = (k: number) => f(y + k * r);
  const stoneD = mix(C.stone, C.stoneD, 0.75);
  // ---- bell cage: four iron bars bent to a point, a hoop, the bell ----
  const cage = g(G), foot = -1.38;
  line(cage, `M${X(-0.5)} ${Y(foot)}V${Y(-2.1)}Q${X(-0.48)} ${Y(-2.5)} ${X(0)} ${Y(-2.72)}Q${X(0.48)} ${Y(-2.5)} ${X(0.5)} ${Y(-2.1)}V${Y(foot)}M${X(0)} ${Y(-2.72)}V${Y(-3.0)}`, o.line * 1.9, C.iron);
  line(cage, `M${X(-0.5)} ${Y(-2.1)}H${X(0.5)}M${X(-0.2)} ${Y(-2.1)}Q${X(-0.2)} ${Y(-2.48)} ${X(0)} ${Y(-2.72)}Q${X(0.2)} ${Y(-2.48)} ${X(0.2)} ${Y(-2.1)}`, o.line * 1.1, C.iron);
  fill(cage, ell(x, y - r * 3.02, r * 0.055, r * 0.055), C.iron);
  const swing = g(G), B = g(swing, { transform: `translate(${f(x)} ${f(y - r * 2.08)}) scale(${f(r)})` }), bc = K.ctx(defs, r, o.line);
  fill(B, ell(0, 0.48, 0.055, 0.06), C.iron); line(B, 'M0 0.2V0.46', o.line / r, C.iron);
  shape(B, bc, 'M-0.06 0C-0.17 0.02 -0.18 0.12 -0.185 0.22Q-0.195 0.34 -0.27 0.41L0.27 0.41Q0.195 0.34 0.185 0.22C0.18 0.12 0.17 0.02 0.06 0Z', '#C99A5E', '#9A6E42', [-0.07, 0]);
  detail(B, bc, 'M-0.215 0.34H0.215M-0.18 0.17H0.18', '#C99A5E', 1.2);
  // ---- body ----
  const wall = g(G), b = 1.42;
  shape(wall, c, poly([[x - b * r, y + r * 1.5], [x + b * r, y + r * 1.5], [x + b * r, o.foot], [x - b * r, o.foot]]), C.stone, stoneD, [-r * 0.3, 0]);
  let j = ''; for (let k = 0, q = y + r * 2.45; q < o.foot - r * 0.2; q += r * 0.62, k++) { j += `M${X(-b)} ${f(q)}H${X(b)}`; for (let m = -1; m <= 1; m++) { const px = m * 0.95 + (k % 2 ? 0.42 : 0); if (Math.abs(px) < b - 0.1) j += `M${X(px)} ${f(q)}V${f(Math.min(o.foot, q + r * 0.62))}`; } }
  line(wall, j, o.line * 0.45, '#CFAE86', { opacity: 0.55 });
  // ---- gable round the dial ----
  const gab = `M${f(x - hw)} ${Y(1.62)}V${Y(0)}A${f(hw)} ${f(hw)} 0 0 1 ${f(x + hw)} ${Y(0)}V${Y(1.62)}Z`;
  shape(G, c, gab, C.stoneL, mix(C.stoneL, C.stoneD, 0.55), [-r * 0.09, r * 0.04]);
  for (const s of [-1, 1]) { shape(G, c, ell(x + s * r * 1.2, y + r * 1.3, r * 0.13, r * 0.13), C.stone, stoneD, [-r * 0.03, 0], o.line * 0.7); }
  shape(G, c, rr(x - hw - r * 0.12, y + r * 1.6, 2 * hw + r * 0.24, r * 0.16, r * 0.03), C.stoneL, stoneD, [0, -r * 0.05]);
  shape(G, c, rr(x - hw - r * 0.03, y + r * 1.76, 2 * hw + r * 0.06, r * 0.1, r * 0.02), C.stone, stoneD, [0, -r * 0.04], o.line * 0.8);
  fill(G, poly([[x - b * r, y + r * 1.86], [x + b * r, y + r * 1.86], [x + b * r, y + r * 1.99], [x - b * r, y + r * 1.99]]), '#B08E6C', { opacity: 0.35 });
  const band = g(G), F = K.clockFace(G, defs, { x, y, r, numerals: o.numerals, line: o.line * (r > 80 ? 1.15 : 1) });
  return { G, wall, band, hw, set: F.set, face: F.G, bell(a: number) { swing.setAttribute('transform', `rotate(${f(a)} ${f(x)} ${f(y - r * 2.1)})`); } };
}
/** Ring segment round (x, y) between two radii, angles in degrees clockwise from 12. */
export function ringSeg(x: number, y: number, r0: number, r1: number, a0: number, a1: number) {
  const P = (r: number, a: number) => `${f(x + r * Math.sin((a * Math.PI) / 180))} ${f(y - r * Math.cos((a * Math.PI) / 180))}`, big = a1 - a0 > 180 ? 1 : 0;
  if (a1 - a0 < 0.05) return '';
  return `M${P(r1, a0)}A${f(r1)} ${f(r1)} 0 ${big} 1 ${P(r1, a1)}${r0 > 0 ? `L${P(r0, a1)}A${f(r0)} ${f(r0)} 0 ${big} 0 ${P(r0, a0)}` : `L${f(x)} ${f(y)}`}Z`;
}
void shadeOf;
