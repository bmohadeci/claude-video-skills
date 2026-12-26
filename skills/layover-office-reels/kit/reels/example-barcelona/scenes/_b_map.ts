// _b_map.ts — helpers for the from-above shots (plan, route, crowd, stations). Not a scene: no build().
// Scene units throughout; light comes from the upper left, so every shadow falls to the lower right.
import * as K from './_bcn.ts';
import { THEME } from '../common.ts';
import type { P } from './_bcn.ts';
const { g, el, f, fill, line, shape, shadeOf, lightOf, mix, seeded } = K;
type D = SVGDefsElement;

/** Bearing (degrees, clockwise from straight up) → unit vector on screen. */
export const dirOf = (deg: number): P => [Math.sin((deg * Math.PI) / 180), -Math.cos((deg * Math.PI) / 180)];
export type Half = { p: P; n: P };   // keeps the side n points to

/** Convex polygon cut by half-planes. */
export function clip(poly: P[], hs: Half[]): P[] {
  for (const { p, n } of hs) {
    const out: P[] = [], s = (q: P) => (q[0] - p[0]) * n[0] + (q[1] - p[1]) * n[1];
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], sa = s(a), sb = s(b); if (sa >= 0) out.push(a); if ((sa >= 0) !== (sb >= 0)) { const u = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } });
    poly = out; if (poly.length < 3) return [];
  }
  return poly;
}
export const area = (p: P[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
/** The wedge between two streets that leave point o at bearings a → b (clockwise), kept wa / wb off their centre lines and r off o. */
export function wedge(o: P, a: number, b: number, wa: number, wb: number, r: number): Half[] {
  const A = dirOf(a), B = dirOf(b), na: P = [-A[1], A[0]], nb: P = [B[1], -B[0]], m = dirOf((a + b) / 2);
  return [{ p: [o[0] + na[0] * wa, o[1] + na[1] * wa], n: na }, { p: [o[0] + nb[0] * wb, o[1] + nb[1] * wb], n: nb }, { p: [o[0] + m[0] * r, o[1] + m[1] * r], n: m }];
}
/** Chamfered Eixample blocks on a grid through `o` turned by `deg`, cut to the half-planes. */
export function gridBlocks(o: P, deg: number, block: P, gap: P, off: P, hs: Half[], ch: number, range = 9, least = 0.06): P[][] {
  const a = (deg * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), out: P[][] = [];
  for (let i = -range; i <= range; i++) for (let j = -range; j <= range; j++) {
    const x = off[0] + i * (block[0] + gap[0]), y = off[1] + j * (block[1] + gap[1]), [w, h] = block;
    const q: P[] = ([[x + ch, y], [x + w - ch, y], [x + w, y + ch], [x + w, y + h - ch], [x + w - ch, y + h], [x + ch, y + h], [x, y + h - ch], [x, y + ch]] as P[]).map(([u, v]) => [o[0] + u * ca - v * sa, o[1] + u * sa + v * ca]);
    if (q.every((p) => p[0] < -30 || p[0] > 570 || p[1] < -30 || p[1] > 990)) continue;
    const c = clip(q, hs); if (c.length > 2 && area(c) > w * h * least) out.push(c);
  }
  return out;
}
const mid = (p: P[]): P => { let A = 0, x = 0, y = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], k = a[0] * b[1] - b[0] * a[1]; A += k; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; }); return [x / (3 * A), y / (3 * A)]; };
const about = (p: P[], c: P, s: number): P[] => p.map((q) => [c[0] + (q[0] - c[0]) * s, c[1] + (q[1] - c[1]) * s]);

/** One city block from above: shadow, roofs with party walls, a courtyard with a little green. */
export function cityBlock(parent: Element, defs: D, p: P[], o: { roof: string; yard?: string; h?: number; lw?: number; seed?: number; rich?: boolean }) {
  const r = seeded(o.seed ?? 1), h = o.h ?? 5, lw = o.lw ?? 0.9, c = K.ctx(defs, 1, lw), m = mid(p), big = area(p) > 900;
  fill(parent, K.poly(p.map(([x, y]) => [x + h, y + h * 0.9])), '#5B4A5E', { opacity: 0.2 });
  shape(parent, c, K.poly(p), o.roof, shadeOf(o.roof, 0.14), [2.2, 2.2]);
  const inner = about(p, m, big ? 0.46 : 0.42), wall = shadeOf(o.roof, 0.2);
  let d = '';
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], A = inner[i], B = inner[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / (o.rich ? 15 : 11)));
    for (let k = 0; k < n; k++) { const u = (k + (k ? r(-0.18, 0.18) : 0)) / n; d += `M${f(a[0] + (b[0] - a[0]) * u)} ${f(a[1] + (b[1] - a[1]) * u)}L${f(A[0] + (B[0] - A[0]) * u)} ${f(A[1] + (B[1] - A[1]) * u)}`; }
    if (o.rich) for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, w = 0.5 + r(-0.12, 0.12), x = (a[0] + (b[0] - a[0]) * u) * w + (A[0] + (B[0] - A[0]) * u) * (1 - w), y = (a[1] + (b[1] - a[1]) * u) * w + (A[1] + (B[1] - A[1]) * u) * (1 - w), s = r(1.6, 2.8);
      if (L > 14) { fill(parent, K.rr(x - s + 1, y - s + 1, s * 2, s * 1.7, 0.4), '#5B4A5E', { opacity: 0.22 }); el('path', { d: K.rr(x - s, y - s, s * 2, s * 1.7, 0.4), fill: r() > 0.5 ? lightOf(o.roof, 0.5) : K.C.slate, stroke: K.OUT, 'stroke-width': f(lw * 0.45) }, parent); } }
  });
  line(parent, d, lw * 0.5, wall);
  const Y = K.poly(inner), yard = o.yard ?? '#F3DFC4';
  shape(parent, c, Y, yard, shadeOf(yard, 0.2), [-1.8, -1.8], lw * 0.6);
  if (area(inner) > 60) for (let k = 0, n = area(inner) > 380 ? 3 : 1; k < n; k++) treeTop(parent, m[0] + (n > 1 ? r(-0.5, 0.5) * 14 : 0), m[1] + (n > 1 ? r(-0.5, 0.5) * 14 : 0), Math.min(5, Math.sqrt(area(inner)) * 0.26), 40 + k + (o.seed ?? 0), lw * 0.6);
}

/** Tree crown from above. */
export function treeTop(parent: Element, x: number, y: number, r: number, seed = 1, lw = 0.7, col = K.C.leaf) {
  const q = seeded(seed * 7 + 3), n = r > 12 ? 11 : 8, a0 = q(0, 6.28), base = mix(col, K.C.leafD, q(0, 0.45)), pts: P[] = Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * 6.283, k = r * q(0.84, 0.98); return [Math.cos(a) * k, Math.sin(a) * k]; });
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  pts.forEach((p, i) => { const b = pts[(i + 1) % n], c = Math.hypot(b[0] - p[0], b[1] - p[1]) * 0.56; d += `A${f(c)} ${f(c)} 0 0 1 ${f(b[0])} ${f(b[1])}`; }); d += 'Z';
  const G = g(parent, { transform: `translate(${f(x)} ${f(y)})` }), out = mix('#4B5448', K.C.leafD, 0.1);
  fill(G, d, '#4A4A5E', { opacity: 0.22, transform: `translate(${f(r * 0.34)} ${f(r * 0.32)})` });
  fill(G, d, shadeOf(base, 0.2));
  fill(G, d, base, { transform: `translate(${f(-r * 0.09)} ${f(-r * 0.09)}) scale(0.88)` });
  fill(G, K.ell(-r * 0.3, -r * 0.32, r * 0.36, r * 0.28), lightOf(base, 0.28), { opacity: 0.7 });
  if (r > 5) line(G, `M${f(-r * 0.1)} ${f(r * 0.42)}q${f(r * 0.2)} ${f(r * 0.16)} ${f(r * 0.38)} ${f(-r * 0.05)}M${f(r * 0.26)} ${f(-r * 0.24)}q${f(r * 0.24)} ${f(r * 0.06)} ${f(r * 0.22)} ${f(r * 0.3)}M${f(-r * 0.58)} ${f(r * 0.14)}q${f(r * 0.12)} ${f(r * 0.22)} ${f(r * 0.32)} ${f(r * 0.16)}`, lw * 0.6, out, { opacity: 0.7 });
  line(G, d, lw, out);
  return G;
}

/** Shadow of a flat-topped box of the given footprint. */
export const boxShadow = (parent: Element, x: number, y: number, w: number, h: number, dx: number, dy: number, op = 0.22) =>
  fill(parent, `M${f(x)} ${f(y + h)}l${f(dx)} ${f(dy)}h${f(w)}v${f(-h)}l${f(-dx)} ${f(-dy)}V${f(y + h)}Z`, '#5B4A5E', { opacity: op });

/** Hipped tile roof (four faces, light from the upper left) with its shadow. */
export function hipRoof(parent: Element, defs: D, x: number, y: number, w: number, h: number, col: string, o: { sh?: number; lw?: number; tiles?: boolean } = {}) {
  const lw = o.lw ?? 1.1, i = Math.min(w, h) / 2, sh = o.sh ?? 6, wide = w >= h, a: P = wide ? [x + i, y + h / 2] : [x + w / 2, y + i], b: P = wide ? [x + w - i, y + h / 2] : [x + w / 2, y + h - i];
  boxShadow(parent, x, y, w, h, sh, sh * 0.9);
  const tl: P = [x, y], tr: P = [x + w, y], br: P = [x + w, y + h], bl: P = [x, y + h];
  const faces: [P[], string][] = wide ? [[[tl, tr, b, a], lightOf(col, 0.16)], [[tl, a, bl], col], [[tr, br, b], shadeOf(col, 0.16)], [[bl, a, b, br], shadeOf(col, 0.1)]] : [[[tl, tr, a], lightOf(col, 0.16)], [[tl, a, b, bl], lightOf(col, 0.05)], [[tr, br, b, a], shadeOf(col, 0.16)], [[bl, b, br], shadeOf(col, 0.1)]];
  faces.forEach(([p, c]) => el('path', { d: K.poly(p), fill: c, stroke: K.OUT, 'stroke-width': f(lw * 0.5), 'stroke-linejoin': 'round' }, parent));
  if (o.tiles !== false && i > 6) { let d = ''; for (const k of [0.33, 0.66]) d += `M${f(x + i * k)} ${f(y + i * k)}H${f(x + w - i * k)}V${f(y + h - i * k)}H${f(x + i * k)}Z`; line(parent, d, lw * 0.4, shadeOf(col, 0.24), { opacity: 0.7 }); }
  line(parent, K.poly([tl, tr, br, bl]), lw, K.OUT);
}

/** Dome from above: drum ring, ribs, lantern. */
export function domeTop(parent: Element, defs: D, x: number, y: number, r: number, col = K.C.stoneD, lw = 1) {
  const c = K.ctx(defs, 1, lw);
  fill(parent, K.ell(x + r * 0.55, y + r * 0.5, r, r), '#5B4A5E', { opacity: 0.24 });
  shape(parent, c, K.ell(x, y, r, r), K.C.stoneL, K.C.stoneD, [r * 0.08, r * 0.08]);
  shape(parent, c, K.ell(x, y, r * 0.82, r * 0.82), col, shadeOf(col, 0.2), [r * 0.2, r * 0.2], lw * 0.8);
  fill(parent, K.ell(x - r * 0.3, y - r * 0.32, r * 0.26, r * 0.2), lightOf(col, 0.5), { opacity: 0.6 });
  let d = ''; const n = r > 14 ? 16 : 8; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; d += `M${f(x + Math.cos(a) * r * 0.24)} ${f(y + Math.sin(a) * r * 0.24)}L${f(x + Math.cos(a) * r * 0.8)} ${f(y + Math.sin(a) * r * 0.8)}`; }
  line(parent, d, lw * 0.5, shadeOf(col, 0.35));
  shape(parent, c, K.ell(x, y, r * 0.22, r * 0.22), K.C.stoneL, K.C.stoneD, [r * 0.05, r * 0.05], lw * 0.7);
}

/** Name card in the tag font: cream card, warm outline. draw(u) pops it in, 0 → 1. */
export function label(parent: Element, text: string, x: number, y: number, size: number, o: { bg?: string; ink?: string } = {}) {
  const G = g(parent), w = text.length * size * 0.6 + size * 0.75, h = size * 1.42;
  el('path', { d: K.rr(-w / 2 + 2, -h / 2 + 3, w, h, h * 0.24), fill: '#3A3550', opacity: 0.2 }, G);
  el('path', { d: K.rr(-w / 2, -h / 2, w, h, h * 0.24), fill: o.bg ?? '#FFF8EA', stroke: K.OUT, 'stroke-width': 1.5 }, G);
  const t = el('text', { x: 0, y: size * 0.04, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': THEME.tagFont, 'font-weight': 700, 'font-size': size, fill: o.ink ?? THEME.tagText }, G); t.textContent = text;
  const set = (u: number) => { G.setAttribute('opacity', u <= 0 ? '0' : '1'); const s = u <= 0 ? 0.6 : 0.6 + 0.4 * (1 - Math.pow(1 - Math.min(1, u), 3)) + 0.1 * Math.sin(Math.min(1, u) * Math.PI); G.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(${f(s)})`); };
  set(1); return { G, draw: set, w, h };
}

/** Map pin in the traveller's coat blue with the yellow scarf round its neck and their portrait in the window. Tip at (0, 0). */
export function scarfPin(parent: Element, defs: D, r: number) {
  const G = g(parent), c = K.ctx(defs, 1, 1.5), cy = -r * 2.15, blue = K.HERO.coat, y = K.HERO.scarf!, y2 = mix(y, '#C8772A', 0.34);
  shape(G, c, `M0 0C${f(-r * 0.2)} ${f(-r * 0.62)} ${f(-r)} ${f(cy + r * 0.92)} ${f(-r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 1 ${f(r)} ${f(cy)}C${f(r)} ${f(cy + r * 0.92)} ${f(r * 0.2)} ${f(-r * 0.62)} 0 0Z`, blue, shadeOf(blue, 0.24), [r * 0.13, r * 0.06]);
  const id = K.f(r) + 'pinclip' + (defs.childNodes.length), cp = el('clipPath', { id }, defs); el('path', { d: K.ell(0, cy, r * 0.74, r * 0.74) }, cp);
  fill(G, K.ell(0, cy, r * 0.74, r * 0.74), '#FFE3C4');
  const W = g(G, { 'clip-path': `url(#${id})` }), ppm = r * 2.75;
  K.hero(W, { view: 'side', x: -r * 0.06, y: cy + ppm * 1.545, ppm, line: 1.2 }).draw({ near: 'down', far: 'down' });
  line(G, K.ell(0, cy, r * 0.74, r * 0.74), 1.2, K.OUT);
  // scarf round the neck of the pin
  const tail = g(G);
  const tp = el('path', { fill: y, stroke: K.OUT, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, tail), tl = line(tail, '', 0.7, y2);
  const s = r * 0.62, ny = cy + r * 1.22;
  shape(G, c, `M${f(-s)} ${f(ny - r * 0.16)}Q0 ${f(ny + r * 0.12)} ${f(s)} ${f(ny - r * 0.16)}L${f(s * 0.86)} ${f(ny + r * 0.16)}Q0 ${f(ny + r * 0.42)} ${f(-s * 0.86)} ${f(ny + r * 0.16)}Z`, y, y2, [0, r * 0.08], 1.2);
  K.detail(G, c, `M${f(-s * 0.9)} ${f(ny + r * 0.02)}Q0 ${f(ny + r * 0.28)} ${f(s * 0.9)} ${f(ny + r * 0.02)}`, y2);
  return {
    G,
    draw(x: number, yy: number, sc: number, wind: number) {
      G.setAttribute('transform', `translate(${f(x)} ${f(yy)}) scale(${f(sc)})`);
      const a = s * 0.7, b = ny + r * 0.02, L = r * 1.25, k = wind * r * 0.2, w = r * 0.32;
      const X = (q: number) => a + L * q, Y = (q: number) => b + r * 0.34 * q + Math.sin(q * 4.6 - 0.5) * r * 0.13 + k * q * q, N = 10, up: K.P[] = [], dn: K.P[] = [];
      for (let i = 0; i <= N; i++) { const q = i / N; up.push([X(q), Y(q) - w * 0.5]); dn.push([X(q) - r * 0.04, Y(q) + w * 0.55]); }
      let fr = ''; for (let i = 1; i <= 4; i++) { const v = i / 4; fr += `L${f(X(1) + (i % 2 ? r * 0.1 : 0) - r * 0.04 * v)} ${f(Y(1) - w * 0.5 + w * 1.05 * v)}`; }
      tp.setAttribute('d', K.spline(up, false) + fr + K.spline(dn.reverse(), false).replace(/^M/, 'L') + 'Z');
      tl.setAttribute('d', [0.8, 0.9].map((q) => `M${f(X(q))} ${f(Y(q) - w * 0.42)}L${f(X(q) - r * 0.04)} ${f(Y(q) + w * 0.46)}`).join(''));
    },
  };
}

/** Dots along a polyline, revealed 0 → 1 and marching with `phase`. */
export function dotted(parent: Element, defs: D, d: string, o: { col: string; w: number; gap: number; casing?: string }) {
  const id = 'dot' + defs.childNodes.length, m = el('mask', { id, maskUnits: 'userSpaceOnUse', x: -200, y: -200, width: 1000, height: 1400 }, defs), mp = line(m, d, o.w * 3, '#fff', { 'stroke-linecap': 'butt' }), G = g(parent, { mask: `url(#${id})` }), len = mp.getTotalLength();
  mp.setAttribute('stroke-dasharray', `${f(len)} ${f(len + 10)}`);
  const under = o.casing ? line(G, d, o.w * 1.75, o.casing, { 'stroke-dasharray': `0.01 ${o.gap}` }) : null, dots = line(G, d, o.w, o.col, { 'stroke-dasharray': `0.01 ${o.gap}` });
  return { len, at: (u: number) => mp.getPointAtLength(len * u), draw(u: number, phase = 0) { mp.setAttribute('stroke-dashoffset', f(len * (1 - u))); [under, dots].forEach((q) => q?.setAttribute('stroke-dashoffset', f(-phase * o.gap))); G.setAttribute('opacity', u > 0.001 ? '1' : '0'); } };
}
