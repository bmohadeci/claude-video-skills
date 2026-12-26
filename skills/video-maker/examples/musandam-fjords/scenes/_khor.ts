// _khor.ts — Musandam props for this reel: bare limestone cliff walls with layered strata, a tourist dhow with a
// striped canopy, and arcing dolphins. Flat filled shapes only, every colour mixed from THEME with tone().
import { el, f, THEME as T, tone, smoothPath, poly, oval, type P } from './common.ts';
import { g, fill, karst, spring, seeded, type Spring } from './_poster.ts';

export interface CliffOpts {
  pts: P[]; base: number; sunSide: 1 | -1; rim: number;
  lit: string; mid: string; shade: string; streak: string;
  /** strata: spacing of the near-horizontal rock layers (0 = none) and their tilt in units per 100 px */
  strata?: number; tilt?: number; streaks?: number; seed?: number;
}

/** A bare Musandam cliff wall: the poster karst (lit rim, half-light, shade, drips, waterline notch) with no jungle,
 *  plus thin near-horizontal strata clipped to the silhouette, so it reads as layered limestone. */
export function cliff(parent: Element, defs: SVGDefsElement, id: string, o: CliffOpts) {
  const k = karst(parent, defs, id, { pts: o.pts, base: o.base, sunSide: o.sunSide, rim: o.rim, lit: o.lit, mid: o.mid, shade: o.shade, streak: o.streak, jungle: o.shade, jungleLit: o.shade, streaks: o.streaks ?? 14, seed: o.seed });
  if (o.strata) {
    const rnd = seeded((o.seed ?? 3) + 40);
    const xs = o.pts.map((p) => p[0]), ys = o.pts.map((p) => p[1]);
    const x0 = Math.min(...xs) - 20, x1 = Math.max(...xs) + 20, y0 = Math.min(...ys);
    const tilt = (o.tilt ?? 0) / 100, bands: string[] = [], ledges: string[] = [];
    for (let y = y0 + rnd(4, o.strata); y < o.base - 10; y += o.strata * rnd(0.7, 1.4)) {
      // broken ledges: segments of a gently tilted line, each a thin sliver tapering at both ends
      for (let x = x0 + rnd(-30, 30); x < x1; x += rnd(30, 90)) {
        const len = rnd(40, 170), h = rnd(1.4, 3.4), ya = y + (x - x0) * tilt, yb = y + (x + len - x0) * tilt;
        bands.push(`M${f(x)} ${f(ya)} Q${f(x + len / 2)} ${f((ya + yb) / 2 - h * 0.4)} ${f(x + len)} ${f(yb)} Q${f(x + len / 2)} ${f((ya + yb) / 2 + h)} ${f(x)} ${f(ya)}Z`);
        ledges.push(`M${f(x + 6)} ${f(ya - 1)} Q${f(x + len / 2)} ${f((ya + yb) / 2 - h * 1.4)} ${f(x + len - 8)} ${f(yb - 1)} Q${f(x + len / 2)} ${f((ya + yb) / 2 - h * 0.6)} ${f(x + 6)} ${f(ya - 1)}Z`);
        x += len;
      }
    }
    const cg = g(k.g, { 'clip-path': `url(#${id})` });
    fill(cg, o.lit, ledges.join(' '), { opacity: 0.45 });
    fill(cg, o.streak, bands.join(' '), { opacity: 0.45 });
  }
  return k;
}

/** Tourist dhow, side view facing +x, waterline at y = 0, about 220 units long. Long raked stem rising to a pointed
 *  prow, a high stern, a striped valance under a flat canopy and passengers sitting on cushions under it.
 *  draw(t, dt, x, y, s, dir, roll) places it; the pennant flies on a spring. */
export function dhow(parent: Element, o: { seed?: number; pax?: number } = {}) {
  const rnd = seeded(o.seed ?? 21);
  const root = g(parent), wake = fill(root, tone(T.sea, T.paper, 0.55)), shadow = fill(root, tone(T.sea, T.ink, 0.4)), b = g(root);
  const WOOD = tone(T.warm, T.ink, 0.45), WOOD_D = tone(T.warm, T.ink, 0.65), WOOD_L = tone(T.warm, T.sun, 0.25);
  // pennant pole and flag (behind the canopy)
  fill(b, T.ink, 'M-95 -30 L-92.6 -30 L-92.6 -92 L-95 -92Z');
  const flag = fill(b, T.hot);
  // canopy posts and roof
  const posts: string[] = []; for (const x of [-74, -38, -2, 34, 62]) posts.push(`M${x - 1.4} -22 L${x + 1.4} -22 L${x + 1.4} -60 L${x - 1.4} -60Z`);
  fill(b, WOOD_D, posts.join(' '));
  // passengers sitting along the rail under the canopy: torso, head, some hats and headscarves
  const pax = g(b);
  const shirts = [T.sea, T.paper, T.hot, T.sun, T.deep, tone(T.paper, T.sun, 0.3)], skins = [tone(T.warm, T.ink, 0.25), tone(T.warm, T.ink, 0.45), tone(T.warm, T.paper, 0.2), tone(T.warm, T.ink, 0.6)];
  const n = o.pax ?? 6;
  for (let i = 0; i < n; i++) {
    const x = -66 + i * (118 / Math.max(1, n - 1)) + rnd(-3, 3), sh = shirts[i % shirts.length], sk = skins[(i * 3 + 1) % skins.length];
    fill(pax, sh, `M${f(x - 5.5)} -22 L${f(x - 5)} -34 Q${f(x)} -38 ${f(x + 5)} -34 L${f(x + 5.5)} -22Z`);
    fill(pax, sk, oval(x + 0.6, -41, 3.8, 4.3));
    const hat = i % 3;
    if (hat === 0) fill(pax, tone(T.sun, T.paper, 0.3), `M${f(x - 8)} -43 Q${f(x)} -47 ${f(x + 9)} -43 Q${f(x + 4)} -45 ${f(x + 3.4)} -48 Q${f(x)} -50.5 ${f(x - 3)} -48 Q${f(x - 4)} -45 ${f(x - 8)} -43Z`);
    else if (hat === 1) fill(pax, T.ink, `M${f(x - 4)} -42 Q${f(x - 4.4)} -46.6 ${f(x + 0.6)} -46.6 Q${f(x + 5)} -46.4 ${f(x + 4.4)} -42.4 Q${f(x + 1)} -44.4 ${f(x - 4)} -42Z`);
    else fill(pax, tone(T.paper, T.sea, 0.2), `M${f(x - 4.4)} -36 Q${f(x - 5.4)} -47 ${f(x + 0.8)} -47 Q${f(x + 5.4)} -46.6 ${f(x + 4.6)} -41 L${f(x + 2.6)} -42.4 Q${f(x)} -44 ${f(x - 2)} -38Z`);
  }
  fill(b, tone(T.paper, T.sun, 0.12), 'M-84 -64 L72 -64 L74 -58 L-86 -58Z');
  { const v: string[] = [], v2: string[] = []; let k = 0;
    for (let x = -86; x < 74; x += 10, k++) (k % 2 ? v : v2).push(`M${x} -58 L${x + 10} -58 L${x + 10} -53 Q${x + 5} -50 ${x} -53Z`);
    fill(b, T.hot, v.join(' ')); fill(b, T.paper, v2.join(' ')); }
  // hull: high stern, sheer sweeping up to a raked stem and pointed prow
  const HULL = 'M-100 -34 L-88 -32 Q-30 -20 40 -22 Q86 -24 108 -40 L126 -58 L129 -55 Q118 -34 104 -14 Q90 4 52 6 L-80 6 Q-94 2 -97 -12Z';
  fill(b, WOOD, HULL);
  fill(b, WOOD_L, 'M-100 -34 L-88 -32 Q-30 -20 40 -22 Q86 -24 108 -40 L112 -36 Q88 -18 40 -17 Q-30 -15 -88 -27 L-99 -29Z');
  fill(b, T.hot, 'M-98 -24 Q-30 -10 40 -12 Q84 -14 104 -26 L102 -22 Q82 -8 40 -7 Q-30 -5 -97.5 -19Z');
  fill(b, tone(T.paper, T.sun, 0.3), 'M-97 -15 Q-30 -1 40 -3 Q80 -5 99 -15 L97 -12 Q80 0 40 1 Q-30 3 -96.6 -11Z');
  fill(b, WOOD_D, 'M-97 -12 Q-94 2 -80 6 L52 6 Q90 4 104 -14 L102 -6 Q88 8 52 9 L-80 9 Q-96 6 -97 -12Z');
  // stern windows / carved panel
  fill(b, WOOD_D, 'M-99 -31 L-92 -30 L-91.4 -24 L-98.4 -25Z');
  const fl: Spring = spring(26, 4);
  return {
    g: root,
    draw(t: number, dt: number, x: number, y: number, s = 1, dir: 1 | -1 = 1, roll = 0, wind = 1) {
      root.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(${f(s * dir)} ${f(s)})`);
      b.setAttribute('transform', `rotate(${f(roll)})`);
      const a = fl.step(-12 - wind * 5, dt), pts: P[] = [];
      for (let j = 0; j <= 6; j++) { const v = j / 6; pts.push([-92.6 + a * v * 1.6 - v * 20, -90 + v * 2 + Math.sin(t * 7 + v * 4) * 2.2 * v]); }
      flag.setAttribute('d', 'M' + pts.map((q) => `${f(q[0])} ${f(q[1])}`).join('L') + 'L' + pts.slice().reverse().map((q, i) => `${f(q[0])} ${f(q[1] + 10 - (6 - i) * 0)}`).join('L') + 'Z');
      shadow.setAttribute('d', `M-84 8 Q0 14 70 8 L64 12 Q0 18 -80 12Z`);
      const wk: string[] = [];
      for (const sgn of [-1, 1]) { let d = `M-90 ${sgn > 0 ? 6 : 2}`; const back: string[] = [];
        for (let j = 1; j <= 7; j++) { const xx = -90 - j * 16, yy = 4 + sgn * j * 2.6 + Math.sin(j * 1.3 - t * 3) * 1.1, w = (0.6 + j * 0.3) * (1 - j / 8); d += ` L${f(xx)} ${f(yy - w)}`; back.unshift(`L${f(xx)} ${f(yy + w)}`); }
        wk.push(d + ' ' + back.join(' ') + 'Z'); }
      const bw = 1 + 0.25 * Math.sin(t * 4);
      wk.push(`M96 0 Q112 -4 124 1 Q112 ${f(2 + bw)} 96 3Z M80 4 Q100 ${f(1 - bw)} 118 5 Q100 7 80 6Z`);
      wake.setAttribute('d', wk.join(' '));
    },
  };
}

/** A bottlenose-style dolphin leaping out of the water and back in, facing +x (dir -1 mirrors).
 *  The part under the waterline is clipped away; splashes ring the exit and entry points.
 *  draw(t, x, water, span, height, s) with t = leap progress 0…1 (outside that range the dolphin is hidden). */
export function dolphin(parent: Element, defs: SVGDefsElement, id: string, dir: 1 | -1 = 1) {
  const root = g(parent);
  const cp = el('clipPath', { id }, defs), clipR = el('rect', { x: -2000, y: -2000, width: 4000, height: 2000 }, cp);
  const body = g(root, { 'clip-path': `url(#${id})` }), inner = g(body);
  const TOP = tone(tone(T.deep, T.ink, 0.35), T.paper, 0.22), BELLY = tone(tone(T.paper, T.sea, 0.3), T.deep, 0.18), FIN = tone(tone(T.deep, T.ink, 0.45), T.paper, 0.12);
  // local shape: ~64 units long, snout at +x
  // an arched body: beak, a rounded melon, the back curving down into a slim tail stock and spread flukes
  fill(inner, TOP, 'M38 3 Q34 1.6 29 0.6 Q26 -5.4 18 -8 Q4 -11.6 -10 -8.6 Q-22 -5.6 -30 1 Q-33 3.6 -36 4 L-44 -2.6 Q-46.6 -3.4 -45.6 -0.6 L-40 6.4 L-43 13.6 Q-43.4 16.2 -41 14.6 L-35 8.6 Q-29 8.2 -22 5.6 Q-10 4 4 5.6 Q18 7 27 5.4 Q32 4.6 38 3Z');
  fill(inner, BELLY, 'M37 3.4 Q32 4.8 27 5.6 Q16 7.4 4 6 Q-8 4.6 -18 6 Q-8 1.6 6 2.4 Q18 3.2 28 2.6 Q33 2.6 37 3.4Z');
  fill(inner, FIN, 'M4 -10.4 Q-1 -15 -9 -19.6 Q-7 -14 -9.6 -8.8Z');
  fill(inner, FIN, 'M14 5.6 Q9 11 3.6 13.4 Q7 8.6 7.4 5Z');
  fill(inner, tone(T.paper, T.sun, 0.25), 'M10 -9.4 Q18 -8.6 24 -5 Q17 -7 10 -7.8Z');
  fill(inner, T.ink, oval(25.4, -0.6, 1, 1));
  const splash = fill(root, T.paper), splash2 = fill(root, tone(T.sea, T.paper, 0.6));
  return (t: number, x: number, water: number, span: number, height: number, s = 1) => {
    clipR.setAttribute('y', f(water - 2000 + 1.5));
    const S: string[] = [], S2: string[] = [];
    // rings and drops at the exit (p≈0) and the entry (p≈1)
    const ring = (cx: number, k: number) => { if (k <= 0 || k >= 1) return; const r = (6 + k * 22) * s, h = (2 + k * 3) * s;
      S2.push(`M${f(cx - r)} ${f(water)} Q${f(cx)} ${f(water - h)} ${f(cx + r)} ${f(water)} Q${f(cx)} ${f(water + h * 0.6)} ${f(cx - r)} ${f(water)}Z`);
      for (let i = 0; i < 6; i++) { const a = Math.PI * (0.15 + i * 0.14), d = k * 20 * s, yy = water - Math.sin(a) * d * 1.3 + k * k * 18 * s; S.push(oval(cx + Math.cos(a) * d * dir, yy, (2.2 - k * 1.5) * s, (2.2 - k * 1.5) * s)); } };
    const x0 = x - (span / 2) * dir, x1 = x + (span / 2) * dir;
    ring(x0, t / 0.35); ring(x1, (t - 0.88) / 0.4);
    splash.setAttribute('d', S.join(' ')); splash2.setAttribute('d', S2.join(' '));
    if (t < -0.05 || t > 1.08) { inner.setAttribute('opacity', '0'); return; }
    inner.setAttribute('opacity', '1');
    const p = Math.max(-0.08, Math.min(1.1, t)), px = x - (span / 2) * dir + span * p * dir, py = water + 10 * s - height * Math.sin(Math.PI * p);
    const slope = -height * Math.PI * Math.cos(Math.PI * p) / span, ang = Math.atan(slope) * 180 / Math.PI;
    inner.setAttribute('transform', `translate(${f(px)} ${f(py)}) scale(${f(s * dir)} ${f(s)}) rotate(${f(ang * 0.9)})`);
  };
}

export { poly, smoothPath };
