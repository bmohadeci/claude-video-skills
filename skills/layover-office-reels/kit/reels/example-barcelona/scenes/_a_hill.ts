// _a_hill.ts — helpers for the hill shots (s02 bunkers, s03 gate, s04 panorama, s21 turnback). Not a scene.
// Same conventions as _bcn.ts: scene units, x/y = foot of the thing, metres × ppm inside, `fade` tints to the haze.
import * as K from './_bcn.ts';
import { wMain, wDet } from '../../../parts/core.ts';
const { g, el, shape, detail, fill, line, ctx, metreGroup, rr, ell, poly, spline, mix, shadeOf, lightOf, f, lerp, clamp, seeded, C } = K;
type D = SVGDefsElement; type P = K.P; type Fade = [string, number];
const T0 = (fade?: Fade) => (c: string) => (fade ? mix(c, fade[0], fade[1]) : c);

export const CON = { light: '#E9DCCB', mid: '#D3C4B6', dark: '#AFA0A0', deep: '#7D7486' };
export const EARTH = { a: '#C9B48A', b: '#AE9A76', path: '#EBD5B4', pathD: '#CFB08E' };

/** City seen from a hill: rows of blocks from the horizon row (y0) down to y1, smallest and haziest at the back. draw(u) lights windows. */
export function cityCarpet(parent: Element, defs: D, o: { x0: number; x1: number; y0: number; y1: number; rows?: number; s0?: number; s1?: number; seed?: number; haze?: string; hazeAmt?: number; between?: (row: number, G: Element) => void }) {
  const G = g(parent), r = seeded(o.seed ?? 41), n = o.rows ?? 11, hz = o.haze ?? '#E9B4BC';
  const walls = ['#F3DFC2', '#EBCBAA', '#F6E9D6', '#E3B79C', '#D9A98F', '#E8D3C8'], roofs = ['#CF8767', '#C27A5E', '#DDB9A0', '#D59A78'];
  const lights: { p: SVGElement; at: number }[] = [];
  el('rect', { x: o.x0 - 30, y: o.y0 - 1, width: o.x1 - o.x0 + 60, height: o.y1 - o.y0 + 14, fill: K.linGrad(defs, [[0, mix('#CDA796', hz, 0.6)], [1, mix('#B99684', hz, 0.2)]]) }, G);
  for (let i = 0; i < n; i++) {
    const v = i / (n - 1), y = lerp(o.y0, o.y1, Math.pow(v, 1.45)), s = lerp(o.s0 ?? 4, o.s1 ?? 26, Math.pow(v, 1.25)), am = lerp(o.hazeAmt ?? 0.62, 0.08, v), T = T0([hz, am]), lw = lerp(0.3, 0.85, v), out = T('#6B5650');
    const R = g(G); let win = '', lit = ['', '', ''], trees = '';
    for (let x = o.x0 - s; x < o.x1; ) {
      const w = s * r(0.7, 1.7), h = s * r(0.75, 1.35) * (r() < 0.07 ? 1.5 : 1), wc = walls[Math.floor(r(0, 6))], sd = w * r(0.22, 0.34), top = y - h, pitched = r() < 0.42, rc = roofs[Math.floor(r(0, 4))], rf = s * 0.2;
      if (r() < 0.1) { trees += ell(x + s * 0.3, y - s * 0.2, s * 0.42, s * 0.36) + ell(x + s * 0.75, y - s * 0.15, s * 0.36, s * 0.3); x += s * 1.05; continue; }
      fill(R, `M${f(x)} ${f(y + s)}V${f(top)}H${f(x + w)}V${f(y + s)}Z`, T(wc)); fill(R, `M${f(x + w - sd)} ${f(y + s)}V${f(top)}H${f(x + w)}V${f(y + s)}Z`, T(shadeOf(wc, 0.2)));
      let o2 = `M${f(x)} ${f(y + s)}V${f(top)}H${f(x + w)}V${f(y + s)}`;
      if (pitched) { const q = `M${f(x - s * 0.05)} ${f(top)}L${f(x + w * 0.16)} ${f(top - rf)}H${f(x + w * 0.86)}L${f(x + w + s * 0.05)} ${f(top)}Z`; fill(R, q, T(rc)); o2 += q; if (v > 0.5) line(R, Array.from({ length: 5 }, (_, k) => `M${f(x + w * (0.24 + k * 0.13))} ${f(top - rf)}L${f(x + w * (0.16 + k * 0.17))} ${f(top)}`).join(''), lw * 0.5, T(shadeOf(rc, 0.25))); }
      else { const q = `M${f(x)} ${f(top)}L${f(x + w * 0.08)} ${f(top - rf * 0.7)}H${f(x + w * 0.94)}L${f(x + w)} ${f(top)}Z`; fill(R, q, T(lightOf(rc, 0.35))); o2 += q; if (r() < 0.45) { const bx = x + w * r(0.2, 0.55), bw = w * 0.24, b = `M${f(bx)} ${f(top - rf * 0.35)}v${f(-s * 0.26)}h${f(bw)}v${f(s * 0.26)}Z`; fill(R, b, T(lightOf(wc, 0.2))); o2 += b; } if (v > 0.45 && r() < 0.5) o2 += `M${f(x + w * 0.8)} ${f(top - rf * 0.3)}v${f(-s * 0.42)}m${f(-s * 0.1)} ${f(s * 0.1)}h${f(s * 0.2)}m${f(-s * 0.17)} ${f(s * 0.08)}h${f(s * 0.14)}`; }
      line(R, o2, lw, out);
      const cw = s * 0.2; for (let q = x + cw * 0.7; q < x + w - sd - cw * 0.4; q += cw * 1.25) for (let k = 0; k < (v < 0.25 ? 2 : 4); k++) { const wy = top + s * 0.16 + k * s * 0.27, d = `M${f(q)} ${f(wy)}h${f(cw * 0.55)}v${f(cw * 0.8)}h${f(-cw * 0.55)}Z`; if (r() < 0.3) lit[Math.floor(r(0, 3))] += d; else win += d; }
      x += w + (r() < 0.25 ? s * 0.18 : 0);
    }
    line(R, trees, lw * 1.8, T('#5D6F5E')); fill(R, trees, T('#8FA68A'));
    fill(R, win, T('#9C8794'), { opacity: 0.8 });
    lit.forEach((d, k) => { fill(R, d, T('#9C8794'), { opacity: 0.8 }); lights.push({ p: fill(R, d, mix('#FFE7A8', hz, am * 0.25)), at: (k * 0.31 + i * 0.137) % 1 }); });
    o.between?.(i, G);
  }
  return { G, lights: (u: number) => lights.forEach((l) => l.p.setAttribute('opacity', f(clamp((u - l.at * 0.8) / 0.12, 0, 1)))) };
}

/** Sea strip with light flecks between two heights. */
export function sea(parent: Element, defs: D, y0: number, y1: number, seed = 4) {
  const G = g(parent), r = seeded(seed), a: SVGElement[] = [];
  el('rect', { x: -400, y: y0, width: 2400, height: y1 - y0 + 6, fill: K.linGrad(defs, [[0, '#8FA6DA'], [0.5, '#A9AEDB'], [1, '#D7B4CD']]) }, G);
  line(G, `M-400 ${y0}H2000`, 0.7, '#7F8FC4');
  for (let k = 0; k < 3; k++) { let d = ''; for (let i = 0; i < 26; i++) { const y = lerp(y0 + 3, y1, r()), w = lerp(4, 16, (y - y0) / (y1 - y0)); d += `M${f(r(-60, 620))} ${f(y)}h${f(w)}`; } a.push(line(G, d, 0.8, '#FFE6D2', { opacity: 0.6 })); }
  return (t: number) => a.forEach((p, k) => { p.setAttribute('transform', `translate(${f(Math.sin(t * 1.2 + k * 2) * 3)} 0)`); p.setAttribute('opacity', f(0.45 + 0.3 * Math.sin(t * 2.4 + k * 2.1))); });
}

/** Sagrada Família, 172 m: Nativity front with four bell towers, evangelists' towers and the tall middle tower with its cross. */
export function sagrada(parent: Element, defs: D, o: { x: number; y: number; ppm: number; fade?: Fade; line?: number }) {
  const T = T0(o.fade), G = metreGroup(parent, o.x, o.y, o.ppm), c = ctx(defs, o.ppm, o.line ?? 0.8, T('#6A5448')), hi = o.ppm > 0.8, st = '#E6C9A0', sd = '#C39E7C';
  const spire = (x: number, w: number, h: number, base = 0, rows = 7, col = st, cap = '#F6E3B8') => {
    const side = (s: number, k = 1) => `M${f(x + s * w * k)} ${f(-base)}C${f(x + s * w * k)} ${f(-lerp(base, h, 0.55))} ${f(x + s * w * 0.62 * k)} ${f(-lerp(base, h, 0.84))} ${f(x + s * w * 0.13 * k)} ${f(-h)}`;
    const d = `${side(-1)}L${f(x + w * 0.13)} ${f(-h)}C${f(x + w * 0.62)} ${f(-lerp(base, h, 0.84))} ${f(x + w)} ${f(-lerp(base, h, 0.55))} ${f(x + w)} ${f(-base)}Z`;
    shape(G, c, d, T(col), T(shadeOf(col, 0.26)), [w * 0.5, 0], wMain(c));
    if (hi) { let q = ''; for (let i = 0; i < rows; i++) { const v = lerp(0.3, 0.84, i / (rows - 1)), y = lerp(base, h, v), ww = w * (1 - Math.pow(v, 3) * 0.75); for (const k of [-0.42, 0.05, 0.5]) q += `M${f(x + k * ww)} ${f(-y)}v${f(-(h - base) * 0.045)}`; } line(G, q, w * 0.13, T('#8D6F66')); detail(G, c, side(-1, 0.45) + side(1, 0.45), T(col)); }
    fill(G, ell(x, -h - w * 0.22, w * 0.24, w * 0.34), T(cap)); line(G, ell(x, -h - w * 0.22, w * 0.24, w * 0.34), wDet(c) * 1.3, c.out);
  };
  // tall towers behind
  for (const s of [-1, 1]) spire(s * 17, 7, 135, 40, 6, '#EBD3AE');
  spire(0, 11, 158, 40, 9, '#EFD9B6');
  line(G, 'M0 -160V-172M-4.2 -167.5H4.2', wMain(c) * 2.4, T('#FFF3D6')); line(G, 'M0 -160V-172M-4.2 -167.5H4.2', wMain(c) * 0.8, c.out);
  // nave shoulders
  shape(G, c, 'M-44 0V-38L-38 -46L-32 -38L-26 -48L-20 -40H20L26 -48L32 -38L38 -46L44 -38V0Z', T('#E2C7A4'), T(sd), [6, 0]);
  if (hi) { let a = ''; for (const x of [-38, -29, 29, 38]) a += `M${x - 2.4} -8V-24A2.4 2.4 0 0 1 ${x + 2.4} -24V-8Z`; fill(G, a, T(C.lit)); detail(G, c, a + 'M-44 -30H-22M22 -30H44', T(st)); }
  // four bell towers of the Nativity front
  spire(-17, 5.6, 98); spire(17, 5.6, 98); spire(-6.6, 5.8, 107); spire(6.6, 5.8, 107);
  shape(G, c, 'M-24 0V-20L-18 -34L-12 -22L0 -52L12 -22L18 -34L24 -20V0Z', T('#D9B78E'), T(sd), [4, 0]);
  fill(G, 'M-4.6 0V-13Q0 -24 4.6 -13V0ZM-16.6 0V-9Q-14 -16 -11.4 -9V0ZM11.4 0V-9Q14 -16 16.6 -9V0Z', T('#8D6F66'));
  if (hi) detail(G, c, 'M-10 -24L0 -46L10 -24M-20 -20L-18 -28L-16 -20M16 -20L18 -28L20 -20', T(st));
  return { G };
}

/** Torre Glòries (144 m) and the two seafront towers (154 m), as real silhouettes with a little glass. */
export function gloriesTower(parent: Element, defs: D, o: { x: number; y: number; ppm: number; fade?: Fade; line?: number }) {
  const T = T0(o.fade), G = metreGroup(parent, o.x, o.y, o.ppm), c = ctx(defs, o.ppm, o.line ?? 0.7, T('#5F5A72'));
  shape(G, c, 'M-19 0V-86C-19 -122 -9 -144 0 -144C9 -144 19 -122 19 -86V0Z', T('#93A0C9'), T('#7480AE'), [9, 0]);
  if (o.ppm > 0.35) { let q = ''; for (let h = 10; h < 128; h += 9) { const w = h < 86 ? 18 : 18 * Math.sqrt(1 - ((h - 86) / 58) ** 2); q += `M${f(-w)} ${-h}H${f(w)}`; } detail(G, c, q, T('#93A0C9'), 0.9); fill(G, [[-9, 22], [3, 34], [-4, 58], [8, 70], [-10, 84], [1, 100]].map(([x, h]) => `M${x} ${-h}h5v5h-5Z`).join(''), T('#F2A08C')); }
  return { G };
}
export function seaTowers(parent: Element, defs: D, o: { x: number; y: number; ppm: number; fade?: Fade; line?: number }) {
  const T = T0(o.fade), G = metreGroup(parent, o.x, o.y, o.ppm), c = ctx(defs, o.ppm, o.line ?? 0.6, T('#6B6276'));
  for (const [x, a] of [[-32, '#A9B2D2'], [32, '#C6BFCF']] as [number, string][]) { shape(G, c, `M${x - 17} 0V-154H${x + 17}V0Z`, T(a), T(shadeOf(a, 0.2)), [12, 0]); let q = ''; for (let h = 16; h < 150; h += 17) q += `M${x - 17} ${-h}H${x + 17}`; detail(G, c, q, T(a)); }
  return { G };
}

/** Top of the Turó de la Rovira: pale water tank, two lattice masts (45 m and 26 m), old gun platforms on the shoulder. x = tank centre. */
export function hilltop(parent: Element, defs: D, o: { x: number; y: number; ppm: number; fade?: Fade; line?: number; mast?: number; platforms?: boolean }) {
  const T = T0(o.fade), G = metreGroup(parent, o.x, o.y, o.ppm), c = ctx(defs, o.ppm, o.line ?? 1, T('#4A443E')), mh = o.mast ?? 45;
  const mast = (x: number, h: number, w: number) => { const n = Math.round(h / 3); let q = `M${f(x - w)} 0L${f(x - w * 0.3)} ${f(-h)}M${f(x + w)} 0L${f(x + w * 0.3)} ${f(-h)}`; for (let i = 0; i < n; i++) { const a = (h * i) / n, b = (h * (i + 1)) / n, wa = lerp(w, w * 0.3, i / n), wb = lerp(w, w * 0.3, (i + 1) / n), s = i % 2 ? 1 : -1; q += `M${f(x - s * wa)} ${f(-a)}L${f(x + s * wb)} ${f(-b)}M${f(x - wb)} ${f(-b)}H${f(x + wb)}`; } line(G, q, wMain(c) * 0.85, T('#B5624E')); line(G, `M${f(x)} ${f(-h)}V${f(-h - 4)}M${f(x - w * 1.5)} ${f(-h * 0.8)}H${f(x + w * 1.5)}M${f(x - w * 1.3)} ${f(-h * 0.62)}v-3M${f(x + w * 1.3)} ${f(-h * 0.62)}v-3`, wMain(c) * 0.9, c.out); fill(G, ell(x, -h - 4.2, 0.55, 0.55), '#F0614A'); };
  mast(-15, mh * 0.6, 0.9); mast(-3, mh, 1.35);
  shape(G, c, 'M-9 0V-6.6Q0 -8.4 9 -6.6V0Q0 1.6 -9 0Z', T('#EBDCC6'), T('#C4AE9E'), [5, 0]);
  shape(G, c, 'M-9.6 -6.3Q0 -8.3 9.6 -6.3V-7.4Q0 -9.6 -9.6 -7.4Z', T('#F6EBD8'), T('#D3BFAC'), [4, 0], wMain(c) * 0.8);
  detail(G, c, 'M-6 -6.8V0.6M-2 -7.3V1M2.4 -7.3V1M6.2 -6.8V0.6', T('#EBDCC6')); line(G, 'M7.6 0V-8.4M6.8 0V-8.4M6.8 -1.5H7.6M6.8 -3H7.6M6.8 -4.5H7.6M6.8 -6H7.6', wDet(c), c.out);
  if (o.platforms !== false) for (const [x, y, w] of [[21, 3.2, 8], [36, 8.5, 7]] as number[][]) {
    shape(G, c, `M${x - w} ${y}V${y - 3.4}H${x + w}V${y + 1}Z`, T(CON.light), T(CON.dark), [2, 0.6]); shape(G, c, `M${x - w - 0.5} ${y - 3.4}V${y - 4.3}H${x + w + 0.5}V${y - 3.4}Z`, T('#F4EADB'), T(CON.mid), [2, 0], wMain(c) * 0.7);
    fill(G, `M${x - w * 0.5} ${y - 0.2}V${y - 2.4}H${x - w * 0.1}V${y - 0.2}Z`, T(CON.deep));
  }
  return { G, tip: [o.x - 3 * o.ppm, o.y - (mh + 4) * o.ppm] as P };
}

/** Dry-grass tufts along a line. */
export function tufts(parent: Element, pts: P[], s: number, seed = 3, col = '#9C9A6C', w = 0.8) {
  const r = seeded(seed); let a = '', b = '';
  for (const [x, y] of pts) for (let k = 0; k < 6; k++) { const d = `M${f(x + r(-0.35, 0.35) * s)} ${f(y)}q${f(r(-0.12, 0.12) * s)} ${f(-0.5 * s)} ${f(r(-0.5, 0.5) * s)} ${f(-r(0.6, 1.1) * s)}`; if (k % 2) a += d; else b += d; }
  line(parent, a, w, shadeOf(col, 0.25)); line(parent, b, w, col);
}
/** Low scrub bushes (broom, rosemary): spiky little mounds with a few stems. */
export function scrub(parent: Element, defs: D, list: [number, number, number][], seed = 5, fade?: Fade) {
  for (const [i, [x, y, s]] of list.entries()) { K.shadow(parent, defs, x, y, s * 1.1, s * 0.14, 0.22); K.foliage(parent, defs, { x0: x - s * 0.55, x1: x + s * 0.55, y: y - s * 0.3, size: s * 0.72, seed: seed + i * 7, fade, line: clamp(s * 0.04, 0.5, 1) }); tufts(parent, [[x - s * 0.8, y + 1], [x + s * 0.85, y + 1]], s * 0.34, seed + i, fade ? mix('#9C9A6C', fade[0], fade[1]) : '#9C9A6C', clamp(s * 0.03, 0.4, 0.8)); }
}

/** Person from behind sitting on a ledge, legs over the far side. x/y = where they sit. */
export function sitBack(parent: Element, defs: D, o: { x: number; y: number; ppm: number; look: K.Winter; h?: number }) {
  const s = o.ppm * ((o.h ?? 1.72) / 1.72), drop = 0.84, W0 = g(parent), id = `sb${Math.round(o.x * 10)}${Math.round(o.y)}`, w = o.look;
  K.shadow(W0, defs, o.x + 3, o.y + 1, s * 0.42, s * 0.06, 0.42);
  const cp = el('clipPath', { id }, defs); el('rect', { x: f(o.x - s * 2), y: f(o.y - s * 2), width: f(s * 4), height: f(s * 2 - s * 0.012) }, cp);
  const B = g(W0, { 'clip-path': `url(#${id})` }), p = K.personBack(B, { x: o.x, y: o.y + drop * s, ppm: o.ppm, look: { ...w, long: 0.8, bag: undefined }, h: o.h });
  // coat spread on the ledge
  const S = metreGroup(W0, o.x, o.y, s), c = ctx(defs, s, clamp(s * 0.022 + 0.18, 0.45, 1.35)), cd = shadeOf(w.coat, 0.2);
  shape(S, c, 'M-0.196 -0.165C-0.21 -0.13 -0.252 -0.08 -0.25 -0.03Q-0.248 0.004 -0.2 0.006Q0 0.028 0.2 0.006Q0.248 0.004 0.25 -0.03C0.252 -0.08 0.21 -0.13 0.196 -0.165Z', w.coat, cd, [0.05, 0.02], 0);
  line(S, 'M-0.2 -0.16C-0.212 -0.13 -0.252 -0.08 -0.25 -0.03Q-0.248 0.004 -0.2 0.006Q0 0.028 0.2 0.006Q0.248 0.004 0.25 -0.03C0.252 -0.08 0.212 -0.13 0.2 -0.16', wMain(c), c.out);
  detail(S, c, 'M0 -0.15L0.004 0.0M-0.15 -0.14Q-0.17 -0.07 -0.155 -0.02M0.15 -0.14Q0.17 -0.07 0.155 -0.02M-0.07 -0.06Q-0.075 -0.03 -0.07 0', w.coat, 1.1);
  return { G: W0, draw: (q: K.BackPose) => p.draw(q) };
}

/** A street of flats in elevation (6 storeys, balconies, shutters, shops), standing on y(x). ppm sets the storey height (3.3 m). */
export function facades(parent: Element, defs: D, o: { x0: number; x1: number; y: (x: number) => number; ppm: number; seed?: number; skip?: (x: number) => boolean; trees?: boolean }) {
  const G = g(parent), r = seeded(o.seed ?? 19), c = ctx(defs, 1, 0.8, '#5F4C44'), st = 3.3 * o.ppm, cols = ['#F1DDBE', '#E8C3A2', '#F6E9D4', '#DDAF93', '#EBD0B8', '#D7A48C'];
  let last = -1;
  for (let x = o.x0; x < o.x1; ) {
    const n = Math.floor(r(3, 5)), bay = st * 0.92, w = n * bay + st * 0.5, fl = Math.floor(r(4, 7)), h = fl * st + st * 0.5, y = Math.min(o.y(x), o.y(x + w)); let k = Math.floor(r(0, 6)); if (k === last) k = (k + 1) % 6;
    if (o.skip?.(x + w / 2)) { x += w; continue; } last = k;
    const wc = cols[k], yb = Math.max(o.y(x), o.y(x + w)) + 1;
    shape(G, c, `M${f(x)} ${f(yb)}V${f(y - h)}H${f(x + w)}V${f(yb)}Z`, wc, shadeOf(wc, 0.18), [w * 0.12, 0]);
    let win = '', lit = '', bal = '', sh = '';
    for (let i = 1; i < fl; i++) for (let j = 0; j < n; j++) { const wx = x + st * 0.25 + bay * (j + 0.5), wy = y - i * st - st * 0.16, d = `M${f(wx - st * 0.17)} ${f(wy)}v${f(-st * 0.6)}h${f(st * 0.34)}v${f(st * 0.6)}Z`; if (r() < 0.38) lit += d; else win += d; if (k % 2) sh += `M${f(wx - st * 0.29)} ${f(wy)}v${f(-st * 0.6)}M${f(wx + st * 0.29)} ${f(wy)}v${f(-st * 0.6)}`; bal += `M${f(wx - st * 0.33)} ${f(wy)}h${f(st * 0.66)}m0 ${f(-st * 0.2)}h${f(-st * 0.66)}`; }
    fill(G, win, '#8D7F95'); fill(G, lit, '#FFE3A2'); line(G, sh, st * 0.13, '#7F9A86'); line(G, bal, 0.55, '#6B5650');
    let sp = ''; for (let j = 0; j < n; j++) { const wx = x + st * 0.25 + bay * (j + 0.5); sp += `M${f(wx - st * 0.32)} ${f(y)}V${f(y - st * 0.52)}A${f(st * 0.32)} ${f(st * 0.26)} 0 0 1 ${f(wx + st * 0.32)} ${f(y - st * 0.52)}V${f(y)}Z`; } fill(G, sp, '#A9765F'); line(G, sp, 0.5, '#6B5650');
    shape(G, c, `M${f(x - 1)} ${f(y - h)}v${f(-st * 0.28)}h${f(w + 2)}v${f(st * 0.28)}Z`, r() < 0.5 ? '#CF8767' : lightOf(wc, 0.3), null, [0, 0], 0.7);
    const q = r(); if (q < 0.4) { const tx = x + w * r(0.25, 0.6); shape(G, c, `M${f(tx)} ${f(y - h - st * 0.28)}v${f(-st * 0.6)}h${f(st * 1.1)}v${f(st * 0.6)}Z`, lightOf(wc, 0.15), shadeOf(wc, 0.15), [st * 0.3, 0], 0.7); } else if (q < 0.7) line(G, `M${f(x + w * 0.7)} ${f(y - h - st * 0.28)}v${f(-st * 1.1)}m${f(-st * 0.3)} ${f(st * 0.2)}h${f(st * 0.6)}m${f(-st * 0.5)} ${f(st * 0.22)}h${f(st * 0.4)}`, 0.6, '#5F4C44');
    x += w + (r() < 0.2 ? st * 1.4 : 0);
  }
  return { G };
}
