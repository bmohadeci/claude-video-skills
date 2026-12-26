// Shared beach pieces for the Phuket scenes (patong, kata): palms, umbrellas, loungers,
// sunbathers, a day walker, a parasail, a jet ski, jungle hills, sea ripples. Not a scene itself.
import { el, pen, shape, blot, paint, limb, solid, joint, place, shoe, f, pt, PAPER, type Vec } from '../../../../lib/ink.ts';
import { gait } from '../../../../lib/gait.ts';
import { spring, pendulum } from '../../../../lib/motion.ts';
import { SP, TANG, TURQ, TURQ_DEEP, PAPER_HEX, SUN, smoothPath, sampleSmooth, edgesAt, oval, lerp } from '../common.ts';

type P = [number, number];
export type Rnd = (a?: number, b?: number) => number;
export const SAND = '#EFE3CB', SAND_WET = '#E2D2B2', GREEN_INK = 0.4;
export const g = (parent: Element, attrs: Record<string, string | number> = {}) => el('g', attrs, parent);

/** Bumpy foliage blob: paper fill, scalloped edge, leaf ticks inside (same hand as the cove). */
export function clump(parent: Element, rnd: Rnd, cx: number, cy: number, rx: number, ry: number) {
  const n = Math.max(6, Math.round((rx + ry) * 0.7)), pts: P[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 0.82 + rnd(0, 0.3); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k * (Math.sin(a) > 0 ? 0.75 : 1)]); }
  let s = `M${pt(pts[0])}`;
  for (let i = 1; i <= n; i++) {
    const a = pts[i - 1], b = pts[i % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ox = mx - cx, oy = my - cy, l = Math.hypot(ox, oy) || 1, bulge = 0.25 * Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.8;
    s += ` Q${f(mx + (ox / l) * bulge)} ${f(my + (oy / l) * bulge)} ${pt(b)}`;
  }
  shape(parent, SP * 0.6).setAttribute('d', s + 'Z');
  const ticks: string[] = [];
  for (let k = 0; k < (rx * ry) / 7; k++) { const a = rnd(0, Math.PI * 2), r = Math.sqrt(rnd(0, 1)) * 0.75, x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; ticks.push(`M${f(x)} ${f(y)} q${f(rnd(0.8, 1.4))} ${f(-rnd(0.8, 1.6))} ${f(rnd(1.8, 2.8))} ${f(rnd(-0.4, 0.4))}`); }
  pen(parent, SP * 0.38).setAttribute('d', ticks.join(' '));
}

/** A jungle hill: smooth outline (open polyline closed along its base), canopy bumps along the ridge, hatching on one side. */
export function jungleHill(parent: Element, rnd: Rnd, pts: P[], o: { shade?: 'left' | 'right'; bumps?: number; opacity?: number; rocks?: number } = {}) {
  const G = g(parent, o.opacity ? { opacity: o.opacity } : {});
  const d = smoothPath(pts, false) + 'Z';
  const poly = sampleSmooth(pts, false, 10), xs = pts.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), base = Math.max(...pts.map((p) => p[1]));
  const top = Math.min(...poly.map((p) => p[1])), cx = (x0 + x1) / 2, cy = (top + base) / 2;
  // outline: a canopy edge of soft scallops wherever the hill meets the sky, a straight line along the water
  const step = Math.max(5, (o.bumps ? (x1 - x0) / o.bumps : 9) * 0.9);
  let out = `M${pt(poly[0])}`, acc = 0, last = poly[0];
  for (let i = 1; i < poly.length; i++) {
    const p = poly[i]; acc += Math.hypot(p[0] - poly[i - 1][0], p[1] - poly[i - 1][1]);
    if (acc < step * rnd(0.8, 1.25) && i < poly.length - 1) continue;
    const mx = (last[0] + p[0]) / 2, my = (last[1] + p[1]) / 2, dx = p[0] - last[0], dy = p[1] - last[1], l = Math.hypot(dx, dy) || 1;
    let nx = dy / l, ny = -dx / l; if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
    const flat = Math.max(last[1], p[1]) > base - 8 || mx < -20 || mx > 560, b = flat ? 0 : l * rnd(0.28, 0.42);
    out += ` Q${f(mx + nx * b)} ${f(my + ny * b)} ${pt(p)}`; last = p; acc = 0;
  }
  shape(G, SP * 0.9).setAttribute('d', out + 'Z');
  const id = `bk-h${Math.round(rnd(0, 1e9))}`;
  const cp = el('clipPath', { id }, G.ownerSVGElement!.querySelector('defs')!); el('path', { d }, cp);
  const inner = g(G, { 'clip-path': `url(#${id})` });
  const side = (x: number) => (o.shade === 'left' ? (x1 - x) : (x - x0)) / (x1 - x0);   // 1 = deep shade
  // the forest: rows of open treetop arcs following the slope, crowded in the shade, sparse in the light
  const arcs: string[] = [], hatch: string[] = [];
  for (let y = top + 9; y < base - 3; y += rnd(5.5, 7.5)) {
    const e = edgesAt(poly, y); if (!e) continue;
    for (let x = e[0] + rnd(2, 8); x < e[1] - 4; x += rnd(6, 11)) {
      const u = (x - e[0]) / Math.max(1, e[1] - e[0]), sh = 0.5 * side(x) + 0.5 * (o.shade === 'left' ? 1 - u : u), dep = Math.min(1, (y - top) / 60); if (rnd(0, 1) > (0.04 + sh * sh * 0.75) * (0.5 + 0.5 * dep)) continue;
      const w = rnd(4.5, 8), h = rnd(2.4, 4);
      arcs.push(`M${f(x)} ${f(y)} q${f(w * 0.12)} ${f(-h)} ${f(w * 0.5)} ${f(-h)} q${f(w * 0.38)} 0 ${f(w * 0.5)} ${f(h)}`);
      if (sh > 0.7) for (let k = 0; k < 3; k++) hatch.push(`M${f(x + w * (0.25 + k * 0.25))} ${f(y + 0.8)} l${f(-1.2)} ${f(rnd(2.2, 3.6))}`);
    }
  }
  pen(inner, SP * 0.42).setAttribute('d', arcs.join(' '));
  pen(inner, SP * 0.32).setAttribute('d', hatch.join(' '));
  // a few spurs running down the slope, each with shade on its far side
  const spurs: string[] = [];
  for (let k = 0; k < 3; k++) {
    const sx = lerp(x0 + 20, x1 - 20, (k + 0.5) / 3 + rnd(-0.08, 0.08)), e0 = poly.filter((p) => Math.abs(p[0] - sx) < 6 && p[1] < base - 20);
    if (!e0.length) continue;
    const sy = Math.min(...e0.map((p) => p[1])) + 6, len = (base - sy) * rnd(0.45, 0.8), dir = o.shade === 'left' ? -1 : 1;
    spurs.push(`M${f(sx)} ${f(sy)} q${f(dir * len * 0.12)} ${f(len * 0.5)} ${f(dir * len * 0.08 + rnd(-6, 6))} ${f(len)}`);
  }
  pen(inner, SP * 0.5).setAttribute('d', spurs.join(' '));
  // a handful of taller crowns standing proud of the canopy
  const crowns = g(G), nC = Math.max(2, Math.round((x1 - x0) / 70));
  for (let i = 0; i < nC; i++) {
    const x = lerp(x0 + 24, x1 - 24, (i + rnd(0.2, 0.8)) / nC), e = poly.filter((p) => Math.abs(p[0] - x) < 5 && p[1] < base - 14); if (!e.length) continue;
    const y = Math.min(...e.map((p) => p[1])), r = rnd(5, 8);
    clump(crowns, rnd, x, y - r * 0.15, r * 1.2, r * 0.8);
  }
  if (o.rocks) { const rk: string[] = []; for (let i = 0; i < o.rocks; i++) { const x = rnd(x0, x1), w = rnd(6, 14); rk.push(`M${f(x)} ${f(base)} q${f(w * 0.2)} ${f(-w * 0.7)} ${f(w * 0.55)} ${f(-w * 0.6)} q${f(w * 0.3)} ${f(0.2)} ${f(w * 0.45)} ${f(w * 0.6)}`); } shape(G, SP * 0.6).setAttribute('d', rk.join(' ')); }
  return G;
}

/** A palm (trunk with rings, nuts, fronds on pendulums). Returns draw(t, dt, breeze). */
export function palm(parent: Element, rnd: Rnd, root: P, top: P, bend: number, fronds: number, s: number) {
  const trunk = shape(parent, SP * 0.9 * Math.min(1.2, Math.max(0.6, s))), rings = pen(parent, SP * 0.45);
  const [rx, ry] = root, [tx, ty] = top, cx = (rx + tx) / 2 + bend, cy = (ry + ty) / 2;
  const p2 = (u: number): P => [(1 - u) * (1 - u) * rx + 2 * (1 - u) * u * cx + u * u * tx, (1 - u) * (1 - u) * ry + 2 * (1 - u) * u * cy + u * u * ty];
  const L: P[] = [], R: P[] = [], rs: string[] = [];
  for (let k = 0; k <= 16; k++) {
    const u = k / 16, p = p2(u), q = p2(Math.min(1, u + 0.02)), o = p2(Math.max(0, u - 0.02));
    const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = (5.5 - 2.5 * u) * s;
    L.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]); R.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
    if (k > 0 && k < 16) rs.push(`M${pt(L[k])} Q${f(p[0] + dx * 2)} ${f(p[1] + dy * 2 + 1)} ${pt(R[k])}`);
  }
  trunk.setAttribute('d', 'M' + L.map(pt).join('L') + 'L' + R.slice().reverse().map(pt).join('L') + 'Z');
  rings.setAttribute('d', rs.join(' '));
  el('path', { d: [oval(tx - 3 * s, ty + 4 * s, 2.6 * s, 2.6 * s), oval(tx + 2.4 * s, ty + 5 * s, 2.4 * s, 2.4 * s), oval(tx, ty + 7.5 * s, 2.4 * s, 2.4 * s)].join(' '), fill: 'currentColor' }, parent);
  const fr = Array.from({ length: fronds }, (_, i) => {
    const a0 = -Math.PI + (i / (fronds - 1)) * Math.PI * 1.15 - 0.1 + rnd(-0.12, 0.12);
    return { a0, len: (34 + rnd(-6, 10)) * s, p: pendulum(9 + rnd(-2, 2), 1.4), rib: pen(parent, SP * 0.75 * Math.min(1.3, Math.max(0.6, s))), lv: pen(parent, SP * 0.5 * Math.min(1.3, Math.max(0.6, s))) };
  });
  return (t: number, dt: number, breeze: number) => fr.forEach((q, i) => {
    const a = q.a0 + q.p.step(breeze * 0.5 * Math.cos(q.a0) + Math.sin(t * 1.7 + i) * 0.06, dt) * 0.25;
    const pts: Vec[] = [];
    for (let j = 0; j <= 8; j++) { const u = j / 8, r = q.len * u; pts.push([tx + Math.cos(a) * r, ty + Math.sin(a) * r + 0.8 * r * u * 0.9]); }
    q.rib.setAttribute('d', 'M' + pts.map(pt).join('L'));
    const lv: string[] = [];
    for (let j = 2; j <= 8; j++) { const [x, y] = pts[j], [px, py] = pts[j - 1], dx = x - px, dy = y - py, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = 7 * s * (1 - j / 10);
      lv.push(`M${f(x)} ${f(y)} q${f(nx * w * 0.5 + dx * 0.4)} ${f(ny * w * 0.5 + dy * 0.4 + 2 * s)} ${f(nx * w + dx * 0.6)} ${f(ny * w + dy * 0.6 + 4 * s)}`);
      lv.push(`M${f(x)} ${f(y)} q${f(-nx * w * 0.5 + dx * 0.4)} ${f(-ny * w * 0.5 + dy * 0.4 + 2 * s)} ${f(-nx * w + dx * 0.6)} ${f(-ny * w + dy * 0.6 + 4 * s)}`); }
    q.lv.setAttribute('d', lv.join(' '));
  });
}

/** Beach umbrella seen from the side, slightly from above: striped canopy, scalloped valance (flutters), pole, shadow. */
export function umbrella(parent: Element, x: number, y: number, r: number, colour: string, tilt = 0) {
  const G = g(parent);
  el('ellipse', { cx: x + r * 0.15, cy: y, rx: r * 1.05, ry: r * 0.22, fill: 'currentColor', opacity: 0.1 }, G);
  const top: P = [x + tilt * r, y - r * 1.55], w = r, h = r * 0.42;
  const pole = pen(G, SP * Math.max(0.45, 0.8 * Math.min(1, r / 20)));
  pole.setAttribute('d', `M${f(x)} ${f(y)} L${f(top[0])} ${f(top[1] - h * 0.6)}`);
  const C = g(G);
  const nS = 6, segs: string[] = [];
  for (let k = 0; k < nS; k++) {
    const a = lerp(-w, w, k / nS), b = lerp(-w, w, (k + 1) / nS), ca = (a + b) / 2;
    const yA = top[1] + h * (Math.abs(a) / w) ** 1.4 * 0.9, yB = top[1] + h * (Math.abs(b) / w) ** 1.4 * 0.9;
    segs.push(`M${f(top[0])} ${f(top[1] - h * 0.62)} L${f(top[0] + a)} ${f(yA)} Q${f(top[0] + ca)} ${f(Math.max(yA, yB) + h * 0.32)} ${f(top[0] + b)} ${f(yB)}Z`);
  }
  segs.forEach((d, k) => paint(C, k % 2 ? PAPER_HEX : colour, SP * Math.max(0.4, 0.7 * Math.min(1, r / 20))).setAttribute('d', d));
  const fin = blot(G); fin.setAttribute('d', oval(top[0], top[1] - h * 0.66, Math.max(0.8, r * 0.05), Math.max(0.8, r * 0.05)));
  return { G, canopy: C, top };
}

/** Sun lounger, side view in light perspective, facing +x (backrest at x + w/2). */
export function lounger(parent: Element, x: number, y: number, w: number, colour = PAPER_HEX) {
  const G = g(parent), s = w / 40, lw = SP * Math.max(0.4, 0.7 * Math.min(1, s));
  el('ellipse', { cx: x, cy: y + 0.6 * s, rx: w * 0.55, ry: 2.2 * s, fill: 'currentColor', opacity: 0.1 }, G);
  pen(G, lw).setAttribute('d', `M${f(x - 18 * s)} ${f(y)} L${f(x - 17 * s)} ${f(y - 5 * s)} M${f(x + 10 * s)} ${f(y)} L${f(x + 9 * s)} ${f(y - 5 * s)} M${f(x + 16 * s)} ${f(y)} L${f(x + 15 * s)} ${f(y - 5 * s)}`);
  paint(G, colour, lw).setAttribute('d', `M${f(x - 20 * s)} ${f(y - 5 * s)} L${f(x + 10 * s)} ${f(y - 5.5 * s)} L${f(x + 19 * s)} ${f(y - 15 * s)} L${f(x + 21 * s)} ${f(y - 14 * s)} L${f(x + 12 * s)} ${f(y - 3.6 * s)} L${f(x - 20 * s)} ${f(y - 3.4 * s)}Z`);
  return G;
}

/** Someone lying on a lounger in the sun (head toward the backrest). look: swimsuit colour and hair. */
export function sunbather(parent: Element, x: number, y: number, w: number, suit: string, hair: 'long' | 'short' | 'hat') {
  const G = g(parent), s = w / 40, lw = SP * Math.max(0.35, 0.6 * Math.min(1, s));
  const legs = [limb(G, 3.2 * s, lw), limb(G, 3.2 * s, lw)];
  legs[0].draw([[x + 2 * s, y - 7.2 * s], [x - 7 * s, y - 9.6 * s], [x - 17 * s, y - 7 * s]], [0.2, 0.4]);
  legs[1].draw([[x + 2 * s, y - 6.6 * s], [x - 8 * s, y - 7.4 * s], [x - 18 * s, y - 6.4 * s]], [0.2, 0.4]);
  paint(G, suit, lw).setAttribute('d', `M${f(x - 1 * s)} ${f(y - 9.2 * s)} L${f(x + 9 * s)} ${f(y - 10.6 * s)} Q${f(x + 13 * s)} ${f(y - 11 * s)} ${f(x + 14 * s)} ${f(y - 9.8 * s)} L${f(x + 12 * s)} ${f(y - 6.4 * s)} L${f(x - 1 * s)} ${f(y - 6 * s)}Z`);
  const arm = limb(G, 2.6 * s, lw); arm.draw([[x + 12 * s, y - 9.6 * s], [x + 18 * s, y - 15 * s], [x + 17.5 * s, y - 20 * s]], [0.2, 0.4]);
  const hc: P = [x + 17.4 * s, y - 15.6 * s];
  if (hair === 'long') blot(G).setAttribute('d', `${oval(hc[0] + 1.6 * s, hc[1] + 1 * s, 3.4 * s, 3 * s)}`);
  el('path', { d: oval(hc[0], hc[1], 2.8 * s, 3.2 * s), fill: PAPER, stroke: 'currentColor', 'stroke-width': lw }, G);
  if (hair === 'short') blot(G).setAttribute('d', `M${f(hc[0] - 2.6 * s)} ${f(hc[1] - 0.6 * s)} Q${f(hc[0] - 1 * s)} ${f(hc[1] - 4 * s)} ${f(hc[0] + 2.8 * s)} ${f(hc[1] - 1 * s)} Q${f(hc[0])} ${f(hc[1] - 2 * s)} ${f(hc[0] - 2.6 * s)} ${f(hc[1] - 0.6 * s)}Z`);
  if (hair === 'hat') paint(G, SUN, lw).setAttribute('d', `M${f(hc[0] - 6 * s)} ${f(hc[1] - 1 * s)} Q${f(hc[0])} ${f(hc[1] - 3.6 * s)} ${f(hc[0] + 6 * s)} ${f(hc[1] - 1 * s)} Q${f(hc[0] + 3 * s)} ${f(hc[1] - 2 * s)} ${f(hc[0] + 2.6 * s)} ${f(hc[1] - 5 * s)} Q${f(hc[0])} ${f(hc[1] - 6.4 * s)} ${f(hc[0] - 2.6 * s)} ${f(hc[1] - 5 * s)} Q${f(hc[0] - 3 * s)} ${f(hc[1] - 2 * s)} ${f(hc[0] - 6 * s)} ${f(hc[1] - 1 * s)}Z`);
  return G;
}

/** A barefoot beach walker in swimwear (gait-solved legs, springs for arms and hair). */
const WALK = gait({ kind: 'walk' });
export function beachWalker(parent: Element, x0: number, lane: number, dir: 1 | -1, sc: number, ph0: number, look: { suit: string; bottom: 'shorts' | 'sarong' | 'bikini'; hair: 'long' | 'short' | 'bun'; skin?: string }) {
  const G = g(parent), FPW = SP / sc * 1.05;
  const farArm = limb(G, 4, FPW), legs = [limb(G, 4.6, FPW), limb(G, 4.6, FPW)], feet = [blot(G), blot(G)];
  const bottom = look.bottom === 'shorts' ? paint(G, look.suit, FPW) : look.bottom === 'sarong' ? paint(G, TANG, FPW) : paint(G, look.suit, FPW);
  const torso = el('path', { fill: look.bottom === 'shorts' ? PAPER : look.suit, stroke: 'currentColor', 'stroke-width': FPW, 'stroke-linejoin': 'round' }, G);
  const head = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FPW }, G), hair = blot(G);
  const nearArm = limb(G, 4, FPW);
  const arms = [spring(60, 9), spring(60, 9)], hairS = spring(30, 5);
  let phase = ph0, x = x0;
  return {
    get x() { return x; },
    draw(t: number, dt: number) {
      phase += dt / WALK.period; x += dir * WALK.speed * sc * dt;
      place(G, x, lane, dir, sc);
      const p = WALK.pose(phase), b = p.bob;
      p.feet.forEach((fo, i) => { legs[i].draw([p.hip, fo.knee, fo.ankle], [0.3, 0.8]); shoe(feet[i], fo.ankle, fo.pitch); feet[i].setAttribute('transform', `translate(${f(fo.ankle[0])} ${f(fo.ankle[1])}) scale(0.7) translate(${f(-fo.ankle[0])} ${f(-fo.ankle[1])})`); });
      G.insertBefore(legs[p.front].g, bottom); G.insertBefore(feet[p.front], bottom);
      const hip = p.hip, kF = p.feet[p.front].knee, kR = p.feet[1 - p.front].knee;
      const m = (k: Vec, u: number): Vec => [lerp(hip[0], k[0], u), lerp(hip[1], k[1], u)];
      if (look.bottom === 'shorts') { const a = m(kF, 0.55), c = m(kR, 0.55); bottom.setAttribute('d', `M${f(hip[0] - 7)} ${f(hip[1] - 4)} L${f(hip[0] + 7)} ${f(hip[1] - 4)} L${f(a[0] + 3.4)} ${f(a[1])} L${f(a[0] - 3)} ${f(a[1] + 1)} L${f(hip[0])} ${f(hip[1] + 5)} L${f(c[0] + 3)} ${f(c[1] + 1)} L${f(c[0] - 3.6)} ${f(c[1])}Z`); }
      else if (look.bottom === 'sarong') { const a = m(kF, 1.05), c = m(kR, 1.05); bottom.setAttribute('d', `M${f(hip[0] - 7)} ${f(hip[1] - 4)} L${f(hip[0] + 7)} ${f(hip[1] - 4)} Q${f(a[0] + 6)} ${f(a[1] - 6)} ${f(a[0] + 4)} ${f(a[1] + 2)} L${f(c[0] - 4)} ${f(c[1] + 3)} Q${f(c[0] - 4)} ${f(hip[1] + 6)} ${f(hip[0] - 7)} ${f(hip[1] - 4)}Z`); }
      else bottom.setAttribute('d', `M${f(hip[0] - 6.5)} ${f(hip[1] - 4)} L${f(hip[0] + 6.5)} ${f(hip[1] - 4)} L${f(hip[0] + 3)} ${f(hip[1] + 3)} L${f(hip[0] - 3)} ${f(hip[1] + 3)}Z`);
      const sh: Vec = [41.5, 41 + b];
      if (look.bottom === 'bikini') torso.setAttribute('d', `M${f(sh[0] - 5)} ${f(sh[1] + 6)} Q${f(sh[0])} ${f(sh[1] + 4)} ${f(sh[0] + 6)} ${f(sh[1] + 6)} L${f(sh[0] + 6)} ${f(sh[1] + 11)} Q${f(sh[0])} ${f(sh[1] + 12.5)} ${f(sh[0] - 5)} ${f(sh[1] + 11)}Z M${f(sh[0] - 6.5)} ${f(sh[1] + 1)} Q${f(sh[0])} ${f(sh[1] - 2.6)} ${f(sh[0] + 6)} ${f(sh[1] + 1)} L${f(hip[0] + 6.5)} ${f(hip[1] - 4)} L${f(hip[0] - 6.5)} ${f(hip[1] - 4)}Z`);
      else torso.setAttribute('d', `M${f(sh[0] - 6.5)} ${f(sh[1] + 1)} Q${f(sh[0])} ${f(sh[1] - 2.6)} ${f(sh[0] + 6)} ${f(sh[1] + 1)} L${f(hip[0] + 7)} ${f(hip[1] - 3)} Q${f(hip[0])} ${f(hip[1] - 1)} ${f(hip[0] - 7)} ${f(hip[1] - 3)}Z`);
      if (look.bottom === 'bikini') { torso.setAttribute('fill', PAPER); torso.setAttribute('fill-rule', 'evenodd'); }
      const hc: Vec = [43, 31.6 + b];
      head.setAttribute('d', oval(hc[0], hc[1], 3.8, 4.7));
      const hs = hairS.step(-WALK.speed * 0.04, dt);
      if (look.hair === 'long') hair.setAttribute('d', `M${f(hc[0] + 3.8)} ${f(hc[1] - 1)} Q${f(hc[0] + 3)} ${f(hc[1] - 6.4)} ${f(hc[0] - 1)} ${f(hc[1] - 5.6)} Q${f(hc[0] - 5.4)} ${f(hc[1] - 4)} ${f(hc[0] - 4.6 + hs * 0.3)} ${f(hc[1] + 4)} Q${f(hc[0] - 5 + hs)} ${f(hc[1] + 9)} ${f(hc[0] - 3 + hs)} ${f(hc[1] + 12)} L${f(hc[0] - 1.6)} ${f(hc[1] + 3)} Q${f(hc[0] - 1)} ${f(hc[1] - 3)} ${f(hc[0] + 3.8)} ${f(hc[1] - 1)}Z`);
      else if (look.hair === 'bun') hair.setAttribute('d', `M${f(hc[0] + 3.8)} ${f(hc[1] - 1.4)} Q${f(hc[0] + 3)} ${f(hc[1] - 6.2)} ${f(hc[0] - 1)} ${f(hc[1] - 5.4)} Q${f(hc[0] - 4.6)} ${f(hc[1] - 4.4)} ${f(hc[0] - 3.8)} ${f(hc[1] + 0.6)} Q${f(hc[0] - 1)} ${f(hc[1] - 3)} ${f(hc[0] + 3.8)} ${f(hc[1] - 1.4)}Z ${oval(hc[0] - 4.2, hc[1] - 4.6, 2.6, 2.4)}`);
      else hair.setAttribute('d', `M${f(hc[0] - 3.9)} ${f(hc[1] - 0.6)} Q${f(hc[0] - 3.6)} ${f(hc[1] - 6)} ${f(hc[0] + 0.6)} ${f(hc[1] - 5.8)} Q${f(hc[0] + 4.2)} ${f(hc[1] - 5.4)} ${f(hc[0] + 3.9)} ${f(hc[1] - 2.2)} Q${f(hc[0])} ${f(hc[1] - 3.6)} ${f(hc[0] - 3.9)} ${f(hc[1] - 0.6)}Z`);
      const legSwing = (p.feet[0].ankle[0] - 40) / (WALK.stride / 2);
      const fa = arms[0].step(-legSwing * 15, dt) * Math.PI / 180, na = arms[1].step(legSwing * 14, dt) * Math.PI / 180;
      const sF: Vec = [sh[0] - 1, sh[1] + 2], sN: Vec = [sh[0] + 1.6, sh[1] + 2.4];
      const eF: Vec = [sF[0] + 16 * Math.sin(fa), sF[1] + 16 * Math.cos(fa)];
      farArm.draw([sF, eF, [eF[0] + 15 * Math.sin(fa + 0.25), eF[1] + 15 * Math.cos(fa + 0.25)]], [0.2, 0.5]);
      const eN: Vec = [sN[0] + 16 * Math.sin(na), sN[1] + 16 * Math.cos(na)];
      nearArm.draw([sN, eN, [eN[0] + 15 * Math.sin(na + 0.12), eN[1] + 15 * Math.cos(na + 0.12)]], [0.2, 0.4]);
    },
  };
}

/** A parasail: striped canopy, suspension lines, the flyer hanging in a harness, tow rope to a boat. */
export function parasail(parent: Element, s = 1) {
  const G = g(parent), rope = pen(G, SP * 0.5), lines = pen(G, SP * 0.4);
  const C = g(G), nS = 7, segs = Array.from({ length: nS }, (_, k) => paint(C, [TANG, SUN, PAPER_HEX][k % 3], SP * 0.7));
  const under = pen(C, SP * 0.5);
  const flyer = g(G), legs = [limb(flyer, 3.4, SP * 0.7 / Math.max(0.6, s)), limb(flyer, 3.4, SP * 0.7 / Math.max(0.6, s))];
  const body = paint(flyer, TURQ_DEEP, SP * 0.7), head = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.7 }, flyer), hairN = blot(flyer);
  const arms = [limb(flyer, 2.8, SP * 0.6), limb(flyer, 2.8, SP * 0.6)];
  const swing = pendulum(5, 0.9), legP = [pendulum(9, 1.1), pendulum(8, 1.2)];
  return (t: number, dt: number, c: P, boat: P) => {
    const W2 = 38 * s, H2 = 15 * s, ang = Math.atan2(boat[1] - c[1], boat[0] - c[0]);
    for (let k = 0; k < nS; k++) {
      const a = lerp(-W2, W2, k / nS), b = lerp(-W2, W2, (k + 1) / nS);
      const ya = c[1] + H2 * (1 - Math.cos((a / W2) * Math.PI / 2 * 1.05)) * 1.1 - H2 * 0.4, yb = c[1] + H2 * (1 - Math.cos((b / W2) * Math.PI / 2 * 1.05)) * 1.1 - H2 * 0.4;
      const ma = (a + b) / 2, ym = c[1] + H2 * (1 - Math.cos((ma / W2) * Math.PI / 2)) * 1.1 - H2 * 0.4 - H2 * 0.95;
      segs[k].setAttribute('d', `M${f(c[0] + a)} ${f(ya)} Q${f(c[0] + ma)} ${f(ym)} ${f(c[0] + b)} ${f(yb)} Q${f(c[0] + ma)} ${f((ya + yb) / 2 + 2.2 * s)} ${f(c[0] + a)} ${f(ya)}Z`);
    }
    under.setAttribute('d', `M${f(c[0] - W2)} ${f(c[1] + H2 * 1.1 - H2 * 0.4)} Q${f(c[0])} ${f(c[1] + 1.5 * s)} ${f(c[0] + W2)} ${f(c[1] + H2 * 1.1 - H2 * 0.4)}`);
    const sw = swing.step(Math.sin(t * 0.9) * 0.15, dt), harness: P = [c[0] + Math.sin(sw) * 4 * s, c[1] + 52 * s];
    const ln: string[] = []; for (let k = 0; k <= nS; k++) { const a = lerp(-W2, W2, k / nS), ya = c[1] + H2 * (1 - Math.cos((a / W2) * Math.PI / 2 * 1.05)) * 1.1 - H2 * 0.4; ln.push(`M${f(c[0] + a)} ${f(ya)} L${f(harness[0])} ${f(harness[1] - 10 * s)}`); }
    lines.setAttribute('d', ln.join(' '));
    // flyer, scene space: hands up on the risers, legs dangling on pendulums
    const sh: P = [harness[0], harness[1] - 4 * s], hip: P = [harness[0] + 0.6 * s, harness[1] + 7 * s];
    body.setAttribute('d', `M${f(sh[0] - 2.6 * s)} ${f(sh[1])} L${f(sh[0] + 2.6 * s)} ${f(sh[1])} L${f(hip[0] + 2.6 * s)} ${f(hip[1])} L${f(hip[0] - 2.6 * s)} ${f(hip[1])}Z`);
    head.setAttribute('d', oval(sh[0], sh[1] - 3.6 * s, 2.2 * s, 2.6 * s));
    hairN.setAttribute('d', `M${f(sh[0] - 2.3 * s)} ${f(sh[1] - 3.4 * s)} Q${f(sh[0] - 2 * s)} ${f(sh[1] - 6.8 * s)} ${f(sh[0] + 1 * s)} ${f(sh[1] - 6.4 * s)} Q${f(sh[0] + 2.6 * s)} ${f(sh[1] - 5.6 * s)} ${f(sh[0] + 2.2 * s)} ${f(sh[1] - 4 * s)} Q${f(sh[0])} ${f(sh[1] - 5 * s)} ${f(sh[0] - 2.3 * s)} ${f(sh[1] - 3.4 * s)}Z`);
    arms[0].draw([[sh[0] - 2 * s, sh[1] + 0.6 * s], [sh[0] - 4.6 * s, sh[1] - 4 * s], [harness[0] - 3 * s, harness[1] - 10 * s]], [0.2, 0.3]);
    arms[1].draw([[sh[0] + 2 * s, sh[1] + 0.6 * s], [sh[0] + 4.6 * s, sh[1] - 4 * s], [harness[0] + 3 * s, harness[1] - 10 * s]], [0.2, 0.3]);
    legP.forEach((lp, i) => { const a = lp.step(Math.sin(t * 1.3 + i * 1.7) * 0.6 - sw * 2, dt) * 0.4 + (i ? 0.18 : -0.12), knee: P = [hip[0] + Math.sin(a + 0.25) * 6 * s, hip[1] + Math.cos(a + 0.25) * 6 * s], ank: P = [knee[0] + Math.sin(a - 0.1) * 6.4 * s, knee[1] + Math.cos(a - 0.1) * 6.4 * s]; legs[i].draw([hip, knee, ank], [0.2, 0.4]); });
    // tow rope from the harness down to the boat's stern, sagging a little
    const mx = (harness[0] + boat[0]) / 2, my = (harness[1] + boat[1]) / 2;
    rope.setAttribute('d', `M${f(harness[0])} ${f(harness[1] + 6 * s)} Q${f(mx - Math.sin(ang) * 10)} ${f(my + 14)} ${f(boat[0])} ${f(boat[1])}`);
  };
}

/** Small speedboat (tow boat) seen from the side, facing -x; returns {G, stern} and draw(x, y, pitch). */
export function towBoat(parent: Element, s = 1) {
  const G = g(parent);
  const hull = shape(G, SP * 0.9); hull.setAttribute('d', `M${-24} -4 Q-30 -10 -34 -12 L22 -12 Q24 -5 18 2 L-16 2 Q-22 1 -24 -4Z`);
  paint(G, TANG, SP * 0.6).setAttribute('d', 'M-30 -9 L22 -9 L21 -6 L-27 -6Z');
  shape(G, SP * 0.7).setAttribute('d', 'M-14 -12 L-10 -20 L4 -20 L6 -12Z');
  pen(G, SP * 0.5).setAttribute('d', 'M-8 -20 L-8 -26 L8 -26 L8 -20 M12 -12 L12 -30');
  const man = blot(G); man.setAttribute('d', `${oval(-2, -22, 2, 2.4)} M-4 -19 L0 -19 L1 -12 L-5 -12Z`);
  return { G, draw(x: number, y: number, pitch: number) { G.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(pitch)}) scale(${f(s)})`); }, stern: (x: number, y: number): P => [x + 14 * s, y - 14 * s] };
}

/** Jet ski with a rider, facing +x. */
export function jetSki(parent: Element, s = 1, colour = SUN) {
  const G = g(parent);
  paint(G, colour, SP * 0.8).setAttribute('d', 'M-16 -2 Q-18 -6 -14 -7 L4 -7 Q14 -7 20 -3 Q22 0 18 1 L-14 1 Q-17 1 -16 -2Z');
  pen(G, SP * 0.6).setAttribute('d', 'M-12 -1 L16 -1 M2 -7 L6 -13 M4 -13 L9 -13');
  const R = g(G);
  const legs = [limb(R, 3.4, SP * 0.8), limb(R, 3.4, SP * 0.8)];
  paint(R, TURQ_DEEP, SP * 0.7).setAttribute('d', 'M-6 -10 Q-7 -18 -3 -24 L1 -23 Q0 -16 0 -10Z');
  el('path', { d: oval(-1, -27.5, 2.6, 3), fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.7 }, R);
  blot(R).setAttribute('d', 'M-3.6 -28 Q-3.4 -31 -0.6 -31 Q2 -31 1.6 -28.6 Q-1 -29.6 -3.6 -28Z');
  const arm = limb(R, 2.6, SP * 0.6); arm.draw([[-1, -22], [3, -17], [7, -13]], [0.2, 0.3]);
  legs[0].draw([[-4, -10], [2, -9], [1, -3]], [0.2, 0.4]); legs[1].draw([[-3, -10], [3, -8], [2, -3]], [0.2, 0.4]);
  return { G, draw(x: number, y: number, ang: number, dir: 1 | -1 = 1) { G.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(ang)}) scale(${f(dir * s)} ${f(s)})`); } };
}

/** Moving ripple marks in a sea region: inSea(x, y) decides where; far → short and faint, near → long. */
export function ripples(parent: Element, rnd: Rnd, n: number, y0: number, y1: number, inSea: (x: number, y: number) => boolean, W: number) {
  const R = Array.from({ length: n }, () => {
    const y = y0 + Math.pow(rnd(0, 1), 1.2) * (y1 - y0), near = (y - y0) / (y1 - y0);
    return { x: rnd(-40, W + 40), y, near, len: 5 + near * 26 + rnd(0, 6), v: 1.5 + near * 5, glint: rnd(0, 1) < 0.35, n: el('path', { fill: 'none', 'stroke-linecap': 'round' }, parent) };
  });
  R.forEach((r) => { r.n.setAttribute('stroke', r.glint ? PAPER_HEX : 'currentColor'); r.n.setAttribute('stroke-width', f(SP * (r.glint ? 0.6 + r.near : 0.35 + r.near * 0.4))); r.n.setAttribute('opacity', r.glint ? '0.9' : f(0.3 + r.near * 0.3)); });
  return (t: number) => R.forEach((r) => {
    let x = r.x + r.v * t; x = ((x + 60) % (W + 120) + (W + 120)) % (W + 120) - 60;
    if (!inSea(x, r.y) || !inSea(x + r.len, r.y)) { r.n.setAttribute('d', ''); return; }
    const y = r.y + Math.sin(0.05 * x - 1.4 * t + r.near * 4) * (0.3 + r.near * 0.8), bow = 0.7 + r.near * 1.5;
    r.n.setAttribute('d', `M${f(x)} ${f(y)} Q${f(x + r.len / 2)} ${f(y - bow)} ${f(x + r.len)} ${f(y)}`);
  });
}

export function sky(svg: SVGSVGElement, defs: SVGDefsElement, id: string, y1: number, W: number, stops: [number, string][]) {
  const gr = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, gr));
  el('rect', { x: -80, y: -80, width: W + 160, height: y1 + 82, fill: `url(#${id})` }, svg);
}

export function cloud(parent: Element, rnd: Rnd, s: number) {
  const n = pen(parent, SP * 0.6), bumps: string[] = []; let cx = -40 * s;
  while (cx < 40 * s) { const r = (6 + rnd(0, 9)) * s; bumps.push(`a${f(r)} ${f(r * 0.8)} 0 0 1 ${f(r * 1.6)} 0`); cx += r * 1.6; }
  n.setAttribute('d', `M${f(-40 * s)} 0 ${bumps.join(' ')} M${f(-34 * s)} 3 Q0 ${f(6 * s)} ${f(30 * s)} 3`);
  return n;
}

export function gull(parent: Element) {
  const n = pen(parent, SP * 0.8);
  return (t: number, x: number, y: number, s: number, ph: number, dir: number) => {
    const u = ((t / 0.8 + ph) % 1), k = (u < 0.3 ? lerp(6, -3.5, u / 0.3) : u < 0.6 ? lerp(-3.5, 5, (u - 0.3) / 0.3) : lerp(5, 6, (u - 0.6) / 0.4)) * s, w = 9 * s;
    n.setAttribute('d', `M${f(x - w)} ${f(y + k * 0.4)} Q${f(x - w * 0.45)} ${f(y - k)} ${f(x)} ${f(y)} Q${f(x + w * 0.45)} ${f(y - k)} ${f(x + w)} ${f(y + k * 0.4)} M${f(x)} ${f(y)} l${f(dir * 1.6)} 0.8`);
  };
}

export { TURQ, TURQ_DEEP, solid, joint };
