// _props.ts — paper scenery: sky bands, sun, clouds, karst cliffs, sea strips, palms, foliage, a long-tail boat.
// Static props draw into a sheet (rig().sheet, baked). Props that sway (palms, leaves) build their own baked sheets
// per rigid part and return a function you call every frame with (t, dt, wind, show): physics runs every frame, the
// transforms only change when `show` is true (the stop-motion step).
import { el, f } from '../../lib/ink.ts';
import { pendulum, spring } from '../../lib/motion.ts';
import { THEME, tone, darker, lighter, smoothPath, oval, type P } from './common.ts';
import { piece, paperFilter, baked, type PaperOpts } from './_paper.ts';

type D = SVGDefsElement;

/** Rounded segment a→b with end radii ra, rb (limbs, trunks, oars). Consistent winding so pieces union cleanly. */
export function capsule(a: P, b: P, ra: number, rb: number): string {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  return `M${f(a[0] + nx * ra)} ${f(a[1] + ny * ra)} L${f(b[0] + nx * rb)} ${f(b[1] + ny * rb)} A${f(rb)} ${f(rb)} 0 0 1 ${f(b[0] - nx * rb)} ${f(b[1] - ny * rb)} L${f(a[0] - nx * ra)} ${f(a[1] - ny * ra)} A${f(ra)} ${f(ra)} 0 0 1 ${f(a[0] + nx * ra)} ${f(a[1] + ny * ra)}Z`;
}

/** A gently wavy horizontal edge from x0 to x1 at y, closed down to yb. Torn layers turn it into a torn strip. */
export function strip(y: number, yb: number, amp: number, wl: number, ph: number, x0 = -120, x1 = 660): string {
  const pts: P[] = [];
  for (let x = x0; x <= x1; x += wl / 4) pts.push([x, y + amp * Math.sin((x / wl) * Math.PI * 2 + ph) + amp * 0.4 * Math.sin((x / wl) * 5.1 + ph * 1.7)]);
  return smoothPath(pts, false) + ` L${x1} ${yb} L${x0} ${yb}Z`;
}

/** Cumulus cloud: a cream sheet of lobes on a flat base over a warm underside sheet. Centre-bottom at (cx, cy). */
export function cloud(parent: Element, defs: D, cx: number, cy: number, w: number, under: string) {
  const g = el('g', {}, parent);
  const lobes: P[] = [[-0.5, 0], [-0.44, -0.11], [-0.33, -0.2], [-0.2, -0.19], [-0.1, -0.33], [0.06, -0.38], [0.2, -0.27], [0.31, -0.28], [0.42, -0.15], [0.5, 0], [0.2, 0.012], [-0.2, 0.012]];
  const sh = (dy: number, k: number) => smoothPath(lobes.map(([x, y]): P => [cx + x * w * k, cy + dy + y * w * k]));
  piece(g, defs, under, 0, sh(w * 0.05, 0.94));
  piece(g, defs, THEME.sun, 1.2, sh(0, 1));
  piece(g, defs, lighter(THEME.sun, 0.6), 0, smoothPath([[-0.12, -0.3], [0.04, -0.35], [0.16, -0.28], [0.02, -0.27]].map(([x, y]): P => [cx + x * w, cy + y * w])));
  return g;
}

/** Sun disc with halo rings, each ring its own sheet. */
export function sun(parent: Element, defs: D, cx: number, cy: number, r: number, sky: string) {
  [2.3, 1.75, 1.35].forEach((k, i) => piece(parent, defs, tone(sky, THEME.sun, 0.25 + i * 0.22), 1.2, oval(cx, cy, r * k, r * k)));
  piece(parent, defs, THEME.sun, 1.6, oval(cx, cy, r, r));
}

/** Limestone karst: an outline, vertical strata streaks cut from lighter/darker stock, and jungle on the crown and ledges. */
export function karst(parent: Element, defs: D, id: string, o: { pts: P[]; lit: 'left' | 'right'; tops: P[]; ledges?: P[]; rnd: () => number; base?: string }) {
  const g = el('g', {}, parent);
  const base = o.base ?? THEME.rock;
  const xs = o.pts.map((p) => p[0]), ys = o.pts.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  // three stacked sheets: a dusky back silhouette, the rock face cut a little smaller, then the lit face
  const cxm = (minX + maxX) / 2, litDir = o.lit === 'left' ? -1 : 1;
  const inset = o.pts.map(([x, y]): P => [x + (cxm - x) * 0.05 - litDir * 3, y + 7 + (y - minY) * 0.0]);
  piece(g, defs, tone(darker(base, 0.3), THEME.far, 0.45), 0, smoothPath(o.pts));
  const outline = smoothPath(inset);
  piece(g, defs, base, 2.4, outline);
  const clip = el('clipPath', { id }, defs);
  el('path', { d: outline }, clip);
  const cg = el('g', { 'clip-path': `url(#${id})` }, g);
  // shaded side: one big sheet on the side away from the sun
  const mid = (minX + maxX) / 2;
  const shadeD = o.lit === 'left'
    ? smoothPath([[mid + (maxX - mid) * 0.1, minY - 20], [maxX + 30, minY - 20], [maxX + 30, maxY + 20], [mid + (maxX - mid) * 0.3, maxY + 20], [mid + 6, (minY + maxY) * 0.6], [mid - 4, minY + (maxY - minY) * 0.3]])
    : smoothPath([[minX - 30, minY - 20], [mid - (mid - minX) * 0.1, minY - 20], [mid + 4, minY + (maxY - minY) * 0.3], [mid - 6, (minY + maxY) * 0.6], [mid - (mid - minX) * 0.3, maxY + 20], [minX - 30, maxY + 20]]);
  piece(cg, defs, tone(darker(base, 0.2), THEME.far, 0.4), 1.4, shadeD);
  // lit face: a lighter sheet hugging the sunny edge, cut with a wavy inner edge
  { const pts: P[] = [];
    const edge = o.pts.filter(([x]) => (litDir < 0 ? x < cxm + 10 : x > cxm - 10)).sort((a, b) => a[1] - b[1]);
    edge.forEach(([x, y]) => pts.push([x - litDir * 30, y]));
    edge.slice().reverse().forEach(([x, y], i) => pts.push([x + litDir * (34 + Math.sin(i * 1.9) * 12), y]));
    if (pts.length > 4) piece(cg, defs, lighter(base, 0.2), 1.8, smoothPath(pts)); }
  // streaks: long thin drips, alternating lighter and darker stock
  for (let i = 0; i < 16; i++) {
    const x = minX + o.rnd() * (maxX - minX), y0 = minY + o.rnd() * (maxY - minY) * 0.5, len = 60 + o.rnd() * 220, w = 3 + o.rnd() * 7;
    const dark = o.rnd() < 0.55;
    const pts: P[] = [[x - w / 2, y0], [x + w / 2, y0 + 4], [x + w * 0.3, y0 + len * 0.6], [x + 0.6, y0 + len], [x - w * 0.35, y0 + len * 0.55]];
    piece(cg, defs, dark ? darker(base, 0.12 + o.rnd() * 0.12) : lighter(base, 0.25 + o.rnd() * 0.2), 0.7, smoothPath(pts));
  }
  // crevices and ledges
  for (let i = 0; i < 6; i++) {
    const x = minX + 20 + o.rnd() * (maxX - minX - 40), y0 = minY + 40 + o.rnd() * (maxY - minY) * 0.6, len = 40 + o.rnd() * 120;
    piece(cg, defs, darker(base, 0.42), 0, `M${f(x)} ${f(y0)} Q${f(x - 3)} ${f(y0 + len * 0.5)} ${f(x + 1)} ${f(y0 + len)} Q${f(x + 2.4)} ${f(y0 + len * 0.5)} ${f(x + 1.6)} ${f(y0)}Z`);
  }
  for (let i = 0; i < 5; i++) {
    const x = minX + o.rnd() * (maxX - minX), y = minY + 60 + o.rnd() * (maxY - minY - 120), len = 22 + o.rnd() * 40;
    piece(cg, defs, lighter(base, 0.3), 1.6, `M${f(x - len / 2)} ${f(y)} Q${f(x)} ${f(y - 3)} ${f(x + len / 2)} ${f(y + 1)} L${f(x + len / 2 - 3)} ${f(y + 5)} Q${f(x)} ${f(y + 3)} ${f(x - len / 2 + 2)} ${f(y + 5)}Z`);
  }
  // overhang band near the waterline (karsts are undercut by the sea)
  piece(cg, defs, tone(darker(base, 0.45), THEME.far, 0.3), 1.4, smoothPath([[minX - 20, maxY - 30], [minX + (maxX - minX) * 0.25, maxY - 22], [mid, maxY - 30], [minX + (maxX - minX) * 0.75, maxY - 20], [maxX + 20, maxY - 32], [maxX + 20, maxY + 20], [minX - 20, maxY + 20]]));
  // jungle clumps: dark back row then lit front row
  const clump = (cx: number, cy: number, r: number, c: string, sh: number) => {
    let d = '';
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 + o.rnd(); d += oval(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.35, r * (0.45 + o.rnd() * 0.2), r * (0.4 + o.rnd() * 0.15)); }
    piece(g, defs, c, sh, d);
  };
  const leafD = darker(THEME.leaf, 0.25), leafL = lighter(THEME.leaf, 0.12);
  o.tops.forEach(([x, y], i) => clump(x, y - 3, 15 + (i % 3) * 4, leafD, 0));
  o.tops.forEach(([x, y], i) => clump(x + 4, y + 2, 12 + (i % 2) * 4, i % 2 ? THEME.leaf : leafL, 1.4));
  (o.ledges ?? []).forEach(([x, y], i) => { clump(x, y, 9 + (i % 2) * 3, leafD, 0.8); clump(x + 3, y + 3, 6 + (i % 2) * 2, THEME.leaf, 1); });
  // vines hanging from the crown and ledges
  [...o.tops, ...(o.ledges ?? [])].forEach(([x, y], i) => {
    if (i % 2) return;
    const len = 26 + o.rnd() * 60, sway = (o.rnd() - 0.5) * 8;
    piece(g, defs, i % 4 ? darker(THEME.leaf, 0.1) : leafD, 0.8, `M${f(x - 2)} ${f(y + 4)} Q${f(x + sway)} ${f(y + len * 0.6)} ${f(x + sway * 0.6)} ${f(y + len)} Q${f(x + sway + 2)} ${f(y + len * 0.6)} ${f(x + 2)} ${f(y + 4)}Z`);
  });
  return g;
}

/** Coconut palm: stacked trunk rings and fronds cut with leaflets; each frond swings on its own pendulum. */
export function palm(parent: Element, defs: D, o: { base: P; top: P; bend: number; width: number; len: number; fronds: number; seed: number }, look: PaperOpts = {}) {
  const sheet = (k: number) => baked(el('g', { filter: paperFilter(defs, { ...look, seed: (look.seed ?? 0) + k }) }, parent));
  const g = sheet(0);
  const [bx, by] = o.base, [tx, ty] = o.top;
  const mx = (bx + tx) / 2, my = (by + ty) / 2, dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy);
  const cx = mx + (-dy / l) * o.bend, cy = my + (dx / l) * o.bend;
  const at = (t: number): P => [(1 - t) ** 2 * bx + 2 * (1 - t) * t * cx + t * t * tx, (1 - t) ** 2 * by + 2 * (1 - t) * t * cy + t * t * ty];
  const N = 13, wood = THEME.wood;
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = Math.min(1, (i + 1.25) / N), a = at(t0), b = at(t1);
    const w0 = o.width * (1 - t0 * 0.45), w1 = o.width * (1 - t1 * 0.45);
    const ex = b[0] - a[0], ey = b[1] - a[1], el2 = Math.hypot(ex, ey), nx = -ey / el2, ny = ex / el2;
    const dip = 3.2;
    const pts: P[] = [
      [a[0] + nx * w0 / 2, a[1] + ny * w0 / 2], [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2],
      [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2], [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2],
      [a[0] - (ex / el2) * dip, a[1] - (ey / el2) * dip],
    ];
    piece(g, defs, i % 2 ? wood : darker(wood, 0.14), 0.9, 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z');
  }
  // coconuts (own sheet, drawn over the fronds' roots)
  const nuts = el('g', {}, g);
  [[-5, 6], [4, 8], [0, 12]].forEach(([x, y]) => piece(nuts, defs, darker(THEME.leaf, 0.35), 1, oval(tx + x, ty + y, 5.5, 5.5)));
  // fronds
  const fronds: { g: SVGGElement; base: number; p: ReturnType<typeof pendulum>; k: number; ph: number }[] = [];
  const leafDark = darker(THEME.leaf, 0.28);
  for (let i = 0; i < o.fronds; i++) {
    const u = i / (o.fronds - 1);
    const ang = -168 + u * 156 + Math.sin(i * 7.1 + o.seed) * 8; // degrees, 0 = pointing right
    const len = o.len * (0.78 + 0.22 * Math.sin(u * Math.PI)) * (0.92 + 0.12 * Math.sin(i * 3.3 + o.seed));
    const droop = len * (0.32 + 0.22 * Math.abs(Math.cos((ang * Math.PI) / 180)));
    const fs = sheet(i + 1), fg = el('g', { transform: `translate(${f(tx)} ${f(ty)}) rotate(${f(ang)})` }, fs);
    const frondPath = (L: number, dr: number, lf: number) => {
      const rib = (s: number): P => [L * s, dr * s * s];
      const K = 11; let d = '';
      for (let j = 1; j <= K; j++) {
        const s = 0.08 + (0.9 * j) / K, B = rib(s), B2 = rib(s + 0.05);
        const tx2 = B2[0] - B[0], ty2 = B2[1] - B[1], tl = Math.hypot(tx2, ty2) || 1, Tx = tx2 / tl, Ty = ty2 / tl;
        const ll = lf * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.05)), 0.7) * (1 - s * 0.25);
        for (const side of [-1, 1]) {
          const nx2 = -Ty * side, ny2 = Tx * side;
          const tip: P = [B[0] + Tx * ll * 0.55 + nx2 * ll * 0.55, B[1] + Ty * ll * 0.55 + ny2 * ll * 0.55 + ll * 0.62];
          const bw = (L / K) * 0.62;
          const b1: P = [B[0] - Tx * bw, B[1] - Ty * bw], b2: P = [B[0] + Tx * bw, B[1] + Ty * bw];
          const c: P = [(B[0] + tip[0]) / 2 + nx2 * ll * 0.12, (B[1] + tip[1]) / 2 + ny2 * ll * 0.12 - ll * 0.05];
          d += `M${f(b1[0])} ${f(b1[1])} Q${f(c[0])} ${f(c[1])} ${f(tip[0])} ${f(tip[1])} Q${f(c[0] + Tx * 2)} ${f(c[1] + Ty * 2)} ${f(b2[0])} ${f(b2[1])}Z`;
        }
      }
      // the rib itself
      const r0 = rib(0), r1 = rib(0.5), r2 = rib(1);
      d += `M${f(r0[0])} ${f(r0[1] - 1.6)} Q${f(r1[0])} ${f(r1[1] - 2.2)} ${f(r2[0])} ${f(r2[1])} Q${f(r1[0])} ${f(r1[1] + 1.2)} ${f(r0[0])} ${f(r0[1] + 1.6)}Z`;
      return d;
    };
    const under = piece(fg, defs, leafDark, 0, frondPath(len * 0.96, droop * 1.15, len * 0.34));
    under.g.setAttribute('transform', 'rotate(5)');
    piece(fg, defs, i % 3 === 1 ? lighter(THEME.leaf, 0.1) : THEME.leaf, 1.3, frondPath(len, droop, len * 0.32));
    fronds.push({ g: fs, base: ang, p: pendulum(9 + (i % 3) * 3, 1.6), k: 0.6 + 0.4 * Math.abs(Math.sin((ang * Math.PI) / 180)), ph: i * 1.3 });
  }
  const nutSheet = sheet(99); nutSheet.appendChild(nuts);
  return (t: number, dt: number, wind: number, show: boolean) => {
    for (const fr of fronds) {
      const gust = wind * (1 + 0.25 * Math.sin(t * 1.7 + fr.ph));
      fr.p.step(gust * 2.2 * fr.k, dt);
      if (show) fr.g.setAttribute('transform', `rotate(${f((fr.p.a * 180) / Math.PI * 4)} ${f(tx)} ${f(ty)})`);
    }
  };
}

/** Big tropical leaf (monstera-ish) for foreground framing, hinged at its stem base; returns a swing function. */
export function bigLeaf(parent: Element, defs: D, o: { at: P; ang: number; len: number; c: string; cuts?: boolean }, look: PaperOpts = {}) {
  const sh = baked(el('g', { filter: paperFilter(defs, look) }, parent), 1.6);
  const g = el('g', { transform: `translate(${f(o.at[0])} ${f(o.at[1])}) rotate(${f(o.ang)})` }, sh);
  const L = o.len, Wd = L * 0.42;
  const pts: P[] = [[0, 0], [L * 0.25, -Wd * 0.7], [L * 0.62, -Wd * 0.75], [L, -Wd * 0.1], [L * 0.62, Wd * 0.62], [L * 0.25, Wd * 0.6]];
  let d = smoothPath(pts);
  if (o.cuts) {
    // slits from the edge toward the midrib, cut out with even-odd
    for (let k = 0; k < 6; k++) {
      const s = 0.22 + k * 0.12, side = k % 2 ? 1 : -1, x = L * s, yEdge = side * Wd * 0.62 * Math.sin(Math.PI * Math.min(1, s * 1.1)), yIn = side * Wd * 0.12;
      d += ` M${f(x - 3)} ${f(yEdge * 1.1)} L${f(x + 3)} ${f(yEdge * 1.1)} L${f(x + 1.2)} ${f(yIn)} L${f(x - 1.5)} ${f(yIn)}Z`;
    }
  }
  const p = piece(g, defs, o.c, 1.6, d);
  p.p.setAttribute('fill-rule', 'evenodd');
  piece(g, defs, darker(o.c, 0.25), 0, `M2 0 Q${f(L * 0.5)} ${f(-3)} ${f(L * 0.96)} ${f(-Wd * 0.1)} L${f(L * 0.96)} ${f(-Wd * 0.1 + 1.6)} Q${f(L * 0.5)} -0.6 2 1.8Z`);
  const pd = pendulum(7, 1.4);
  return (t: number, dt: number, wind: number, show: boolean) => {
    pd.step(wind * 1.2 + Math.sin(t * 1.1 + o.at[0]) * 0.5, dt);
    if (show) sh.setAttribute('transform', `rotate(${f((pd.a * 180) / Math.PI * 2.5)} ${f(o.at[0])} ${f(o.at[1])})`);
  };
}

/** Hibiscus flower: five coral petals with a pale throat. */
export function hibiscus(parent: Element, defs: D, cx: number, cy: number, r: number, c: string) {
  const g = el('g', {}, parent);
  let d = '';
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 - Math.PI / 2, b = a + 0.62;
    d += `M${f(cx)} ${f(cy)} Q${f(cx + Math.cos(a - 0.3) * r * 1.3)} ${f(cy + Math.sin(a - 0.3) * r * 1.3)} ${f(cx + Math.cos(a + 0.31) * r)} ${f(cy + Math.sin(a + 0.31) * r)} Q${f(cx + Math.cos(b + 0.3) * r * 1.3)} ${f(cy + Math.sin(b + 0.3) * r * 1.3)} ${f(cx)} ${f(cy)}Z`;
  }
  piece(g, defs, c, 1.2, d);
  piece(g, defs, lighter(c, 0.45), 0.6, oval(cx, cy, r * 0.32, r * 0.32));
  piece(g, defs, THEME.accent2, 0.5, capsule([cx, cy], [cx + r * 0.5, cy - r * 0.55], 1.1, 1.6));
  return g;
}

/** A Thai long-tail boat (bow to +x, waterline y = 0, ~170 long) with a boatman at the tiller and two passengers.
 *  The hull and crew go in `parent` (bake it); the prow ribbons go in `ribbonParent` (live, same transform). */
export function longtail(parent: Element, ribbonParent: Element, defs: D) {
  const g = el('g', {}, parent);
  const hull = darker(THEME.wood, 0.25), skinA = THEME.skin, skinB = darker(THEME.skin, 0.25);
  // passengers (behind the gunwale)
  const pax = el('g', {}, g);
  const passenger = (x: number, shirt: string, hat: string | null, hair: string) => {
    piece(pax, defs, shirt, 0.8, `M${x - 7} -12 Q${x - 7} -30 ${x} -31 Q${x + 7} -30 ${x + 7} -12Z`);
    piece(pax, defs, skinA, 0.8, oval(x + 1, -37, 5.2, 5.6));
    if (hat) piece(pax, defs, hat, 0.8, `M${x - 9} -40 Q${x + 1} -44 ${x + 11} -40 Q${x + 1} -38 ${x - 9} -40Z M${x - 4} -40 Q${x - 4} -47 ${x + 1} -47 Q${x + 6} -47 ${x + 6} -40Z`);
    else piece(pax, defs, hair, 0.6, `M${x - 4.5} -36 Q${x - 6} -44 ${x + 1} -43.5 Q${x + 7} -43 ${x + 6} -38 Q${x + 2} -41 ${x - 4.5} -36Z`);
  };
  passenger(-6, '#FBF5EA', THEME.accent2, THEME.ink);
  passenger(18, '#5BB7E0', null, '#6A3B22');
  // the boatman standing at the stern, holding the tiller
  const man = el('g', {}, g);
  piece(man, defs, '#2E3D52', 0.8, capsule([-62, -14], [-60, -36], 3.4, 3.8));
  piece(man, defs, '#2E3D52', 0.8, capsule([-56, -14], [-58, -36], 3.4, 3.8));
  piece(man, defs, THEME.accent, 1, `M-66 -36 Q-67 -56 -59 -58 Q-51 -57 -51 -36Z`);
  const arm = piece(man, defs, skinB, 0.8, capsule([-60, -52], [-74, -40], 2.4, 2.1));
  piece(man, defs, skinB, 0.9, oval(-58, -64, 5.4, 6));
  piece(man, defs, THEME.ink, 0.6, `M-63 -66 Q-58 -73 -52 -66 Q-58 -68 -63 -66Z`);
  piece(man, defs, '#E9D6A8', 1, `M-70 -65 Q-58 -80 -46 -65 Q-58 -67 -70 -65Z`); // conical hat
  // hull: low sheer, stern block, tall up-curving prow
  piece(g, defs, hull, 1.4, 'M-86 -14 L66 -14 Q86 -16 96 -34 Q100 -46 106 -58 Q111 -56 108 -46 Q102 -24 92 -8 Q80 6 56 7 L-74 7 Q-86 4 -88 -6Z');
  piece(g, defs, darker(THEME.water, 0.3), 0.8, 'M-87 -12 L64 -12 Q84 -14 94 -30 L97 -24 Q86 -6 64 -5 L-87 -5Z');
  piece(g, defs, lighter(THEME.wood, 0.25), 0.6, 'M-88 -16 L66 -16 Q85 -18 95 -36 L97 -33 Q87 -13 66 -12.5 L-88 -12.5Z');
  // garland around the prow
  piece(g, defs, THEME.accent2, 0.6, 'M98 -40 Q104 -38 106 -44 L108 -41 Q104 -34 97 -36Z');
  // engine on its pivot, long shaft trailing into the water
  piece(g, defs, '#8C8F94', 1, 'M-102 -40 L-82 -40 L-80 -24 L-100 -24Z');
  piece(g, defs, '#6B6E73', 0.8, 'M-98 -36 L-86 -36 L-86 -30 L-98 -30Z');
  piece(g, defs, '#55585D', 0.6, capsule([-92, -26], [-178, 4], 1.4, 1.2));
  // ribbons tied at the prow
  const ribbons = [THEME.accent, '#E64F8C', THEME.accent2, '#58B7E8'].map((c, i) => ({ p: piece(ribbonParent, defs, c, 0.5), s: spring(30 + i * 4, 4.2), i }));
  return {
    g, man, arm,
    step(t: number, dt: number, speed: number, show: boolean) {
      ribbons.forEach((r) => {
        r.s.step(speed * 0.5 + Math.sin(t * 2.2 + r.i) * 0.4, dt);
        if (!show) return;
        const len = 20 + r.i * 3, ax = 105 - r.i * 0.6, ay = -54 + r.i * 2.2, k = r.s.x;
        const ex = ax - len * (0.35 + 0.55 * Math.min(1, k)), ey = ay + len * (0.9 - 0.6 * Math.min(1, k));
        const mx = (ax + ex) / 2 + Math.sin(t * 7 + r.i) * 1.5, my = (ay + ey) / 2 + 2;
        r.p.d(`M${f(ax)} ${f(ay)} Q${f(mx)} ${f(my - 1.6)} ${f(ex)} ${f(ey)} L${f(ex - 0.8)} ${f(ey + 2.2)} Q${f(mx)} ${f(my + 1.6)} ${f(ax)} ${f(ay + 2)}Z`);
      });
    },
  };
}

