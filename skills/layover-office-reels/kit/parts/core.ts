// parts/core.ts — shared drawing primitives for the line-art parts library (people, hands, seats).
// Generic: no reel imports. Every part draws in METRES inside a group scaled by ppm (scene units per metre),
// so line widths are given in scene units and divided by ppm here.
// Line rules (reference/line-art-quality.md section 0): warm dark grey outline ~1.5 scene units for main shapes,
// ~0.75 tinted toward the fill for inner detail; two tones per filled shape; soft contact shadows.

export const NS = 'http://www.w3.org/2000/svg';
export type P = [number, number];
export type Attrs = Record<string, string | number>;

/** Default outline: warm dark grey, never black. */
export const OUT = '#3A3630';

export function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, parent?: Element | null): SVGElementTagNameMap[K] {
  const n = document.createElementNS(NS, tag) as SVGElementTagNameMap[K];
  for (const k in attrs) n.setAttribute(k, String(attrs[k]));
  if (parent) parent.appendChild(n);
  return n;
}
/** Number formatting for metre coordinates (needs more precision than scene units). */
export const f = (n: number) => (Math.abs(n) < 1e-6 ? '0' : n.toFixed(4).replace(/0+$/, '').replace(/\.$/, ''));
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Mix two #rrggbb colours (t = 0 → a, 1 → b). */
export function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
/** The shadow tone of a fill: a little darker and cooler. */
export const shadeOf = (c: string, t = 0.16) => mix(c, '#3A3A55', t);
export const lightOf = (c: string, t = 0.35) => mix(c, '#FFFFFF', t);
/** Detail-line colour: the outline tinted toward the fill it sits on. */
export const detailOf = (fill: string, out = OUT) => mix(out, fill, 0.42);

let UID = 0;
export const uid = (p = 'pt') => `${p}${++UID}`;

/** Drawing context: defs for clips/gradients, scene units per metre, main line width in scene units, outline colour. */
export interface Ctx { defs: SVGDefsElement; ppm: number; line: number; out: string }
export const ctx = (defs: SVGDefsElement, ppm: number, line = 1.5, out = OUT): Ctx => ({ defs, ppm, line, out });
export const wMain = (c: Ctx) => c.line / c.ppm;
export const wDet = (c: Ctx) => (c.line * 0.5) / c.ppm;

export const g = (parent: Element, attrs: Attrs = {}) => el('g', attrs, parent);
/** A group placed at scene (x, y) drawing in metres (scaled by ppm); dir = -1 mirrors it. */
export const metreGroup = (parent: Element, x: number, y: number, ppm: number, dir: 1 | -1 = 1, extra = '') =>
  el('g', { transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(dir * ppm).toFixed(4)} ${ppm.toFixed(4)})${extra}` }, parent);

// ---------- path builders (metres) ----------
export function rr(x: number, y: number, w: number, h: number, r: number): string {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  return `M${f(x + r)} ${f(y)}H${f(x + w - r)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}V${f(y + h - r)}Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}H${f(x + r)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`;
}
/** Rounded rect with separate top and bottom radii. */
export function rr2(x: number, y: number, w: number, h: number, rt: number, rb: number): string {
  rt = Math.min(rt, w / 2, h / 2); rb = Math.min(rb, w / 2, h / 2);
  return `M${f(x + rt)} ${f(y)}H${f(x + w - rt)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + rt)}V${f(y + h - rb)}Q${f(x + w)} ${f(y + h)} ${f(x + w - rb)} ${f(y + h)}H${f(x + rb)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - rb)}V${f(y + rt)}Q${f(x)} ${f(y)} ${f(x + rt)} ${f(y)}Z`;
}
export const ell = (cx: number, cy: number, rx: number, ry: number) =>
  `M${f(cx - rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 0 ${f(cx + rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 0 ${f(cx - rx)} ${f(cy)}Z`;
export const poly = (pts: P[], closed = true) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + (closed ? 'Z' : '');

/** Catmull-Rom spline through points (organic outlines). */
export function spline(pts: P[], closed = true, k = 1): string {
  const n = pts.length, at = (i: number) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1: P = [p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k];
    const c2: P = [p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}

/** A limb or strap as a closed outline: a polyline with a width per point, rounded end caps. */
export function tube(pts: P[], widths: number[], capStart = true, capEnd = true): string {
  const n = pts.length, L: P[] = [], R: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const h = widths[i] / 2;
    L.push([pts[i][0] - dy * h, pts[i][1] + dx * h]); R.push([pts[i][0] + dy * h, pts[i][1] - dx * h]);
  }
  const he = widths[n - 1] / 2, hs = widths[0] / 2;
  let d = spline(L, false, 0.8);
  d += capEnd ? `A${f(he)} ${f(he)} 0 0 0 ${f(R[n - 1][0])} ${f(R[n - 1][1])}` : `L${f(R[n - 1][0])} ${f(R[n - 1][1])}`;
  const back = spline(R.slice().reverse(), false, 0.8).replace(/^M[^C]*/, '');
  d += back;
  d += capStart ? `A${f(hs)} ${f(hs)} 0 0 0 ${f(L[0][0])} ${f(L[0][1])}Z` : 'Z';
  return d;
}

// ---------- painting ----------
/** Outline-only stroke (no fill). */
export function line(parent: Element, d: string, w: number, col: string, extra: Attrs = {}) {
  return el('path', { d, fill: 'none', stroke: col, 'stroke-width': f(w), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra }, parent);
}
/** Flat fill, no stroke. */
export const fill = (parent: Element, d: string, col: string, extra: Attrs = {}) => el('path', { d, fill: col, ...extra }, parent);

/**
 * Two-tone shape: base fill, a shade crescent on the side `off` points to (metres), outline on top.
 * Returns the group; pass shade = null for a single tone (only for tiny shapes).
 */
export function shape(parent: Element, c: Ctx, d: string, base: string, shade: string | null = shadeOf(base), off: P = [0.012, 0.012], w = wMain(c)) {
  const G = g(parent);
  if (shade) {
    const id = uid('cl');
    const cp = el('clipPath', { id }, c.defs); el('path', { d }, cp);
    const cg = g(G, { 'clip-path': `url(#${id})` });
    fill(cg, d, shade);
    fill(cg, d, base, { transform: `translate(${f(-off[0])} ${f(-off[1])})` });
  } else fill(G, d, base);
  if (w > 0) line(G, d, w, c.out);
  return G;
}
/** Inner detail line (seam, fold, strand), tinted toward the fill it sits on. */
export const detail = (parent: Element, c: Ctx, d: string, onFill: string, k = 1) => line(parent, d, wDet(c) * k, detailOf(onFill, c.out));

/** Soft contact shadow (radial gradient ellipse). Coordinates in the parent's units. */
export function contactShadow(parent: Element, defs: SVGDefsElement, cx: number, cy: number, rx: number, ry: number, op = 0.22, col = '#3A3630') {
  const id = uid('cs');
  const rg = el('radialGradient', { id }, defs);
  el('stop', { offset: 0, 'stop-color': col, 'stop-opacity': op }, rg);
  el('stop', { offset: 0.55, 'stop-color': col, 'stop-opacity': op * 0.55 }, rg);
  el('stop', { offset: 1, 'stop-color': col, 'stop-opacity': 0 }, rg);
  return el('ellipse', { cx: f(cx), cy: f(cy), rx: f(rx), ry: f(ry), fill: `url(#${id})` }, parent);
}
/** Vertical or any-direction linear gradient; returns url(). stops: [offset, colour, opacity?]. */
export function linGrad(defs: SVGDefsElement, stops: [number, string, number?][], x1 = 0, y1 = 0, x2 = 0, y2 = 1, user = false): string {
  const id = uid('lg');
  const lg = el('linearGradient', { id, x1, y1, x2, y2, ...(user ? { gradientUnits: 'userSpaceOnUse' } : {}) }, defs);
  stops.forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a ?? 1 }, lg));
  return `url(#${id})`;
}
export function radGrad(defs: SVGDefsElement, stops: [number, string, number?][]): string {
  const id = uid('rg');
  const rg = el('radialGradient', { id }, defs);
  stops.forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a ?? 1 }, rg));
  return `url(#${id})`;
}

/** Named layer groups created in order, so parts can interleave (seat back → person → armrest → near arm). */
export function layers<T extends string>(parent: Element, names: readonly T[]): Record<T, SVGGElement> {
  const o = {} as Record<T, SVGGElement>;
  for (const n of names) o[n] = g(parent, { 'data-layer': n });
  return o;
}
