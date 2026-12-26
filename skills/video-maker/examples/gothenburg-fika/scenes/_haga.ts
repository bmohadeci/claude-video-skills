// _haga.ts: Gothenburg winter kit for the risograph reel. Haga's landshövdingehus (stone ground floor, two wooden
// storeys above), cobbles, snowfall, chimney smoke, street lamps, winter walkers, cinnamon buns and coffee cups.
// Every builder works out its geometry once from a seeded random source and returns a draw function.
import { type Mix, type P, ink, curve, ellipse, line, over, vgrad, rgrad, poly, limb } from './_draw.ts';
import { spring, pendulum, minJerk, clamp, lerp } from './common.ts';
import { person, toScene, type Pose, type Look } from './_people.ts';
import { gait } from '../../lib/gait.ts';
import { NAVY, YELLOW, PINK } from './_kit.ts';

type Rnd = (a?: number, b?: number) => number;

// ------------------------------------------------------------------ palette (ink densities [pink, teal, yellow])
export const OCHRE: Mix = [0.14, 0, 0.82];
export const RUST: Mix = [0.78, 0.14, 0.5];
export const SAGE: Mix = [0, 0.42, 0.52];
export const ROSE: Mix = [0.42, 0, 0.14];
export const BUTTER: Mix = [0, 0, 0.5];
export const SEA: Mix = [0.04, 0.62, 0.16];
export const SLATE: Mix = [0.5, 0.72, 0.08];
export const STONE: Mix = [0.2, 0.22, 0.1];
export const GLASS: Mix = [0.3, 0.62, 0.02];
export const LIT: Mix = [0.08, 0, 1];
export const BUN: Mix = [0.42, 0.1, 0.92];
export const BUN_DARK: Mix = [0.78, 0.42, 0.9];
export const COFFEE: Mix = [0.85, 0.82, 0.45];
export const PAPER: Mix = [0, 0, 0];

// ------------------------------------------------------------------ sky
/** Low winter sun: pale paper overhead (room for words), peach and pink toward the roofs. dusk = 1 is blue hour. */
export function winterSky(ctx: CanvasRenderingContext2D, y0: number, y1: number, dusk = 0) {
  return () => {
    const d = (a: Mix, b: Mix): Mix => [lerp(a[0], b[0], dusk), lerp(a[1], b[1], dusk), lerp(a[2], b[2], dusk)];
    ctx.fillStyle = vgrad(ctx, y0, y1, [[0, d([0.0, 0.04, 0.04], [0.62, 0.95, 0.02])], [0.5, d([0.04, 0.02, 0.2], [0.5, 0.75, 0.04])], [0.82, d([0.22, 0, 0.42], [0.55, 0.42, 0.1])], [1, d([0.42, 0, 0.55], [0.75, 0.2, 0.28])]]);
    ctx.fillRect(-100, y0 - 100, 760, y1 - y0 + 102);
  };
}

/** Snowfall: knocked-out paper flakes drifting down with a slow sway. Positions loop over the box. */
export function snow(ctx: CanvasRenderingContext2D, rnd: Rnd, box: [number, number, number, number], n: number, size = 1) {
  const [x0, y0, w, h] = box;
  const F = Array.from({ length: n }, () => ({ x: rnd(0, w), y: rnd(0, h), v: rnd(22, 46), r: rnd(1.3, 3.1) * size, ph: rnd(0, 6.3), sw: rnd(4, 11) }));
  return (t: number, wind = 6) => {
    ctx.fillStyle = ink(PAPER);
    F.forEach((f) => {
      const y = y0 + ((f.y + f.v * t) % h), x = x0 + ((f.x + wind * t + Math.sin(t * 0.9 + f.ph) * f.sw) % w + w) % w;
      ctx.beginPath(); ctx.ellipse(x, y, f.r, f.r * 0.9, 0, 0, Math.PI * 2); ctx.fill();
    });
  };
}

/** Chimney smoke: overprinted puffs that rise, swell and fade, leaning with the wind. */
export function smoke(ctx: CanvasRenderingContext2D, x: number, y: number, n = 7, tint: Mix = [0.16, 0.14, 0]) {
  return (t: number, wind = 1) => over(ctx, () => {
    for (let i = 0; i < n; i++) {
      const a = (t * 0.32 + i / n) % 1, r = 4 + a * 15, f = Math.sin(a * Math.PI) * (1 - a * 0.4);
      ellipse(ctx, x + a * a * 46 * wind + Math.sin(t * 1.3 + i) * 2, y - a * 90, r, r * 0.8, [tint[0] * f, tint[1] * f, tint[2] * f]);
    }
  });
}

// ------------------------------------------------------------------ houses
export interface HouseOpts {
  x: number; w: number; street: number; storey?: number; body: Mix; trim?: Mix; roof?: Mix; ground?: Mix;
  cols?: number; shop?: 'cafe' | 'door' | 'shop'; chimney?: number; awning?: Mix;
}
/** A landshövdingehus seen front on: plastered stone ground floor, two clapboard storeys, slate roof with snow. */
export function house(ctx: CanvasRenderingContext2D, rnd: Rnd, o: HouseOpts) {
  const st = o.storey ?? 84, cols = o.cols ?? 3, x0 = o.x, x1 = o.x + o.w, gTop = o.street - st, eave = o.street - st * 3, ridge = eave - 44;
  const trim = o.trim ?? PAPER, roof = o.roof ?? SLATE, ground = o.ground ?? STONE;
  const winW = Math.min(26, (o.w / cols) * 0.42), winH = st * 0.52;
  const lit = Array.from({ length: cols * 2 }, () => rnd() < 0.45);
  const glint = Array.from({ length: cols * 2 }, () => rnd(0.2, 0.8));
  const snowEdge = Array.from({ length: 12 }, () => rnd(2, 9));
  const icicles = Array.from({ length: Math.floor(o.w / 14) }, () => ({ x: rnd(x0 + 4, x1 - 4), l: rnd(3, 11) }));
  const chim = o.chimney != null ? x0 + o.w * o.chimney : null;
  const puff = chim != null ? smoke(ctx, chim + 8, ridge - 34) : null;
  return {
    eave, ridge, gTop,
    draw(t: number, dusk = 0, wind = 1) {
      // roof (front slope seen as a band), chimney, snow on both
      if (chim != null) { poly(ctx, [[chim, ridge + 10], [chim + 16, ridge + 10], [chim + 16, ridge - 30], [chim, ridge - 30]], RUST); ctx.fillStyle = ink(PAPER); ctx.beginPath(); ctx.roundRect(chim - 3, ridge - 38, 22, 9, 4); ctx.fill(); }
      poly(ctx, [[x0 - 6, eave + 2], [x1 + 6, eave + 2], [x1 - 8, ridge], [x0 + 8, ridge]], roof);
      ctx.beginPath(); ctx.moveTo(x0 + 6, ridge - 2); ctx.lineTo(x1 - 6, ridge - 2);
      for (let i = 11; i >= 0; i--) { const u = i / 11; ctx.lineTo(lerp(x1 + 2, x0 - 2, 1 - u), lerp(ridge + 26, eave - 6, 0.25) + snowEdge[i]); }
      ctx.closePath(); ctx.fillStyle = ink(PAPER); ctx.fill();
      // facade
      ctx.fillStyle = ink(o.body); ctx.fillRect(x0, eave, o.w, gTop - eave);
      over(ctx, () => { for (let y = eave + 5; y < gTop; y += 5.5) { ctx.fillStyle = ink([0.1, 0.12, 0]); ctx.fillRect(x0, y, o.w, 1.1); } });
      if (dusk > 0) over(ctx, () => { ctx.fillStyle = ink([0.34 * dusk, 0.48 * dusk, 0]); ctx.fillRect(x0, eave, o.w, o.street - eave); });
      // cornice and corner boards
      ctx.fillStyle = ink(trim); ctx.fillRect(x0 - 3, eave, o.w + 6, 7); ctx.fillRect(x0, eave, 5, gTop - eave); ctx.fillRect(x1 - 5, eave, 5, gTop - eave);
      ctx.fillRect(x0 - 2, gTop - 6, o.w + 4, 6);
      ctx.fillStyle = ink(PAPER); icicles.forEach((c) => { ctx.beginPath(); ctx.moveTo(c.x - 2, eave + 6); ctx.lineTo(c.x + 2, eave + 6); ctx.lineTo(c.x, eave + 6 + c.l); ctx.closePath(); ctx.fill(); });
      // windows on the two wooden storeys
      for (let f = 0; f < 2; f++) for (let c = 0; c < cols; c++) {
        const cx = x0 + (o.w * (c + 0.5)) / cols, cy = eave + st * (f + 0.5) + 4, k = f * cols + c;
        ctx.fillStyle = ink(trim); ctx.fillRect(cx - winW / 2 - 3, cy - winH / 2 - 6, winW + 6, winH + 9);
        const on = (lit[k] || glint[k] > 0.45) && dusk > 0.3;
        ctx.fillStyle = ink(on ? LIT : dusk > 0.3 ? [0.7, 0.85, 0.05] : GLASS); ctx.fillRect(cx - winW / 2, cy - winH / 2, winW, winH);
        if (!on && dusk < 0.3) over(ctx, () => poly(ctx, [[cx - winW / 2, cy - winH / 2 + winH * glint[k]], [cx - winW / 2 + winW * 0.7, cy - winH / 2], [cx - winW / 2 + winW, cy - winH / 2], [cx - winW / 2, cy + winH / 2 * glint[k]]], [0.25, 0, 0.35]));
        if (on) over(ctx, () => ellipse(ctx, cx, cy + 2, winW * 0.42, winH * 0.38, [0.3, 0, 0]));
        ctx.fillStyle = ink(trim); ctx.fillRect(cx - 1.2, cy - winH / 2, 2.4, winH); ctx.fillRect(cx - winW / 2, cy - winH * 0.12, winW, 2.4);
        ctx.fillStyle = ink(PAPER); ctx.fillRect(cx - winW / 2 - 4, cy + winH / 2 + 2, winW + 8, 3.5);   // snow on the sill
      }
      // ground floor: plaster with a shop or door
      ctx.fillStyle = ink(ground); ctx.fillRect(x0, gTop, o.w, st);
      over(ctx, () => { ctx.fillStyle = ink([0.06, 0.08, 0]); for (let y = gTop + 12; y < o.street; y += 12) ctx.fillRect(x0, y, o.w, 1); });
      if (dusk > 0) over(ctx, () => { ctx.fillStyle = ink([0.3 * dusk, 0.42 * dusk, 0]); ctx.fillRect(x0, gTop, o.w, st); });
      const sx = x0 + o.w * 0.12, sw = o.w * 0.5, sy = gTop + 16, sh = st - 22;
      if (o.shop) {
        ctx.fillStyle = ink(NAVY); ctx.fillRect(sx - 3, sy - 3, sw + 6, sh + 3);
        ctx.fillStyle = ink(o.shop === 'cafe' || dusk > 0.3 ? LIT : GLASS); ctx.fillRect(sx, sy, sw, sh);
        if (o.shop === 'cafe' || dusk > 0.3) over(ctx, () => { ctx.fillStyle = rgrad(ctx, sx + sw / 2, sy + sh * 0.4, 2, sw * 0.7, [[0, [0.35, 0, 0]], [1, [0, 0, 0]]]); ctx.fillRect(sx, sy, sw, sh); });
        // tiny tables and a pendant lamp silhouette inside
        if (o.shop === 'cafe') { ctx.fillStyle = ink([0.6, 0.5, 0.2]); ctx.fillRect(sx + sw * 0.15, sy + sh * 0.68, sw * 0.3, 2.5); ctx.fillRect(sx + sw * 0.58, sy + sh * 0.68, sw * 0.3, 2.5);
          line(ctx, [[sx + sw * 0.5, sy], [sx + sw * 0.5, sy + sh * 0.22]], 1, NAVY); ellipse(ctx, sx + sw * 0.5, sy + sh * 0.25, 6, 3.5, PINK); }
        ctx.fillStyle = ink(NAVY); ctx.fillRect(sx + sw / 2 - 1, sy, 2, sh);
        if (o.awning) { const ay = gTop + 8; poly(ctx, [[sx - 8, ay], [sx + sw + 8, ay], [sx + sw + 14, ay + 18], [sx - 14, ay + 18]], o.awning);
          ctx.fillStyle = ink(PAPER); for (let i = 0; i < 6; i += 2) { const ux = lerp(sx - 8, sx + sw + 8, i / 6) + (sw + 16) / 12; ctx.fillRect(ux - 4, ay + 2, 8, 16); } }
      }
      // front door with a fanlight
      const dx = x0 + o.w * 0.72, dw = o.w * 0.17, dy = gTop + 14;
      ctx.fillStyle = ink(trim); ctx.fillRect(dx - 3, dy - 3, dw + 6, o.street - dy + 3);
      ctx.fillStyle = ink(o.shop === 'door' ? RUST : SEA); ctx.fillRect(dx, dy + 12, dw, o.street - dy - 12);
      ctx.fillStyle = ink(dusk > 0.3 ? LIT : GLASS); ctx.fillRect(dx, dy, dw, 9);
      ellipse(ctx, dx + dw * 0.78, dy + 40, 1.6, 1.6, YELLOW);
      if (puff) puff(t, wind);
    },
  };
}

/** A street lamp on a pole: navy post, lantern with warm glass; glow grows with dusk. */
export function lamp(ctx: CanvasRenderingContext2D, x: number, foot: number, h: number) {
  const sw = pendulum(6, 1.2);
  return (t: number, dt: number, dusk = 0) => {
    const top = foot - h;
    line(ctx, [[x, foot], [x, top + 18]], 4, NAVY); ctx.fillStyle = ink(NAVY); ctx.fillRect(x - 6, foot - 14, 12, 14);
    line(ctx, [[x, top + 20], [x + 20, top + 14]], 2.4, NAVY, false);
    const a = sw.step(Math.sin(t * 1.1) * 0.4, dt), lx = x + 20 + a * 2, ly = top + 18;
    if (dusk > 0) over(ctx, () => { ctx.fillStyle = rgrad(ctx, lx, ly + 14, 2, 70, [[0, [0.25 * dusk, 0, 0.75 * dusk]], [1, [0, 0, 0]]]); ctx.beginPath(); ctx.arc(lx, ly + 14, 70, 0, Math.PI * 2); ctx.fill(); });
    poly(ctx, [[lx - 8, ly + 4], [lx + 8, ly + 4], [lx + 6, ly + 24], [lx - 6, ly + 24]], dusk > 0 ? LIT : [0.05, 0.1, 0.55]);
    poly(ctx, [[lx - 11, ly + 4], [lx + 11, ly + 4], [lx, ly - 6]], NAVY); ctx.fillStyle = ink(NAVY); ctx.fillRect(lx - 9, ly + 23, 18, 3);
    ctx.fillStyle = ink(PAPER); ctx.beginPath(); ctx.ellipse(lx, ly - 4, 7, 2.5, 0, Math.PI, 0); ctx.fill();
  };
}

/** Cobbled street seen from a little above: rows grow toward us, snow in the joints, warm light washed over. */
export function cobbles(ctx: CanvasRenderingContext2D, rnd: Rnd, y0: number, y1: number, warm: Mix = [0.14, 0, 0.18]) {
  const rows: { y: number; h: number; stones: { x: number; w: number; m: Mix }[] }[] = [];
  let y = y0 + 12, h = 7;
  const tones: Mix[] = [[0.3, 0, 0.42], [0.42, 0, 0.3], [0, 0.34, 0.08], [0.08, 0.42, 0], [0.22, 0, 0.5]];
  while (y < y1 + 20) {
    const stones = []; let x = -80 + rnd(0, h * 2);
    while (x < 640) { const w = h * rnd(1.4, 2.1); stones.push({ x, w, m: tones[Math.floor(rnd(0, tones.length))] }); x += w + h * 0.28; }
    rows.push({ y, h, stones }); y += h * 1.3; h *= 1.17;
  }
  return (dusk = 0) => {
    ctx.fillStyle = ink([0, 0.05, 0.02]); ctx.fillRect(-100, y0, 760, y1 - y0 + 60);
    // kerb
    ctx.fillStyle = ink([0.28, 0.34, 0.05]); ctx.fillRect(-100, y0, 760, 4); ctx.fillStyle = ink(PAPER); ctx.fillRect(-100, y0 + 4, 760, 6);
    rows.forEach((r) => r.stones.forEach((s) => { ctx.fillStyle = ink(s.m); ctx.beginPath(); ctx.roundRect(s.x, r.y, s.w, r.h, r.h * 0.4); ctx.fill(); }));
    over(ctx, () => { ctx.fillStyle = vgrad(ctx, y0, y1, [[0, warm], [1, [0, 0, 0]]]); ctx.fillRect(-100, y0, 760, y1 - y0 + 60); });
    if (dusk > 0) over(ctx, () => { ctx.fillStyle = ink([0.25 * dusk, 0.35 * dusk, 0]); ctx.fillRect(-100, y0, 760, y1 - y0 + 60); });
  };
}

// ------------------------------------------------------------------ people in winter clothes
export interface WinterLook { coat: Mix; trousers?: Mix; hat?: Mix | null; pom?: Mix; scarf?: Mix; mitten?: Mix; hair?: Mix; hairStyle?: Look['hairStyle'] }
/** Overdraw long sleeves, mittens, a knitted hat with a pompom and a scarf on a figure drawn by person(). */
export function winterize(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, dir: 1 | -1, p: Pose, L: WinterLook, scarfTail: number) {
  const S = (q: P) => toScene(x, y, s, dir, q);
  p.arms.forEach((a, i) => {
    const sh = S(a[0]), el = S(a[1]), hd = S(a[2]);
    const wr: P = [lerp(el[0], hd[0], 0.82), lerp(el[1], hd[1], 0.82)];
    if (i === 1) limb(ctx, [sh, el, wr], 4.4 * s, L.coat, 3.8 * s);
    ellipse(ctx, hd[0], hd[1], 2.5 * s, 2.6 * s, L.mitten ?? L.scarf ?? PINK);
  });
  if (L.scarf) {
    const n0 = S([p.chest[0] + 0.5, p.chest[1] - 1.5]), n1 = S([p.chest[0] + 1.5, p.chest[1] - 0.2]);
    line(ctx, [n0, n1], 4.2 * s, L.scarf);
    const tail: P = S([p.chest[0] - 2 - scarfTail * 0.6, p.chest[1] + 9]);
    line(ctx, [S([p.chest[0] - 1, p.chest[1]]), [lerp(n0[0], tail[0], 0.5) - dir * scarfTail * s * 0.5, lerp(n0[1], tail[1], 0.5)], tail], 3 * s, L.scarf, true);
  }
  if (L.hat) {
    const h = S([p.head[0] - 0.6, p.head[1] - 2.8]);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.scale(dir * s, s);
    ctx.beginPath(); ctx.ellipse(0, 0, 6.6, 5.6, -0.15, Math.PI * 0.95, Math.PI * 2.05); ctx.closePath(); ctx.fillStyle = ink(L.hat); ctx.fill();
    ctx.fillStyle = ink(PAPER); ctx.fillRect(-6.4, -0.4, 12.6, 2.2);
    ellipse(ctx, -1.6, -6.6, 2.6, 2.4, L.pom ?? PAPER);
    ctx.restore();
  }
}

/** A walker on lib/gait: arms swing on springs, scarf tail trails, steady speed along x. */
export function walker(ctx: CanvasRenderingContext2D, o: { x: number; y: number; s: number; dir: 1 | -1; phase?: number; period?: number; look: WinterLook; carry?: 'bag' | null }) {
  const g = gait({ kind: 'walk', period: o.period ?? 1.2, stride: 20 });
  let ph = o.phase ?? 0, x = o.x;
  const armSw = spring(26, 5), scarf = spring(14, 3);
  return {
    get x() { return x; },
    draw(t: number, dt: number) {
      ph += dt / g.period; x += o.dir * g.speed * o.s * dt;
      const p = g.pose(ph), hip = p.hip;
      const chest: P = [hip[0] + 1.5, hip[1] - 25], head: P = [hip[0] + 3, hip[1] - 38.5];
      const sw = armSw.step(Math.sin(ph * Math.PI * 2) * 20, dt) * Math.PI / 180;
      const sh: P = [chest[0] - 0.5, chest[1] + 1.5];
      const arm = (a: number): P[] => { const e: P = [sh[0] + 13 * Math.sin(a), sh[1] + 13 * Math.cos(a)]; return [sh, e, [e[0] + 12 * Math.sin(a * 1.25 + 0.25), e[1] + 12 * Math.cos(a * 1.25 + 0.25)]]; };
      const pose: Pose = { hip, chest, head, legs: [[hip, p.feet[1].knee, p.feet[1].ankle], [hip, p.feet[0].knee, p.feet[0].ankle]], arms: [arm(sw), arm(-sw)], feet: [p.feet[1].pitch, p.feet[0].pitch] };
      const L = o.look;
      person(ctx, x, o.y, o.s, o.dir, pose, { top: L.coat, bottom: L.trousers ?? NAVY, hair: L.hair ?? NAVY, hairStyle: L.hairStyle ?? 'short', shoe: NAVY });
      winterize(ctx, x, o.y, o.s, o.dir, pose, L, scarf.step(4 + Math.sin(ph * Math.PI * 4) * 1.5, dt));
      if (o.carry === 'bag') { const hd = toScene(x, o.y, o.s, o.dir, pose.arms[1][2]); ctx.fillStyle = ink(BUTTER); ctx.fillRect(hd[0] - 5 * o.s, hd[1] + 1 * o.s, 10 * o.s, 11 * o.s); line(ctx, [[hd[0] - 3 * o.s, hd[1] + 1.5 * o.s], [hd[0], hd[1] - 1 * o.s], [hd[0] + 3 * o.s, hd[1] + 1.5 * o.s]], 0.9 * o.s, NAVY, true); }
    },
  };
}

// ------------------------------------------------------------------ fika things
/**
 * A cinnamon bun (kanelbulle) seen at 3/4: a low dome of rolled dough, the cinnamon spiral on top and dough layers
 * showing round the side, a sticky shine and pearl sugar. Call with the centre of the top; r = radius; tilt = view flatness.
 */
export function cinnamonBun(ctx: CanvasRenderingContext2D, rnd: Rnd, r: number, tilt = 0.5, turns = 3.2) {
  const sugar = Array.from({ length: Math.round(r * 0.32) }, () => { const a = rnd(0, Math.PI * 2), d = Math.sqrt(rnd(0.0, 0.85)) * r; return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: rnd(1.4, 2.6) * (r / 60), rot: rnd(0, 3) }; });
  const H = r * 0.25;
  const lobes = Array.from({ length: 11 }, (_, i) => ({ a: (i / 11) * Math.PI * 2, k: rnd(0.93, 1.05) }));
  const rim: P[] = lobes.map((l) => [Math.cos(l.a) * r * l.k, Math.sin(l.a) * r * l.k * tilt]);
  const spiral = (k0: number, k1: number, off: number) => { const pts: P[] = []; for (let i = 0; i <= 160; i++) { const u = k0 + (k1 - k0) * (i / 160), a = u * turns * Math.PI * 2 + off, d = r * 0.95 * u; pts.push([Math.cos(a) * d, Math.sin(a) * d * tilt]); } return pts; };
  return (cx: number, cy: number, s = 1) => {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    over(ctx, () => ellipse(ctx, r * 0.12, H + r * tilt * 0.25, r * 1.1, r * tilt * 0.85, [0.12, 0.3, 0]));
    // side wall: dough layers as bands that wrap round
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, H, r, r * tilt, 0, 0, Math.PI); ctx.lineTo(-r, 0); ctx.ellipse(0, 0, r, r * tilt, 0, Math.PI, 0, true); ctx.closePath();
    ctx.fillStyle = ink(BUN); ctx.fill(); ctx.clip();
    const bands = 3;
    for (let i = 0; i < bands; i++) { const y = (H * (i + 0.6)) / bands; ctx.lineWidth = H * 0.13; ctx.strokeStyle = ink(BUN_DARK); ctx.beginPath(); for (let j = 0; j <= 30; j++) { const a = 0.1 + (Math.PI - 0.2) * (j / 30); const x = Math.cos(a) * r, yy = y + Math.sin(a) * r * tilt + Math.sin(a * 9 + i * 2) * H * 0.08; if (j) ctx.lineTo(x, yy); else ctx.moveTo(x, yy); } ctx.stroke(); }
    over(ctx, () => { ctx.fillStyle = vgrad(ctx, 0, H + r * tilt, [[0, [0, 0, 0]], [1, [0.2, 0.3, 0]]]); ctx.fillRect(-r - 4, -r, r * 2 + 8, H + r * 2); });
    over(ctx, () => { ctx.fillStyle = ink([0, 0.22, 0]); ctx.beginPath(); ctx.ellipse(r * 0.5, H * 0.5, r * 0.5, r * tilt + H, 0, -Math.PI / 2, Math.PI / 2); ctx.fill(); });
    ctx.restore();
    // top: golden dough, a dark cinnamon spiral beside a lighter dough spiral
    ctx.beginPath(); curve(ctx, rim, true, 1); ctx.fillStyle = ink(BUN); ctx.fill();
    over(ctx, () => { ctx.fillStyle = rgrad(ctx, -r * 0.3, -r * tilt * 0.3, 2, r * 1.1, [[0, [0, 0, 0]], [1, [0.12, 0.14, 0]]]); ctx.beginPath(); curve(ctx, rim, true, 1); ctx.fill(); });
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); spiral(0.03, 1, 0).forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.lineWidth = r * 0.13; ctx.strokeStyle = ink(BUN_DARK); ctx.stroke();
    ctx.beginPath(); spiral(0.03, 0.97, Math.PI * 0.95).forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.lineWidth = r * 0.05; ctx.strokeStyle = ink([0.2, 0, 0.75]); ctx.stroke();
    // glaze shine
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = ink(PAPER);
    ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * tilt * 0.42, r * 0.3, r * tilt * 0.1, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // pearl sugar: chunky white nibs with a little shadow
    sugar.forEach((g) => { ellipse(ctx, g.x + g.s * 0.6, g.y * tilt + g.s * 0.6, g.s * 1.2, g.s * 0.9, BUN_DARK, g.rot); ellipse(ctx, g.x, g.y * tilt, g.s * 1.2, g.s * 0.95, PAPER, g.rot); });
    ctx.restore();
  };
}

/** A cup of coffee on a saucer (3/4 view), with an optional steam plume. Returns the rim centre for steam. */
export function coffeeCup(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, cup: Mix = PAPER, band: Mix = [0, 0.85, 0]) {
  const tilt = 0.38, h = r * 1.05;
  ellipse(ctx, cx + 2, cy + h + 5, r * 1.75, r * 1.75 * tilt, [0.2, 0.25, 0.05]);
  ellipse(ctx, cx, cy + h + 2, r * 1.7, r * 1.7 * tilt, cup);
  ctx.lineWidth = 1.4; ctx.strokeStyle = ink(band); ctx.beginPath(); ctx.ellipse(cx, cy + h + 2, r * 1.45, r * 1.45 * tilt, 0, 0, Math.PI * 2); ctx.stroke();
  // handle
  ctx.lineWidth = r * 0.2; ctx.strokeStyle = ink(cup === PAPER ? [0.08, 0.1, 0.04] : cup); ctx.beginPath(); ctx.ellipse(cx + r * 1.05, cy + h * 0.45, r * 0.32, r * 0.34, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  // body
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx - r * 0.78, cy + h); ctx.ellipse(cx, cy + h, r * 0.78, r * 0.78 * tilt, 0, Math.PI, 0, true); ctx.lineTo(cx + r, cy); ctx.closePath();
  ctx.fillStyle = ink(cup); ctx.fill();
  over(ctx, () => { ctx.fillStyle = ink([0.05, 0.14, 0]); ctx.beginPath(); ctx.moveTo(cx + r * 0.35, cy); ctx.lineTo(cx + r, cy); ctx.lineTo(cx + r * 0.78, cy + h); ctx.lineTo(cx + r * 0.25, cy + h); ctx.closePath(); ctx.fill(); });
  ctx.fillStyle = ink(band); ctx.fillRect(cx - r * 0.93, cy + h * 0.3, r * 1.86, h * 0.12);
  // rim and coffee
  ellipse(ctx, cx, cy, r, r * tilt, cup === PAPER ? [0.04, 0.08, 0.02] : cup);
  ellipse(ctx, cx, cy + 1, r * 0.86, r * 0.86 * tilt, COFFEE);
  ellipse(ctx, cx - r * 0.1, cy + 0.5, r * 0.5, r * 0.5 * tilt * 0.8, [0.45, 0.25, 0.8]);
  return [cx, cy] as P;
}

/** Steam rising in soft curls: translucent knock-back toward paper, drifting with time. */
export function steam(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, w = 1, strands = 3) {
  return (t: number) => {
    ctx.save(); ctx.lineCap = 'round';
    for (let k = 0; k < strands; k++) {
      const ph = k * 2.1;
      for (let i = 0; i < 18; i++) {
        const u0 = i / 18, u1 = (i + 1) / 18;
        const px = (u: number) => x + (k - (strands - 1) / 2) * 8 * w + Math.sin(u * 3.6 - t * 1.6 + ph) * (2 + u * 14) * w + u * u * 14 * w;
        ctx.globalAlpha = 0.4 * Math.sin(Math.PI * u0) * (1 - u0 * 0.45);
        ctx.strokeStyle = ink(PAPER); ctx.lineWidth = (6 + u0 * 14) * w;
        ctx.beginPath(); ctx.moveTo(px(u0), y - u0 * h); ctx.lineTo(px(u1), y - u1 * h); ctx.stroke();
      }
    }
    ctx.restore();
  };
}

export { clamp, lerp, minJerk };
