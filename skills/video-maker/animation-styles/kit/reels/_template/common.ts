// Shared helpers for this reel's scenes (portrait 540 × 960 scene units → 1080 × 1920 px, or landscape: see WIDE).
import { f } from '../../lib/ink.ts';
import { THEME } from './theme.ts';

export const WIDE = false;            // true = landscape 960 × 540 scene units → 1920 × 1080 px (capture_shot.sh reads this)
export const W = WIDE ? 960 : 540, H = WIDE ? 540 : 960;
export const SP = 0.95;                 // scene pen (≈1.9 px at 1080 wide)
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

type P = [number, number];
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

/** Slow camera: ease the viewBox from a to b over dur seconds. Every shot gets one, spanning the whole shot. */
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

/** Torn-tape tag with a number or a fact that pops in at t0. Add it LAST, outside the ink filter, and call draw(t) every frame.
 *  Keep y between 260 and 640 (wide: 70 to 400) so it clears the corner logo (top) and the captions (y ≥ 740; wide ≥ 450). */
export function priceTag(svg: SVGSVGElement, o: { text: string; x: number; y: number; t0?: number; rot?: number; size?: number; sub?: string }) {
  const NS = 'http://www.w3.org/2000/svg', size = o.size ?? 52, rot = o.rot ?? -4, t0 = o.t0 ?? TAG_T;
  const g = document.createElementNS(NS, 'g'); svg.appendChild(g);
  const inner = document.createElementNS(NS, 'g'); g.appendChild(inner);
  const w = o.text.length * size * 0.62 + size * 0.9, h = size * 1.25 + (o.sub ? size * 0.55 : 0);
  let d = `M${-w / 2} ${-h / 2}`;
  for (let x = -w / 2; x < w / 2; x += 7) d += ` L${Math.min(x + 7, w / 2)} ${-h / 2 + ((x / 7) % 2 ? 2.2 : -1.2)}`;
  for (let y = -h / 2; y < h / 2; y += 6) d += ` L${w / 2 + ((y / 6) % 2 ? 3 : -1)} ${Math.min(y + 6, h / 2)}`;
  for (let x = w / 2; x > -w / 2; x -= 7) d += ` L${Math.max(x - 7, -w / 2)} ${h / 2 + ((x / 7) % 2 ? -2 : 1.4)}`;
  for (let y = h / 2; y > -h / 2; y -= 6) d += ` L${-w / 2 + ((y / 6) % 2 ? -3 : 1)} ${Math.max(y - 6, -h / 2)}`;
  const shadow = document.createElementNS(NS, 'path'); shadow.setAttribute('d', d + 'Z'); shadow.setAttribute('fill', 'rgba(0,0,0,0.18)'); shadow.setAttribute('transform', 'translate(3 4)'); inner.appendChild(shadow);
  const tape = document.createElementNS(NS, 'path'); tape.setAttribute('d', d + 'Z'); tape.setAttribute('fill', THEME.tagBg); inner.appendChild(tape);
  const txt = (s: string, y: number, sz: number) => { const t = document.createElementNS(NS, 'text'); t.textContent = s; t.setAttribute('x', '0'); t.setAttribute('y', String(y)); t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central'); t.setAttribute('font-family', THEME.tagFont); t.setAttribute('font-weight', String(THEME.tagWeight)); t.setAttribute('font-size', String(sz)); t.setAttribute('fill', THEME.tagText); inner.appendChild(t); };
  txt(o.text, o.sub ? -size * 0.28 : 0, size); if (o.sub) txt(o.sub, size * 0.62, size * 0.42);
  return {
    draw(t: number) {
      if (t0 < 0 || t < t0) { g.setAttribute('opacity', '0'); return; }
      const u = Math.min(1, (t - t0) / 0.28), s = u < 1 ? 0.6 + 0.4 * (1 - Math.pow(1 - u, 3)) + 0.12 * Math.sin(u * Math.PI) : 1;
      g.setAttribute('opacity', '1'); g.setAttribute('transform', `translate(${o.x} ${o.y}) rotate(${rot}) scale(${s.toFixed(3)})`);
    },
  };
}
