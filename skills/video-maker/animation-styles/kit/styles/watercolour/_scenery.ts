// _scenery.ts — reusable painted scenery for the watercolour style: karst towers, broken-stroke reflections and a
// swaying palm. Each helper paints into layers you create once per scene (so a scene keeps a small number of filters)
// and returns the ink it needs, so the line work stays in one ink layer on top.
import { el, f } from '../../lib/ink.ts';
import { spring } from '../../lib/motion.ts';
import { THEME, tone, smoothPath, oval, lerp, type P } from './common.ts';
import { layer, wash, gradient, blob, sketch, stroke, densify, tick, breeze, type Layer } from './_wash.ts';

type Rnd = (a?: number, b?: number) => number;

/** Top edge of a closed outline as a function of x (the highest outline point near x). */
export function topOf(poly: P[]): (x: number) => number {
  const d = densify(poly, true, 2);
  return (x: number) => { let best = Infinity; for (const [px, py] of d) if (Math.abs(px - x) < 2.2 && py < best) best = py; return best; };
}

export interface KarstLayers { body: Layer; lit: Layer; shade: Layer; notch: Layer; streak: Layer; veg: Layer; vegDark: Layer }
/** The layers every karst in a scene shares (create once, in this order, after the sea). */
export function karstLayers(parent: Element, defs: SVGDefsElement, seed = 30): KarstLayers {
  return {
    body: layer(parent, defs, 'wash', seed + 1, { edge: 1.8 }),
    lit: layer(parent, defs, 'soft', seed + 3),
    shade: layer(parent, defs, 'wash', seed + 5, { edge: 2.4, disp: 4 }),
    notch: layer(parent, defs, 'wash', seed + 7, { edge: 2 }),
    streak: layer(parent, defs, 'dry', seed + 9, { grainAmt: 1.05, disp: 2 }),
    veg: layer(parent, defs, 'soft', seed + 11, { edge: 1.7, blotch: 0.8 }),
    vegDark: layer(parent, defs, 'soft', seed + 13, { edge: 1.9 }),
  };
}

export interface KarstOpts {
  base: number;            // waterline y
  lit: 'left' | 'right';   // which face catches the low sun
  litWidth?: number;       // how far the lit face reaches in from that edge
  ledges?: Array<[number, number, number]>; // [x, y, width] of vegetated ledges
  id: string;
}
/** Paint one limestone tower: warm body, sunlit face, violet shadow curtains with drip edges, rust and grey streaks,
 *  a dark wave-cut notch and lush caps. Returns its ink (contour, striations, stalactite ticks). */
export function karst(K: KarstLayers, defs: SVGDefsElement, poly: P[], o: KarstOpts, rnd: Rnd): string {
  const top = topOf(poly);
  const clip = el('clipPath', { id: o.id + 'c' }, defs);
  el('path', { d: smoothPath(poly, true) }, clip);
  const inside = (l: Layer) => el('g', { 'clip-path': `url(#${o.id}c)` }, l.g);
  const litG = inside(K.lit), shadeG = inside(K.shade), streakG = inside(K.streak);
  const xs = poly.map((p) => p[0]), minX = Math.min(...xs), maxX = Math.max(...xs);
  const span = maxX - minX;
  const yTop = Math.min(...poly.map((p) => p[1]));
  const lit = tone(THEME.rock, THEME.sun, 0.45), body = tone(THEME.rock, THEME.accent2, 0.22), foot = tone(THEME.rock, THEME.shade, 0.55);
  wash(K.body.g, gradient(defs, o.id + 'g', [[0, lit, 0.55], [0.5, body, 0.6], [1, foot, 0.66]], 0, 0, 0, 1), 1, smoothPath(poly, true));

  // the sunlit face: a warm glaze hugging the lit edge
  const lw = o.litWidth ?? 34, edgeX = (y: number) => { // x of the lit edge at height y
    let best = o.lit === 'right' ? -Infinity : Infinity;
    for (const [px, py] of densify(poly, true, 3)) if (Math.abs(py - y) < 3) best = o.lit === 'right' ? Math.max(best, px) : Math.min(best, px);
    return best;
  };
  const litPts: P[] = [], inner: P[] = [];
  for (let y = yTop + 30; y < o.base - 30; y += 22) {
    const ex = edgeX(y); if (!isFinite(ex)) continue;
    const s = o.lit === 'right' ? -1 : 1;
    litPts.push([ex - s * 1, y]); inner.push([ex + s * lw * (0.5 + 0.5 * Math.sin(y * 0.03)) * rnd(0.7, 1.1), y]);
  }
  if (litPts.length > 2) wash(litG, tone(THEME.sun, THEME.accent2, 0.35), 0.55, smoothPath([...litPts, ...inner.reverse()], true));

  // shadow curtains: overlapping vertical bands with ragged drip bottoms, stronger away from the lit face
  const n = Math.max(4, Math.round(span / 20));
  for (let i = 0; i < n; i++) {
    const u0 = i / n + rnd(-0.03, 0.03), u1 = u0 + rnd(0.08, 0.2);
    const shadedU = o.lit === 'right' ? 1 - u0 : u0;
    if (shadedU < 0.25 && rnd() < 0.6) continue;
    const x0 = minX + span * u0, x1 = Math.min(maxX, minX + span * u1);
    const t0 = Math.max(top(x0), top(x1), yTop) + rnd(4, 30);
    const bot = o.base - 14 - Math.pow(rnd(), 1.6) * 200;
    if (bot - t0 < 40) continue;
    const pts: P[] = [[x0, t0]];
    const steps = 2 + Math.round(rnd(0, 2));
    for (let k = 1; k <= steps; k++) pts.push([lerp(x0, x1, k / (steps + 1)), t0 + rnd(-6, 6)]);
    pts.push([x1, t0 + rnd(0, 10)], [x1 + rnd(-2, 2), bot - rnd(10, 60)]);
    pts.push([lerp(x0, x1, rnd(0.3, 0.7)), bot + rnd(-4, 10)]);
    pts.push([x0 + rnd(-2, 2), bot - rnd(10, 70)]);
    wash(shadeG, i % 3 === 0 ? tone(THEME.shade, THEME.accent, 0.18) : THEME.shade, 0.14 + shadedU * 0.26, smoothPath(pts, true, 0.8));
  }
  // the shaded, wet foot of the tower just above the notch
  const fb: P[] = [], ft: P[] = [];
  for (let x = minX - 6; x <= maxX + 6; x += 9) { ft.push([x, o.base - rnd(40, 95)]); fb.push([x, o.base - 8]); }
  wash(shadeG, tone(THEME.shade, THEME.waterDeep, 0.25), 0.34, smoothPath([...ft, ...fb.reverse()], true, 0.6));
  // the wave-cut notch at the waterline
  const notchC = tone(THEME.waterDeep, THEME.ink, 0.4), nb: P[] = [], nt: P[] = [];
  for (let x = minX - 10; x <= maxX + 10; x += 10) { nt.push([x, o.base - 13 - Math.abs(Math.sin(x * 0.045)) * 7 + rnd(-3, 3)]); nb.push([x, o.base + 1 + rnd(-1, 1)]); }
  wash(K.notch.g, notchC, 0.62, smoothPath([...nt, ...nb.reverse()], true, 0.7));
  // streaks: rust and grey dry-brush runs, many starting from ledges and the top
  const rust = tone(THEME.accent2, THEME.accent, 0.25), grey = tone(THEME.rock, THEME.ink, 0.5);
  const count = Math.round(span / 6);
  for (let i = 0; i < count; i++) {
    const x = rnd(minX + 6, maxX - 6), y0 = Math.max(top(x) + rnd(4, 60), yTop + 10), h = rnd(30, 150), w = rnd(1.6, 5.5);
    if (y0 + h > o.base - 8) continue;
    wash(streakG, i % 3 === 0 ? rust : grey, rnd(0.3, 0.62), smoothPath([[x - w / 2, y0], [x + w / 2, y0 + 1], [x + w * 0.35 + rnd(-1.5, 1.5), y0 + h * 0.55], [x + rnd(-1, 1), y0 + h], [x - w * 0.35, y0 + h * 0.45]], true));
  }
  // vegetation: a lush cap along the top contour, bumps of trees breaking the skyline, ledges and creepers
  const clump = (cx: number, cy: number, r0: number, hang = 0, sunny = false) => {
    const r = r0 * rnd(0.8, 1.2);
    wash(K.veg.g, sunny ? tone(THEME.leaf, THEME.sun, 0.35) : THEME.leaf, rnd(0.55, 0.72),
      blob([[cx - r, cy], [cx - r * 0.5, cy - r * 0.85], [cx + r * 0.4, cy - r * 0.8], [cx + r, cy], [cx + r * 0.3, cy + r * 0.6 + hang], [cx - r * 0.6, cy + r * 0.5 + hang * 0.4]], rnd, r * 0.12));
    if (rnd() < 0.65) wash(K.vegDark.g, THEME.leafDark, rnd(0.45, 0.7), oval(cx + rnd(-r * 0.3, r * 0.3), cy + r * 0.25, r * 0.5, r * 0.32));
  };
  for (let x = minX + 4; x < maxX - 2; x += rnd(7, 13)) {
    const ty = top(x); if (!isFinite(ty) || ty > o.base - 120) continue;
    const slope = Math.abs(top(x + 6) - top(x - 6));
    if (slope > 14) { if (rnd() < 0.25) clump(x, ty + 6, 5, 10); continue; }
    clump(x, ty + rnd(4, 12), rnd(9, 15), rnd(0, 8), x > (minX + maxX) / 2 === (o.lit === 'right'));
    if (rnd() < 0.5) clump(x + rnd(-3, 3), ty - rnd(1, 5), rnd(5, 9));          // tree crowns breaking the skyline
    if (rnd() < 0.3) clump(x + rnd(-4, 4), ty + rnd(16, 26), rnd(5, 8), rnd(6, 16)); // greenery spilling down
  }
  const inkL: string[] = [];
  for (const [lx, ly, lwid] of o.ledges ?? []) {
    wash(shadeG, THEME.shade, 0.32, smoothPath([[lx - 6, ly + 4], [lx + lwid * 0.5, ly + 7], [lx + lwid + 6, ly + 4], [lx + lwid + 2, ly + 22 + rnd(0, 10)], [lx + lwid * 0.6, ly + 14 + rnd(0, 12)], [lx + lwid * 0.25, ly + 26 + rnd(0, 10)], [lx - 4, ly + 16]], true, 0.8));
    for (let x = lx; x < lx + lwid; x += rnd(6, 10)) clump(x, ly + rnd(-2, 2), rnd(4, 7), rnd(4, 12));
    inkL.push(sketch([[lx - 4, ly + 4], [lx + lwid * 0.3, ly + 7], [lx + lwid * 0.65, ly + 4], [lx + lwid + 4, ly + 6]], rnd, { w: 0.5, gaps: 2, jitter: 1.2 }));
    for (let k = 0; k < 3; k++) { const x = lx + rnd(0, lwid), h = rnd(20, 70);
      wash(K.veg.g, tone(THEME.leaf, THEME.leafDark, 0.35), 0.5, smoothPath([[x - 2.4, ly + 3], [x + 2.4, ly + 3], [x + 2, ly + h * 0.6], [x + rnd(-1, 1), ly + h], [x - 1.8, ly + h * 0.5]], true)); }
  }
  // ink: a loose contour (broken, overshooting), a few striations, ticks under the notch
  inkL.push(sketch(poly.filter((p) => p[0] > -60 && p[0] < 600 && p[1] < o.base), rnd, { w: 1.15, gaps: Math.round(span / 40) + 2, over: 4, jitter: 1.1 }));
  for (let i = 0; i < Math.round(span / 18); i++) {
    const x = rnd(minX + 8, maxX - 8), y = Math.max(top(x) + rnd(20, 80), yTop + 20), h = rnd(50, 170);
    if (y + h < o.base - 10) inkL.push(sketch([[x, y], [x + rnd(-3, 3), y + h * 0.5], [x + rnd(-4, 4), y + h]], rnd, { w: 0.5, gaps: 2, jitter: 0.9 }));
  }
  for (let x = minX - 4; x < maxX; x += rnd(5, 11)) inkL.push(tick([x, o.base - 13 + rnd(-2, 2)], [x + rnd(-1, 1), o.base - 6 + rnd(0, 5)], 0.6));
  return inkL.join(' ');
}

/** Reflection as stacked, broken horizontal strokes (how a sketcher paints water): one stroke every `gap` units, its
 *  extent taken from the mirrored silhouette, broken into pieces that thin out with distance from the waterline. */
export function reflection(g: Element, colour: string, base: number, extent: (dy: number) => [number, number] | null, depth: number, rnd: Rnd, strength = 0.4, gap = 4.2) {
  const d: string[] = [];
  for (let dy = 1; dy < depth; dy += gap * rnd(0.8, 1.2)) {
    const e = extent(dy); if (!e) continue;
    let [x0, x1] = e; const fade = 1 - dy / depth;
    x0 += rnd(-6, 6); x1 += rnd(-6, 6);
    let x = x0;
    while (x < x1) {
      const len = rnd(14, 60) * (0.5 + fade), gapX = rnd(3, 12) * (1.5 - fade);
      const xe = Math.min(x1, x + len), h = (1.2 + 1.8 * fade) * rnd(0.7, 1.2), y = base + dy;
      d.push(`M${f(x)} ${f(y)} Q${f((x + xe) / 2)} ${f(y - h)} ${f(xe)} ${f(y)} Q${f((x + xe) / 2)} ${f(y + h * 0.6)} ${f(x)} ${f(y)}Z`);
      x = xe + gapX;
    }
  }
  return wash(g, colour, strength, d.join(' '));
}

/**
 * A coconut palm: tapered trunk with ring ticks, a full crown of fronds that sway on springs driven by the breeze,
 * hanging leaflets painted wet-in-wet (light over dark), coconuts, and an optional shadow thrown onto the ground.
 * Create it where it should sit in the layer order; call draw(t, dt) every frame and add `ink()` to the ink layer.
 */
export function palm(parent: Element, defs: SVGDefsElement, rnd: Rnd, o: { base: P; crown: P; bend?: P; len?: number; fronds?: number; shadow?: { g: Element; at: P; k: number }; seed?: number; w?: [number, number] }) {
  const seed = o.seed ?? 90, L0 = o.len ?? 130, nF = o.fronds ?? 12, [w0, w1] = o.w ?? [13, 6.5];
  const trunk = layer(parent, defs, 'wash', seed + 1, { edge: 1.6 });
  const bend = o.bend ?? [(o.base[0] + o.crown[0]) / 2 + 30, (o.base[1] + o.crown[1]) / 2];
  const tp = densify([o.base, bend, o.crown], false, 6);
  const band = (side: number): string => {
    const Lp: P[] = [], Rp: P[] = [];
    tp.forEach((p, i) => {
      const q = tp[Math.min(tp.length - 1, i + 1)], b = tp[Math.max(0, i - 1)];
      const dx = q[0] - b[0], dy = q[1] - b[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (tp.length - 1));
      Lp.push([p[0] - (dy / l) * w * (side > 0 ? 0.05 : 1), p[1] + (dx / l) * w * (side > 0 ? 0.05 : 1)]);
      Rp.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
    });
    return smoothPath([...Lp, ...Rp.reverse()], true);
  };
  wash(trunk.g, tone(THEME.rock, THEME.ink, 0.18), 0.62, band(0));
  wash(trunk.g, THEME.shade, 0.45, band(1));
  const lite = layer(parent, defs, 'soft', seed + 3, { edge: 1.7, blotch: 0.75 });
  const dark = layer(parent, defs, 'soft', seed + 5, { edge: 1.9 });
  const fr = Array.from({ length: nF }, (_, i) => {
    const a = lerp(-158, 162, i / (nF - 1)) + rnd(-6, 6);
    const up = Math.cos((a * Math.PI) / 180); // fronds pointing up are shorter, side ones longest
    return { a, len: L0 * (0.8 + 0.25 * (1 - Math.abs(up))) * rnd(0.88, 1.08), s: spring(9 + (i % 3) * 3, 2.1 + (i % 2) * 0.8), k: i * 0.83,
      lite: wash(lite.g, i % 3 === 1 ? tone(THEME.leaf, THEME.sun, 0.3) : THEME.leaf, 0.74), dark: wash(dark.g, THEME.leafDark, 0.6) };
  });
  const nuts = layer(parent, defs, 'wash', seed + 7, { edge: 2 });
  wash(nuts.g, tone(THEME.accent2, THEME.leaf, 0.45), 0.85, [[-6, 4], [3, 6], [-1, 12], [8, 1]].map(([dx, dy]) => oval(o.crown[0] + dx, o.crown[1] + dy, 4.8, 4.6)).join(' '));
  const shadow = o.shadow ? wash(o.shadow.g, THEME.shade, 0.3) : null;
  // static trunk ink
  const trunkInk: string[] = [];
  for (let i = 3; i < tp.length - 2; i += 2) { const p = tp[i], q = tp[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), w = lerp(w0, w1, i / tp.length);
    trunkInk.push(tick([p[0] - (dy / l) * w * 0.9, p[1] + (dx / l) * w * 0.9], [p[0] + (dy / l) * w * 0.9, p[1] - (dx / l) * w * 0.9], 0.6, 0.12)); }
  trunkInk.push(sketch(tp.map(([x, y], i) => { const w = lerp(w0, w1, i / tp.length); return [x - w * 0.95, y + w * 0.2] as P; }), rnd, { w: 1.1, gaps: 2, jitter: 0.6 }));
  trunkInk.push(sketch(tp.map(([x, y], i) => { const w = lerp(w0, w1, i / tp.length); return [x + w * 0.95, y - w * 0.2] as P; }), rnd, { w: 1.1, gaps: 3, jitter: 0.6 }));
  let inkD = '';
  const C = o.crown;
  return {
    ink: () => inkD,
    draw(t: number, dt: number) {
      const pInk: string[] = [...trunkInk], sh: string[] = [];
      fr.forEach((F) => {
        const sway = F.s.step(breeze(t, F.k) * 5 + (F.a > 0 ? 2 : -2), dt);
        const a0 = ((F.a + sway) * Math.PI) / 180, side = F.a >= 0 ? 1 : -1;
        const droop = (0.3 + 0.7 * Math.abs(Math.sin(a0))) * 1.05;
        const sp: P[] = [[C[0], C[1]]], step = F.len / 12;
        for (let k = 1; k <= 12; k++) { const u = k / 12, a = a0 + side * droop * u * u; sp.push([sp[k - 1][0] + Math.sin(a) * step, sp[k - 1][1] - Math.cos(a) * step]); }
        const topE: P[] = [], botE: P[] = [], dk: P[] = [];
        for (let k = 1; k <= 12; k++) {
          const u = k / 12, a = a0 + side * droop * u * u, lf = (1 - u * 0.7) * 36 + 5;
          const dir: P = [Math.sin(a), -Math.cos(a)], nrm: P = [-dir[1] * side, dir[0] * side];
          // leaflets hang below the spine: one side toward the sky, the other falling
          const t1: P = [sp[k][0] + dir[0] * lf * 0.5 + nrm[0] * lf * 0.32, sp[k][1] + dir[1] * lf * 0.5 + nrm[1] * lf * 0.32 + lf * 0.32];
          const t2: P = [sp[k][0] + dir[0] * lf * 0.45 - nrm[0] * lf * 0.25, sp[k][1] + dir[1] * lf * 0.45 - nrm[1] * lf * 0.25 + lf * 0.8];
          topE.push(t1, [sp[k][0] + dir[0] * 2.5, sp[k][1] + dir[1] * 2.5]);
          botE.push(t2, [sp[k][0] + dir[0] * 3, sp[k][1] + dir[1] * 3 + 2]);
          dk.push(t2);
          if (k % 2 === 0 || k > 9) pInk.push(stroke([sp[k], [(sp[k][0] + t2[0]) / 2 + dir[0] * 2, (sp[k][1] + t2[1]) / 2 + 1], t2], 0.55, [0.15, 0.55]));
          if (k % 3 === 1) pInk.push(stroke([sp[k], t1], 0.45, [0.2, 0.5]));
        }
        F.lite.setAttribute('d', smoothPath([[C[0], C[1]], ...topE, sp[12], ...[...botE].reverse()], true, 0.55));
        F.dark.setAttribute('d', smoothPath([sp[2], ...dk.slice(1), sp[12], ...sp.slice(2, 12).reverse()], true, 0.55));
        pInk.push(stroke(densify(sp, false, 3), 1.15, [0.04, 0.6]));
        if (shadow && o.shadow) {
          const [sx, sy] = o.shadow.at, k = o.shadow.k;
          sh.push(smoothPath([[sx, sy], ...sp.filter((_, j) => j % 3 === 0).map(([px, py]) => [sx + (px - C[0]) * 1.25, sy + (py - C[1]) * -k] as P), [sx + (sp[12][0] - C[0]) * 1.25 + 7, sy + (sp[12][1] - C[1]) * -k + 6]], true, 0.7));
        }
      });
      if (shadow) shadow.setAttribute('d', sh.join(' '));
      inkD = pInk.join(' ');
    },
  };
}
