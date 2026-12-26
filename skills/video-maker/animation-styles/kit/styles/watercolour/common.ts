// Shared helpers for watercolour scenes (portrait 540 × 960 scene units → 1080 × 1920 px, or landscape: see WIDE).
import { f } from '../../lib/ink.ts';
import { THEME } from './theme.ts';

export const WIDE = false;            // true = landscape 960 × 540 scene units → 1920 × 1080 px (capture_shot.sh reads this)
export const W = WIDE ? 960 : 540, H = WIDE ? 540 : 960;
export const SP = 0.95;                 // scene pen (≈1.9 px at 1080 wide); the watercolour ink uses 0.5–1.2 × SP
export { THEME };

export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (e0: number, e1: number, x: number) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
export const oval = (cx: number, cy: number, rx: number, ry: number) => `M${f(cx - rx)} ${f(cy)} a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0 a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`;

/** Mix two #rrggbb colours (t = 0 → a, 1 → b), for lighter/darker tones of a theme colour. */
export function tone(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

export type P = [number, number];
/** Catmull-Rom through points, as cubic Béziers (organic outlines: rocks, hills, islands, washes). */
export function smoothPath(pts: P[], closed = true, k = 1): string {
  const n = pts.length, at = (i: number) => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6 * k, p1[1] + (p2[1] - p0[1]) / 6 * k];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6 * k, p2[1] - (p3[1] - p1[1]) / 6 * k];
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}

/** Slow camera: ease the viewBox from a to b over dur seconds. Every shot gets one, spanning the whole shot.
 *  The paper texture is a separate, frame-locked canvas (main.ts), so it never moves with the camera. */
export function camera(svg: SVGSVGElement, a: number[], b: number[], dur: number) {
  return (t: number) => {
    const u = smooth(0, 1, clamp(t / dur, 0, 1)) * 0.6 + clamp(t / dur, 0, 1) * 0.4;
    svg.setAttribute('viewBox', a.map((v, i) => f(lerp(v, b[i], u))).join(' '));
  };
}

const Q = new URLSearchParams(location.search);
/** Shot length in seconds (?dur=), so camera moves span the whole shot. */
export const DUR = +(Q.get('dur') || 4);
/** Seconds from the shot's start when the tag pops (?tag=); -1 hides it. */
export const TAG_T = +(Q.get('tag') ?? -1);

/**
 * Washi-tape price tag: a strip of printed paper tape with torn fibrous ends, slapped onto the page at t0, then the
 * price is hand-lettered across it (left-to-right reveal) and underlined with one ink swash.
 * Add it LAST and call draw(t) every frame. Keep y between 260 and 640 (wide: 70 to 400), clear of the corner logo and the captions.
 *   text: the big part ("$35"); sub: smaller words on the same line ("a night").
 */
export function priceTag(svg: SVGSVGElement, defs: SVGDefsElement, o: { text: string; sub?: string; x: number; y: number; t0?: number; rot?: number; size?: number }) {
  const NS = 'http://www.w3.org/2000/svg', size = o.size ?? 54, rot = o.rot ?? -5, t0 = o.t0 ?? TAG_T;
  const mk = <K extends keyof SVGElementTagNameMap>(tag: K, a: Record<string, string | number>, p: Element) => {
    const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, String(a[k])); p.appendChild(n); return n;
  };
  const id = 'tag' + Math.round(o.x * 7 + o.y);
  // the tape's print: thin diagonal pin-stripes and a dotted edge, like a stationery-shop washi roll
  const pat = mk('pattern', { id: id + '-p', width: 9, height: 9, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(35)' }, defs);
  mk('rect', { width: 9, height: 2.2, fill: THEME.tagPrint, opacity: 0.32 }, pat);
  mk('circle', { cx: 4.5, cy: 6, r: 0.9, fill: THEME.tagPrint, opacity: 0.4 }, pat);

  const g = mk('g', { opacity: 0 }, svg);
  const inner = mk('g', {}, g);
  const tg = mk('g', {}, inner);          // the tape sits under the lettering
  // measure the lettering so the tape fits it
  const text = mk('text', { x: 0, y: 0, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': THEME.tagFont, 'font-weight': THEME.tagWeight, 'font-size': size, fill: THEME.tagText }, inner);
  const big = mk('tspan', {}, text); big.textContent = o.text;
  if (o.sub) { const s = mk('tspan', { 'font-size': size * 0.56, dx: size * 0.18 }, text); s.textContent = o.sub; }
  const tw = (text as SVGTextElement).getComputedTextLength() || o.text.length * size * 0.5;
  const w = tw + size * 1.1, h = size * 1.32;
  // torn ends: short irregular fibres; long edges stay almost straight
  let s = 7;
  const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  let d = `M${f(-w / 2)} ${f(-h / 2)}`;
  for (let x = -w / 2; x < w / 2; x += 14) d += ` L${f(Math.min(x + 14, w / 2))} ${f(-h / 2 + (r() - 0.5) * 0.8)}`;
  for (let y = -h / 2; y < h / 2; y += 3.2) d += ` L${f(w / 2 + (r() - 0.3) * 4.5)} ${f(Math.min(y + 3.2, h / 2))}`;
  for (let x = w / 2; x > -w / 2; x -= 14) d += ` L${f(Math.max(x - 14, -w / 2))} ${f(h / 2 + (r() - 0.5) * 0.8)}`;
  for (let y = h / 2; y > -h / 2; y -= 3.2) d += ` L${f(-w / 2 - (r() - 0.3) * 4.5)} ${f(Math.max(y - 3.2, -h / 2))}`;
  d += 'Z';
  mk('path', { d, fill: 'rgba(60,40,20,0.16)', transform: 'translate(2.5 3.5)' }, tg);
  mk('path', { d, fill: THEME.tagBg, opacity: 0.94 }, tg);
  mk('path', { d, fill: `url(#${id}-p)` }, tg);
  // a crease where the tape was pressed down, and the hand-lettering written in from the left
  mk('path', { d: `M${f(-w * 0.18)} ${f(-h / 2)} l${f(w * 0.05)} ${f(h)}`, stroke: 'rgba(255,255,255,0.5)', 'stroke-width': 1.4, fill: 'none' }, tg);
  const clip = mk('clipPath', { id: id + '-c' }, defs);
  const clipR = mk('rect', { x: -w / 2, y: -h, width: 0, height: h * 2 }, clip);
  text.setAttribute('clip-path', `url(#${id}-c)`);
  const bigW = (big as SVGTSpanElement).getComputedTextLength?.() || tw * 0.6;
  const ux = -tw / 2, uy = size * 0.42;
  const under = mk('path', { d: `M${f(ux - 2)} ${f(uy)} Q${f(ux + bigW * 0.5)} ${f(uy + 5)} ${f(ux + bigW + 6)} ${f(uy - 2)}`, fill: 'none', stroke: THEME.tagText, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, inner);
  const uLen = bigW + 12;
  under.setAttribute('stroke-dasharray', `${f(uLen)} ${f(uLen)}`);

  return {
    draw(t: number) {
      if (t0 < 0 || t < t0) { g.setAttribute('opacity', '0'); return; }
      const k = t - t0;
      // slap down: overshoot then settle (damped), rotation settles from a few degrees off
      const sc = 1 + 0.16 * Math.exp(-k * 9) * Math.cos(k * 18) * (k < 0.02 ? 0 : 1) + (k < 0.06 ? 0.2 * (1 - k / 0.06) : 0);
      const rr = rot + 5 * Math.exp(-k * 7) * Math.cos(k * 14);
      g.setAttribute('opacity', String(Math.min(1, k / 0.05)));
      g.setAttribute('transform', `translate(${o.x} ${o.y}) rotate(${f(rr)}) scale(${f(sc)})`);
      clipR.setAttribute('width', f(w * smooth(0.06, 0.36, k)));
      under.setAttribute('stroke-dashoffset', f(uLen * (1 - smooth(0.32, 0.5, k))));
    },
  };
}
