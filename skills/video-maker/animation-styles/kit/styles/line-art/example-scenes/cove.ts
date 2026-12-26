// s01 — a Railay-style cove: limestone karsts out of a turquoise bay, a longtail boat
// crossing, swimmers off a sliver of beach, gulls. Frame 0 is the reel's cover.
import { el, pen, shape, blot, paint, limb, solid, joint, place, curve, f, pt, PAPER, type Vec } from '../../../lib/ink.ts';
import { spring, pendulum, seeded } from '../../../lib/motion.ts';
import { W, H, SP, TURQ, TURQ_FAR, TURQ_SHALLOW, TURQ_DEEP, TANG, PAPER_HEX, smoothPath, sampleSmooth, edgesAt, camera, oval, clamp, lerp, smooth , DUR } from './common.ts';

type P = [number, number];
const HORIZON = 520;
const rnd = seeded(61);
const waveH = (x: number, t: number) => 1.1 * Math.sin(0.045 * x - 1.5 * t) + 0.55 * Math.sin(0.11 * x + 2.2 * t + 1);

export function buildCove(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const defs = ink.defs;
  const g = (parent: Element, attrs: Record<string, string | number> = {}) => el('g', attrs, parent);

  // sky gradient (gradients only for sky and light)
  const sky = el('linearGradient', { id: 'cv-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#F7F3EA' }, sky);
  el('stop', { offset: 0.75, 'stop-color': '#F5EDDF' }, sky);
  el('stop', { offset: 1, 'stop-color': '#F2E3CC' }, sky);
  el('rect', { x: -60, y: -60, width: W + 120, height: HORIZON + 62, fill: 'url(#cv-sky)' }, svg);

  const scene = g(svg, { filter: ink.filter });
  const cloudL = g(scene), birdL = g(scene), farL = g(scene), seaL = g(scene), reflL = g(scene), rockL = g(scene),
    rippleL = g(scene), wakeL = g(scene), boatL = g(scene), swimL = g(scene), beachL = g(scene), palmL = g(scene);

  // ------------------------------------------------------------ clouds (open loops, drifting)
  const clouds = [[70, 70, 1], [300, 46, 1.3], [470, 120, 0.9], [190, 150, 0.7]].map(([x, y, s]) => {
    const n = pen(cloudL, SP * 0.6);
    const bumps: string[] = []; let cx = -40 * s;
    while (cx < 40 * s) { const r = (6 + rnd(0, 9)) * s; bumps.push(`a${f(r)} ${f(r * 0.8)} 0 0 1 ${f(r * 1.6)} 0`); cx += r * 1.6; }
    const base = `M${f(-40 * s)} 0 ${bumps.join(' ')}`;
    const under = `M${f(-34 * s)} 3 Q0 ${f(6 * s)} ${f(30 * s)} 3`;
    n.setAttribute('d', base + ' ' + under);
    return { n, x, y, v: 1.2 + rnd(0, 1) };
  });

  // ------------------------------------------------------------ birds: three gulls and a kite
  const flap = curve([[0, 6], [0.22, -3.5], [0.5, 5], [0.62, 6.2], [1, 6]], 1);
  const gulls = [[40, 150, 13, 0.0, 0.85], [470, 96, -10, 0.4, 0.8], [250, 205, 9, 0.7, 0.65]].map(([x, y, v, ph, s]) => ({ x, y, v, ph, s, n: pen(birdL, SP * 0.85) }));
  const kite = { n: paint(birdL, PAPER_HEX, SP * 0.7), w: pen(birdL, SP * 0.5) };

  // ------------------------------------------------------------ far karsts on the horizon (diluted ink)
  const far = g(farL, { opacity: 0.5 });
  const farHumps: P[][] = [
    [[150, HORIZON], [158, 506], [170, 492], [182, 488], [192, 497], [198, HORIZON]],
    [[196, HORIZON], [204, 503], [214, 498], [222, 505], [228, HORIZON]],
    [[236, HORIZON], [240, 494], [247, 474], [256, 468], [264, 476], [268, 497], [276, HORIZON]],
    [[372, HORIZON], [378, 500], [392, 490], [404, 495], [412, 507], [420, HORIZON]],
    [[262, HORIZON], [272, 509], [286, 505], [300, HORIZON]],
  ];
  farHumps.forEach((pts) => {
    shape(far, SP * 0.8).setAttribute('d', smoothPath(pts, false) + 'Z');
    const top = pts.slice(1, -1);
    pen(far, SP * 0.45).setAttribute('d', top.map((p, i) => `M${f(p[0] + 2)} ${f(p[1] + 5)} l${f(rnd(-1, 1))} ${f(rnd(5, 12))}`).join(' '));
  });
  // a tiny longtail on the horizon
  const tinyBoat = pen(farL, SP * 0.7);

  // ------------------------------------------------------------ sea
  el('path', { d: `M-60 ${HORIZON} L${W + 60} ${HORIZON} L${W + 60} 590 L-60 590Z`, fill: TURQ_FAR }, seaL);
  el('path', { d: `M-60 588 L${W + 60} 588 L${W + 60} ${H + 60} L-60 ${H + 60}Z`, fill: TURQ }, seaL);
  pen(seaL, SP * 0.9).setAttribute('d', `M-60 ${HORIZON} L${W + 60} ${HORIZON}`);
  // shallows over the sand near the beach
  el('path', { d: `M-60 822 Q120 818 250 868 Q330 904 380 ${H + 60} L-60 ${H + 60}Z`, fill: TURQ_SHALLOW }, seaL);

  // ------------------------------------------------------------ karsts
  interface Karst { pts: P[]; base: number; notch: number; ledges: number; clumps: number; shade: 'right' | 'left'; crownDepth: number }
  const KARSTS: Karst[] = [
    { // left tower, partly off frame
      pts: [[-40, 612], [-40, 210], [-26, 176], [-6, 150], [16, 124], [34, 110], [56, 100], [80, 101], [102, 112], [120, 130], [130, 152], [138, 182], [136, 214], [130, 240], [138, 262], [150, 296], [154, 330], [150, 360], [158, 392], [170, 428], [176, 458], [186, 492], [200, 528], [210, 556], [212, 576], [204, 590], [194, 598], [192, 612]],
      base: 612, notch: 592, ledges: 5, clumps: 7, shade: 'right', crownDepth: 48,
    },
    { // right slab
      pts: [[580, 598], [580, 224], [560, 204], [536, 196], [512, 202], [494, 216], [480, 236], [470, 262], [466, 290], [458, 320], [450, 356], [448, 392], [440, 424], [436, 458], [430, 492], [424, 524], [416, 552], [408, 572], [410, 586], [418, 592], [420, 598]],
      base: 598, notch: 580, ledges: 4, clumps: 5, shade: 'left', crownDepth: 40,
    },
    { // small sea stack in the middle distance
      pts: [[300, 562], [300, 536], [304, 510], [311, 488], [322, 470], [336, 460], [350, 465], [361, 482], [366, 504], [372, 528], [376, 546], [368, 556], [370, 562]],
      base: 562, notch: 548, ledges: 1, clumps: 1, shade: 'right', crownDepth: 18,
    },
  ];
  const reflections: Array<{ x0: number; x1: number; y: number; n: SVGPathElement[] }> = [];
  KARSTS.forEach((K, ki) => {
    const poly = sampleSmooth(K.pts, false, 10);
    const d = smoothPath(K.pts, false) + 'Z';   // smooth sides, straight waterline
    const id = `cv-k${ki}`;
    const cp = el('clipPath', { id }, defs); el('path', { d }, cp);
    const top = Math.min(...poly.map((p) => p[1])), bot = K.base;
    // reflection: the rock mirrored into the water, broken by paper-coloured ripples
    const [bx0, bx1] = edgesAt(poly, bot - 20) || [0, 0];
    el('path', { d: smoothPath([[bx0 - 6, bot], [bx0 + 4, bot + 30], [(bx0 + bx1) / 2, bot + 46], [bx1 - 4, bot + 28], [bx1 + 6, bot]], false) + 'Z', fill: TURQ_DEEP, opacity: 0.5 }, reflL);
    reflections.push({ x0: bx0, x1: bx1, y: bot, n: Array.from({ length: 8 }, () => el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.9, 'stroke-linecap': 'round', opacity: 0.75 }, reflL)) });

    const R = g(rockL);
    shape(R, SP * 1.15).setAttribute('d', d);
    const inner = g(R, { 'clip-path': `url(#${id})` });
    const marks: string[] = [], fine: string[] = [];
    // streaks of stained limestone, single and in close bundles
    for (let i = 0; i < 80; i++) {
      const y0 = rnd(top + 30, bot - 20), e = edgesAt(poly, y0); if (!e) continue;
      const x = rnd(e[0] + 3, e[1] - 3), len = rnd(16, 110), n = rnd(0, 1) < 0.3 ? 3 + Math.floor(rnd(0, 2)) : 1;
      for (let b = 0; b < n; b++) {
        let s = `M${f(x + b * 1.7)} ${f(y0 + rnd(0, 4))}`, xx = x + b * 1.7;
        for (let k = 1; k <= 5; k++) { xx += rnd(-0.9, 0.9); s += ` L${f(xx)} ${f(y0 + (len * (1 - b * 0.12) * k) / 5)}`; }
        fine.push(s);
      }
    }
    // contour arcs across the bulges
    for (let i = 0; i < (K.ledges > 2 ? 7 : 2); i++) {
      const y = rnd(top + 40, bot - 40), e = edgesAt(poly, y); if (!e) continue;
      const a = lerp(e[0], e[1], rnd(0, 0.3)), b = lerp(e[0], e[1], rnd(0.55, 1)), sag = rnd(4, 10);
      marks.push(`M${f(a)} ${f(y)} Q${f((a + b) / 2)} ${f(y + sag)} ${f(b)} ${f(y + rnd(-2, 3))}`);
    }
    pen(inner, SP * 0.42).setAttribute('d', fine.join(' '));
    pen(inner, SP * 0.5).setAttribute('d', marks.join(' '));
    // hatching on the shade side, deepening toward the water
    const hatch: string[] = [];
    for (let y = top + 6; y < bot; y += 2.5) {
      const e = edgesAt(poly, y); if (!e) continue;
      const depth = (K.ledges > 2 ? 10 : 6) + 26 * smooth(top, bot, y) + 7 * Math.sin(y * 0.06);
      if (K.shade === 'right') { const x1 = e[1], x0 = x1 - depth; hatch.push(`M${f(x0 + rnd(0, 6))} ${f(y + 3)} L${f(x1)} ${f(y - 2)}`); }
      else if (y > top + 90) { const x0 = e[0] + 1, x1 = x0 + depth * 0.55; hatch.push(`M${f(x0)} ${f(y + 2)} L${f(x1 + rnd(-3, 3))} ${f(y - 2)}`); }
    }
    // short, staggered ledges, each with a tuft and its own shadow
    for (let li = 0; li < K.ledges; li++) {
      const ly = lerp(top + 60, bot - 40, (li + 0.5) / K.ledges) + rnd(-14, 14), e = edgesAt(poly, ly); if (!e) continue;
      const span = (e[1] - e[0]) * rnd(0.22, 0.42), x0 = lerp(e[0] + 4, e[1] - span - 4, rnd(0, 1)), x1 = x0 + span, tilt = rnd(-4, 4);
      pen(R, SP * 0.75).setAttribute('d', `M${f(x0)} ${f(ly)} Q${f((x0 + x1) / 2)} ${f(ly + 2.5)} ${f(x1)} ${f(ly + tilt)}`);
      for (let x = x0 + 1; x < x1 - 1; x += 2.3) { const yy = ly + (tilt * (x - x0)) / span; hatch.push(`M${f(x)} ${f(yy + 1.4)} l1.8 ${f(rnd(3, 8))}`); }
      clump(R, (x0 + x1) / 2 + rnd(-6, 6), ly - 3, span * 0.32, 5, 3);
    }
    pen(inner, SP * 0.4).setAttribute('d', hatch.join(' '));
    // patches of green clinging to the face
    for (let c = 0; c < K.clumps; c++) {
      const y = lerp(top + K.crownDepth + 20, bot - 50, rnd(0, 1)), e = edgesAt(poly, y); if (!e) continue;
      const nearEdge = rnd(0, 1) < 0.6, x = nearEdge ? (K.shade === 'right' ? e[1] - rnd(6, 18) : e[0] + rnd(6, 18)) : rnd(e[0] + 20, e[1] - 20);
      clump(R, x, y, rnd(7, 14), rnd(5, 9), 4);
    }
    // the tidal notch: an undercut in deep shadow, stalactites hanging from its lip
    const nb = edgesAt(poly, K.notch)!, lip: string[] = [];
    let ns = `M${f(nb[0] - 20)} ${f(K.notch)}`;
    for (let x = nb[0] - 20; x <= nb[1] + 20; x += 6) ns += ` L${f(x + 6)} ${f(K.notch + Math.sin(x * 0.21) * 1.4 + rnd(-0.8, 0.8))}`;
    blot(inner).setAttribute('d', ns + ` L${f(nb[1] + 20)} ${f(bot + 2)} L${f(nb[0] - 20)} ${f(bot + 2)}Z`);
    for (let x = nb[0] + 1; x < nb[1] - 1; x += rnd(1.8, 3.6)) { const y0 = K.notch + Math.sin(x * 0.21) * 1.4, len = rnd(3, 11); lip.push(`M${f(x - 0.9)} ${f(y0 - 1)} L${f(x)} ${f(y0 + len)} L${f(x + 0.9)} ${f(y0 - 1)}`); }
    el('path', { d: lip.join(' '), fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.42, 'stroke-linejoin': 'round' }, inner);
    pen(R, SP * 0.7).setAttribute('d', `M${f(nb[0] - 30)} ${f(bot)} L${f(nb[1] + 3)} ${f(bot)}`);
    // a crown of jungle over the summit, spilling down the shoulders: one canopy mass, scalloped outer edge, ragged lower edge
    const big = K.ledges > 2 ? 1 : 0.6;
    const ridge = poly.filter((p) => p[1] <= top + K.crownDepth && p[0] > -40 && p[0] < W + 40);
    const nrm = (i: number): P => { const a = ridge[Math.max(0, i - 1)], b = ridge[Math.min(ridge.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; };
    const mid = Math.floor(ridge.length / 2), tn = nrm(mid), probe = edgesAt(poly, ridge[mid][1] + tn[1] * 4);
    const flip = probe && ridge[mid][0] + tn[0] * 4 > probe[0] && ridge[mid][0] + tn[0] * 4 < probe[1] && ridge[mid][1] + tn[1] * 4 > top ? -1 : 1;
    if (ridge.length > 4) {
      const out: P[] = [], inn: P[] = [];
      ridge.forEach((p, i) => {
        const [nx, ny] = nrm(i), u = (p[1] - top) / K.crownDepth, endFade = Math.min(1, i / 4, (ridge.length - 1 - i) / 4);
        out.push([p[0] + nx * flip * 2.5 * big * endFade, p[1] + ny * flip * 2.5 * big * endFade]);
        const dep = (lerp(16, 7, u) + rnd(-3, 4)) * big * endFade;
        inn.push([p[0] - nx * flip * dep, p[1] - ny * flip * dep]);
      });
      let cs = `M${pt(out[0])}`;
      for (let i = 2; i < out.length; i += 2) {
        const a = out[i - 2], b = out[i], [nx, ny] = nrm(i - 1), bump = rnd(3.5, 7.5) * big;
        cs += ` Q${f((a[0] + b[0]) / 2 + nx * flip * bump)} ${f((a[1] + b[1]) / 2 + ny * flip * bump)} ${pt(b)}`;
      }
      for (let i = inn.length - 1; i >= 0; i -= 3) cs += ` L${pt(inn[i])}`;
      shape(R, SP * 0.75).setAttribute('d', cs + 'Z');
      const leaf: string[] = [];
      ridge.forEach((p, i) => {
        const [nx, ny] = nrm(i);
        for (let k = 0; k < 4 * big + 1; k++) {
          const dd = rnd(-1, 13) * big, x = p[0] - nx * flip * dd, y = p[1] - ny * flip * dd;
          leaf.push(`M${f(x)} ${f(y)} q${f(rnd(0.8, 1.4))} ${f(-rnd(0.8, 1.6))} ${f(rnd(1.8, 3))} ${f(rnd(-0.4, 0.4))}`);
        }
        if (i % 4 === 0) { const x = inn[i][0], y = inn[i][1]; leaf.push(`M${f(x)} ${f(y)} q${f(rnd(-1.5, 1.5))} ${f(rnd(4, 8))} ${f(rnd(-1, 1))} ${f(rnd(8, 20) * big)}`); }
      });
      pen(R, SP * 0.4).setAttribute('d', leaf.join(' '));
      // a few rounder crowns poking above the canopy
      ridge.forEach((p, i) => { if (i % 7 !== 3) return; const [nx, ny] = nrm(i); const r = rnd(6, 10) * big; clump(R, p[0] + nx * flip * r * 0.5, p[1] + ny * flip * r * 0.5, r * 1.2, r * 0.85, 0); });
      // and a couple of taller trees standing proud
      ridge.filter((_, i) => i % 13 === 6).slice(0, 3).forEach(([x, y]) => {
        const h = rnd(14, 24) * big;
        pen(R, SP * 0.7).setAttribute('d', `M${f(x)} ${f(y - 4)} Q${f(x + 1.5)} ${f(y - h * 0.5)} ${f(x + rnd(-2, 2))} ${f(y - h)}`);
        clump(R, x, y - h - 3, h * 0.6, h * 0.34, 0);
      });
    }
  });

  /** A bumpy blob of foliage: paper-filled, scalloped edge, leaf ticks inside, a few hanging vines. */
  function clump(parent: Element, cx: number, cy: number, rx: number, ry: number, vines: number) {
    const n = Math.max(6, Math.round((rx + ry) * 0.7));
    const pts: P[] = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 0.82 + rnd(0, 0.3); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k * (Math.sin(a) > 0 ? 0.75 : 1)]); }
    let s = `M${pt(pts[0])}`;
    for (let i = 1; i <= n; i++) {
      const a = pts[i - 1], b = pts[i % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ox = mx - cx, oy = my - cy, l = Math.hypot(ox, oy) || 1, bulge = 0.25 * Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.8;
      s += ` Q${f(mx + (ox / l) * bulge)} ${f(my + (oy / l) * bulge)} ${pt(b)}`;
    }
    shape(parent, SP * 0.6).setAttribute('d', s + 'Z');
    const ticks: string[] = [];
    for (let k = 0; k < (rx * ry) / 7; k++) { const a = rnd(0, Math.PI * 2), r = Math.sqrt(rnd(0, 1)) * 0.75, x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r; ticks.push(`M${f(x)} ${f(y)} q${f(rnd(0.8, 1.4))} ${f(-rnd(0.8, 1.6))} ${f(rnd(1.8, 2.8))} ${f(rnd(-0.4, 0.4))}`); }
    for (let v = 0; v < vines; v++) { const x = cx + rnd(-rx * 0.6, rx * 0.6), y = cy + ry * 0.55, len = rnd(6, 18); ticks.push(`M${f(x)} ${f(y)} q${f(rnd(-1.5, 1.5))} ${f(len / 2)} ${f(rnd(-1, 1))} ${f(len)}`); }
    pen(parent, SP * 0.38).setAttribute('d', ticks.join(' '));
  }

  // ------------------------------------------------------------ a climber on the right slab
  const climbG = g(rockL);
  const rope = pen(climbG, SP * 0.4);
  const climber = el('g', {}, climbG);
  const cTorso = paint(climber, TANG, 1.6), cHead = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': 1.6 }, climber);
  const cArms = [limb(climber, 4.4, 1.6), limb(climber, 4.4, 1.6)], cLegs = [limb(climber, 5, 1.6), limb(climber, 5, 1.6)];
  cLegs.forEach((l) => solid(l));
  const reach = curve([[0, 0], [1.4, 1], [2.6, 1], [3.6, 0], [5, 0]], 5);

  // ------------------------------------------------------------ ripples and glints
  const ripples = Array.from({ length: 150 }, (_, i) => {
    const y = HORIZON + 6 + Math.pow(rnd(0, 1), 1.25) * 420;
    const near = (y - HORIZON) / 440;
    return { x: rnd(-40, W + 40), y, len: 6 + near * 30 + rnd(0, 8), v: 2 + near * 6, glint: rnd(0, 1) < 0.35, n: el('path', { fill: 'none', 'stroke-linecap': 'round' }, rippleL), near };
  });
  ripples.forEach((r) => {
    r.n.setAttribute('stroke', r.glint ? PAPER_HEX : 'currentColor');
    r.n.setAttribute('stroke-width', f(SP * (r.glint ? 0.6 + r.near : 0.35 + r.near * 0.4)));
    r.n.setAttribute('opacity', r.glint ? '0.9' : f(0.35 + r.near * 0.3));
  });

  // ------------------------------------------------------------ the longtail boat
  const BOAT_Y = 684, FS = 0.5, FP = SP / FS, V = 17, BS = 1.22;
  const boatG = g(boatL);
  const paxL = g(boatG);
  const hull = shape(boatG, SP * 1.05);
  hull.setAttribute('d', 'M-94 -12 Q-20 -8 50 -12 Q80 -15 92 -34 Q97 -46 103 -55 Q108 -53 104 -46 Q99 -30 92 -13 Q84 3 62 6 L-82 6 Q-94 4 -94 -12Z');
  const farRail = pen(boatG, SP * 0.6); farRail.setAttribute('d', 'M-92 -13.5 Q-20 -10.5 52 -14.2 Q74 -16.5 86 -27');
  paint(boatG, TURQ_DEEP, SP * 0.6).setAttribute('d', 'M-93 -10 Q-20 -6 50 -10 Q74 -12 86 -24 L88 -18 Q74 -5.5 50 -4 Q-20 -1 -92 -4Z');
  pen(boatG, SP * 0.45).setAttribute('d', 'M-88 1 Q-10 3 72 1 M-60 -4 l0.6 9 M-20 -2 l0.6 8 M20 -3 l0.6 8 M56 -5 l0.6 9');
  // ribbons wrapped around the prow, a garland, streaming tails
  paint(boatG, TANG, SP * 0.5).setAttribute('d', 'M91 -30 L96 -33 L98 -28 L93 -25Z M95 -38 L100 -41 L101 -36 L96 -33Z M99 -46 L103 -48 L103.6 -43 L99.6 -41Z');
  const garland: string[] = []; for (let k = 0; k < 7; k++) garland.push(oval(88 + k * 1.7, -24 + k * 3.4 - k * k * 0.12, 1.1, 1.1));
  el('path', { d: garland.join(' '), fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.45 }, boatG);
  const tails = [0, 1, 2].map((k) => ({ n: paint(boatG, TANG, SP * 0.4), s: spring(28, 3.4, -12.5), k }));
  // engine on its pivot, the long shaft into the water, the tiller
  const engine = g(boatG);
  pen(engine, SP * 0.8).setAttribute('d', 'M-86 -12 L-87 -24');
  shape(engine, SP * 0.9).setAttribute('d', 'M-101 -38 Q-101 -41 -98 -41 L-80 -41 Q-77 -41 -77 -38 L-77 -27 Q-77 -24 -80 -24 L-98 -24 Q-101 -24 -101 -27Z');
  pen(engine, SP * 0.42).setAttribute('d', 'M-97 -37 l0 10 M-94 -37 l0 10 M-91 -37 l0 10 M-88 -37 l0 10 M-80 -41 l0 -6 q0 -2 2 -2');
  const shaft = pen(boatG, SP * 1.0), shaftWet = el('path', { fill: 'none', stroke: 'currentColor', 'stroke-width': SP * 0.8, 'stroke-dasharray': '2 2.4', opacity: 0.55 }, boatG);
  const tiller = pen(boatG, SP * 1.0);
  const churn = Array.from({ length: 6 }, () => el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.8, 'stroke-linecap': 'round' }, wakeL));
  const bowWave = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.9, 'stroke-linecap': 'round' }, wakeL);
  const wakeArms = [0, 1].map(() => Array.from({ length: 26 }, () => el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round' }, wakeL)));

  // the boatman, standing at the stern holding the tiller (figure space, feet on y 120)
  const man = g(boatG);
  const mLegs = [limb(man, 5.2, FP), limb(man, 5.2, FP)];
  const shorts = blot(man);
  const mFarArm = limb(man, 4.6, FP);
  const shirt = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP, 'stroke-linejoin': 'round' }, man);
  const shirtFold = pen(man, FP * 0.5);
  const mHead = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP }, man);
  const mHat = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP }, man);
  const mHatBand = blot(man);
  const mNearArm = limb(man, 4.6, FP);
  place(man, -62, -6, 1, FS);
  const lean = spring(26, 4.5), headLag = spring(40, 6);

  // two passengers, seated (lower bodies hidden behind the hull)
  const pax = [-14, 18].map((px, i) => {
    const pg = g(paxL);
    const torso = el('path', { fill: i ? PAPER : TURQ_DEEP, stroke: 'currentColor', 'stroke-width': FP }, pg);
    const head = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP }, pg);
    const hair = i ? blot(pg) : el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP }, pg);
    const band = blot(pg);
    const arm = limb(pg, 4.2, FP);
    place(pg, px, 4, 1, FS);
    return { torso, head, hair, band, arm, i, s: spring(30, 5) };
  });
  const point = curve([[0, 0], [0.9, 0], [1.8, 1], [3.8, 1], [4.8, 0], [6, 0]], 6);

  // ------------------------------------------------------------ swimmers
  const sw1 = { g: g(swimL), head: null as any, cap: null as any, arms: [] as any[], vee: null as any, kick: null as any };
  sw1.vee = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.8, 'stroke-linecap': 'round' }, sw1.g);
  sw1.kick = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.8, 'stroke-linecap': 'round' }, sw1.g);
  sw1.arms = [limb(sw1.g, 2.6, SP * 0.75), limb(sw1.g, 2.6, SP * 0.75)];
  sw1.head = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.8 }, sw1.g);
  sw1.cap = paint(sw1.g, TANG, SP * 0.6);
  const sw2 = { g: g(swimL), rings: [0, 1, 2].map(() => el('ellipse', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.7 }, swimL)), head: null as any, hair: null as any, arms: [] as any[], bob: spring(18, 3) };
  sw2.arms = [limb(sw2.g, 2.6, SP * 0.75), limb(sw2.g, 2.6, SP * 0.75)];
  sw2.head = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.8 }, sw2.g);
  sw2.hair = blot(sw2.g);

  // ------------------------------------------------------------ beach sliver and palms
  const sand = el('path', { fill: '#EFE3CB', stroke: 'currentColor', 'stroke-width': SP * 0.9 }, beachL);
  const SHORE: P[] = [[-60, 872], [40, 878], [130, 896], [210, 924], [270, 952], [300, 990]];
  sand.setAttribute('d', smoothPath(SHORE, false) + ` L-60 990Z`);
  const wash = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 1.1, 'stroke-linecap': 'round' }, beachL);
  const wash2 = pen(beachL, SP * 0.45);
  const grains: string[] = [];
  for (let i = 0; i < 70; i++) { const x = rnd(-20, 240), y = rnd(886, 960); if (y > 872 + (x + 60) * 0.25 + 6) grains.push(`M${f(x)} ${f(y)} l0.6 0.2`); }
  pen(beachL, SP * 0.5).setAttribute('d', grains.join(' '));
  // footprints toward the water
  const prints: string[] = []; for (let k = 0; k < 7; k++) { const x = 30 + k * 13, y = 950 - k * 8; prints.push(oval(x + (k % 2) * 3, y, 1.6, 0.9)); }
  el('path', { d: prints.join(' '), fill: 'currentColor', opacity: 0.45 }, beachL);

  const palms = [
    { root: [-14, 980] as P, top: [96, 812] as P, bend: 24, fronds: 8, s: 1 },
    { root: [40, 990] as P, top: [26, 852] as P, bend: -10, fronds: 7, s: 0.8 },
  ].map((pm) => {
    const trunk = shape(palmL, SP * 0.9);
    const rings = pen(palmL, SP * 0.45);
    const [rx, ry] = pm.root, [tx, ty] = pm.top, cx = (rx + tx) / 2 + pm.bend, cy = (ry + ty) / 2;
    const pt2 = (u: number): P => [(1 - u) * (1 - u) * rx + 2 * (1 - u) * u * cx + u * u * tx, (1 - u) * (1 - u) * ry + 2 * (1 - u) * u * cy + u * u * ty];
    const L: P[] = [], R: P[] = [], rs: string[] = [];
    for (let k = 0; k <= 14; k++) {
      const u = k / 14, p = pt2(u), q = pt2(Math.min(1, u + 0.02)), o = pt2(Math.max(0, u - 0.02));
      const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = (5.5 - 2.5 * u) * pm.s;
      L.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]); R.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
      if (k > 0 && k < 14) rs.push(`M${pt(L[k])} Q${f(p[0] + dx * 2)} ${f(p[1] + dy * 2 + 1)} ${pt(R[k])}`);
    }
    trunk.setAttribute('d', 'M' + L.map(pt).join('L') + 'L' + R.slice().reverse().map(pt).join('L') + 'Z');
    rings.setAttribute('d', rs.join(' '));
    const nuts = el('path', { d: [oval(tx - 3, ty + 4, 2.6, 2.6), oval(tx + 2.4, ty + 5, 2.4, 2.4), oval(tx, ty + 7.5, 2.4, 2.4)].join(' '), fill: 'currentColor' }, palmL);
    void nuts;
    const fr = Array.from({ length: pm.fronds }, (_, i) => {
      const a0 = -Math.PI + (i / (pm.fronds - 1)) * Math.PI * 1.15 - 0.1 + rnd(-0.12, 0.12);
      return { a0, len: (34 + rnd(-6, 10)) * pm.s, p: pendulum(9 + rnd(-2, 2), 1.4), rib: pen(palmL, SP * 0.75), lv: pen(palmL, SP * 0.5) };
    });
    return { top: pm.top, fr };
  });

  // ------------------------------------------------------------ camera: slow push-in toward the boat
  const cam = camera(svg, [0, 0, W, H], [22, 52, W - 44, H - 79], DUR);

  // ============================================================ per frame
  const wakeSpan = 3.2;
  return {
    get boatX() { return 228 + V * T; },
    draw(t: number, dt: number) {
      T = t;
      cam(t);
      const breeze = 0.35 + 0.15 * Math.sin(t * 0.5);

      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      gulls.forEach((b) => {
        const x = b.x + b.v * t, y = b.y + Math.sin(t * 0.9 + b.ph * 6) * 2, k = flap(t / 0.75 + b.ph) * b.s, w = 9 * b.s, dir = Math.sign(b.v);
        b.n.setAttribute('d', `M${f(x - w)} ${f(y + k * 0.4)} Q${f(x - w * 0.45)} ${f(y - k)} ${f(x)} ${f(y)} Q${f(x + w * 0.45)} ${f(y - k)} ${f(x + w)} ${f(y + k * 0.4)} M${f(x)} ${f(y)} l${f(dir * 1.6)} 0.8`);
      });
      { const a = t * 0.35 + 1.2, kx = 436 + Math.cos(a) * 34, ky = 160 + Math.sin(a) * 9, bank = Math.cos(a) * 0.25;
        kite.n.setAttribute('d', `M${f(kx - 14)} ${f(ky - 1 + bank * 8)} Q${f(kx - 6)} ${f(ky - 5)} ${f(kx)} ${f(ky)} Q${f(kx + 6)} ${f(ky - 5)} ${f(kx + 14)} ${f(ky - 1 - bank * 8)} Q${f(kx + 6)} ${f(ky + 1)} ${f(kx)} ${f(ky + 3)} Q${f(kx - 6)} ${f(ky + 1)} ${f(kx - 14)} ${f(ky - 1 + bank * 8)}Z`);
        kite.w.setAttribute('d', `M${f(kx - 1.6)} ${f(ky + 2.6)} l1.6 4 l1.6 -4`); }
      { const x = 218 + t * 2; tinyBoat.setAttribute('d', `M${f(x)} 528 L${f(x + 16)} 528 Q${f(x + 20)} 527 ${f(x + 22)} 522 M${f(x + 3)} 528 l0 -4 l2 0`); }

      // ripples and reflections
      ripples.forEach((r) => {
        let x = r.x + r.v * t; x = ((x + 60) % (W + 120) + (W + 120)) % (W + 120) - 60;
        const y = r.y + waveH(x, t) * (0.2 + r.near * 0.6), bow = 0.8 + r.near * 1.6;
        r.n.setAttribute('d', `M${f(x)} ${f(y)} Q${f(x + r.len / 2)} ${f(y - bow)} ${f(x + r.len)} ${f(y)}`);
      });
      reflections.forEach((rf) => rf.n.forEach((s, k) => {
        const y = rf.y + 5 + k * 5.2, w = (rf.x1 - rf.x0) * (0.25 + 0.1 * Math.sin(t * 1.3 + k * 2.1)), cx = rf.x0 + (rf.x1 - rf.x0) * (0.3 + 0.4 * ((k * 0.37) % 1)) + Math.sin(t * 1.1 + k) * 4;
        s.setAttribute('d', `M${f(cx - w / 2)} ${f(y)} L${f(cx + w / 2)} ${f(y)}`);
      }));

      // climber: reaches up now and then; rope from an anchor near the top
      { const r = reach(t + 1.1), cx = 436, cy = 470 - r * 1.2, s = 0.17;
        climber.setAttribute('transform', `translate(${f(cx)} ${f(cy)}) scale(${s}) translate(-40 -120)`);
        rope.setAttribute('d', `M462 262 Q${f(cx + 6)} 360 ${f(cx + 1)} ${f(cy - 8)} M${f(cx)} ${f(cy - 6)} Q${f(cx + 10)} 520 ${f(cx + 3)} 556`);
        const hip: Vec = [40, 74], sh: Vec = [44, 48 - r * 2];
        cTorso.setAttribute('d', `M${f(hip[0] - 5)} ${f(hip[1])} L${f(sh[0] - 6)} ${f(sh[1])} Q${f(sh[0])} ${f(sh[1] - 3)} ${f(sh[0] + 6)} ${f(sh[1])} L${f(hip[0] + 6)} ${f(hip[1])}Z`);
        cHead.setAttribute('d', oval(sh[0] + 2, sh[1] - 9, 4.6, 5.4));
        cArms[0].draw([[sh[0] + 3, sh[1] + 2], [sh[0] + 12, sh[1] - 12 - r * 6], [sh[0] + 6, sh[1] - 26 - r * 14]]);
        cArms[1].draw([[sh[0] - 3, sh[1] + 2], [sh[0] - 12, sh[1] - 8], [sh[0] - 8, sh[1] - 22]]);
        cLegs[0].draw([hip, [hip[0] + 12, hip[1] + 16 - r * 6], [hip[0] + 6, hip[1] + 40 - r * 10]]);
        cLegs[1].draw([hip, [hip[0] - 10, hip[1] + 20], [hip[0] - 6, hip[1] + 44]]); }

      // ---- boat: constant speed, bob and pitch from the waves through a pendulum
      const X = 214 + V * t;
      const bob = waveH(X, t) * 0.7;
      const slope = waveH(X + 60, t) - waveH(X - 60, t);
      pitchP.step(slope * 0.9, dt);
      const pitch = pitchP.a * 2.4 - 0.6;  // degrees, slight bow-up trim from the engine
      boatG.setAttribute('transform', `translate(${f(X)} ${f(BOAT_Y + bob)}) rotate(${f(pitch)}) scale(${BS})`);
      // shaft into the water and the prop churn
      const shaftTip: Vec = [-178, 9];
      shaft.setAttribute('d', `M-90 -30 L${f(-160)} ${f(-1)}`);
      shaftWet.setAttribute('d', `M-160 -1 L${pt(shaftTip)}`);
      tiller.setAttribute('d', `M-80 -32 L${f(-56)} ${f(-31.4)} L${f(-51)} ${f(-31.2)}`);
      const prop: Vec = [X - 158 * BS, BOAT_Y + bob + 2 * BS];
      churn.forEach((c, i) => {
        const a = t * 7 + i * 1.3, r = 3 + (i % 3) * 2.2, ox = -8 - i * 5 + Math.sin(a) * 2;
        c.setAttribute('d', `M${f(prop[0] + ox - r)} ${f(prop[1] + 1)} q${f(r)} ${f(-r * 0.8 - Math.cos(a) * 1.2)} ${f(r * 2)} 0`);
        c.setAttribute('opacity', f(0.95 - i * 0.12));
      });
      { const bx = X + 66 * BS, by = BOAT_Y + bob + 6;
        bowWave.setAttribute('d', `M${f(bx - 10)} ${f(by + 1)} q6 -4 12 -1 q3 2 6 0 M${f(bx - 22)} ${f(by + 3)} q5 -2 9 0`); }
      // wake: analytic, so frame 0 already has its trail
      wakeArms.forEach((arm, side) => arm.forEach((seg, k) => {
        const a0 = (k / arm.length) * wakeSpan, a1 = ((k + 0.7) / arm.length) * wakeSpan;
        const p = (a: number): Vec => { const x = prop[0] - 6 - V * a * 1.0; const spread = 2 + 9 * a; return [x, BOAT_Y + 2 + (side ? spread : -spread * 0.32) + waveH(x, t) * 0.5]; };
        const A = p(a0), B = p(a1);
        seg.setAttribute('d', `M${pt(A)} L${pt(B)}`);
        seg.setAttribute('stroke-width', f(SP * (1.2 - 0.6 * (a0 / wakeSpan))));
        seg.setAttribute('opacity', f(Math.max(0, 0.95 - a0 / wakeSpan) * (k % 3 === 2 ? 0.35 : 1)));
      }));
      // ribbon tails stream behind the prow tip
      tails.forEach((r) => {
        const fl = r.s.step(-10 - breeze * 6, dt), tip: Vec = [103, -54];
        const pts: Vec[] = [];
        for (let j = 0; j <= 5; j++) { const u = j / 5; pts.push([tip[0] + fl * u * (1 + r.k * 0.25) - u * 2, tip[1] + 2 + r.k * 2.2 + u * (4 + r.k * 2) + Math.sin(t * 8 + u * 5 + r.k) * 1.4 * u]); }
        const back = pts.slice().reverse().map(([x, y]): Vec => [x + 0.4, y + 1.6]);
        r.n.setAttribute('d', 'M' + pts.map(pt).join('L') + 'L' + back.map(pt).join('L') + 'Z');
      });
      // boatman: legs braced, body counters the pitch through a spring
      const ln = lean.step(-pitch * 1.6, dt) * Math.PI / 180;
      const hl = headLag.step(ln, dt);
      const hip: Vec = [40.5, 71];
      const ank: Vec[] = [[31, 118.6], [50, 118.6]];
      ank.forEach((a, i) => mLegs[i].draw([hip, joint(hip, a, 25, 25, 1), a], [0.2, 0.5]));
      shorts.setAttribute('d', `M${f(hip[0] - 6)} ${f(hip[1] - 2)} L${f(hip[0] + 7)} ${f(hip[1] - 2)} L${f(hip[0] + 10)} ${f(hip[1] + 13)} L${f(hip[0] + 2)} ${f(hip[1] + 14)} L${f(hip[0])} ${f(hip[1] + 6)} L${f(hip[0] - 3)} ${f(hip[1] + 14)} L${f(hip[0] - 10)} ${f(hip[1] + 12)}Z`);
      const sh: Vec = [hip[0] + Math.sin(ln) * 27 + 1.5, hip[1] - Math.cos(ln) * 27];
      shirt.setAttribute('d', `M${f(hip[0] - 6.5)} ${f(hip[1] + 1)} L${f(sh[0] - 6.5)} ${f(sh[1] + 2)} Q${f(sh[0])} ${f(sh[1] - 2.8)} ${f(sh[0] + 6)} ${f(sh[1] + 2)} L${f(hip[0] + 7.5)} ${f(hip[1] + 1)} Q${f(hip[0])} ${f(hip[1] + 3)} ${f(hip[0] - 6.5)} ${f(hip[1] + 1)}Z`);
      shirtFold.setAttribute('d', `M${f(sh[0] + 1)} ${f(sh[1] + 6)} Q${f((sh[0] + hip[0]) / 2 + 2)} ${f((sh[1] + hip[1]) / 2)} ${f(hip[0] + 2)} ${f(hip[1] - 2)}`);
      const hc: Vec = [sh[0] + Math.sin(hl) * 9 + 1.5, sh[1] - Math.cos(hl) * 9 - 1];
      mHead.setAttribute('d', oval(hc[0], hc[1], 4.2, 5.1));
      mHat.setAttribute('d', `M${f(hc[0] - 9)} ${f(hc[1] - 2.4)} Q${f(hc[0])} ${f(hc[1] - 4.6)} ${f(hc[0] + 9.5)} ${f(hc[1] - 2.2)} Q${f(hc[0] + 5)} ${f(hc[1] - 3.6)} ${f(hc[0] + 4.6)} ${f(hc[1] - 7)} Q${f(hc[0])} ${f(hc[1] - 10)} ${f(hc[0] - 4.4)} ${f(hc[1] - 7)} Q${f(hc[0] - 5)} ${f(hc[1] - 3.6)} ${f(hc[0] - 9)} ${f(hc[1] - 2.4)}Z`);
      mHatBand.setAttribute('d', `M${f(hc[0] - 4.6)} ${f(hc[1] - 4.8)} Q${f(hc[0])} ${f(hc[1] - 6)} ${f(hc[0] + 4.8)} ${f(hc[1] - 4.6)} L${f(hc[0] + 4.7)} ${f(hc[1] - 3.4)} Q${f(hc[0])} ${f(hc[1] - 4.8)} ${f(hc[0] - 4.7)} ${f(hc[1] - 3.6)}Z`);
      // near hand on the tiller (local (-56,-31.4) → figure space), far hand on the hip
      const handN: Vec = [40 + (-56 + 62) / FS, 120 + (-31.4 + 6) / FS];
      const sN: Vec = [sh[0] + 2, sh[1] + 3], sF: Vec = [sh[0] - 2, sh[1] + 3];
      mNearArm.draw([sN, joint(sN, handN, 13.5, 13.5, -1), handN], [0.2, 0.4]);
      const handF: Vec = [hip[0] - 7, hip[1] - 1];
      mFarArm.draw([sF, joint(sF, handF, 13, 13, -1), handF], [0.2, 0.4]);
      // passengers: one points up at the cliffs, both sway with the boat
      pax.forEach((p) => {
        const sway = p.s.step(-pitch * 1.2, dt) * Math.PI / 180;
        const hipP: Vec = [40, 104], shP: Vec = [hipP[0] + Math.sin(sway) * 28 + 2, hipP[1] - Math.cos(sway) * 28];
        p.torso.setAttribute('d', `M${f(hipP[0] - 7)} ${f(hipP[1])} L${f(shP[0] - 7)} ${f(shP[1] + 2)} Q${f(shP[0])} ${f(shP[1] - 2.6)} ${f(shP[0] + 6.5)} ${f(shP[1] + 2)} L${f(hipP[0] + 8)} ${f(hipP[1])}Z`);
        const hcP: Vec = [shP[0] + 1.6, shP[1] - 9];
        p.head.setAttribute('d', oval(hcP[0], hcP[1], 4, 4.9));
        if (p.i === 0) { // sun hat with a dark band
          p.hair.setAttribute('d', `M${f(hcP[0] - 10)} ${f(hcP[1] - 2)} Q${f(hcP[0])} ${f(hcP[1] - 5.4)} ${f(hcP[0] + 10)} ${f(hcP[1] - 2)} Q${f(hcP[0] + 5)} ${f(hcP[1] - 3.4)} ${f(hcP[0] + 4.4)} ${f(hcP[1] - 7.6)} Q${f(hcP[0])} ${f(hcP[1] - 10)} ${f(hcP[0] - 4.4)} ${f(hcP[1] - 7.6)} Q${f(hcP[0] - 5)} ${f(hcP[1] - 3.4)} ${f(hcP[0] - 10)} ${f(hcP[1] - 2)}Z`);
          p.band.setAttribute('d', `M${f(hcP[0] - 4.5)} ${f(hcP[1] - 5)} L${f(hcP[0] + 4.5)} ${f(hcP[1] - 5)} L${f(hcP[0] + 4.4)} ${f(hcP[1] - 3.6)} L${f(hcP[0] - 4.4)} ${f(hcP[1] - 3.6)}Z`);
          const sP: Vec = [shP[0] + 2, shP[1] + 3], hand: Vec = [shP[0] + 14, shP[1] + 14];
          p.arm.draw([sP, joint(sP, hand, 12, 12, -1), hand], [0.2, 0.4]);
        } else { // hair in a bun, arm rises to point at the karst
          p.hair.setAttribute('d', `M${f(hcP[0] - 4.3)} ${f(hcP[1] - 0.5)} Q${f(hcP[0] - 4.6)} ${f(hcP[1] - 6)} ${f(hcP[0])} ${f(hcP[1] - 5.6)} Q${f(hcP[0] + 4.4)} ${f(hcP[1] - 5)} ${f(hcP[0] + 4.2)} ${f(hcP[1] - 1.6)} Q${f(hcP[0] - 1)} ${f(hcP[1] - 3.4)} ${f(hcP[0] - 4.3)} ${f(hcP[1] - 0.5)}Z ${oval(hcP[0] - 3.4, hcP[1] - 6.4, 2.4, 2.2)}`);
          p.band.setAttribute('d', '');
          const u = point(t + 0.6), sP: Vec = [shP[0] + 2, shP[1] + 3];
          const hand: Vec = [lerp(shP[0] + 12, shP[0] + 21, u), lerp(shP[1] + 16, shP[1] - 14, u)];
          p.arm.draw([sP, joint(sP, hand, 12, 12.5, -1), hand], [0.2, 0.4]);
        }
      });

      // ---- swimmers
      { const x = 372 - 4.5 * t, y = 806 + waveH(x, t) * 0.5, ph = t / 1.5;
        sw1.head.setAttribute('d', oval(x, y - 2.2, 3.4, 2.7));
        sw1.cap.setAttribute('d', `M${f(x - 3.4)} ${f(y - 2.6)} Q${f(x - 3)} ${f(y - 5.8)} ${f(x + 0.6)} ${f(y - 5.4)} Q${f(x + 3.6)} ${f(y - 4.8)} ${f(x + 2.6)} ${f(y - 2.6)}Z`);
        sw1.arms.forEach((a: any, i: number) => {
          const u = ((ph + i * 0.5) % 1), sh: Vec = [x + 4, y];
          if (u < 0.5) { const s = u / 0.5, ang = Math.PI * (1 - s); const hand: Vec = [sh[0] + Math.cos(ang) * 12, sh[1] - Math.sin(ang) * 9 + 1];
            a.draw([sh, [sh[0] + Math.cos(ang) * 6, sh[1] - Math.sin(ang) * 8.5 - 2], hand], [0.2, 0.3]); a.g.setAttribute('opacity', 1); }
          else a.g.setAttribute('opacity', 0);
        });
        const kp = (t * 3.1) % 1;
        sw1.kick.setAttribute('d', `M${f(x + 20)} ${f(y)} q2 ${f(-2 - kp * 2)} 4 0 M${f(x + 25)} ${f(y + 1)} q1.6 ${f(-1.4 - (1 - kp) * 2)} 3.2 0`);
        sw1.vee.setAttribute('d', `M${f(x - 5)} ${f(y + 0.5)} q8 -1 22 2 M${f(x - 4)} ${f(y + 1.6)} q10 2 24 5`); }
      { const x = 448, by = sw2.bob.step(waveH(x, t) * 1.2, dt), y = 836 + by;
        sw2.head.setAttribute('d', oval(x, y - 3, 3.5, 4));
        sw2.hair.setAttribute('d', `M${f(x - 3.6)} ${f(y - 2.4)} Q${f(x - 4)} ${f(y - 7.6)} ${f(x + 0.4)} ${f(y - 7.2)} Q${f(x + 4)} ${f(y - 6.8)} ${f(x + 3.6)} ${f(y - 3.4)} Q${f(x)} ${f(y - 5)} ${f(x - 3.6)} ${f(y - 2.4)}Z`);
        const sc = Math.sin(t * 2.4) * 0.5 + 0.5;
        sw2.arms[0].draw([[x - 3, y + 1], [x - 9, y + 1.5], [x - 14 - sc * 3, y + 0.4]], [0.2, 0.3]);
        sw2.arms[1].draw([[x + 3, y + 1], [x + 9, y + 1.5], [x + 14 + sc * 3, y + 0.4]], [0.2, 0.3]);
        sw2.rings.forEach((r, i) => { const a = ((t + i * 0.9) % 2.7) / 2.7; r.setAttribute('cx', f(x)); r.setAttribute('cy', f(y + 1)); r.setAttribute('rx', f(8 + a * 26)); r.setAttribute('ry', f(1.6 + a * 4.6)); r.setAttribute('opacity', f((1 - a) * 0.9)); }); }

      // ---- beach wash: the wave slides up the sand and back
      { const u = (t / 5.2 + 0.35) % 1, k = u < 0.45 ? smooth(0, 1, u / 0.45) : 1 - smooth(0, 1, (u - 0.45) / 0.55);
        const sh = SHORE.map(([x, y]): P => [x - 4 - k * 4, y - 8 + k * 12]);
        wash.setAttribute('d', smoothPath(sh, false));
        const sh2 = SHORE.map(([x, y], i): P => [x - 8 - k * 2, y - 14 + k * 6 + Math.sin(i * 2 + t) * 1.2]);
        wash2.setAttribute('d', smoothPath(sh2, false)); }

      // ---- palm fronds on pendulums in the breeze
      palms.forEach((pm) => pm.fr.forEach((fr, i) => {
        const a = fr.a0 + fr.p.step(breeze * 0.5 * Math.cos(fr.a0) + Math.sin(t * 1.7 + i) * 0.06, dt) * 0.25;
        const [tx, ty] = pm.top, droop = 0.8;
        const pts: Vec[] = [];
        for (let j = 0; j <= 8; j++) { const u = j / 8, r = fr.len * u; pts.push([tx + Math.cos(a) * r, ty + Math.sin(a) * r + droop * r * u * 0.9]); }
        fr.rib.setAttribute('d', 'M' + pts.map(pt).join('L'));
        const lv: string[] = [];
        for (let j = 2; j <= 8; j++) { const [x, y] = pts[j], [px, py] = pts[j - 1], dx = x - px, dy = y - py, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, s = 7 * (1 - j / 10);
          lv.push(`M${f(x)} ${f(y)} q${f(nx * s * 0.5 + dx * 0.4)} ${f(ny * s * 0.5 + dy * 0.4 + 2)} ${f(nx * s + dx * 0.6)} ${f(ny * s + dy * 0.6 + 4)}`);
          lv.push(`M${f(x)} ${f(y)} q${f(-nx * s * 0.5 + dx * 0.4)} ${f(-ny * s * 0.5 + dy * 0.4 + 2)} ${f(-nx * s + dx * 0.6)} ${f(-ny * s + dy * 0.6 + 4)}`); }
        fr.lv.setAttribute('d', lv.join(' '));
      }));
    },
  };
}
let T = 0;
const pitchP = pendulum(6, 1.6);
void clamp;
