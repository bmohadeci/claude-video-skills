// Shared helpers for risograph scenes (portrait 540 × 960 scene units → 1080 × 1920 px, or landscape: see WIDE).
import { THEME } from './theme.ts';
import { ink, type Mix, type P } from './_draw.ts';
export { spring, pendulum, seeded, minJerk } from '../../lib/motion.ts';
export { THEME };

export const WIDE = false;            // true = landscape 960 × 540 scene units → 1920 × 1080 px (capture_shot.sh reads this)
export const W = WIDE ? 960 : 540, H = WIDE ? 540 : 960;
/** Output pixels per scene unit. */
export const PX = 2;

export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (e0: number, e1: number, x: number) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

const Q = new URLSearchParams(location.search);
/** Shot length in seconds (?dur=), so camera moves span the whole shot. */
export const DUR = +(Q.get('dur') || 4);
/** Seconds from the shot's start when the tag pops (?tag=); -1 hides it. */
export const TAG_T = +(Q.get('tag') ?? -1);

/** Slow camera: ease a view box [x, y, w, h] from a to b over dur seconds. Call first in draw(). Every shot gets one. */
export function camera(ctx: CanvasRenderingContext2D, a: number[], b: number[], dur: number) {
  return (t: number) => {
    const u = clamp(t / dur, 0, 1), e = smooth(0, 1, u) * 0.6 + u * 0.4;
    const x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e), w = lerp(a[2], b[2], e);
    const k = (W / w) * PX;
    ctx.setTransform(k, 0, 0, k, -x * k, -y * k);
  };
}

/** Wave height for a water surface at x (scene units), for bobbing boats. */
export const swell = (x: number, t: number) => Math.sin(x * 0.035 - t * 1.7) * 1.6 + Math.sin(x * 0.081 - t * 2.6 + 1.3) * 0.7;

/**
 * Riso price sticker: a travel-ticket shape in solid yellow, with the pink plate printed offset behind it and
 * the price knocked out in the darkest overprint. Pops in at t0 with a small overshoot. Draw it LAST.
 * Keep y between 260 and 640 (wide: 70 to 400) so it clears the corner logo (top) and the captions (y ≥ 740; wide ≥ 450).
 */
export function priceTag(ctx: CanvasRenderingContext2D, o: { text: string; sub?: string; x: number; y: number; t0?: number; rot?: number; size?: number }) {
  const size = o.size ?? 54, rot = o.rot ?? -5, t0 = o.t0 ?? TAG_T;
  const font = (s: number) => `${THEME.tagWeight} ${s}px "${THEME.tagFont}"`;
  ctx.save(); ctx.font = font(size); const tw = ctx.measureText(o.text).width; ctx.font = font(size * 0.36); const sw = o.sub ? ctx.measureText(o.sub).width : 0; ctx.restore();
  const w = Math.max(tw, sw) + size * 1.1, h = size * 1.12 + (o.sub ? size * 0.5 : 0), r = size * 0.2;
  const ticket = (dx: number, dy: number) => {
    const x0 = -w / 2 + dx, x1 = w / 2 + dx, y0 = -h / 2 + dy, y1 = h / 2 + dy, nr = h * 0.16;
    ctx.beginPath();
    ctx.moveTo(x0 + r, y0); ctx.lineTo(x1 - r, y0); ctx.quadraticCurveTo(x1, y0, x1, y0 + r);
    ctx.lineTo(x1, dy - nr); ctx.arc(x1, dy, nr, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(x1, y1 - r);
    ctx.quadraticCurveTo(x1, y1, x1 - r, y1); ctx.lineTo(x0 + r, y1); ctx.quadraticCurveTo(x0, y1, x0, y1 - r);
    ctx.lineTo(x0, dy + nr); ctx.arc(x0, dy, nr, Math.PI / 2, -Math.PI / 2, true); ctx.lineTo(x0, y0 + r);
    ctx.quadraticCurveTo(x0, y0, x0 + r, y0); ctx.closePath();
  };
  const fillM = (m: Mix | readonly number[]) => { ctx.fillStyle = ink(m as Mix); ctx.fill(); };
  return {
    draw(t: number) {
      if (t0 < 0 || t < t0) return;
      const u = Math.min(1, (t - t0) / 0.32);
      const s = u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 7) * 0.9 : 1;   // fast pop with one soft overshoot
      ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(((rot + (1 - s) * 8) * Math.PI) / 180); ctx.scale(Math.max(0.05, s), Math.max(0.05, s));
      ticket(5, 5); fillM(THEME.tagShadow);
      ticket(0, 0); fillM(THEME.tagBg);
      // perforation line near the left notch
      ctx.fillStyle = ink(THEME.tagText as unknown as Mix);
      for (let y = -h / 2 + 6; y < h / 2 - 4; y += 7) ctx.fillRect(-w / 2 + size * 0.42, y, 1.6, 3.4);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = font(size); ctx.fillText(o.text, size * 0.18, o.sub ? -size * 0.2 : size * 0.04);
      if (o.sub) { ctx.font = font(size * 0.36); ctx.fillText(o.sub, size * 0.18, size * 0.5); }
      ctx.restore();
    },
  };
}

export type { P, Mix };
