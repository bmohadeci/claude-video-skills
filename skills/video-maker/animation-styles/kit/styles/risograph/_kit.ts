// _kit.ts: scenery for tropical riso scenes. Every builder takes a seeded random source, works out its geometry
// ONCE, and returns a draw function, so nothing is re-randomised per frame.
// Colours are ink mixes [a, b, c] (see _draw.ts). Tints are mostly one ink at a time: three-ink tints look muddy.
import { type Mix, type P, ink, curve, shape, ellipse, line, over, vgrad, rgrad, mixL } from './_draw.ts';
import { pendulum, spring, swell } from './common.ts';

type Rnd = (a?: number, b?: number) => number;

// ------------------------------------------------------------------ palette
export const NAVY: Mix = [1, 1, 0];
export const GREEN: Mix = [0, 1, 0.9];
export const GREEN_DARK: Mix = [0.35, 1, 0.75];
export const GREEN_LIGHT: Mix = [0, 0.5, 1];
export const SAND: Mix = [0.12, 0, 0.42];
export const SAND_WET: Mix = [0.22, 0.12, 0.55];
export const SKIN: Mix = [0, 0, 1];            // solid: small faces can't carry halftone dots
export const SKIN_SHADE: Mix = [0, 0, 1];      // far limbs: same solid (a two-ink shade reads as a stocking)
export const PINK: Mix = [1, 0, 0];
export const TEAL: Mix = [0, 1, 0];
export const YELLOW: Mix = [0, 0, 1];
export const ORANGE: Mix = [1, 0, 1];
export const WOOD: Mix = [0.7, 0.55, 0.6];

/** Golden-hour sky: pale paper-yellow up top (room for hook words) warming to pink-orange at the horizon. */
export function sky(ctx: CanvasRenderingContext2D, horizon: number, warm = 1) {
  return () => {
    ctx.fillStyle = vgrad(ctx, -40, horizon, [[0, [0.02, 0, 0.07]], [0.45, [0.07 * warm, 0, 0.3 * warm]], [0.8, [0.3 * warm, 0, 0.56 * warm]], [1, [0.56 * warm, 0, 0.78]]]);
    ctx.fillRect(-80, -80, 700, horizon + 82);
  };
}

/** Low sun with a soft halo. */
export function sun(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  return () => {
    ctx.fillStyle = rgrad(ctx, x, y, r * 0.9, r * 2.8, [[0, [0.28, 0, 0.55]], [0.5, [0.12, 0, 0.25]], [1, [0, 0, 0]]]);
    over(ctx, () => { ctx.beginPath(); ctx.arc(x, y, r * 2.8, 0, Math.PI * 2); ctx.fill(); });
    ellipse(ctx, x, y, r, r, [0.18, 0, 1]);
  };
}

/** Long golden-hour cloud streaks that drift; pink tints. */
export function streaks(ctx: CanvasRenderingContext2D, rnd: Rnd, list: [number, number, number, number][]) {
  const S = list.map(([x, y, w, h]) => ({ x, y, w, h, v: 2 + rnd(0, 3), bumps: Array.from({ length: 5 }, () => rnd(0.5, 1)) }));
  return (t: number) => S.forEach((s) => {
    const x = s.x + s.v * t, pts: P[] = [];
    for (let i = 0; i <= 5; i++) pts.push([x + (s.w * i) / 5, s.y - s.h * s.bumps[i % 5] * (i === 0 || i === 5 ? 0.2 : 1)]);
    for (let i = 5; i >= 0; i--) pts.push([x + (s.w * i) / 5 + 6, s.y + s.h * 0.35]);
    over(ctx, () => shape(ctx, pts, [0.26, 0, 0.0]));
  });
}

/** Distant birds: navy ticks with a wing beat (min-jerk-ish, not a free sine on the body). */
export function birds(ctx: CanvasRenderingContext2D, list: [number, number, number, number][]) {
  return (t: number) => list.forEach(([x0, y0, v, ph]) => {
    const x = x0 + v * t, y = y0 + Math.sin(t * 0.8 + ph) * 3, u = (t * 2.6 + ph) % 1;
    const k = u < 0.4 ? -1 + 2 * (u / 0.4) ** 2 : 1 - 2 * ((u - 0.4) / 0.6) ** 1.5;   // quick downstroke, slow recovery
    line(ctx, [[x - 7, y - 3 * k], [x - 2.5, y - 1], [x, y + 0.6], [x + 2.5, y - 1], [x + 7, y - 3 * k]], 1.7, NAVY, true);
  });
}

export interface Karst { draw(t: number): void; reflect(t: number, colour: Mix, h?: number): void }
/**
 * A limestone tower: lit face and shaded side, drip streaks, ledges, the notched base where the sea eats in,
 * jungle on the crown and ledges with hanging vines. pts: closed outline, base along y = base.
 */
export function karst(ctx: CanvasRenderingContext2D, rnd: Rnd, o: { pts: P[]; base: number; light: 'left' | 'right'; rim?: number; streaks?: number; crown?: number; ledges?: number; far?: number }) {
  const ys = o.pts.map((p) => p[1]), xs = o.pts.map((p) => p[0]);
  const top = Math.min(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const sw = (o.light === 'right' ? -1 : 1) * (o.rim ?? 8);   // the shadow plate is the body shifted away from the light
  const far = o.far ?? 0;
  const body = () => { ctx.beginPath(); curve(ctx, o.pts, true, 0.9); };
  const streakList = Array.from({ length: o.streaks ?? 26 }, () => {
    const x = rnd(x0, x1), y = rnd(top, o.base - 30);
    return { x, y, len: rnd(20, 90), w: rnd(1.2, 3.6), d: rnd(0.15, 0.45) };
  });
  const ledges = Array.from({ length: o.ledges ?? 4 }, () => ({ y: rnd(top + 40, o.base - 60), x: rnd(x0, x1), w: rnd(30, 80) }));
  // crown clumps: along outline points near the top
  const crown = o.crown ?? 50;
  const clumps: { x: number; y: number; r: number; m: Mix }[] = [];
  const vines: { x: number; y: number; len: number; ph: number }[] = [];
  for (let i = 0; i < o.pts.length; i++) {
    const a = o.pts[i], b = o.pts[(i + 1) % o.pts.length];
    for (let k = 0; k < 4; k++) {
      const u = k / 4, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
      if (y < top + crown && y < o.base - 20) {
        const n = 2 + Math.floor(rnd(0, 3));
        for (let j = 0; j < n; j++) clumps.push({ x: x + rnd(-8, 8), y: y + rnd(-4, 10), r: rnd(5, 11), m: rnd() < 0.3 ? GREEN_DARK : GREEN });
        if (rnd() < 0.35) vines.push({ x: x + rnd(-6, 6), y: y + 6, len: rnd(14, 46), ph: rnd(0, 6) });
      }
    }
  }
  ledges.forEach((l) => { for (let j = 0; j < 4; j++) clumps.push({ x: l.x + rnd(-l.w / 2, l.w / 2), y: l.y + rnd(-5, 2), r: rnd(3.5, 7), m: rnd() < 0.4 ? GREEN_DARK : GREEN }); vines.push({ x: l.x, y: l.y + 3, len: rnd(10, 30), ph: rnd(0, 6) }); });
  // keep clumps that sit on the tower (or just over its edge)
  const lit = (m: Mix) => mixL(m, [0.32, 0.3, 0.25], far);
  return {
    draw(t: number) {
      ctx.save(); body(); ctx.clip();
      // warm rim where the low sun catches the edge, the rest of the tower in mauve shade
      ctx.fillStyle = vgrad(ctx, top, o.base, [[0, lit([0.85, 0, 0.3])], [1, lit([0.75, 0, 0.45])]]); ctx.fillRect(x0 - 40, top - 40, x1 - x0 + 80, o.base - top + 80);
      ctx.save(); ctx.translate(sw, 0); body(); ctx.restore();
      ctx.fillStyle = vgrad(ctx, top, o.base, [[0, lit([0.42, 0.26, 0.1])], [0.6, lit([0.5, 0.36, 0.05])], [1, lit([0.58, 0.5, 0])]]); ctx.fill();
      // drip streaks overprinted in the cool ink
      over(ctx, () => streakList.forEach((s) => {
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.quadraticCurveTo(s.x + 2, s.y + s.len * 0.5, s.x - 1, s.y + s.len);
        ctx.lineWidth = s.w; ctx.lineCap = 'round'; ctx.strokeStyle = ink([0.1, (s.d + 0.15) * (1 - far * 0.6), 0]); ctx.stroke();
      }));
      ledges.forEach((l) => line(ctx, [[l.x - l.w / 2, l.y], [l.x, l.y + 2], [l.x + l.w / 2, l.y - 1]], 2.4, lit([0.8, 0.8, 0]), true));
      // the notch at the waterline
      ctx.fillStyle = vgrad(ctx, o.base - 26, o.base, [[0, lit([0.5, 0.55, 0.1])], [1, lit([0.85, 0.95, 0])]]);
      ctx.beginPath(); ctx.moveTo(x0 - 20, o.base + 2);
      for (let x = x0 - 20; x <= x1 + 20; x += 9) ctx.lineTo(x, o.base - 18 - 7 * Math.abs(Math.sin(x * 0.37)) - 10 * Math.abs(Math.sin(x * 0.11)));
      ctx.lineTo(x1 + 20, o.base + 2); ctx.closePath(); ctx.fill();
      ctx.restore();
      // jungle
      clumps.forEach((c) => ellipse(ctx, c.x, c.y, c.r, c.r * 0.82, lit(c.m)));
      clumps.forEach((c, i) => { if (i % 3 === 0) ellipse(ctx, c.x - c.r * 0.25, c.y - c.r * 0.35, c.r * 0.45, c.r * 0.3, lit(GREEN_LIGHT)); });
      vines.forEach((v) => {
        const sway = Math.sin(t * 0.9 + v.ph) * 2.2;
        line(ctx, [[v.x, v.y], [v.x + sway * 0.4, v.y + v.len * 0.5], [v.x + sway, v.y + v.len]], 1.6, lit(GREEN), true);
      });
    },
    /** Mirror in the water below the base, broken into drifting strips. */
    reflect(t: number, colour: Mix, h = 120) {
      const strip = 6;
      ctx.fillStyle = ink(colour);
      for (let y = 0; y < h; y += strip) {
        const off = Math.sin(y * 0.21 - t * 2.1) * (1.5 + y * 0.05);
        ctx.save(); ctx.beginPath(); ctx.rect(x0 - 60, o.base + y, x1 - x0 + 120, strip * 0.72 - y * 0.012); ctx.clip();
        ctx.translate(off, 2 * o.base); ctx.scale(1, -1); body(); ctx.fill(); ctx.restore();
      }
    },
  };
}

/** Coconut palm: tapered leaning trunk, serrated fronds that sway on springs behind a breeze pendulum. */
export function palm(ctx: CanvasRenderingContext2D, rnd: Rnd, base: P, crownAt: P, o: { fronds?: number; len?: number; width?: number; bend?: number } = {}) {
  const n = o.fronds ?? 9, L = o.len ?? 70, wd = o.width ?? 9, bend = o.bend ?? 26;
  const fronds = Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + ((i / (n - 1)) - 0.5) * Math.PI * 1.75 + rnd(-0.12, 0.12);
    return { a, len: L * rnd(0.78, 1.1), droop: rnd(0.9, 1.5) * (0.4 + Math.abs(Math.cos(a)) * 0.9), back: i % 2 === 1, s: spring(22 + rnd(0, 10), 3.5) };
  });
  fronds.sort((p, q) => Number(q.back) - Number(p.back));
  const sway = pendulum(3.2, 0.9);
  const trunkPts = (dx: number): P[] => {
    const mid: P = [(base[0] + crownAt[0]) / 2 + bend, (base[1] + crownAt[1]) / 2];
    const pts: P[] = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12, v = 1 - u; pts.push([v * v * base[0] + 2 * v * u * mid[0] + u * u * (crownAt[0] + dx), v * v * base[1] + 2 * v * u * mid[1] + u * u * crownAt[1]]); }
    return pts;
  };
  return (t: number, dt: number, breeze: number) => {
    sway.step(breeze * 1.6 + Math.sin(t * 1.1) * 0.5, dt);
    const dx = sway.a * 3;
    const tp = trunkPts(dx);
    // trunk as a tapered ribbon
    const left: P[] = [], right: P[] = [];
    tp.forEach((p, i) => {
      const q = tp[Math.min(tp.length - 1, i + 1)], r = tp[Math.max(0, i - 1)], ddx = q[0] - r[0], ddy = q[1] - r[1], l = Math.hypot(ddx, ddy) || 1;
      const w = (wd * (1 - (i / 12) * 0.45)) / 2;
      left.push([p[0] - (ddy / l) * w, p[1] + (ddx / l) * w]); right.push([p[0] + (ddy / l) * w, p[1] - (ddx / l) * w]);
    });
    ctx.beginPath(); left.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); right.reverse().forEach((p) => ctx.lineTo(p[0], p[1])); ctx.closePath();
    ctx.fillStyle = ink([0.55, 0.3, 0.75]); ctx.fill();
    over(ctx, () => { for (let i = 1; i < 12; i++) { const p = tp[i]; ellipse(ctx, p[0], p[1], wd * 0.48 * (1 - i / 26), 1.1, [0.2, 0.45, 0]); } });
    const c = tp[12];
    // fronds
    fronds.forEach((fr, k) => {
      const lag = fr.s.step(sway.a * (0.18 + 0.1 * (k % 3)) + breeze * 0.05, dt);
      const spine: P[] = [];
      let x = c[0], y = c[1], ang = fr.a + lag;
      const seg = fr.len / 10;
      for (let i = 0; i <= 10; i++) { spine.push([x, y]); const dir = Math.cos(ang) > 0 ? 1 : -1; ang += dir * fr.droop * 0.11; x += Math.cos(ang) * seg; y += Math.sin(ang) * seg; }
      const L1: P[] = [], R1: P[] = [];
      spine.forEach((p, i) => {
        if (i === 0) return;
        const q = spine[i - 1], ddx = p[0] - q[0], ddy = p[1] - q[1], l = Math.hypot(ddx, ddy) || 1, nx = -ddy / l, ny = ddx / l;
        const w = Math.sin((i / 10) * Math.PI) * fr.len * 0.2 + 1;
        const back = 0.55;
        L1.push([q[0] + nx * w * 0.3, q[1] + ny * w * 0.3], [p[0] + nx * w - (ddx / l) * w * back, p[1] + ny * w + Math.abs(ny) * 2 - (ddy / l) * w * back]);
        R1.push([q[0] - nx * w * 0.3, q[1] - ny * w * 0.3], [p[0] - nx * w - (ddx / l) * w * back, p[1] - ny * w + 2 - (ddy / l) * w * back]);
      });
      ctx.beginPath(); ctx.moveTo(spine[0][0], spine[0][1]);
      L1.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.lineTo(spine[10][0], spine[10][1]);
      R1.slice().reverse().forEach((p) => ctx.lineTo(p[0], p[1])); ctx.closePath();
      ctx.fillStyle = ink(fr.back ? GREEN_DARK : GREEN); ctx.fill();
      line(ctx, spine, 1.3, fr.back ? [0.6, 1, 0.5] : GREEN_LIGHT, true);
    });
    ellipse(ctx, c[0] - 3, c[1] + 4, 4, 4, [0.6, 0.6, 0.55]); ellipse(ctx, c[0] + 3, c[1] + 5, 3.6, 3.6, [0.5, 0.55, 0.6]);
  };
}

/** Moving wave dashes (knocked out to paper) across a band of water. */
export function waveDashes(ctx: CanvasRenderingContext2D, rnd: Rnd, y0: number, y1: number, n: number, colour: Mix = [0, 0, 0]) {
  const D = Array.from({ length: n }, () => ({ x: rnd(-40, 580), y: rnd(y0, y1), v: rnd(4, 12), ph: rnd(0, 6) }));
  return (t: number) => D.forEach((d) => {
    const k = (d.y - y0) / (y1 - y0), len = 6 + k * 22, x = ((d.x + d.v * t + 620) % 620) - 40;
    const a = 0.5 + 0.5 * Math.sin(t * 1.3 + d.ph);
    line(ctx, [[x, d.y], [x + len * 0.5, d.y - 0.6 - k], [x + len, d.y]], (0.8 + k * 1.6) * (0.5 + 0.5 * a), colour, true);
  });
}

/** Sun glitter: short bright dashes in a column under the sun that grow and shrink (never pop). */
export function glitter(ctx: CanvasRenderingContext2D, rnd: Rnd, cx: number, y0: number, y1: number, n: number) {
  const D = Array.from({ length: n }, () => { const y = rnd(y0, y1), k = (y - y0) / (y1 - y0); return { x: cx + rnd(-1, 1) * (14 + k * 60), y, k, ph: rnd(0, 6), sp: rnd(1.5, 3) }; });
  return (t: number) => D.forEach((d) => {
    const a = Math.max(0, Math.sin(t * d.sp + d.ph));
    if (a < 0.05) return;
    const len = (3 + d.k * 16) * a;
    line(ctx, [[d.x - len / 2, d.y], [d.x + len / 2, d.y]], 1.2 + d.k * 1.8, [0.08, 0, 1]);
  });
}

/**
 * Thai long-tail boat in side view, bow to +x, waterline at y = 0, ~170 units long at scale 1.
 * Returns draw(t, dt, x, y, scale): bobs and pitches on the swell (springs), garlands flutter, prop throws spray.
 */
export function longtail(ctx: CanvasRenderingContext2D, rnd: Rnd) {
  const heave = spring(30, 5), pitch = spring(22, 4);
  const ribbons = [PINK, YELLOW, TEAL, PINK].map((m, i) => ({ m, s: spring(26 - i * 2, 3), len: 14 + i * 3 }));
  const spray = Array.from({ length: 14 }, () => ({ ph: rnd(0, 1), dx: rnd(-1, 1), r: rnd(1.2, 2.6) }));
  const armS = spring(30, 6);
  return (t: number, dt: number, X: number, Y: number, S: number) => {
    const h = heave.step(swell(X, t), dt), p = pitch.step((swell(X + 50, t) - swell(X - 50, t)) * 1.2, dt);
    // wake (in world space, behind the boat): paper V and churn
    for (let k = 0; k < 4; k++) {
      const back = 30 + k * 34, sp = 4 + k * 5;
      line(ctx, [[X - 80 * S - back * S, Y + 3 + sp * 0.5], [X - 70 * S - back * 0.5 * S, Y + 3 + sp * 0.2]], 2.2 - k * 0.4, [0, 0, 0]);
      line(ctx, [[X - 80 * S - back * S, Y + 9 + sp], [X - 70 * S - back * 0.6 * S, Y + 7 + sp * 0.4]], 1.8 - k * 0.3, [0, 0, 0]);
    }
    ellipse(ctx, X, Y + h + 9, 92 * S, 6, [0.45, 1, 0]);
    ctx.save(); ctx.translate(X, Y + h); ctx.rotate((p * Math.PI) / 180); ctx.scale(S, S);
    // spray from the propeller far behind the stern
    const px = -128, py = 4;
    spray.forEach((d) => { const u = (t * 1.8 + d.ph) % 1; ellipse(ctx, px - u * 26 + d.dx * 4, py - Math.sin(u * Math.PI) * 14 - 2, d.r * (1 - u * 0.5), d.r * (1 - u * 0.5), [0, 0, 0]); });
    line(ctx, [[-76, -16], [px, py]], 2.2, NAVY);                          // long drive shaft
    // boatman at the stern, facing the bow, near arm reaching back to the tiller
    const bm = (gx: number, gy: number) => {
      const lean = armS.step(Math.sin(t * 1.4) * 1.5, dt);
      const hip: P = [gx, gy - 30], sh: P = [gx + 1 + lean * 0.3, gy - 52], head: P = [gx + 2 + lean * 0.4, gy - 61];
      line(ctx, [[hip[0] - 3, hip[1]], [gx - 5, gy - 14], [gx - 7, gy]], 5.2, NAVY);
      line(ctx, [[hip[0] + 2, hip[1]], [gx + 5, gy - 15], [gx + 4, gy]], 5.2, NAVY);
      ctx.beginPath(); curve(ctx, [[sh[0] - 6, sh[1]], [sh[0] + 6, sh[1] + 1], [hip[0] + 5, hip[1] + 2], [hip[0] - 6, hip[1] + 2]], true, 0.6); ctx.fillStyle = ink(TEAL); ctx.fill();
      line(ctx, [[sh[0] - 3, sh[1] + 2], [sh[0] - 12, sh[1] + 12], [-70, -22]], 3.4, SKIN);
      ellipse(ctx, head[0], head[1], 5.6, 6.2, SKIN);
      ctx.beginPath(); ctx.ellipse(head[0], head[1] - 3.4, 9.5, 2.2, 0, 0, Math.PI * 2); ctx.fillStyle = ink([0.1, 0, 0.75]); ctx.fill();
      ctx.beginPath(); ctx.ellipse(head[0], head[1] - 5.6, 5, 3.2, 0, Math.PI, 0); ctx.fill();
      line(ctx, [[sh[0] + 3, sh[1] + 2], [sh[0] + 8, sh[1] + 14], [sh[0] + 4, sh[1] + 22]], 3.2, SKIN);
    };
    // engine block on the stern
    ctx.fillStyle = ink([0.3, 0.55, 0]); ctx.beginPath(); ctx.roundRect(-92, -34, 22, 16, 3); ctx.fill();
    ctx.fillStyle = ink(NAVY); ctx.fillRect(-88, -38, 5, 5);
    bm(-60, -14);
    // passengers under the canopy
    const pax = (x: number, top: Mix, hair: Mix, hat: boolean) => {
      const bob = Math.sin(t * 1.7 + x) * 0.4;
      ctx.beginPath(); curve(ctx, [[x - 7, -14], [x - 6, -34 + bob], [x + 6, -34 + bob], [x + 7, -14]], true, 0.6); ctx.fillStyle = ink(top); ctx.fill();
      ellipse(ctx, x + 1, -42 + bob, 5.4, 6, SKIN);
      ctx.beginPath(); ctx.ellipse(x - 1, -45 + bob, 6, 4.5, -0.3, Math.PI * 0.85, Math.PI * 2.05); ctx.fillStyle = ink(hair); ctx.fill();
      if (hat) { ellipse(ctx, x + 1, -47 + bob, 9, 2, YELLOW); ellipse(ctx, x + 1, -49.5 + bob, 5, 3, YELLOW); }
    };
    pax(-10, PINK, NAVY, true); pax(16, YELLOW, NAVY, false); pax(38, [0, 0, 0], [0.2, 1, 0.1], false);
    // canopy on poles
    line(ctx, [[-28, -14], [-28, -62]], 1.8, NAVY); line(ctx, [[52, -16], [52, -60]], 1.8, NAVY);
    ctx.beginPath(); ctx.moveTo(-36, -60); ctx.quadraticCurveTo(12, -70, 60, -59); ctx.lineTo(58, -54); ctx.quadraticCurveTo(12, -63, -34, -55); ctx.closePath(); ctx.fillStyle = ink(YELLOW); ctx.fill();
    over(ctx, () => { for (let x = -30; x < 56; x += 11) line(ctx, [[x, -57.5], [x + 4, -61.5]], 3.2, PINK); });
    // hull: long, low, sweeping up into the bow
    ctx.beginPath();
    ctx.moveTo(-96, -20); ctx.quadraticCurveTo(0, -11, 60, -16); ctx.quadraticCurveTo(84, -20, 96, -40); ctx.lineTo(104, -56); ctx.lineTo(108, -54);
    ctx.quadraticCurveTo(104, -30, 92, -10); ctx.quadraticCurveTo(80, 3, 50, 4); ctx.lineTo(-84, 3); ctx.quadraticCurveTo(-96, 0, -96, -20); ctx.closePath();
    ctx.fillStyle = ink(NAVY); ctx.fill();
    // painted band and trim
    ctx.beginPath(); ctx.moveTo(-95, -16); ctx.quadraticCurveTo(0, -7, 60, -12); ctx.quadraticCurveTo(82, -16, 93, -34); ctx.lineTo(95, -29); ctx.quadraticCurveTo(84, -10, 60, -6); ctx.quadraticCurveTo(0, -1, -94, -9); ctx.closePath();
    ctx.fillStyle = ink(PINK); ctx.fill();
    line(ctx, [[-94, -19], [0, -10.5], [60, -15], [80, -19], [95, -38]], 1.6, YELLOW, true);
    // bow garland and ribbons trailing in the wind
    ellipse(ctx, 103, -52, 3.4, 3.4, YELLOW); ellipse(ctx, 100, -46, 3, 3, PINK); ellipse(ctx, 98, -41, 2.8, 2.8, YELLOW);
    ribbons.forEach((r, i) => {
      const fl = r.s.step(Math.sin(t * 5 + i * 1.3) * 0.5 - h * 0.3, dt);
      const x0 = 102, y0 = -52 + i * 2;
      ctx.beginPath(); ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x0 - r.len * 0.5, y0 + 2 + fl * 4, x0 - r.len, y0 + 6 + fl * 6 + i);
      ctx.lineTo(x0 - r.len + 1, y0 + 9 + fl * 6 + i); ctx.quadraticCurveTo(x0 - r.len * 0.5, y0 + 5 + fl * 4, x0, y0 + 3);
      ctx.closePath(); ctx.fillStyle = ink(r.m); ctx.fill();
    });
    ctx.restore();
    // bow wave and waterline foam
    const bx = X + 92 * S, by = Y + h;
    ctx.beginPath(); ctx.moveTo(bx - 12, by + 1); ctx.quadraticCurveTo(bx + 8, by - 5 - Math.sin(t * 4) * 1.5, bx + 16, by + 3); ctx.quadraticCurveTo(bx + 2, by + 1, bx - 12, by + 4); ctx.closePath();
    ctx.fillStyle = ink([0, 0, 0]); ctx.fill();
    line(ctx, [[X - 90 * S, Y + h + 4], [X, Y + h + 5.5], [X + 80 * S, Y + h + 4]], 2, [0, 0, 0], true);
  };
}
