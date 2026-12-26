// Shared helpers for this style's scenes (portrait 540 × 960 scene units → 1080 × 1920 px, or landscape: see WIDE).
// Copied from reels/_template/common.ts and adapted: same camera, DUR and TAG_T contract; the tag is a poster badge.
import { el, f } from '../../lib/ink.ts';
import { THEME } from './theme.ts';

export const WIDE = false;            // true = landscape 960 × 540 scene units → 1920 × 1080 px (capture_shot.sh reads this)
export const W = WIDE ? 960 : 540, H = WIDE ? 540 : 960;
export { THEME, el, f };
export type P = [number, number];

export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (e0: number, e1: number, x: number) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
export const oval = (cx: number, cy: number, rx: number, ry: number) => `M${f(cx - rx)} ${f(cy)} a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0 a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`;
export const poly = (pts: readonly (readonly number[])[]) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z';

/** Mix two #rrggbb colours (t = 0 → a, 1 → b). Every tint in a scene is mixed from the THEME inks with this. */
export function tone(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Catmull-Rom through points, as cubic Béziers (organic outlines: rocks, hills, islands). */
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
 *  Returns the eased progress u (0…1) so scenes can drive layer parallax with the same curve. */
export function camera(svg: SVGSVGElement, a: number[], b: number[], dur: number) {
  return (t: number) => {
    const u = smooth(0, 1, clamp(t / dur, 0, 1)) * 0.6 + clamp(t / dur, 0, 1) * 0.4;
    svg.setAttribute('viewBox', a.map((v, i) => f(lerp(v, b[i], u))).join(' '));
    return u;
  };
}

/** Flat-layer parallax: shift a layer by depth × px over the shot (depth 0 = horizon, 1 = foreground). */
export function parallax(g: Element, depth: number, u: number, px = -22, py = 0) {
  g.setAttribute('transform', `translate(${f(depth * px * u)} ${f(depth * py * u)})`);
}

const Q = new URLSearchParams(location.search);
/** Shot length in seconds (?dur=), so camera moves span the whole shot. */
export const DUR = +(Q.get('dur') || 4);
/** Seconds from the shot's start when the tag pops (?tag=); -1 hides it. */
export const TAG_T = +(Q.get('tag') ?? -1);

/** Poster badge: a serrated seal in the rim ink, a sun-coloured disc, the number in the tag font and an optional
 *  ribbon underneath for the small print. Pops in at t0 with a damped overshoot and settles at `rot`.
 *  Same options as the template's priceTag. Add it LAST (so it sits on top) and call draw(t) every frame; the print filter on the <svg> textures it too.
 *  Keep y between 260 and 640 (wide: 70 to 400) so it clears the corner logo (top) and the captions (y ≥ 740; wide ≥ 450). */
export function priceTag(svg: SVGSVGElement, o: { text: string; x: number; y: number; t0?: number; rot?: number; size?: number; sub?: string }) {
  const size = o.size ?? 52, rot = o.rot ?? -8, t0 = o.t0 ?? TAG_T;
  const r = Math.max(size * 1.18, o.text.length * size * 0.36 + size * 0.35);
  const g = el('g', {}, svg), inner = el('g', {}, g);
  const seal = (R: number, n: number, depth: number) => { const pts: P[] = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? R * (1 - depth) : R; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return poly(pts); };
  el('path', { d: seal(r * 1.06, 30, 0.07), fill: THEME.ink, opacity: 0.22, transform: 'translate(4 5)' }, inner);
  el('path', { d: seal(r * 1.06, 30, 0.07), fill: THEME.tagRim }, inner);
  el('circle', { r: r * 0.86, fill: THEME.paper }, inner);
  el('circle', { r: r * 0.8, fill: THEME.tagBg }, inner);
  const txt = (s: string, y: number, sz: number, fill: string, ls = 0) => { const t = el('text', { x: 0, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': THEME.tagFont, 'font-weight': THEME.tagWeight, 'font-size': sz, fill, 'letter-spacing': ls }, inner); t.textContent = s; return t; };
  txt(o.text, o.sub ? -r * 0.14 : 0, size, THEME.tagText, -size * 0.02);
  if (o.sub) {
    const rw = r * 1.55, rh = size * 0.48, ry = r * 0.46, notch = rh * 0.45;
    el('path', { d: poly([[-rw / 2 - rh * 0.8, ry - rh / 2 + 4], [-rw / 2 + 2, ry - rh / 2 + 4], [-rw / 2 + 2, ry + rh / 2 + 4], [-rw / 2 - rh * 0.8, ry + rh / 2 + 4], [-rw / 2 - rh * 0.8 + notch, ry + 4]]), fill: tone(THEME.tagRim, THEME.ink, 0.35) }, inner);
    el('path', { d: poly([[rw / 2 + rh * 0.8, ry - rh / 2 + 4], [rw / 2 - 2, ry - rh / 2 + 4], [rw / 2 - 2, ry + rh / 2 + 4], [rw / 2 + rh * 0.8, ry + rh / 2 + 4], [rw / 2 + rh * 0.8 - notch, ry + 4]]), fill: tone(THEME.tagRim, THEME.ink, 0.35) }, inner);
    el('rect', { x: -rw / 2, y: ry - rh / 2, width: rw, height: rh, fill: THEME.tagRim }, inner);
    txt(o.sub, ry + 0.5, size * 0.3, THEME.paper, size * 0.04);
  }
  return {
    draw(t: number) {
      if (t0 < 0 || t < t0) { g.setAttribute('opacity', '0'); return; }
      const u = t - t0, s = 1 - Math.exp(-7 * u) * Math.cos(13 * u), a = rot - 18 * Math.exp(-5 * u) * Math.cos(9 * u);
      g.setAttribute('opacity', '1');
      g.setAttribute('transform', `translate(${f(o.x)} ${f(o.y)}) rotate(${f(a + Math.sin(u * 1.4) * 1.2)}) scale(${f(Math.max(0, s))})`);
    },
  };
}
