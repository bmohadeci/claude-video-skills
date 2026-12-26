// Shared helpers for paper cut-out scenes (portrait 540 × 960 scene units → 1080 × 1920 px, or landscape: see WIDE).
import { f } from '../../lib/ink.ts';
import { THEME } from './theme.ts';

export const WIDE = false;            // true = landscape 960 × 540 scene units → 1920 × 1080 px (capture_shot.sh reads this)
export const W = WIDE ? 960 : 540, H = WIDE ? 540 : 960;
export { THEME };

export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (e0: number, e1: number, x: number) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
export const oval = (cx: number, cy: number, rx: number, ry: number) => `M${f(cx - rx)} ${f(cy)} a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0 a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`;

/** Mix two #rrggbb colours (t = 0 → a, 1 → b), for lighter/darker sheets of a theme colour. */
export function tone(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
export const darker = (c: string, t: number) => tone(c, '#1a1008', t);
export const lighter = (c: string, t: number) => tone(c, '#fffaf0', t);

export type P = [number, number];
/** Catmull-Rom through points, as cubic Béziers (organic outlines: rocks, hills, islands, clouds). */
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
export const poly = (pts: P[]) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z';

const Q = new URLSearchParams(location.search);
/** Shot length in seconds (?dur=), so the camera move spans the whole shot. */
export const DUR = +(Q.get('dur') || 4);
/** Seconds from the shot's start when the tag pops (?tag=); -1 hides it. */
export const TAG_T = +(Q.get('tag') ?? -1);

/** Stop-motion steps per second for the puppets (?twos= overrides). 12 = classic "on twos" at 24 fps;
 *  at a 30 fps render it holds 3,2,3,2 frames. 15 gives even 2-frame holds at 30 fps; 0 turns it off. */
export const STEP_FPS = +(Q.get('twos') ?? 12);

/** Quantise time for things that should move like stop-motion puppets. The camera always uses raw t. */
export const stepT = (t: number) => (STEP_FPS > 0 ? Math.floor(t * STEP_FPS + 1e-6) / STEP_FPS : t);

/** Smooth wind for palms and flags: slow gusts, never a single bare sine. Returns roughly 0.2 … 1.2. */
export const breeze = (t: number) => 0.62 + 0.28 * Math.sin(t * 0.7 + 0.4) + 0.16 * Math.sin(t * 1.9 + 2.1) + 0.08 * Math.sin(t * 3.3 + 0.7);
