// s05 — bird's-eye view of Krabi's four-island tour: a sandbar joining two islets, a tall stack, a big beach island,
// a dotted route drawing on with a longtail following it, snorkellers, cloud shadows sliding over the water.
import { el, pen, shape, blot, paint, limb, curve, f, pt, PAPER, type Vec } from '../../../../lib/ink.ts';
import { seeded } from '../../../../lib/motion.ts';
import { W, H, SP, TURQ, TURQ_DEEP, TURQ_SHALLOW, TANG, SUN, PAPER_HEX, smoothPath, sampleSmooth, camera, oval, clamp, lerp, smooth, DUR, priceTag, TAG_T } from '../common.ts';
import { clump, paperStroke, type P } from './fb-kit.ts';

const SAND = '#EFE3CB', LAGOON = '#C9E7DB';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(605);
  const g = (parent: Element, attrs: Record<string, string | number> = {}) => el('g', attrs, parent);
  el('rect', { x: -80, y: -80, width: W + 160, height: H + 160, fill: TURQ }, svg);
  const scene = g(svg, { filter: ink.filter });
  const deepL = g(scene), haloL = g(scene), rippleL = g(scene), shadowL = g(scene), islandL = g(scene), surfL = g(scene),
    routeL = g(scene), wakeL = g(scene), boatL = g(scene), lifeL = g(scene), cloudShL = g(scene), cloudL = g(scene);

  // deep water patches, drawn as soft darker pools
  [[60, 120, 140, 90], [470, 470, 120, 140], [90, 820, 170, 90], [330, 900, 140, 70], [520, 720, 90, 60]].forEach(([x, y, rx, ry]) => {
    const pts: P[] = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, k = 0.8 + rnd(0, 0.35); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
    el('path', { d: smoothPath(pts), fill: TURQ_DEEP, opacity: 0.35 }, deepL);
  });

  // ------------------------------------------------------------ islands (top-down)
  interface Isle { cx: number; cy: number; rx: number; ry: number; rot: number; beachA: number; beachW: number; height: number; seed: number; sand?: number }
  const ring = (I: Isle, grow: number, n = 48, jit = 1): P[] => {
    const r2 = seeded(I.seed);
    const noise = Array.from({ length: 5 }, () => [r2(0, 6.28), r2(0.04, 0.12)]);
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      let k = 1; noise.forEach(([ph, amp], j) => { k += amp * jit * Math.sin(a * (j + 2) + ph); });
      const x = Math.cos(a) * (I.rx * k + grow), y = Math.sin(a) * (I.ry * k + grow);
      const c = Math.cos(I.rot), s = Math.sin(I.rot);
      return [I.cx + x * c - y * s, I.cy + x * s + y * c];
    });
  };
  const scallop = (pts: P[], cx: number, cy: number, amt = 0.3) => {
    let s = `M${pt(pts[0])}`;
    for (let i = 1; i <= pts.length; i++) {
      const a = pts[i - 1], b = pts[i % pts.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ox = mx - cx, oy = my - cy, l = Math.hypot(ox, oy) || 1, bulge = amt * Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.6;
      s += ` Q${f(mx + (ox / l) * bulge)} ${f(my + (oy / l) * bulge)} ${pt(b)}`;
    }
    return s + 'Z';
  };
  const ISLES: Isle[] = [
    { cx: 392, cy: 248, rx: 104, ry: 76, rot: -0.25, beachA: 2.4, beachW: 1.0, height: 16, seed: 11 },   // Poda: big, beach on its south-west
    { cx: 118, cy: 352, rx: 36, ry: 70, rot: 0.2, beachA: 1.2, beachW: 0.5, height: 28, seed: 23 },    // Chicken: tall and narrow
    { cx: 150, cy: 572, rx: 44, ry: 34, rot: 0.4, beachA: 0.4, beachW: 0.8, height: 12, seed: 37 },    // Tup
    { cx: 300, cy: 612, rx: 28, ry: 24, rot: -0.3, beachA: 3.4, beachW: 0.9, height: 10, seed: 41 },   // Tup's twin
    { cx: 520, cy: 905, rx: 120, ry: 70, rot: -0.5, beachA: 3.6, beachW: 0.7, height: 18, seed: 53 },  // Railay headland, off the corner
  ];
  const surfs: Array<{ pts: P[]; n: SVGPathElement; n2: SVGPathElement; ph: number }> = [];
  ISLES.forEach((I) => {
    const outer = ring(I, 0);
    // halos: lagoon near the shore, shallow beyond
    el('path', { d: smoothPath(ring(I, 26, 48, 1.3)), fill: TURQ_SHALLOW }, haloL);
    el('path', { d: smoothPath(ring(I, 10, 48, 1.1)), fill: LAGOON }, haloL);
    // cast shadow (sun from the top left) shows the height
    const canopy = outer.map(([x, y], i): P => {
      const a = (i / outer.length) * Math.PI * 2, d = Math.abs(((a - I.beachA + Math.PI * 3) % (Math.PI * 2)) - Math.PI), beach = smooth(I.beachW + 0.4, 0, d);
      const inset = 3 + beach * 14;
      return [x + (I.cx - x) * inset / Math.hypot(I.cx - x, I.cy - y), y + (I.cy - y) * inset / Math.hypot(I.cx - x, I.cy - y)];
    });
    el('path', { d: smoothPath(canopy.map(([x, y]): P => [x + I.height * 0.7, y + I.height])), fill: TURQ_DEEP, opacity: 0.55 }, shadowL);
    // sand and rock rim
    const sand = shape(islandL, SP * 0.9); sand.setAttribute('d', smoothPath(outer)); sand.setAttribute('fill', SAND);
    const grains: string[] = [];
    for (let k = 0; k < 60; k++) { const i = Math.floor(rnd(0, outer.length)), u = rnd(0.15, 0.85), a = outer[i], b = canopy[i]; grains.push(`M${f(lerp(a[0], b[0], u))} ${f(lerp(a[1], b[1], u))} l0.6 0.2`); }
    pen(islandL, SP * 0.45).setAttribute('d', grains.join(' '));
    // rock faces where the rim is thin: hatching from canopy to waterline on the shadow side
    const hatch: string[] = [];
    outer.forEach(([x, y], i) => {
      const c = canopy[i], d = Math.hypot(c[0] - x, c[1] - y); if (d > 8) return;
      if (x + y * 0.8 < I.cx + I.cy * 0.8) return;
      for (let k = 0; k < 3; k++) { const u = k / 3; hatch.push(`M${f(lerp(c[0], x, 0.1) + u * 2)} ${f(lerp(c[1], y, 0.1) + u * 2)} L${f(x + I.height * 0.25 + u)} ${f(y + I.height * 0.35)}`); }
    });
    pen(islandL, SP * 0.42).setAttribute('d', hatch.join(' '));
    // canopy: scalloped jungle with crowns
    const cv = shape(islandL, SP * 0.85); cv.setAttribute('d', scallop(canopy, I.cx, I.cy, 0.35));
    const poly = sampleSmooth(canopy, true, 3);
    const inside = (x: number, y: number) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
    const area = I.rx * I.ry, n = Math.round(area / 55);
    const crowns: Array<[number, number, number]> = [];
    for (let k = 0; k < n * 3 && crowns.length < n; k++) {
      const x = I.cx + rnd(-1, 1) * I.rx * 1.1, y = I.cy + rnd(-1, 1) * I.ry * 1.1, r = rnd(4.5, 8.5);
      if (!inside(x, y) || !inside(x + r * 0.7, y) || !inside(x - r * 0.7, y) || !inside(x, y + r * 0.7)) continue;
      if (crowns.some(([cx, cy, cr]) => Math.hypot(cx - x, cy - y) < (cr + r) * 0.62)) continue;
      crowns.push([x, y, r]);
    }
    crowns.sort((a, b) => a[1] - b[1]).forEach(([x, y, r]) => clump(islandL, rnd, x, y, r, r * 0.92, 0));
    // shadow ticks under crowns on the down-light side
    const sh: string[] = [];
    crowns.forEach(([x, y, r]) => { for (let k = 0; k < 4; k++) { const a = 0.2 + k * 0.32; sh.push(`M${f(x + Math.cos(a) * r * 0.9)} ${f(y + Math.sin(a) * r * 0.9)} l1.4 1.6`); } });
    pen(islandL, SP * 0.4).setAttribute('d', sh.join(' '));
    surfs.push({ pts: ring(I, 3.5, 40, 1), n: paperStroke(surfL, SP * 1.0, 0.95), n2: paperStroke(surfL, SP * 0.6, 0.7), ph: rnd(0, 6) });
  });

  // the sandbar joining Tup to its twin, a pale curve you can walk at low tide
  const BAR: P[] = [[176, 596], [210, 620], [248, 628], [276, 622]];
  el('path', { d: smoothPath([[172, 588], [210, 610], [250, 616], [280, 610], [282, 628], [248, 640], [206, 634], [168, 604]]), fill: SAND, stroke: 'currentColor', 'stroke-width': SP * 0.8 }, islandL);
  const barSurf = [paperStroke(surfL, SP * 0.9, 0.9), paperStroke(surfL, SP * 0.9, 0.9)];

  // ------------------------------------------------------------ life on the beaches
  // Poda beach: umbrellas, towels, moored longtails
  const podaBeach: P[] = [[316, 300], [334, 314], [354, 322]];
  podaBeach.forEach(([x, y], i) => {
    paint(lifeL, i % 2 ? SUN : TANG, SP * 0.6).setAttribute('d', oval(x, y, 7, 7));
    pen(lifeL, SP * 0.4).setAttribute('d', [0, 1, 2, 3].map((k) => { const a = k * Math.PI / 4; return `M${f(x - Math.cos(a) * 7)} ${f(y - Math.sin(a) * 7)} L${f(x + Math.cos(a) * 7)} ${f(y + Math.sin(a) * 7)}`; }).join(' '));
    paint(lifeL, PAPER, SP * 0.5).setAttribute('d', `M${f(x + 8)} ${f(y + 3)} l6 -2 l2 6 l-6 2Z`);
  });
  const moored: Array<[number, number, number]> = [[296, 318, 2.2], [306, 338, 2.0], [322, 350, 1.8]];
  const smallHull = (x: number, y: number, a: number, s: number, parent: Element) => {
    const gg = g(parent, { transform: `translate(${f(x)} ${f(y)}) rotate(${f(a * 57.3)}) scale(${s})` });
    shape(gg, SP * 0.9 / s).setAttribute('d', 'M-12 0 Q-10 -3.4 2 -3.2 Q10 -2.6 14 0 Q10 2.6 2 3.2 Q-10 3.4 -12 0Z');
    pen(gg, SP * 0.45 / s).setAttribute('d', 'M-8 -2 L-8 2 M-2 -2.8 L-2 2.8 M5 -2.6 L5 2.6');
    paint(gg, TANG, SP * 0.4 / s).setAttribute('d', 'M12.4 -1 L15.6 -0.6 L15.6 0.6 L12.4 1Z');
    return gg;
  };
  moored.forEach(([x, y, a]) => smallHull(x, y, a, 0.9, lifeL));

  // walkers on the sandbar (top view: shoulders, head, scissoring legs)
  const stride = curve([[0, -1], [0.5, 1], [1, -1]], 1);
  const walkers = [{ u0: 0.1, v: 0.045, col: TANG }, { u0: 0.18, v: 0.045, col: PAPER }, { u0: 0.72, v: -0.035, col: SUN }].map((w) => ({ ...w, legs: [pen(lifeL, SP * 0.7), pen(lifeL, SP * 0.7)], body: paint(lifeL, w.col, SP * 0.6), head: blot(lifeL) }));
  const barPts = sampleSmooth(BAR, false, 20);
  const along = (pts: P[], u: number): { p: P; a: number } => {
    const i = clamp(u, 0, 0.9999) * (pts.length - 1), k = Math.floor(i), fr = i - k, a = pts[k], b = pts[Math.min(pts.length - 1, k + 1)];
    return { p: [lerp(a[0], b[0], fr), lerp(a[1], b[1], fr)], a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };

  // snorkellers off Chicken island
  const snork = [[176, 300, 0.4, 0], [192, 330, 2.6, 0.3], [70, 440, -1.2, 0.6]].map(([x, y, a, ph]) => {
    const sg = g(lifeL);
    const rings = [0, 1, 2].map(() => el('ellipse', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.7 }, sg));
    const legs = [limb(sg, 2.4, SP * 0.7), limb(sg, 2.4, SP * 0.7)], fins = [blot(sg), blot(sg)];
    const arms = [limb(sg, 2.2, SP * 0.7), limb(sg, 2.2, SP * 0.7)];
    const body = paint(sg, ph > 0.5 ? SUN : TANG, SP * 0.7);
    const head = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.7 }, sg);
    const tube = pen(sg, SP * 0.8);
    return { x, y, a, ph, sg, rings, legs, fins, arms, body, head, tube };
  });
  const kick = curve([[0, -1], [0.45, 1], [1, -1]], 1);

  // ------------------------------------------------------------ the tour route and the longtail
  const ROUTE: P[] = [[446, 818], [410, 776], [330, 700], [262, 668], [206, 668], [140, 636], [92, 586], [92, 512], [130, 466], [182, 432], [190, 352], [196, 272], [232, 262], [272, 300], [292, 336], [298, 352]];
  const routePts = sampleSmooth(ROUTE, false, 24);
  const lens = [0]; for (let i = 1; i < routePts.length; i++) lens.push(lens[i - 1] + Math.hypot(routePts[i][0] - routePts[i - 1][0], routePts[i][1] - routePts[i - 1][1]));
  const total = lens[lens.length - 1];
  const at = (d: number): { p: P; a: number } => {
    let i = 1; while (i < lens.length - 1 && lens[i] < d) i++;
    const a = routePts[i - 1], b = routePts[i], fr = clamp((d - lens[i - 1]) / ((lens[i] - lens[i - 1]) || 1), 0, 1);
    return { p: [lerp(a[0], b[0], fr), lerp(a[1], b[1], fr)], a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };
  const dots: SVGCircleElement[] = [];
  for (let d = 0; d < total; d += 9) { const { p } = at(d); dots.push(el('circle', { cx: f(p[0]), cy: f(p[1]), r: 1.9, fill: 'currentColor' }, routeL)); }
  const stops = [ISLES[2], ISLES[1], ISLES[0]].map((I) => el('circle', { r: 0, fill: 'none', stroke: TANG, 'stroke-width': SP * 1.6 }, routeL));
  const boat = smallHull(0, 0, 0, 1.7, boatL);
  paint(boat, TANG, SP * 0.4).setAttribute('d', 'M-6 -2 L4 -2 L4 2 L-6 2Z');
  const wake = Array.from({ length: 2 }, () => Array.from({ length: 18 }, () => paperStroke(wakeL, SP, 1)));

  // ripples (light flecks drifting)
  const ripples = Array.from({ length: 120 }, () => ({ x: rnd(-40, W + 40), y: rnd(-40, H + 40), len: rnd(4, 10), v: rnd(1, 3), glint: rnd(0, 1) < 0.5, n: el('path', { fill: 'none', 'stroke-linecap': 'round' }, rippleL) }));
  ripples.forEach((r) => { r.n.setAttribute('stroke', r.glint ? PAPER_HEX : 'currentColor'); r.n.setAttribute('stroke-width', f(SP * (r.glint ? 0.8 : 0.4))); r.n.setAttribute('opacity', r.glint ? '0.8' : '0.3'); });

  // clouds high above, with their shadows on the sea
  const clouds = [[40, 150, 1.4, 6], [380, 520, 1.1, 5], [-60, 760, 1.6, 7]].map(([x, y, s, v]) => {
    const pts: P[] = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, k = 0.75 + rnd(0, 0.4); return [Math.cos(a) * 34 * s * k, Math.sin(a) * 18 * s * k]; });
    const d = scallop(pts, 0, 0, 0.45);
    const shG = g(cloudShL), cg = g(cloudL);
    el('path', { d, fill: TURQ_DEEP, opacity: 0.32 }, shG);
    const c = shape(cg, SP * 0.7); c.setAttribute('d', d); c.setAttribute('opacity', '0.92');
    pen(cg, SP * 0.4).setAttribute('d', `M${f(-20 * s)} ${f(6 * s)} Q0 ${f(10 * s)} ${f(22 * s)} ${f(5 * s)}`);
    return { x, y, v, shG, cg };
  });

  const cam = camera(svg, [0, 0, W, H], [18, 30, W - 36, H - 64], DUR);
  const tag = priceTag(svg, { text: '$30', x: 270, y: 452 });
  const DRAW0 = 0.15, DRAW1 = Math.max(1.2, Math.min(DUR - 0.6, 3.7));

  return {
    draw(t: number, dt: number) {
      cam(t);
      ripples.forEach((r) => { let x = r.x + r.v * t; x = ((x + 60) % (W + 120) + (W + 120)) % (W + 120) - 60; const y = r.y + Math.sin(t * 1.4 + r.x) * 0.6; r.n.setAttribute('d', `M${f(x)} ${f(y)} q${f(r.len / 2)} -1 ${f(r.len)} 0`); });
      surfs.forEach((s) => {
        const k = 0.5 + 0.5 * Math.sin(t * 1.6 + s.ph);
        const c = s.pts.reduce((a, p) => [a[0] + p[0] / s.pts.length, a[1] + p[1] / s.pts.length], [0, 0]);
        const p1 = s.pts.map(([x, y]): P => [x + (x - c[0]) * 0.03 * k, y + (y - c[1]) * 0.03 * k]);
        const p2 = s.pts.map(([x, y]): P => [x + (x - c[0]) * (0.08 + 0.04 * k), y + (y - c[1]) * (0.08 + 0.04 * k)]);
        s.n.setAttribute('d', smoothPath(p1)); s.n2.setAttribute('d', smoothPath(p2)); s.n2.setAttribute('opacity', f(0.75 - k * 0.5));
      });
      barSurf.forEach((n, i) => { const k = 0.5 + 0.5 * Math.sin(t * 1.4 + i * 3); n.setAttribute('d', smoothPath([[172, 600 + (i ? 12 : -12) * (1 + 0.3 * k)], [212, 616 + (i ? 22 : -10) + (i ? 4 : -3) * k], [250, 622 + (i ? 22 : -10) + (i ? 4 : -3) * k], [282, 616 + (i ? 16 : -12)]], false)); });

      // route draws on, the boat rides its tip
      const u = smooth(DRAW0, DRAW1, t) * 0.75 + clamp((t - DRAW0) / (DRAW1 - DRAW0), 0, 1) * 0.25, dTip = total * clamp(u, 0, 1);
      dots.forEach((dt0, i) => dt0.setAttribute('opacity', i * 9 <= dTip - 14 ? '0.85' : '0'));
      const B = at(Math.max(4, dTip));
      boat.setAttribute('transform', `translate(${f(B.p[0])} ${f(B.p[1])}) rotate(${f(B.a * 57.2958)}) scale(1.7)`);
      wake.forEach((arm, side) => arm.forEach((seg, k) => {
        const d0 = dTip - 16 - k * 5, d1 = d0 - 3.5; if (d1 < 0) { seg.setAttribute('d', ''); return; }
        const A = at(d0), C = at(d1), sp = 2 + k * 1.1, nx = -Math.sin(A.a), ny = Math.cos(A.a), sg = side ? 1 : -1;
        seg.setAttribute('d', `M${f(A.p[0] + nx * sp * sg)} ${f(A.p[1] + ny * sp * sg)} L${f(C.p[0] + nx * (sp + 1) * sg)} ${f(C.p[1] + ny * (sp + 1) * sg)}`);
        seg.setAttribute('opacity', f(Math.max(0, 0.95 - k / 18))); seg.setAttribute('stroke-width', f(SP * (1.3 - k * 0.05)));
      }));
      // a ring pulses at each island the boat reaches
      const stopD = [ISLES[2], ISLES[1], ISLES[0]].map((I) => { let best = 0, bd = 1e9; routePts.forEach((p, i) => { const d = Math.hypot(p[0] - I.cx, p[1] - I.cy); if (d < bd) { bd = d; best = lens[i]; } }); return best; });
      stops.forEach((s, i) => {
        const I = [ISLES[2], ISLES[1], ISLES[0]][i], age = (dTip - stopD[i]) / 60;
        if (age < 0) { s.setAttribute('r', '0'); s.setAttribute('opacity', '0'); return; }
        const a = clamp(age, 0, 1);
        s.setAttribute('cx', f(I.cx)); s.setAttribute('cy', f(I.cy)); s.setAttribute('r', f(Math.max(I.rx, I.ry) + 10 + a * 16)); s.setAttribute('opacity', f((1 - a) * 0.9));
      });

      walkers.forEach((w) => {
        const uu = ((w.u0 + w.v * t) % 1 + 1) % 1, { p, a } = along(barPts, uu), dir = w.v > 0 ? 0 : Math.PI, ang = a + dir;
        const ph = t * 1.8 + w.u0 * 10, s = stride(ph) * 2.2, ca = Math.cos(ang), sa = Math.sin(ang), nx = -sa, ny = ca;
        w.legs.forEach((l, i) => { const side = i ? 1 : -1, sw = s * side; l.setAttribute('d', `M${f(p[0] + nx * side * 1.2)} ${f(p[1] + ny * side * 1.2)} l${f(ca * sw)} ${f(sa * sw)}`); });
        w.body.setAttribute('d', `M${f(p[0] + nx * 3.6)} ${f(p[1] + ny * 3.6)} Q${f(p[0] + ca * 2.2)} ${f(p[1] + sa * 2.2)} ${f(p[0] - nx * 3.6)} ${f(p[1] - ny * 3.6)} Q${f(p[0] - ca * 2.4)} ${f(p[1] - sa * 2.4)} ${f(p[0] + nx * 3.6)} ${f(p[1] + ny * 3.6)}Z`);
        w.head.setAttribute('d', oval(p[0] + ca * 0.8, p[1] + sa * 0.8, 2.1, 2.1));
      });

      snork.forEach((s) => {
        const x = s.x + Math.cos(s.a) * t * 2.2, y = s.y + Math.sin(s.a) * t * 2.2;
        s.sg.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(s.a * 57.3)})`);
        const k = kick(t * 1.7 + s.ph);
        s.legs.forEach((l, i) => { const side = i ? 1 : -1, ky = side * 2 + k * side * 1.4; l.draw([[-4, side * 1.6], [-9, side * 1.8 + k * side * 0.6], [-14, ky]], [0.2, 0.3]); s.fins[i].setAttribute('d', `M${f(-14)} ${f(ky - 1.4)} L${f(-19.5)} ${f(ky - 2.2 + k * side)} L${f(-19.5)} ${f(ky + 2.2 + k * side)} L${f(-14)} ${f(ky + 1.4)}Z`); s.fins[i].setAttribute('fill', TANG); });
        s.arms.forEach((l, i) => { const side = i ? 1 : -1; l.draw([[3, side * 2.6], [8, side * 5.2], [12, side * 3.6]], [0.2, 0.3]); });
        s.body.setAttribute('d', `M-5 -3 Q2 -4.2 5 -2.6 Q6.4 0 5 2.6 Q2 4.2 -5 3 Q-6.4 0 -5 -3Z`);
        s.head.setAttribute('d', oval(8.2, 0, 2.6, 2.4));
        s.tube.setAttribute('d', `M8.6 -1.8 L8.6 -6.4 L10 -7`);
        s.rings.forEach((r, i) => { const a = ((t + i * 0.8 + s.ph) % 2.4) / 2.4; r.setAttribute('cx', f(-17)); r.setAttribute('cy', '0'); r.setAttribute('rx', f(3 + a * 12)); r.setAttribute('ry', f(2 + a * 8)); r.setAttribute('opacity', f((1 - a) * 0.8)); });
      });

      clouds.forEach((c) => {
        const x = c.x + c.v * t;
        c.cg.setAttribute('transform', `translate(${f(x)} ${f(c.y)})`);
        c.shG.setAttribute('transform', `translate(${f(x + 34)} ${f(c.y + 56)})`);
      });
      tag.draw(t);
    },
  };
}
void [H, pt, TAG_T];
