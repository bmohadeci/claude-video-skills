// _draw.ts: painting ink densities. A colour is a Mix: how much of each ink slot [a, b, c] goes on that spot,
// 0 = bare paper, 1 = solid ink, anything between is printed as halftone dots.
//   fill: knocks out what is below on every plate (like an opaque shape)
//   over(): overprints, adding ink on top without removing the other plates (shadows, textures, glows)
// Useful mixes with the default inks: [1,1,0] darkest (navy), [0,1,.85] leaf green, [1,0,1] sun orange.
export type Mix = readonly [number, number, number];
export type P = [number, number];
export interface Riso { ctx: CanvasRenderingContext2D; W: number; H: number }

const c255 = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255);
/** The fillStyle string for a mix. */
export const ink = (m: Mix | number[]): string => `rgb(${c255(m[0])},${c255(m[1])},${c255(m[2])})`;
/** Blend two mixes. */
export const mixL = (a: Mix, b: Mix, t: number): Mix => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const PAPER: Mix = [0, 0, 0];

/** Overprint: everything drawn inside fn adds ink instead of knocking out. */
export function over(ctx: CanvasRenderingContext2D, fn: () => void): void {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; fn(); ctx.restore();
}

/** Vertical gradient between mixes. stops: [offset 0..1, mix]. */
export function vgrad(ctx: CanvasRenderingContext2D, y0: number, y1: number, stops: [number, Mix][], x = 0): CanvasGradient {
  const g = ctx.createLinearGradient(x, y0, x, y1);
  stops.forEach(([o, m]) => g.addColorStop(o, ink(m)));
  return g;
}
export function rgrad(ctx: CanvasRenderingContext2D, x: number, y: number, r0: number, r1: number, stops: [number, Mix][]): CanvasGradient {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach(([o, m]) => g.addColorStop(o, ink(m)));
  return g;
}

/** Catmull-Rom curve through points, added to the current path (call ctx.beginPath() first, or use shape()). */
export function curve(ctx: CanvasRenderingContext2D, pts: readonly P[], closed = true, k = 1, move = true): void {
  const n = pts.length, at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  if (move) ctx.moveTo(pts[0][0], pts[0][1]); else ctx.lineTo(pts[0][0], pts[0][1]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    ctx.bezierCurveTo(p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k, p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k, p2[0], p2[1]);
  }
  if (closed) ctx.closePath();
}

/** Fill a smooth closed shape with a mix or gradient. */
export function shape(ctx: CanvasRenderingContext2D, pts: readonly P[], style: Mix | CanvasGradient | string, k = 1): void {
  ctx.beginPath(); curve(ctx, pts, true, k);
  ctx.fillStyle = typeof style === 'string' || style instanceof CanvasGradient ? style : ink(style); ctx.fill();
}
/** Fill a straight-edged polygon. */
export function poly(ctx: CanvasRenderingContext2D, pts: readonly P[], style: Mix | CanvasGradient | string): void {
  ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
  ctx.fillStyle = typeof style === 'string' || style instanceof CanvasGradient ? style : ink(style); ctx.fill();
}
export function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, m: Mix | CanvasGradient, rot = 0): void {
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2);
  ctx.fillStyle = m instanceof CanvasGradient ? m : ink(m); ctx.fill();
}
/** A stroked open line (round caps), straight or smooth. */
export function line(ctx: CanvasRenderingContext2D, pts: readonly P[], w: number, m: Mix, smoothIt = false): void {
  ctx.beginPath();
  if (smoothIt && pts.length > 2) curve(ctx, pts, false); else pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = ink(m); ctx.stroke();
}
/** A limb: joints [a, b] or [a, bend, c], drawn as a round-capped stroke, optionally tapering from w0 to w1. */
export function limb(ctx: CanvasRenderingContext2D, j: readonly P[], w0: number, m: Mix, w1 = w0): void {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = ink(m);
  for (let i = 0; i < j.length - 1; i++) {
    ctx.beginPath(); ctx.moveTo(j[i][0], j[i][1]); ctx.lineTo(j[i + 1][0], j[i + 1][1]);
    ctx.lineWidth = w0 + ((w1 - w0) * i) / Math.max(1, j.length - 2); ctx.stroke();
  }
}

/** Run fn with the context translated, rotated (degrees) and scaled. */
export function at(ctx: CanvasRenderingContext2D, x: number, y: number, rot: number, sx: number, sy: number, fn: () => void): void {
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate((rot * Math.PI) / 180); ctx.scale(sx, sy); fn(); ctx.restore();
}

/** Two-bone IK: the bend point between a and b for bone lengths l1, l2. bend = +1 → toward +x. */
export function joint(a: P, b: P, l1: number, l2: number, bend: 1 | -1 = 1): P {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01);
  const th = Math.atan2(dy, dx);
  const al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const c1: P = [a[0] + l1 * Math.cos(th - al), a[1] + l1 * Math.sin(th - al)];
  const c2: P = [a[0] + l1 * Math.cos(th + al), a[1] + l1 * Math.sin(th + al)];
  return (c1[0] - c2[0]) * bend > 0 ? c1 : c2;
}
