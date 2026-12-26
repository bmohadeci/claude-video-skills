// _wash.ts — the watercolour engine: transparent washes with pooled edges, granulation and bleeding, reserved whites,
// paint-in fronts, and loose tapered ink on top. Everything is plain SVG built once; per frame only `d`, transforms and
// mask shapes change. Deterministic: every noise is a seeded feTurbulence, every scatter uses seeded().
//
// How a wash is made (see washFilter):
//  1. feTurbulence (low frequency) + feDisplacementMap  → ragged, bleeding edges instead of vector edges
//  2. unsharp mask on the alpha: (1 + edge)·A − edge·blur(A) → pigment pools at the edges, the classic dark rim
//  3. the same low noise modulates the pigment            → blotchy, uneven wash (blooms, flowers)
//  4. high-frequency feTurbulence modulates it again      → granulation, pigment settling in the paper tooth
// Layers blend with multiply, so overlapping washes glaze (darken) like real transparent paint, and paper-coloured
// areas are simply places with no paint: "white" is always reserved, never painted on.
//
// Texture stability: feTurbulence lives in the user space of the element that references the filter. Put the filter on
// a group whose transform (or an ancestor's) moves the object, and the texture travels with it. Only geometry that moves
// *inside* a filtered group passes through still noise (keep that to small things: limbs, ripples, a reveal front).
import { el, f } from '../../lib/ink.ts';
import { THEME, smoothPath, clamp, lerp, type P } from './common.ts';

export type WashKind = 'wash' | 'wet' | 'dry' | 'soft' | 'figure';
export interface WashOpts {
  warp: number;     // base frequency of the edge noise (lower = bigger lobes)
  oct: number;      // octaves of the edge noise
  disp: number;     // edge displacement in scene units
  pre: number;      // blur before the rim (wet-in-wet softness)
  blur: number;     // rim width
  edge: number;     // rim strength (0 = no pooled edge)
  grain: number;    // granulation frequency
  grainAmt: number; // granulation contrast (≥ 1 starts breaking the wash into dry-brush specks)
  blotch: number;   // low-frequency unevenness of the pigment
}
const PRESETS: Record<WashKind, WashOpts> = {
  wash: { warp: 0.024, oct: 3, disp: 5, pre: 0, blur: 1.5, edge: 2.2, grain: 0.42, grainAmt: 0.3, blotch: 0.55 },
  wet: { warp: 0.012, oct: 3, disp: 12, pre: 3.2, blur: 5, edge: 0.35, grain: 0.42, grainAmt: 0.22, blotch: 0.7 },
  soft: { warp: 0.016, oct: 2, disp: 8, pre: 1.2, blur: 2.4, edge: 1.3, grain: 0.42, grainAmt: 0.28, blotch: 0.6 },
  dry: { warp: 0.05, oct: 2, disp: 3, pre: 0, blur: 1.1, edge: 1.2, grain: 0.6, grainAmt: 1.25, blotch: 0.5 },
  figure: { warp: 0.07, oct: 2, disp: 1.1, pre: 0, blur: 0.8, edge: 1.6, grain: 0.7, grainAmt: 0.25, blotch: 0.4 },
};

/** Build (once) a watercolour filter and return its url(). Different seeds keep neighbouring layers from matching. */
export function washFilter(defs: SVGDefsElement, id: string, kind: WashKind = 'wash', seed = 1, over: Partial<WashOpts> = {}): string {
  const o = { ...PRESETS[kind], ...over };
  const flt = el('filter', { id, x: '-12%', y: '-12%', width: '124%', height: '124%', 'color-interpolation-filters': 'sRGB' }, defs);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: o.warp, numOctaves: o.oct, seed, result: 'n1' }, flt);
  el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n1', scale: o.disp, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd0' }, flt);
  let src = 'd0';
  if (o.pre > 0) { el('feGaussianBlur', { in: 'd0', stdDeviation: o.pre, result: 'd1' }, flt); src = 'd1'; }
  el('feGaussianBlur', { in: src, stdDeviation: o.blur, result: 'b' }, flt);
  el('feComposite', { in: src, in2: 'b', operator: 'arithmetic', k1: 0, k2: 1 + o.edge, k3: -o.edge, k4: 0, result: 'e' }, flt);
  // blotch: a white image whose alpha is 0.5 + c·(noise.B − 0.5); ×2 in the composite scales the pigment, not its hue
  // (rgb must stay 1: the matrix output is premultiplied afterwards, so a grey rgb would darken the colour)
  const c = o.blotch, one = '0 0 0 0 1';
  el('feColorMatrix', { in: 'n1', type: 'matrix', values: [one, one, one, `0 0 ${c} 0 ${0.5 - c / 2}`].join(' '), result: 'm' }, flt);
  el('feComposite', { in: 'e', in2: 'm', operator: 'arithmetic', k1: 2, k2: 0, k3: 0, k4: 0, result: 'e2' }, flt);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: o.grain, numOctaves: 2, seed: seed + 17, result: 'n2' }, flt);
  const gc = o.grainAmt * 2.2;
  el('feColorMatrix', { in: 'n2', type: 'matrix', values: [one, one, one, `${gc} 0 0 0 ${0.5 - gc / 2 + 0.04}`].join(' '), result: 'g' }, flt);
  el('feComposite', { in: 'e2', in2: 'g', operator: 'arithmetic', k1: 2, k2: 0, k3: 0, k4: 0 }, flt);
  return `url(#${id})`;
}

export interface Part { el: SVGPathElement; set(d: string): void }
export interface Layer {
  /** The filtered, multiply-blended group. Move it (transform) to move the painted object with its texture. */
  outer: SVGGElement;
  /** Where wash shapes go. */
  g: SVGGElement;
  /** Shapes drawn here are cut out of the wash (reserved paper). Fill black for full white, grey for a partial lift. */
  holes(): SVGGElement;
  /** A wash shape that also erases what is under it (needs knockout: true): figures, boats, props in front of a busy
   *  background, so their colours sit on clean paper instead of muddying into the sea or the sky. */
  part(colour: string, strength?: number): Part;
}

export interface LayerOpts {
  /** Paint a paper-coloured copy of every part() underneath (same ragged edge), like a painter reserving the shape. */
  knockout?: boolean;
  /** Whole-layer transparency. With knockout parts drawn at strength 1 this keeps overlaps inside the layer opaque
   *  (an arm in front of a dress hides it) while the layer as a whole stays transparent paint. */
  opacity?: number;
}

let layerN = 0;
/** A watercolour layer: one pass of paint. Shapes inside it merge wet-in-wet; separate layers glaze over each other. */
export function layer(parent: Element, defs: SVGDefsElement, kind: WashKind = 'wash', seed = 1, over: Partial<WashOpts> = {}, lo: LayerOpts = {}): Layer {
  const id = `wl${layerN++}`;
  let ko: SVGGElement | null = null;
  if (lo.knockout) {
    const o = { ...PRESETS[kind], ...over };
    const kf = el('filter', { id: id + 'k', x: '-12%', y: '-12%', width: '124%', height: '124%' }, defs);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: o.warp, numOctaves: o.oct, seed, result: 'n1' }, kf);
    el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n1', scale: o.disp, xChannelSelector: 'R', yChannelSelector: 'G' }, kf);
    ko = el('g', { filter: `url(#${id}k)`, fill: THEME.paper }, parent);
  }
  const outer = el('g', { filter: washFilter(defs, id, kind, seed, over) }, parent);
  outer.style.mixBlendMode = 'multiply';
  const g = el('g', {}, outer);
  if (lo.opacity !== undefined && lo.opacity < 1) g.setAttribute('opacity', String(lo.opacity));
  let hole: SVGGElement | null = null;
  return {
    outer, g,
    holes() {
      if (hole) return hole;
      const m = el('mask', { id: id + 'm', maskUnits: 'userSpaceOnUse', x: -600, y: -600, width: 1800, height: 2200 }, defs);
      el('rect', { x: -600, y: -600, width: 1800, height: 2200, fill: '#fff' }, m);
      hole = el('g', { fill: '#000' }, m);
      g.setAttribute('mask', `url(#${id}m)`);
      return hole;
    },
    part(colour, strength = 1) {
      const p = el('path', { fill: colour, 'fill-opacity': strength }, g);
      const k = ko ? el('path', {}, ko) : null;
      return { el: p, set(d: string) { p.setAttribute('d', d); if (k) k.setAttribute('d', d); } };
    },
  };
}

/** A wash shape: fill colour at a pigment strength (0.35 pale tint … 0.9 strong). */
export function wash(parent: Element, colour: string, strength = 0.6, d = ''): SVGPathElement {
  return el('path', { d, fill: colour, 'fill-opacity': strength }, parent);
}

/** A soft wet-in-wet gradient fill (sky, glow, a reflection fading out). stops: [offset, colour, opacity]. */
export function gradient(defs: SVGDefsElement, id: string, stops: Array<[number, string, number]>, x1 = 0, y1 = 0, x2 = 0, y2 = 1, radial = false): string {
  const gr = radial ? el('radialGradient', { id, cx: 0.5, cy: 0.5, r: 0.5 }, defs) : el('linearGradient', { id, x1, y1, x2, y2 }, defs);
  stops.forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, gr));
  return `url(#${id})`;
}

/** Organic closed blob through points with seeded jitter (rocks, foliage masses, cloud lobes, puddles of colour). */
export function blob(pts: P[], rnd: (a?: number, b?: number) => number, jitter = 2): string {
  return smoothPath(pts.map(([x, y]) => [x + rnd(-jitter, jitter), y + rnd(-jitter, jitter)] as P), true);
}

/** Wet-in-wet bloom: a ragged pale lift with a dark frilly rim, cut into a layer's holes() group. */
export function bloomHole(holes: SVGGElement, cx: number, cy: number, r: number, rnd: (a?: number, b?: number) => number, lift = 0.55) {
  const pts: P[] = [];
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2, rr = r * rnd(0.7, 1.15); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.85]); }
  const v = Math.round(255 * (1 - lift)).toString(16).padStart(2, '0');
  el('path', { d: smoothPath(pts, true), fill: `#${v}${v}${v}` }, holes);
}

/**
 * Paint-in: the layer's paint spreads outward from a point like a wet wash being laid, with a ragged front that
 * pools darker as it goes (the rim comes from the layer's own filter). Returns draw(t).
 */
export function paintIn(defs: SVGDefsElement, lay: Layer, o: { x: number; y: number; r0: number; r1: number; t0: number; dur: number; seed?: number }) {
  const id = `pi${layerN++}`;
  const m = el('mask', { id, maskUnits: 'userSpaceOnUse', x: -600, y: -600, width: 1800, height: 2200 }, defs);
  const rough = el('filter', { id: id + 'f', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.03, numOctaves: 3, seed: o.seed ?? 5, result: 'n' }, rough);
  el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 40, xChannelSelector: 'R', yChannelSelector: 'G' }, rough);
  const c = el('circle', { cx: o.x, cy: o.y, r: o.r0, fill: '#fff', filter: `url(#${id}f)` }, m);
  const wrap = el('g', { mask: `url(#${id})` }, lay.g);
  while (lay.g.firstChild && lay.g.firstChild !== wrap) wrap.appendChild(lay.g.firstChild);
  return {
    /** Shapes added after paintIn() go here so they are revealed too. */
    g: wrap,
    draw(t: number) {
      const u = clamp((t - o.t0) / o.dur, 0, 1), e = 1 - Math.pow(1 - u, 2.2);
      c.setAttribute('r', f(lerp(o.r0, o.r1, e)));
    },
  };
}

// ------------------------------------------------------------------------------------------------ ink

/** The ink layer's filter: a slightly looser wobble than the line-art kit, and a hair of bleed. */
export function inkFilter(defs: SVGDefsElement, id = 'wc-ink'): string {
  const flt = el('filter', { id, x: '-5%', y: '-5%', width: '110%', height: '110%' }, defs);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.35, numOctaves: 2, seed: 11, result: 'n' }, flt);
  el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 0.9, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' }, flt);
  el('feGaussianBlur', { in: 'd', stdDeviation: 0.18 }, flt);
  return `url(#${id})`;
}

/** An ink group (fills in ink colour, multiplied onto the washes). */
export function inkLayer(parent: Element, filter: string, opacity = 0.92): SVGGElement {
  const g = el('g', { filter, fill: THEME.ink, opacity }, parent);
  g.style.mixBlendMode = 'multiply';
  return g;
}

/** Sample a Catmull-Rom through pts into a dense polyline (about `step` units apart). */
export function densify(pts: P[], closed = false, step = 3): P[] {
  const n = pts.length, at = (i: number) => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  const out: P[] = [];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const seg = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let s = 0; s < seg; s++) {
      const t = s / seg, t2 = t * t, t3 = t2 * t;
      const q = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([q(p0[0], p1[0], p2[0], p3[0]), q(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(closed ? [...pts[0]] as P : [...pts[n - 1]] as P);
  return out;
}

/**
 * One brush-pen stroke along a polyline as a filled outline: width rises from a fine entry to `w` and thins out at the
 * exit (taper = fraction of the length used for each end), so lines read as hand-inked, not as vector strokes.
 */
export function stroke(poly: P[], w: number, taper: [number, number] = [0.25, 0.35], wob = 0): string {
  const n = poly.length;
  if (n < 2) return '';
  const len: number[] = [0];
  for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
  const L = len[n - 1] || 1;
  const L1: P[] = [], R: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = poly[Math.max(0, i - 1)], b = poly[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const u = len[i] / L;
    const prof = Math.min(1, u / Math.max(0.001, taper[0]), (1 - u) / Math.max(0.001, taper[1]));
    const hw = (w / 2) * (0.18 + 0.82 * Math.sqrt(Math.max(0, prof))) * (1 + wob * Math.sin(u * 17.3 + i * 0.21));
    L1.push([poly[i][0] - (dy / l) * hw, poly[i][1] + (dx / l) * hw]);
    R.push([poly[i][0] + (dy / l) * hw, poly[i][1] - (dx / l) * hw]);
  }
  return 'M' + L1.map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + 'L' + R.reverse().map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z';
}

export interface SketchOpts {
  w?: number;          // pen width
  closed?: boolean;
  gaps?: number;       // how many breaks to leave in the line (the eye closes them)
  jitter?: number;     // hand wander of the control points
  over?: number;       // overshoot past the ends, as quick sketchers do
  step?: number;
}
/** A loose sketched line through pts: smoothed, wandering slightly, broken into a few tapered strokes. Returns path d. */
export function sketch(pts: P[], rnd: (a?: number, b?: number) => number, o: SketchOpts = {}): string {
  const w = o.w ?? 1.1, jit = o.jitter ?? 0.8, over = o.over ?? 0;
  let P2 = pts.map(([x, y]) => [x + rnd(-jit, jit), y + rnd(-jit, jit)] as P);
  if (o.closed) P2 = [...P2, P2[0]];
  if (over > 0 && P2.length > 1) {
    const ext = (a: P, b: P): P => { const dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1; return [a[0] + (dx / l) * over, a[1] + (dy / l) * over]; };
    P2 = [ext(P2[0], P2[1]), ...P2, ext(P2[P2.length - 1], P2[P2.length - 2])];
  }
  const dense = densify(P2, false, o.step ?? 2.5);
  const gaps = o.gaps ?? 1;
  const cuts: number[] = [];
  for (let i = 0; i < gaps; i++) cuts.push(Math.floor(rnd(0.15, 0.85) * dense.length));
  cuts.sort((a, b) => a - b);
  const parts: string[] = [];
  let s = 0;
  for (const c of [...cuts, dense.length]) {
    const gap = c < dense.length ? Math.max(1, Math.round(rnd(1, 2.5))) : 0;
    const seg = dense.slice(s, Math.max(s + 2, c - gap));
    if (seg.length > 1) parts.push(stroke(seg, w * rnd(0.85, 1.12)));
    s = c;
  }
  return parts.join(' ');
}

/** A single straight-ish ink tick or hatch, tapered. */
export function tick(a: P, b: P, w = 0.8, bow = 0): string {
  const m: P = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * bow, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bow];
  return stroke(densify([a, m, b], false, 2), w, [0.3, 0.45]);
}

/** Paint spatter: a flick of small drops (a sketcher's signature mess), into a wash layer. */
export function spatter(parent: Element, rnd: (a?: number, b?: number) => number, cx: number, cy: number, spread: number, n: number, colour: string, strength = 0.7) {
  const d: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), r = spread * Math.pow(rnd(0, 1), 0.7), s = rnd(0.5, 2.6) * (1 - r / spread * 0.5);
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8;
    d.push(`M${f(x - s)} ${f(y)} a${f(s)} ${f(s * 0.92)} 0 1 0 ${f(2 * s)} 0 a${f(s)} ${f(s * 0.92)} 0 1 0 ${f(-2 * s)} 0Z`);
  }
  return wash(parent, colour, strength, d.join(''));
}

/** Smooth, non-repeating breeze in [-1, 1] for palms, hair, fabric (layered slow sines; drive springs with it, not limbs). */
export const breeze = (t: number, k = 0) => Math.sin(t * 0.9 + k) * 0.55 + Math.sin(t * 1.7 + 2.1 + k * 1.3) * 0.3 + Math.sin(t * 0.37 + 4 + k) * 0.15;
