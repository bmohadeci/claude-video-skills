// s03 climb: a climber high on a sunlit Railay limestone wall, seen from behind, reaching for the next hold;
// the turquoise bay far below with longtails crossing, islands on the horizon. Slow upward pan.
import { el, pen, shape, blot, paint, limb, solid, joint, f, pt, PAPER, type Vec } from '../../../../lib/ink.ts';
import { spring, pendulum, seeded, minJerk } from '../../../../lib/motion.ts';
import { W, H, SP, TURQ, TURQ_FAR, TURQ_SHALLOW, TURQ_DEEP, TANG, PAPER_HEX, SUN, smoothPath, camera, oval, lerp, smooth, clamp, DUR } from '../common.ts';
import { g, sky, karst, clump, ripples, tinyLongtail, gull, type P } from './_kit-a.ts';

const HORIZON = 300;

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(303);
  const defs = ink.defs;
  sky(svg, defs, 'cl-sky', -120, HORIZON + 2, [[0, '#F6F1E6'], [0.7, '#F5EADA'], [1, '#F1DEC4']]);

  const scene = g(svg, { filter: ink.filter });
  const cloudL = g(scene), farL = g(scene), seaL = g(scene), rippleL = g(scene), boatL = g(scene), birdL = g(scene), wallL = g(scene), lightL = g(svg), climbL = g(scene);

  const clouds = [[360, 70, 1.2], [470, 170, 0.8], [300, 210, 0.6]].map(([x, y, s]) => {
    const n = pen(cloudL, SP * 0.6);
    const bumps: string[] = []; let cx = -40 * s;
    while (cx < 40 * s) { const r = (6 + rnd(0, 9)) * s; bumps.push(`a${f(r)} ${f(r * 0.8)} 0 0 1 ${f(r * 1.6)} 0`); cx += r * 1.6; }
    n.setAttribute('d', `M${f(-40 * s)} 0 ${bumps.join(' ')} M${f(-34 * s)} 3 Q0 ${f(6 * s)} ${f(30 * s)} 3`);
    return { n, x, y, v: 1.6 + rnd(0, 1) };
  });

  // far islands, diluted
  const far = g(farL, { opacity: 0.5 });
  ([[[300, HORIZON], [306, 286], [316, 274], [328, 270], [336, 282], [342, HORIZON]], [[380, HORIZON], [386, 280], [398, 262], [410, 258], [420, 268], [426, 290], [432, HORIZON]], [[452, HORIZON], [458, 290], [470, 284], [482, 292], [488, HORIZON]], [[506, HORIZON], [512, 276], [526, 266], [540, 272], [550, HORIZON]]] as P[][])
    .forEach((pts) => { shape(far, SP * 0.8).setAttribute('d', smoothPath(pts, false) + 'Z'); });

  // the bay far below
  const sea = el('linearGradient', { id: 'cl-sea', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': TURQ_FAR }, sea); el('stop', { offset: 0.45, 'stop-color': TURQ }, sea); el('stop', { offset: 1, 'stop-color': '#79bbb4' }, sea);
  el('rect', { x: -60, y: HORIZON, width: W + 120, height: 800, fill: 'url(#cl-sea)' }, seaL);
  pen(seaL, SP * 0.9).setAttribute('d', `M-60 ${HORIZON} L${W + 60} ${HORIZON}`);
  // a reef and a sand bar far below, near the cliff foot
  el('path', { d: smoothPath([[300, 980], [360, 930], [440, 912], [520, 930], [580, 980], [580, 1080], [300, 1080]], true), fill: TURQ_SHALLOW, opacity: 0.9 }, seaL);
  el('path', { d: smoothPath([[330, 1010], [400, 975], [470, 968], [540, 990], [560, 1060], [340, 1060]], true), fill: '#EFE3CB', stroke: 'currentColor', 'stroke-width': SP * 0.6 }, seaL);
  // a nearer island lower right
  const isle = karst(seaL, defs, 'cl-isle', { pts: [[430, 560], [436, 520], [446, 490], [462, 472], [480, 470], [494, 486], [502, 512], [510, 540], [516, 560]], base: 560, notch: 552, ledges: 1, clumps: 1, shade: 'right', crownDepth: 16, streaks: 20, w: 0.7 }, rnd);
  void isle;
  const rip = ripples(rippleL, rnd, 120, HORIZON + 4, 1060, 200, 600, 0.6);
  const boats = [
    { d: tinyLongtail(boatL, 0.55, TANG), x: 330, y: 640, v: 9 },
    { d: tinyLongtail(boatL, 0.65, TANG), x: 520, y: 720, v: -6 },
    { d: tinyLongtail(boatL, 0.45, TANG), x: 450, y: 560, v: 7 },
    { d: tinyLongtail(boatL, 0.8, TANG), x: 470, y: 820, v: -7 },
    { d: tinyLongtail(boatL, 0.4, TANG), x: 400, y: 470, v: 5 },
  ];
  const birds = [[420, 360, -14, 0.2, 1], [470, 410, -11, 0.7, 0.8], [350, 230, 9, 0.4, 0.7]].map(([x, y, v, ph, s]) => ({ x, y, v, ph, s, d: gull(birdL, 9 * s) }));

  // ------------------------------------------------------------ the wall
  const WALL: P[] = [[-60, 1100], [-60, -140], [220, -140], [250, -80], [268, -10], [290, 60], [306, 130], [322, 200], [338, 250], [350, 300], [352, 350], [346, 410], [350, 470], [360, 530], [356, 590], [344, 650], [336, 720], [338, 800], [346, 880], [352, 960], [356, 1100]];
  const wall = karst(wallL, defs, 'cl-wall', { pts: WALL, base: 1100, ledges: 7, clumps: 9, shade: 'right', crownDepth: 0, streaks: 200, hatchK: 1.1, w: 1.25, arcs: 0, ledgeSpan: 110 }, rnd);
  // short bulge contours and a few pockets on the face
  { const arcs: string[] = [], pocks: string[] = [];
    for (let i = 0; i < 26; i++) { const x = rnd(-20, 300), y = rnd(-120, 1080), w = rnd(18, 46); arcs.push(`M${f(x)} ${f(y)} Q${f(x + w / 2)} ${f(y + rnd(3, 7))} ${f(x + w)} ${f(y + rnd(-2, 2))}`); }
    for (let i = 0; i < 30; i++) { const x = rnd(-20, 320), y = rnd(-120, 1080), r = rnd(1.4, 3.2); pocks.push(oval(x, y, r, r * 0.7)); }
    pen(wall.R, SP * 0.5).setAttribute('d', arcs.join(' '));
    el('path', { d: pocks.join(' '), fill: 'currentColor', opacity: 0.75 }, wall.R); }
  // sunlight sweeping the face
  const sunG = el('radialGradient', { id: 'cl-sun', cx: 0.25, cy: 0.2, r: 0.8 }, defs);
  el('stop', { offset: 0, 'stop-color': '#FFE6A8', 'stop-opacity': 0.55 }, sunG); el('stop', { offset: 0.6, 'stop-color': '#FFE6A8', 'stop-opacity': 0.12 }, sunG); el('stop', { offset: 1, 'stop-color': '#FFE6A8', 'stop-opacity': 0 }, sunG);
  el('path', { d: smoothPath(WALL, false) + 'Z', fill: 'url(#cl-sun)', style: 'mix-blend-mode: multiply' }, lightL);

  // ------------------------------------------------------------ the climber (figure space, back view; ~95 tall, feet near y 120)
  const CX = 200, CY = 610, CS = 2.05, FP = (SP * 1.05) / CS;
  const toW = (p: Vec): Vec => [CX + (p[0] - 40) * CS, CY + (p[1] - 120) * CS];
  // holds and bolts on the wall, in figure space so they sit under the hands and feet
  const HOLDS: Vec[] = [[13, 32], [67, 33], [58, 18], [58, 100], [55, 90], [31, 122], [24, 104], [72, 60], [12, 70], [46, -22], [22, -8]];
  const holdL = g(climbL);
  HOLDS.forEach(([x, y], i) => {
    const [wx, wy] = toW([x, y]), r = (i % 3 === 0 ? 4.4 : 3.4);
    el('path', { d: `M${f(wx - r)} ${f(wy + 1)} Q${f(wx - r * 0.8)} ${f(wy - r * 0.9)} ${f(wx)} ${f(wy - r * 0.9)} Q${f(wx + r)} ${f(wy - r * 0.7)} ${f(wx + r)} ${f(wy + 1)} Q${f(wx)} ${f(wy + r * 0.5)} ${f(wx - r)} ${f(wy + 1)}Z`, fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.8 }, holdL);
    blot(holdL).setAttribute('d', `M${f(wx - r + 0.6)} ${f(wy + 1.2)} Q${f(wx)} ${f(wy + r * 0.7)} ${f(wx + r - 0.6)} ${f(wy + 1.2)} Q${f(wx)} ${f(wy + r * 0.3)} ${f(wx - r + 0.6)} ${f(wy + 1.2)}Z`);
    el('path', { d: oval(wx + r * 0.2, wy - r * 0.2, r * 0.5, r * 0.3), fill: '#ffffff', opacity: 0.8 }, holdL);
  });
  const BOLTS: Vec[] = [[52, 150], [36, 220], [56, 300], [44, -40]];
  const qd = BOLTS.map((b, i) => {
    const w = toW(b);
    pen(holdL, SP * 0.9).setAttribute('d', `M${f(w[0] - 2.4)} ${f(w[1] - 3)} q2.4 -2 4.8 0 l-0.6 4.2 q-1.8 1.2 -3.6 0Z`);
    return { w, sling: pen(holdL, SP * 1.2), biner: pen(holdL, SP * 0.9), p: pendulum(14, 1.6), clipped: i < 3 };
  });
  qd.forEach((q) => q.sling.setAttribute('stroke', TANG));
  const rope = el('path', { fill: 'none', stroke: TURQ_DEEP, 'stroke-width': SP * 1.6, 'stroke-linecap': 'round' }, climbL);
  const ropeHi = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.5, 'stroke-dasharray': '3 3', 'stroke-linecap': 'round', opacity: 0.8 }, climbL);
  const ropeP = pendulum(5, 1.2);

  const cg = g(climbL);
  cg.setAttribute('transform', `translate(${f(CX)} ${f(CY)}) scale(${CS}) translate(-40 -120)`);
  const legs = [limb(cg, 4.5, FP), limb(cg, 4.5, FP)];
  const shorts = blot(cg);
  const shoes = [blot(cg), blot(cg)];
  const harness = pen(cg, FP * 1.1);
  const legLoops = pen(cg, FP * 0.9);
  const arms = [limb(cg, 4.4, FP), limb(cg, 4.4, FP)];
  const tank = paint(cg, TANG, FP);
  const tankLines = pen(cg, FP * 0.55);
  const back = pen(cg, FP * 0.6);
  const bag = paint(cg, SUN, FP), bagTop = blot(cg);
  const head = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP }, cg);
  const hair = blot(cg), tail = blot(cg), tie = paint(cg, SUN, FP * 0.6);
  const chalk = Array.from({ length: 9 }, () => el('circle', { fill: '#ffffff', stroke: 'currentColor', 'stroke-width': FP * 0.35 }, cg));
  const tailS = spring(26, 3.4), hipS = spring(30, 6);

  const cam = camera(svg, [0, 70, W, H], [10, 0, W - 20, H - 35.6], DUR);

  return {
    draw(t: number, dt: number) {
      cam(t);
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      rip(t);
      boats.forEach((b) => b.d(b.x + b.v * t, b.y + Math.sin(t * 1.4 + b.x) * 0.4));
      birds.forEach((b) => { const k = (0.5 + 0.5 * Math.sin((t / 0.6 + b.ph) * Math.PI * 2)) * 9 * b.s - 3; b.d(b.x + b.v * t, b.y + Math.sin(t * 0.9 + b.ph * 6) * 2, k, Math.sign(b.v)); });

      // ---- move: right hand up to the high hold, hips rise, left foot steps up
      const reach = minJerk(clamp((t - 0.25) / 1.0, 0, 1));
      const rise = hipS.step(4.5 * smooth(0.55, 1.6, t), dt);
      const step = minJerk(clamp((t - 1.25) / 0.7, 0, 1));
      const hip: Vec = [40 + 1.2 * reach, 70 - rise];
      const sh: Vec[] = [[31.5, hip[1] - 25 + reach * 0.6], [48.5 + reach * 0.8, hip[1] - 26 - reach * 1.6]];
      const shoulderMid: Vec = [(sh[0][0] + sh[1][0]) / 2, (sh[0][1] + sh[1][1]) / 2];
      // hands: left stays on its hold, right travels low hold → high hold in an arc off the wall
      const hL: Vec = [13, 32];
      const hR: Vec = [lerp(67, 58, reach) + Math.sin(Math.PI * reach) * 1.5, lerp(33, 18, reach) + Math.sin(Math.PI * reach) * 2.5];
      arms[0].draw([sh[0], joint(sh[0], hL, 12.5, 12.5, -1), hL], [0.3, 0.6]);
      arms[1].draw([sh[1], joint(sh[1], hR, 12.5, 12.5, 1), hR], [0.3, 0.6]);
      // feet: right high on its hold, left steps from the low hold to the middle one
      const fR: Vec = [lerp(58, 55, step) + Math.sin(Math.PI * step) * 2.5, lerp(100, 90, step) - Math.sin(Math.PI * step) * 3];
      const fL: Vec = [31, 122];
      const hipL: Vec = [hip[0] - 4.5, hip[1] + 2], hipR: Vec = [hip[0] + 4.5, hip[1] + 2];
      legs[0].draw([hipL, joint(hipL, fL, 23.5, 23.5, -1), fL], [0.3, 0.5]);
      legs[1].draw([hipR, joint(hipR, fR, 23.5, 23.5, 1), fR], [0.3, 0.5]);
      shorts.setAttribute('d', `M${f(hip[0] - 6.6)} ${f(hip[1] - 1)} L${f(hip[0] + 6.6)} ${f(hip[1] - 1)} L${f(hipR[0] + 4.6)} ${f(hipR[1] + 7)} L${f(hip[0] + 0.8)} ${f(hip[1] + 7.6)} L${f(hip[0])} ${f(hip[1] + 5)} L${f(hip[0] - 0.8)} ${f(hip[1] + 7.6)} L${f(hipL[0] - 4.6)} ${f(hipL[1] + 7)}Z`);
      [fL, fR].forEach((fo, i) => shoes[i].setAttribute('d', `M${f(fo[0] - 3.2)} ${f(fo[1] - 1)} Q${f(fo[0])} ${f(fo[1] - 3.4)} ${f(fo[0] + 3.2)} ${f(fo[1] - 1)} Q${f(fo[0] + 3.4)} ${f(fo[1] + 2.4)} ${f(fo[0])} ${f(fo[1] + 2.6)} Q${f(fo[0] - 3.4)} ${f(fo[1] + 2.4)} ${f(fo[0] - 3.2)} ${f(fo[1] - 1)}Z`));
      // torso: tank top seen from behind, waist pinched, harness at the hips
      tank.setAttribute('d', `M${f(hip[0] - 6.2)} ${f(hip[1] - 1)} Q${f(hip[0] - 9.6)} ${f(hip[1] - 13)} ${f(sh[0][0] + 1.4)} ${f(sh[0][1] + 3)} Q${f(sh[0][0] + 2)} ${f(sh[0][1] - 1)} ${f(shoulderMid[0] - 3)} ${f(shoulderMid[1] - 1.2)} Q${f(shoulderMid[0])} ${f(shoulderMid[1] + 3)} ${f(shoulderMid[0] + 3)} ${f(shoulderMid[1] - 1.2)} Q${f(sh[1][0] - 2)} ${f(sh[1][1] - 1)} ${f(sh[1][0] - 1)} ${f(sh[1][1] + 3)} Q${f(hip[0] + 9.6)} ${f(hip[1] - 13)} ${f(hip[0] + 6.2)} ${f(hip[1] - 1)} Q${f(hip[0])} ${f(hip[1] + 1)} ${f(hip[0] - 6.2)} ${f(hip[1] - 1)}Z`);
      tankLines.setAttribute('d', `M${f(sh[0][0] + 3)} ${f(sh[0][1] + 1)} Q${f(shoulderMid[0] - 2)} ${f(shoulderMid[1] + 9)} ${f(shoulderMid[0])} ${f(shoulderMid[1] + 12)} Q${f(shoulderMid[0] + 2)} ${f(shoulderMid[1] + 9)} ${f(sh[1][0] - 3)} ${f(sh[1][1] + 1)}`);
      back.setAttribute('d', `M${f(shoulderMid[0])} ${f(shoulderMid[1] + 13)} Q${f(hip[0] + 0.6)} ${f(hip[1] - 8)} ${f(hip[0])} ${f(hip[1] - 3)}`);
      harness.setAttribute('d', `M${f(hip[0] - 6.6)} ${f(hip[1] - 1.4)} Q${f(hip[0])} ${f(hip[1] + 1.6)} ${f(hip[0] + 6.6)} ${f(hip[1] - 1.4)} M${f(hip[0] - 6.4)} ${f(hip[1] + 0.6)} Q${f(hip[0])} ${f(hip[1] + 3.6)} ${f(hip[0] + 6.4)} ${f(hip[1] + 0.6)}`);
      legLoops.setAttribute('d', `M${f(hipL[0] - 2.6)} ${f(hipL[1] + 4)} q2.8 2 5.6 0 M${f(hipR[0] - 2.6)} ${f(hipR[1] + 4)} q2.8 2 5.6 0 M${f(hip[0])} ${f(hip[1] + 2)} l0 4`);
      bag.setAttribute('d', `M${f(hip[0] - 3)} ${f(hip[1] + 2.6)} L${f(hip[0] + 3)} ${f(hip[1] + 2.6)} L${f(hip[0] + 3.4)} ${f(hip[1] + 9)} Q${f(hip[0])} ${f(hip[1] + 10.4)} ${f(hip[0] - 3.4)} ${f(hip[1] + 9)}Z`);
      bagTop.setAttribute('d', `M${f(hip[0] - 3.2)} ${f(hip[1] + 2.2)} L${f(hip[0] + 3.2)} ${f(hip[1] + 2.2)} L${f(hip[0] + 3.2)} ${f(hip[1] + 3.6)} L${f(hip[0] - 3.2)} ${f(hip[1] + 3.6)}Z`);
      // head turned slightly up toward the hold, ponytail swinging on a spring
      const hc: Vec = [shoulderMid[0] + 1 + reach * 0.6, shoulderMid[1] - 8.6];
      head.setAttribute('d', oval(hc[0], hc[1], 3.6, 4.6));
      hair.setAttribute('d', `M${f(hc[0] - 3.7)} ${f(hc[1] + 0.6)} Q${f(hc[0] - 4.2)} ${f(hc[1] - 5.4)} ${f(hc[0])} ${f(hc[1] - 4.8)} Q${f(hc[0] + 4.2)} ${f(hc[1] - 5.4)} ${f(hc[0] + 3.7)} ${f(hc[1] + 0.6)} Q${f(hc[0] + 2)} ${f(hc[1] + 2.4)} ${f(hc[0])} ${f(hc[1] + 2)} Q${f(hc[0] - 2)} ${f(hc[1] + 2.4)} ${f(hc[0] - 3.7)} ${f(hc[1] + 0.6)}Z`);
      const sw = tailS.step(-(hR[0] - 67) * 0.4 + rise * 0.6, dt);
      tail.setAttribute('d', `M${f(hc[0] - 1.4)} ${f(hc[1] + 1.2)} Q${f(hc[0] - 2 + sw * 0.4)} ${f(hc[1] + 7)} ${f(hc[0] + sw)} ${f(hc[1] + 12)} Q${f(hc[0] + 1.6 + sw * 0.5)} ${f(hc[1] + 7)} ${f(hc[0] + 1.4)} ${f(hc[1] + 1.2)}Z`);
      tie.setAttribute('d', oval(hc[0], hc[1] + 1.8, 1.6, 0.9));
      // chalk puff when the right hand lands
      chalk.forEach((c, i) => {
        const u = clamp((t - 1.2 - i * 0.02) / 0.9, 0, 1), a = (i / chalk.length) * Math.PI * 2;
        c.setAttribute('cx', f(58 + Math.cos(a) * (2 + u * 6) + u * 2)); c.setAttribute('cy', f(18 + Math.sin(a) * (1.5 + u * 4) - u * 5));
        c.setAttribute('r', f(0.6 + u * 1.4)); c.setAttribute('opacity', f(u > 0 && u < 1 ? (1 - u) * 0.9 : 0));
      });

      // rope: from the harness down through the clipped quickdraws and away below, swaying
      const sway = ropeP.step(Math.sin(t * 0.9) * 0.4, dt);
      const tieIn = toW([hip[0], hip[1] + 3]);
      const pts: Vec[] = [tieIn];
      qd.forEach((q) => {
        const a = q.p.step(q.clipped ? 0 : sway * 0.6, dt), len = 13, biner: Vec = [q.w[0] + Math.sin(a) * len, q.w[1] + 2 + Math.cos(a) * len];
        q.sling.setAttribute('d', `M${f(q.w[0])} ${f(q.w[1] + 2)} L${f(biner[0])} ${f(biner[1] - 3)}`);
        q.biner.setAttribute('d', `M${f(biner[0] - 1.8)} ${f(biner[1] - 3.4)} Q${f(biner[0] - 2.8)} ${f(biner[1] + 2.4)} ${f(biner[0])} ${f(biner[1] + 2.8)} Q${f(biner[0] + 2.6)} ${f(biner[1] + 2)} ${f(biner[0] + 1.8)} ${f(biner[1] - 3.4)}`);
        if (q.clipped) pts.push([biner[0], biner[1] + 1.6]);
      });
      pts.push([CX + 70 + sway * 20, 1120]);
      let d = `M${pt(pts[0])}`;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], sag = 6 + (i === pts.length - 1 ? 30 + sway * 10 : 0); d += ` Q${f((a[0] + b[0]) / 2 + sag * 0.6)} ${f((a[1] + b[1]) / 2 + sag * 0.3)} ${pt(b)}`; }
      rope.setAttribute('d', d); ropeHi.setAttribute('d', d);
    },
  };
}
