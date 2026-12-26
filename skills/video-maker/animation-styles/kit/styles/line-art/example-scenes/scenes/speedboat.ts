// s06 — a white speedboat skipping over the waves toward Phi Phi's towering cliffs and a bright bay; spray, a long wake,
// passengers in life vests with hair streaming. The cliffs grow slowly as the boat closes in.
import { el, pen, shape, blot, paint, limb, curve, f, pt, PAPER, type Vec } from '../../../../lib/ink.ts';
import { spring, seeded } from '../../../../lib/motion.ts';
import { W, H, SP, TURQ, TURQ_FAR, TURQ_SHALLOW, TURQ_DEEP, TANG, SUN, PAPER_HEX, smoothPath, camera, oval, clamp, lerp, smooth, DUR, priceTag } from '../common.ts';
import { karst, clump, GULL_KEYS, paperStroke, type P } from './fb-kit.ts';

const HORIZON = 486;
const LAGOON = '#BFE3D6', SAND = '#F1E6CF';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const defs = ink.defs, rnd = seeded(606);
  const g = (parent: Element, attrs: Record<string, string | number> = {}) => el('g', attrs, parent);

  const sky = el('linearGradient', { id: 'sb-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  [[0, '#F6F2E8'], [0.7, '#F5EEE0'], [1, '#F1E4CC']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, sky));
  el('rect', { x: -60, y: -60, width: W + 120, height: HORIZON + 62, fill: 'url(#sb-sky)' }, svg);

  const scene = g(svg, { filter: ink.filter });
  const cloudL = g(scene), birdL = g(scene), farL = g(scene), seaL = g(scene), cliffG = g(scene), rippleL = g(scene), wakeL = g(scene),
    sprayBackL = g(scene), boatL = g(scene), sprayL = g(scene);

  // clouds
  const clouds = [[80, 90, 1.2], [330, 60, 1.4], [480, 150, 0.9], [210, 190, 0.7]].map(([x, y, s]) => {
    const n = pen(cloudL, SP * 0.6), bumps: string[] = []; let cx = -40 * s;
    while (cx < 40 * s) { const r = (6 + rnd(0, 9)) * s; bumps.push(`a${f(r)} ${f(r * 0.8)} 0 0 1 ${f(r * 1.6)} 0`); cx += r * 1.6; }
    n.setAttribute('d', `M${f(-40 * s)} 0 ${bumps.join(' ')} M${f(-34 * s)} 3 Q0 ${f(6 * s)} ${f(30 * s)} 3`);
    return { n, x, y, v: -2 - rnd(0, 1.5) };
  });
  const flap = curve(GULL_KEYS, 1);
  const gulls = [[220, 250, 7, 0.1, 0.8], [256, 236, 7.5, 0.5, 0.7], [470, 300, -5, 0.3, 0.75]].map(([x, y, v, ph, s]) => ({ x, y, v, ph, s, n: pen(birdL, SP * 0.85) }));

  // far islands
  const far = g(farL, { opacity: 0.5 });
  ([[[-20, HORIZON], [-10, 470], [10, 458], [30, 462], [44, HORIZON]], [[250, HORIZON], [256, 474], [270, 466], [282, 472], [290, HORIZON]]] as P[][]).forEach((p) => shape(far, SP * 0.8).setAttribute('d', smoothPath(p, false) + 'Z'));

  // sea
  el('path', { d: `M-60 ${HORIZON} L${W + 60} ${HORIZON} L${W + 60} 560 L-60 560Z`, fill: TURQ_FAR }, seaL);
  el('path', { d: `M-60 558 L${W + 60} 558 L${W + 60} ${H + 60} L-60 ${H + 60}Z`, fill: TURQ }, seaL);
  pen(seaL, SP * 0.9).setAttribute('d', `M-60 ${HORIZON} L${W + 60} ${HORIZON}`);

  // ------------------------------------------------------------ Phi Phi: two cliff walls and the bright bay between them
  const cliffs = g(cliffG);
  // the bay between the walls: lagoon, beach, palms, a few boats
  el('path', { d: `M250 ${HORIZON} L250 470 Q300 466 360 467 Q420 466 430 470 L430 ${HORIZON}Z`, fill: LAGOON }, cliffs);
  const beach = shape(cliffs, SP * 0.7); beach.setAttribute('d', `M262 466 Q320 458 420 462 L420 468 Q330 465 262 470Z`); beach.setAttribute('fill', SAND);
  for (let k = 0; k < 9; k++) {
    const x = 272 + k * 17 + rnd(-4, 4), y = 461 - rnd(0, 2), h = rnd(10, 16);
    pen(cliffs, SP * 0.55).setAttribute('d', `M${f(x)} ${f(y)} Q${f(x + 1.5)} ${f(y - h * 0.5)} ${f(x + rnd(-2, 2))} ${f(y - h)}`);
    const tx = x, ty = y - h, fr: string[] = [];
    for (let j = 0; j < 6; j++) { const a = -Math.PI + (j / 5) * Math.PI * 1.1; fr.push(`M${f(tx)} ${f(ty)} q${f(Math.cos(a) * 3)} ${f(Math.sin(a) * 3 - 1)} ${f(Math.cos(a) * 6)} ${f(Math.sin(a) * 4 + 2)}`); }
    pen(cliffs, SP * 0.45).setAttribute('d', fr.join(' '));
  }
  [[300, 478], [352, 480], [396, 477]].forEach(([x, y]) => { pen(cliffs, SP * 0.6).setAttribute('d', `M${x - 8} ${y} L${x + 6} ${y} Q${x + 9} ${y - 1} ${x + 10} ${y - 4}`); });
  const KS = [
    { pts: [[-40, HORIZON], [-40, 210], [-14, 186], [16, 170], [44, 166], [70, 176], [92, 196], [108, 222], [124, 250], [150, 270], [176, 292], [196, 320], [214, 352], [226, 390], [240, 426], [252, 456], [260, 476], [258, HORIZON]] as P[], base: HORIZON, notch: 474, ledges: 5, clumps: 8, shade: 'right' as const, crownDepth: 40 },
    { pts: [[600, HORIZON], [600, 170], [574, 150], [546, 140], [518, 146], [496, 164], [478, 190], [466, 224], [458, 262], [446, 300], [438, 340], [432, 380], [428, 420], [422, 452], [418, 474], [420, HORIZON]] as P[], base: HORIZON, notch: 474, ledges: 5, clumps: 7, shade: 'left' as const, crownDepth: 44 },
  ];
  KS.forEach((K, i) => karst(cliffs, defs, `sb-k${i}`, K, rnd, W));
  // a little sea stack at the bay mouth
  karst(cliffs, defs, 'sb-k2', { pts: [[322, HORIZON], [324, 470], [330, 452], [340, 442], [350, 446], [356, 462], [360, HORIZON]], base: HORIZON, notch: 480, ledges: 0, clumps: 0, shade: 'right', crownDepth: 10, streaks: 10 }, rnd, W);
  // waterline froth under the cliffs
  const froth = Array.from({ length: 16 }, (_, i) => ({ x: i < 8 ? -20 + i * 34 : 420 + (i - 8) * 24, n: paperStroke(cliffs, SP * 0.9, 0.85) }));

  // ------------------------------------------------------------ ripples streaming past (the boat moves right)
  const waveH = (x: number, t: number) => 1.2 * Math.sin(0.05 * x + 3.4 * t) + 0.6 * Math.sin(0.13 * x - 2 * t + 1);
  const ripples = Array.from({ length: 160 }, () => {
    const y = HORIZON + 6 + Math.pow(rnd(0, 1), 1.2) * 470, near = (y - HORIZON) / 470, glint = rnd(0, 1) < 0.35;
    return { x: rnd(-60, W + 60), y, near, len: 6 + near * 34 + rnd(0, 8), v: 6 + near * 110, n: el('path', { fill: 'none', 'stroke-linecap': 'round', stroke: glint ? PAPER_HEX : 'currentColor', 'stroke-width': f(SP * (glint ? 0.6 + near * 1.1 : 0.35 + near * 0.45)), opacity: glint ? '0.9' : f(0.32 + near * 0.3) }, rippleL) };
  });

  // ------------------------------------------------------------ the speedboat (local: facing +x, waterline y 0)
  const BS = 1.6, BX = 246, BY = 700;
  const boat = g(boatL);
  const paxBack = g(boat);
  // canopy and posts
  const canopy = g(boat);
  pen(canopy, SP * 0.8 / BS).setAttribute('d', 'M-50 -16 L-50 -50 M-12 -16 L-12 -52 M26 -18 L26 -52');
  paint(canopy, SUN, SP * 0.9 / BS).setAttribute('d', 'M-62 -50 Q-20 -55 40 -54 Q44 -53 44 -50 L42 -48 Q-20 -50 -60 -47 Q-64 -48 -62 -50Z');
  pen(canopy, SP * 0.45 / BS).setAttribute('d', 'M-40 -51.5 L-40 -48.5 M-20 -52.5 L-20 -49.5 M0 -53 L0 -50 M20 -53 L20 -50');
  const paxFront = g(boat);
  const hull = shape(boat, SP * 1.05 / BS);
  hull.setAttribute('d', 'M-80 -14 L52 -16 Q76 -18 88 -30 L94 -33 Q92 -18 82 -6 Q70 6 50 8 L-76 8 Q-82 4 -80 -14Z');
  paint(boat, TANG, SP * 0.6 / BS).setAttribute('d', 'M-80 -7 L56 -8.6 Q72 -10 82 -16 L84 -12 Q72 -4 56 -3.6 L-80 -2.4Z');
  pen(boat, SP * 0.5 / BS).setAttribute('d', 'M-78 -15.5 L54 -17.6 Q72 -19.6 86 -30 M-60 -14 L-60 -16.4 M-30 -14.6 L-30 -17 M0 -15.2 L0 -17.4 M30 -15.8 L30 -18');
  pen(boat, SP * 0.42 / BS).setAttribute('d', 'M-70 3 L40 3.6 Q60 3 74 -2');
  // twin outboards
  const motors = g(boat);
  [-90, -84].forEach((x, i) => {
    paint(motors, i ? '#2a2c31' : '#101114', SP * 0.7 / BS).setAttribute('d', `M${x - 6} -30 Q${x - 6} -34 ${x - 2} -34 L${x + 6} -34 Q${x + 9} -34 ${x + 9} -30 L${x + 8} -16 L${x - 4} -16Z`);
    paint(motors, '#2a2c31', SP * 0.6 / BS).setAttribute('d', `M${x} -16 L${x + 5} -16 L${x + 4} 2 L${x + 7} 4 L${x - 1} 5 L${x} 2Z`);
  });
  pen(motors, SP * 0.4 / BS).setAttribute('d', 'M-94 -27 L-80 -27');
  // passengers: torso in a life vest, head, hair; seated upper bodies above the rail
  interface Pax { x: number; back: boolean; long: boolean; hat: boolean; vest: string; torso: SVGPathElement; head: SVGPathElement; hair: SVGPathElement; strands: SVGPathElement[]; arm: ReturnType<typeof limb>; s: ReturnType<typeof spring>; hs: ReturnType<typeof spring>[]; cheer: boolean }
  const mkPax = (x: number, back: boolean, long: boolean, hat: boolean, cheer: boolean): Pax => {
    const L = back ? paxBack : paxFront;
    const arm = limb(L, 3.6, SP * 0.9 / BS);
    const torso = paint(L, TANG, SP * 0.9 / BS);
    const head = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.9 / BS }, L);
    const strands = long ? [0, 1, 2, 3].map(() => pen(L, SP * 0.75 / BS)) : [];
    const hair = blot(L);
    return { x, back, long, hat, vest: TANG, torso, head, hair, strands, arm, s: spring(26, 4), hs: [0, 1, 2, 3].map(() => spring(34 + rnd(0, 10), 3.5)), cheer };
  };
  const pax = [mkPax(-44, true, false, true, false), mkPax(-22, false, true, false, false), mkPax(2, true, true, false, true), mkPax(22, false, false, false, false)];

  // wake and spray
  const foam = el('path', { fill: PAPER_HEX, opacity: 0.82 }, wakeL);
  const foamEdge = [pen(wakeL, SP * 0.5), pen(wakeL, SP * 0.5)];
  const wakeArms = [0, 1].map(() => Array.from({ length: 30 }, () => paperStroke(wakeL, SP, 1)));
  const churn = Array.from({ length: 14 }, () => ({ n: el('path', { fill: PAPER_HEX, stroke: 'currentColor', 'stroke-width': SP * 0.5 }, wakeL), ph: rnd(0, 1), dy: rnd(-4, 6) }));
  const sheet = el('path', { fill: PAPER_HEX, stroke: 'currentColor', 'stroke-width': SP * 0.7, 'stroke-linejoin': 'round' }, sprayBackL);
  const sheetLines = pen(sprayBackL, SP * 0.4);
  const bowWave = el('path', { fill: PAPER_HEX, stroke: 'currentColor', 'stroke-width': SP * 0.6, 'stroke-linejoin': 'round' }, sprayL);
  const drops = Array.from({ length: 30 }, () => ({ a: rnd(0.2, 1.4), v: rnd(50, 110), r: rnd(1.6, 3.4), ph: rnd(0, 0.2), n: el('circle', { fill: PAPER_HEX, stroke: 'currentColor', 'stroke-width': SP * 0.4 }, sprayL) }));

  // hop cycle: rise on a swell, a short flight, a slap down with spray
  const HOP = 1.2;
  const hopY = curve([[0, 0], [0.18, -3], [0.5, -9], [0.72, -6], [0.84, 1.6], [0.92, 0.4], [1, 0]], 1);
  const hopP = curve([[0, 0], [0.2, -3.5], [0.5, -5], [0.72, -2], [0.84, 1.8], [0.92, 0.4], [1, 0]], 1);

  const cam = camera(svg, [0, 0, W, H], [30, 36, W - 54, H - 96], DUR);
  const tag = priceTag(svg, { text: '$55', x: 270, y: 300 });

  return {
    draw(t: number, dt: number) {
      cam(t);
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      gulls.forEach((b) => {
        const x = b.x + b.v * t, y = b.y + Math.sin(t * 0.9 + b.ph * 6) * 2, k = flap(t / 0.7 + b.ph) * b.s, w = 9 * b.s, dir = Math.sign(b.v);
        b.n.setAttribute('d', `M${f(x - w)} ${f(y + k * 0.4)} Q${f(x - w * 0.45)} ${f(y - k)} ${f(x)} ${f(y)} Q${f(x + w * 0.45)} ${f(y - k)} ${f(x + w)} ${f(y + k * 0.4)} M${f(x)} ${f(y)} l${f(dir * 1.6)} 0.8`);
      });
      // closing in: the cliffs swell slightly around the bay mouth
      const z = 1 + 0.06 * (t / Math.max(DUR, 1));
      cliffs.setAttribute('transform', `translate(340 ${HORIZON}) scale(${f(z)}) translate(-340 ${-HORIZON})`);
      froth.forEach((fr, i) => { const k = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7), w = 10 + k * 10; fr.n.setAttribute('d', `M${f(fr.x - w / 2)} ${f(HORIZON - 1.2)} L${f(fr.x + w / 2)} ${f(HORIZON - 1.2)}`); fr.n.setAttribute('opacity', f(0.4 + k * 0.5)); });
      ripples.forEach((r) => {
        let x = r.x - r.v * t; x = ((x + 70) % (W + 140) + (W + 140)) % (W + 140) - 70;
        const y = r.y + waveH(x, t) * (0.2 + r.near * 0.8), bow = 0.8 + r.near * 1.8;
        r.n.setAttribute('d', `M${f(x)} ${f(y)} Q${f(x + r.len / 2)} ${f(y - bow)} ${f(x + r.len)} ${f(y)}`);
      });

      // boat
      const ph = (t + 0.35) / HOP, y = hopY(ph) * BS, pitch = hopP(ph) - 1.5;
      const X = BX + t * 4, Y = BY + y;
      boat.setAttribute('transform', `translate(${f(X)} ${f(Y)}) rotate(${f(pitch)}) scale(${BS})`);
      const slap = ((ph % 1) + 1) % 1, burst = slap > 0.82 ? (slap - 0.82) / 0.18 : slap < 0.4 ? (slap + 0.18) / 0.18 : 2;   // 0..~3 after each slap

      pax.forEach((p, i) => {
        const sway = p.s.step(-pitch * 1.2 + (burst < 1 ? 3 : 0), dt) * Math.PI / 180;
        const hip: Vec = [p.x, -14], sh: Vec = [hip[0] + Math.sin(sway) * 15 - 1, hip[1] - Math.cos(sway) * 15];
        p.torso.setAttribute('d', `M${f(hip[0] - 5.4)} ${f(hip[1] + 2)} L${f(sh[0] - 5.4)} ${f(sh[1] + 1.6)} Q${f(sh[0])} ${f(sh[1] - 2.2)} ${f(sh[0] + 5.4)} ${f(sh[1] + 1.6)} L${f(hip[0] + 6)} ${f(hip[1] + 2)}Z`);
        const hc: Vec = [sh[0] + 1, sh[1] - 6.6];
        p.head.setAttribute('d', oval(hc[0], hc[1], 3.4, 4.1));
        if (p.hat) {
          p.hair.setAttribute('d', `M${f(hc[0] - 4)} ${f(hc[1] - 1.2)} Q${f(hc[0] - 3.4)} ${f(hc[1] - 5.6)} ${f(hc[0] + 0.6)} ${f(hc[1] - 5.2)} Q${f(hc[0] + 3.8)} ${f(hc[1] - 4.8)} ${f(hc[0] + 3.6)} ${f(hc[1] - 2.2)} L${f(hc[0] + 8)} ${f(hc[1] - 1.8)} L${f(hc[0] + 3.4)} ${f(hc[1] - 0.8)}Z`);
        } else if (p.long) {
          p.hair.setAttribute('d', `M${f(hc[0] - 3.6)} ${f(hc[1] + 0.6)} Q${f(hc[0] - 4)} ${f(hc[1] - 4.8)} ${f(hc[0] + 0.4)} ${f(hc[1] - 4.6)} Q${f(hc[0] + 3.8)} ${f(hc[1] - 4.2)} ${f(hc[0] + 3.4)} ${f(hc[1] - 1.4)} Q${f(hc[0] - 0.4)} ${f(hc[1] - 2.8)} ${f(hc[0] - 3.6)} ${f(hc[1] + 0.6)}Z`);
          // strands stream back in the wind, each on its own spring
          p.strands.forEach((sn, k) => {
            const wind = -12 - 3 * Math.sin(t * 9 + k * 1.3 + i), lift = p.hs[k].step(-2.5 + y * 0.12 + Math.sin(t * 11 + k) * 1.2, dt);
            const r0: Vec = [hc[0] - 2.6, hc[1] - 2.6 + k * 1.1], len = 9 + k * 1.6;
            sn.setAttribute('d', `M${pt(r0)} Q${f(r0[0] + wind * 0.45)} ${f(r0[1] + lift * 0.5)} ${f(r0[0] + wind * len / 12)} ${f(r0[1] + lift + k * 0.8)}`);
          });
        } else {
          p.hair.setAttribute('d', `M${f(hc[0] - 3.8)} ${f(hc[1] - 0.2)} Q${f(hc[0] - 3.8)} ${f(hc[1] - 5)} ${f(hc[0] + 0.4)} ${f(hc[1] - 4.8)} Q${f(hc[0] + 3.6)} ${f(hc[1] - 4.4)} ${f(hc[0] + 3.4)} ${f(hc[1] - 2)} Q${f(hc[0])} ${f(hc[1] - 3)} ${f(hc[0] - 3.8)} ${f(hc[1] - 0.2)}Z`);
        }
        const sP: Vec = [sh[0] + 2, sh[1] + 2.4];
        if (p.cheer) {
          const up = smooth(0.6, 1.4, t) * (1 - smooth(3.6, 4.4, t) * 0.4);
          const hand: Vec = [lerp(sh[0] + 9, sh[0] + 6, up), lerp(sh[1] + 9, sh[1] - 15, up)];
          const el2: Vec = [lerp(sh[0] + 8, sh[0] + 7, up), lerp(sh[1] + 2, sh[1] - 5, up) + Math.sin(t * 5) * up * 0.6];
          p.arm.draw([sP, el2, hand], [0.2, 0.4]);
        } else {
          p.arm.draw([sP, [sh[0] + 6, sh[1] + 7], [sh[0] + 10, sh[1] + 4]], [0.2, 0.4]);
        }
      });

      // wake: a broad trail behind the stern, analytic so frame 0 has it
      const pr = pitch * Math.PI / 180, cs = Math.cos(pr), sn = Math.sin(pr);
      const toS = (lx: number, ly: number): Vec => [X + BS * (lx * cs - ly * sn), Y + BS * (lx * sn + ly * cs)];
      const stern: Vec = [toS(-82, 6)[0], BY + 6];
      { const top: Vec[] = [], bot: Vec[] = [];
        for (let j = 0; j <= 24; j++) { const a = j / 24, x = stern[0] - a * 340, w = waveH(x, t) * 0.6; top.push([x, stern[1] - 3 - a * 12 + w]); bot.push([x, stern[1] + 5 + a * 30 + w + Math.sin(a * 17 + t * 6) * 1.2 * a]); }
        foam.setAttribute('d', 'M' + top.map(pt).join('L') + 'L' + bot.slice().reverse().map(pt).join('L') + 'Z');
        foam.setAttribute('opacity', '0.8');
        foamEdge[0].setAttribute('d', 'M' + top.filter((_, j) => j % 2 === 0).map(pt).join('L'));
        foamEdge[1].setAttribute('d', 'M' + bot.filter((_, j) => j % 2 === 0).map(([x, y]) => pt([x, y + 0.6])).join('L')); }
      wakeArms.forEach((arm, side) => arm.forEach((seg, k) => {
        const a0 = k / arm.length, a1 = (k + 0.7) / arm.length, L = 420;
        const p = (a: number): Vec => { const x = stern[0] - a * L; const spread = 8 + 52 * a; return [x, stern[1] + (side ? spread : -spread * 0.4) + waveH(x, t) * 0.6]; };
        const A = p(a0), B = p(a1);
        seg.setAttribute('d', `M${pt(A)} L${pt(B)}`);
        seg.setAttribute('stroke-width', f(SP * (1.8 - 1.1 * a0)));
        seg.setAttribute('opacity', f(Math.max(0, 0.95 - a0) * (k % 3 === 2 ? 0.4 : 1)));
      }));
      churn.forEach((c, i) => {
        const a = ((t * 1.6 + c.ph) % 1), x = stern[0] - 6 - a * 160, yy = stern[1] + 2 + c.dy * (0.8 + a * 2.4) + waveH(x, t) * 0.5, r = (5 + a * 9) * (1 - a * 0.4);
        c.n.setAttribute('d', `M${f(x - r)} ${f(yy)} q${f(r * 0.5)} ${f(-r * 0.9)} ${f(r)} ${f(-r * 0.4)} q${f(r * 0.6)} ${f(-r * 0.6)} ${f(r)} ${f(r * 0.4)} q${f(-r * 0.6)} ${f(r * 0.5)} ${f(-r * 2)} 0Z`);
        c.n.setAttribute('opacity', f(1 - a));
      });
      // side spray sheet off the bow, bigger after each slap
      const bow: Vec = toS(70, 5), k = 0.85 + (burst < 1.4 ? (1 - burst / 1.4) * 1.5 : 0) + 0.08 * Math.sin(t * 13);
      { const top: Vec[] = [];
        for (let j = 0; j <= 10; j++) { const a = j / 10, x = bow[0] - a * 110 * k, hgt = Math.sin(Math.PI * Math.pow(a, 0.7)) * 40 * k * (1 - a * 0.3), bump = (j % 2 ? 3.4 : 0) * k * Math.sin(Math.PI * a); top.push([x, bow[1] - hgt - bump]); }
        let d = `M${pt(bow)}`; top.forEach((p, j) => { if (j) d += ` Q${f((top[j - 1][0] + p[0]) / 2)} ${f(Math.min(top[j - 1][1], p[1]) - 2.4 * k)} ${pt(p)}`; });
        d += ` Q${f(bow[0] - 60 * k)} ${f(bow[1] + 6)} ${pt(bow)}Z`;
        sheet.setAttribute('d', d);
        { const wl = toS(86, 2), w2 = toS(20, 8), hh = 5 + k * 3;
          bowWave.setAttribute('d', `M${pt(wl)} Q${f(wl[0] - 20)} ${f(wl[1] - hh)} ${f(wl[0] - 46)} ${f(wl[1] - hh * 0.4)} Q${f((wl[0] + w2[0]) / 2)} ${f(w2[1] - 2)} ${f(w2[0])} ${f(w2[1] + 1)} Q${f(wl[0] - 30)} ${f(wl[1] + 9)} ${pt(wl)}Z`); }
        sheetLines.setAttribute('d', `M${f(bow[0] - 8)} ${f(bow[1] - 3)} Q${f(bow[0] - 30 * k)} ${f(bow[1] - 16 * k)} ${f(bow[0] - 60 * k)} ${f(bow[1] - 12 * k)} M${f(bow[0] - 14)} ${f(bow[1] + 0.5)} Q${f(bow[0] - 40 * k)} ${f(bow[1] - 6 * k)} ${f(bow[0] - 80 * k)} ${f(bow[1] - 4)}`); }
      drops.forEach((d) => {
        const age = (burst < 3 ? burst * 0.3 : 1) - d.ph;
        if (age < 0 || age > 0.6) { d.n.setAttribute('opacity', '0'); return; }
        const vx = -Math.cos(d.a) * d.v, vy = -Math.sin(d.a) * d.v - 10, x = bow[0] - 12 + vx * age, yy = bow[1] - 6 + vy * age + 220 * age * age;
        d.n.setAttribute('cx', f(x)); d.n.setAttribute('cy', f(yy)); d.n.setAttribute('r', f(d.r)); d.n.setAttribute('opacity', f(1 - age * 1.4));
      });
      tag.draw(t);
    },
  };
}
void [TURQ_SHALLOW, TURQ_DEEP, clamp, clump, H];
