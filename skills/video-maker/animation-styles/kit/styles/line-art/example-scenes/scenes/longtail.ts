// s04 longtail: a longtail boat noses onto Railay beach under a towering cliff. The boatman holds the
// tilted-up engine, a passenger points at the cliff, a woman in a tangerine sundress wades ashore with
// her sandals. "$3" tag pops at ?tag=.
import { el, pen, shape, blot, paint, limb, solid, joint, place, shoe, f, pt, PAPER, type Vec } from '../../../../lib/ink.ts';
import { spring, pendulum, seeded } from '../../../../lib/motion.ts';
import { gait } from '../../../../lib/gait.ts';
import { W, H, SP, TURQ, TURQ_FAR, TURQ_SHALLOW, TURQ_DEEP, TANG, PAPER_HEX, smoothPath, camera, oval, lerp, smooth, DUR, priceTag, TAG_T } from '../common.ts';
import { g, sky, karst, reflection, ripples, palm, gull, waveH, clump, type P } from './_kit-a.ts';

const HORIZON = 430;

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(404);
  const defs = ink.defs;
  sky(svg, defs, 'lt-sky', -80, HORIZON + 2);

  const scene = g(svg, { filter: ink.filter });
  const cloudL = g(scene), birdL = g(scene), farL = g(scene), seaL = g(scene), reflL = g(scene), rockL = g(scene),
    rippleL = g(scene), sandL = g(scene), palmL = g(scene), boatL = g(scene), wadeL = g(scene), frontL = g(scene);

  // clouds
  const clouds = [[90, 64, 1.1], [330, 40, 1.3], [250, 150, 0.7]].map(([x, y, s]) => {
    const n = pen(cloudL, SP * 0.6);
    const bumps: string[] = []; let cx = -40 * s;
    while (cx < 40 * s) { const r = (6 + rnd(0, 9)) * s; bumps.push(`a${f(r)} ${f(r * 0.8)} 0 0 1 ${f(r * 1.6)} 0`); cx += r * 1.6; }
    n.setAttribute('d', `M${f(-40 * s)} 0 ${bumps.join(' ')} M${f(-34 * s)} 3 Q0 ${f(6 * s)} ${f(30 * s)} 3`);
    return { n, x, y, v: 1.4 + rnd(0, 1) };
  });
  const gulls = [[60, 170, 12, 0.1, 1], [230, 116, 9, 0.6, 0.8]].map(([x, y, v, ph, s]) => ({ x, y, v, ph, s, d: gull(birdL, 9 * s) }));

  // far islands on the horizon, diluted ink
  const far = g(farL, { opacity: 0.5 });
  ([[[170, HORIZON], [178, 414], [190, 402], [204, 398], [214, 410], [222, HORIZON]], [[226, HORIZON], [232, 418], [244, 412], [252, HORIZON]], [[140, HORIZON], [146, 420], [158, 416], [166, HORIZON]]] as P[][])
    .forEach((pts) => shape(far, SP * 0.8).setAttribute('d', smoothPath(pts, false) + 'Z'));

  // sea, shallows toward the beach
  el('path', { d: `M-60 ${HORIZON} L${W + 60} ${HORIZON} L${W + 60} 520 L-60 520Z`, fill: TURQ_FAR }, seaL);
  el('path', { d: `M-60 518 L${W + 60} 518 L${W + 60} ${H + 60} L-60 ${H + 60}Z`, fill: TURQ }, seaL);
  el('path', { d: `M-60 640 Q160 620 300 650 Q380 670 420 640 L${W + 60} 600 L${W + 60} ${H + 60} L-60 ${H + 60}Z`, fill: TURQ_SHALLOW }, seaL);
  pen(seaL, SP * 0.9).setAttribute('d', `M-60 ${HORIZON} L${W + 60} ${HORIZON}`);

  // karsts: the Railay cliff towering over the beach on the right, a smaller tower on the left
  const big = karst(rockL, defs, 'lt-k0', {
    pts: [[600, 486], [600, 40], [576, 30], [548, 34], [520, 48], [494, 70], [470, 98], [452, 130], [446, 168], [430, 196], [412, 232], [404, 270], [398, 310], [384, 344], [372, 380], [366, 414], [356, 440], [346, 462], [342, 480], [348, 486]],
    base: 486, ledges: 6, clumps: 8, shade: 'left', crownDepth: 54, streaks: 120,
  }, rnd);
  const left = karst(rockL, defs, 'lt-k1', {
    pts: [[-40, 448], [-40, 210], [-20, 190], [4, 176], [28, 172], [52, 182], [70, 200], [82, 226], [86, 258], [96, 290], [108, 330], [118, 370], [130, 404], [136, 428], [130, 440], [124, 448]],
    base: 448, notch: 432, ledges: 3, clumps: 4, shade: 'right', crownDepth: 32,
  }, rnd);
  const reflLeft = reflection(reflL, left.poly, left.bot);
  void big;

  const rip = ripples(rippleL, rnd, 150, HORIZON + 6, 960);

  // ------------------------------------------------------------ the beach
  const SHORE: P[] = [[620, 506], [530, 530], [462, 566], [424, 620], [408, 690], [412, 780], [436, 880], [462, 1000]];
  el('path', { d: smoothPath(SHORE, false) + ` L${W + 80} 1000 L${W + 80} 500Z`, fill: '#EFE3CB', stroke: 'currentColor', 'stroke-width': SP * 0.9 }, sandL);
  const wet = el('path', { fill: '#E4D3B4', opacity: 0.8 }, sandL);
  const wash = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 1.4, 'stroke-linecap': 'round' }, sandL);
  const wash2 = pen(sandL, SP * 0.45);
  const grains: string[] = [];
  for (let i = 0; i < 160; i++) { const x = rnd(400, 560), y = rnd(520, 960), e = y < 690 ? 424 + (620 - y) * 0.9 : 408 + (y - 690) * 0.55; if (x > e + 12) grains.push(`M${f(x)} ${f(y)} l0.7 0.2`); }
  pen(sandL, SP * 0.5).setAttribute('d', grains.join(' '));
  const prints: string[] = []; for (let k = 0; k < 7; k++) prints.push(oval(446 + k * 7 + (k % 2) * 4, 690 - k * 16, 2, 1.1));
  el('path', { d: prints.join(' '), fill: 'currentColor', opacity: 0.4 }, sandL);
  // a beach bag and a towel under the palms
  // jungle at the cliff foot where it meets the sand
  [[372, 488, 20, 10], [404, 494, 24, 12], [440, 500, 26, 13], [478, 506, 28, 14], [520, 512, 30, 15], [562, 516, 30, 15]].forEach(([x, y, rx, ry]) => clump(sandL, rnd, x, y, rx, ry, 2, 1.1));
  // a sun umbrella and a towel on the sand
  { const sg = g(sandL, { transform: 'translate(-24 0)' });
    pen(sg, SP * 0.8).setAttribute('d', 'M520 612 L506 676');
    paint(sg, TANG, SP * 0.7).setAttribute('d', 'M486 616 Q520 586 556 610 Q546 606 538 612 Q528 604 520 612 Q512 604 503 614 Q494 610 486 616Z');
    pen(sg, SP * 0.45).setAttribute('d', 'M520 597 L503 614 M520 597 L520 612 M520 597 L538 612');
    paint(sg, PAPER_HEX, SP * 0.6).setAttribute('d', 'M476 700 L524 690 L530 703 L482 713Z');
    pen(sg, SP * 0.4).setAttribute('d', 'M484 698 l5 13 M494 696 l5 13 M504 694 l5 13'); }
  const palmA = palm(palmL, rnd, [520, 680], [474, 470], 22, 9, 1.3);
  const palmB = palm(palmL, rnd, [576, 770], [548, 566], 6, 8, 1.1);
  // sand showing through the shallows
  [[90, 860, 70, 12], [300, 930, 90, 14], [220, 790, 40, 6], [420, 840, 36, 7]].forEach(([x, y, rx, ry]) => el('path', { d: oval(x, y, rx, ry), fill: '#C3E3D8', opacity: 0.9 }, seaL));

  // ------------------------------------------------------------ the longtail (local coords as cove.ts, scaled up)
  const BS = 2.0, FS = 0.5, FP = (SP * 0.95) / (FS * BS) * 1.15, BX = 236, BY = 590;
  const boatG = g(boatL);
  const paxL = g(boatG);
  shape(boatG, SP * 0.6).setAttribute('d', 'M-94 -12 Q-20 -8 50 -12 Q80 -15 92 -34 Q97 -46 103 -55 Q108 -53 104 -46 Q99 -30 92 -13 Q84 3 62 6 L-82 6 Q-94 4 -94 -12Z');
  pen(boatG, SP * 0.35).setAttribute('d', 'M-92 -13.5 Q-20 -10.5 52 -14.2 Q74 -16.5 86 -27');
  paint(boatG, TURQ_DEEP, SP * 0.35).setAttribute('d', 'M-93 -10 Q-20 -6 50 -10 Q74 -12 86 -24 L88 -18 Q74 -5.5 50 -4 Q-20 -1 -92 -4Z');
  pen(boatG, SP * 0.26).setAttribute('d', 'M-88 1 Q-10 3 72 1 M-60 -4 l0.6 9 M-20 -2 l0.6 8 M20 -3 l0.6 8 M56 -5 l0.6 9 M-80 -2.5 Q-10 0.5 70 -2.5');
  // planks' wood grain on the near side
  pen(boatG, SP * 0.18).setAttribute('d', 'M-70 2.6 q20 0.8 40 0 M-10 3 q22 0.4 44 -0.6 M-50 -1 q16 0.6 30 0');
  paint(boatG, TANG, SP * 0.3).setAttribute('d', 'M91 -30 L96 -33 L98 -28 L93 -25Z M95 -38 L100 -41 L101 -36 L96 -33Z M99 -46 L103 -48 L103.6 -43 L99.6 -41Z');
  const garland: string[] = []; for (let k = 0; k < 7; k++) garland.push(oval(88 + k * 1.7, -24 + k * 3.4 - k * k * 0.12, 1.1, 1.1));
  el('path', { d: garland.join(' '), fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.26 }, boatG);
  const tails = [0, 1, 2].map((k) => ({ n: paint(boatG, TANG, SP * 0.24), s: spring(28, 3.4, -12.5), k }));
  // engine tilted up on its pivot: prop out of the water, dripping
  const engine = g(boatG);
  pen(engine, SP * 0.45).setAttribute('d', 'M-86 -12 L-87 -24');
  paint(engine, '#DCD5C6', SP * 0.5).setAttribute('d', 'M-101 -38 Q-101 -41 -98 -41 L-80 -41 Q-77 -41 -77 -38 L-77 -27 Q-77 -24 -80 -24 L-98 -24 Q-101 -24 -101 -27Z');
  pen(engine, SP * 0.24).setAttribute('d', 'M-97 -37 l0 10 M-94 -37 l0 10 M-91 -37 l0 10 M-88 -37 l0 10 M-80 -41 l0 -6 q0 -2 2 -2');
  const shaft = pen(boatG, SP * 0.55), prop = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.35 }, boatG), tiller = pen(boatG, SP * 0.55);
  const drips = Array.from({ length: 5 }, (_, i) => ({ n: el('path', { fill: TURQ_DEEP }, boatG), ph: i / 5 }));
  const dripRings = Array.from({ length: 3 }, () => el('ellipse', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.8 }, seaL.parentNode === scene ? rippleL : rippleL));
  const hullFoam = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 1.1, 'stroke-linecap': 'round' }, rippleL);

  // boatman at the stern, near hand on the tiller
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

  // seated passenger with a backpack, pointing up at the cliff
  const pg = g(paxL);
  const pack = paint(pg, TURQ_DEEP, FP);
  const pTorso = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP }, pg);
  const pHead = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP }, pg);
  const pHair = blot(pg);
  const pArm = limb(pg, 4.2, FP);
  place(pg, 6, 4, 1, FS);
  const pS = spring(30, 5);

  // ------------------------------------------------------------ the woman wading ashore
  const WS = 1.62, WX0 = 120, WY = 762, WATER = 716;
  const wadeClipId = 'lt-wade';
  const cp = el('clipPath', { id: wadeClipId, clipPathUnits: 'userSpaceOnUse' }, defs);
  el('rect', { x: -60, y: -100, width: W + 120, height: WATER + 100 }, cp);
  const wadeOuter = g(wadeL, { 'clip-path': `url(#${wadeClipId})` });
  const wg = g(wadeOuter);
  const WP = (SP * 1.05) / WS;
  const wLegs = [limb(wg, 4.4, WP), limb(wg, 4.4, WP)];
  const wFarArm = limb(wg, 3.5, WP);
  const sandals = blot(wg);
  const hairBack = blot(wg);
  const dress = paint(wg, TANG, WP);
  const dressFold = pen(wg, WP * 0.5);
  const strap = pen(wg, WP * 0.7);
  const wHead = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': WP }, wg);
  const hat = el('path', { fill: '#F2E3C4', stroke: 'currentColor', 'stroke-width': WP }, wg);
  const hatBand = blot(wg);
  const wNearArm = limb(wg, 3.5, WP);
  const legRings = [0, 1, 2, 3].map(() => el('ellipse', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.9 }, wadeL));
  const legFoam = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 1.2, 'stroke-linecap': 'round' }, wadeL);
  const wade = gait({ kind: 'walk', period: 1.6, stride: 18, lift: 4 });
  const hairS = spring(30, 4), hemS = spring(36, 5), armS = spring(24, 4);

  // a second longtail's bow close in the foreground, bottom left
  const FB = 2.7, front = g(frontL);
  shape(front, SP * 0.42).setAttribute('d', 'M-94 -12 Q-20 -8 50 -12 Q80 -15 92 -34 Q97 -46 103 -55 Q108 -53 104 -46 Q99 -30 92 -13 Q84 3 62 6 L-82 6 Q-94 4 -94 -12Z');
  paint(front, '#C9A27A', SP * 0.3).setAttribute('d', 'M-93 -10 Q-20 -6 50 -10 Q74 -12 86 -24 L88 -18 Q74 -5.5 50 -4 Q-20 -1 -92 -4Z');
  pen(front, SP * 0.2).setAttribute('d', 'M-88 1 Q-10 3 72 1 M-20 -2 l0.6 8 M20 -3 l0.6 8 M56 -5 l0.6 9 M-60 2.6 q24 0.8 48 0 M0 3 q22 0.4 44 -0.6');
  paint(front, TANG, SP * 0.22).setAttribute('d', 'M91 -30 L96 -33 L98 -28 L93 -25Z M95 -38 L100 -41 L101 -36 L96 -33Z M99 -46 L103 -48 L103.6 -43 L99.6 -41Z');
  const garl2: string[] = []; for (let k = 0; k < 7; k++) garl2.push(oval(88 + k * 1.7, -24 + k * 3.4 - k * k * 0.12, 1.1, 1.1));
  el('path', { d: garl2.join(' '), fill: '#FFD23F', stroke: 'currentColor', 'stroke-width': SP * 0.2 }, front);
  const tails2 = [0, 1, 2, 3].map((k) => ({ n: paint(front, k % 2 ? '#FFD23F' : TANG, SP * 0.18), s: spring(24, 3, -12), k }));
  const frontFoam = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 1.3, 'stroke-linecap': 'round' }, frontL);
  const frontP = pendulum(5, 1.4);
  const cam = camera(svg, [0, 0, W, H], [16, 26, W - 32, H - 46], DUR);
  const tag = priceTag(svg, { text: '$3', x: 262, y: 262, t0: TAG_T, size: 66, rot: -5 });
  const pitchP = pendulum(7, 1.8);

  return {
    draw(t: number, dt: number) {
      cam(t);
      const breeze = 0.4 + 0.15 * Math.sin(t * 0.6);
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      gulls.forEach((b) => { const k = (0.5 + 0.5 * Math.sin((t / 0.75 + b.ph) * Math.PI * 2)) * 9 * b.s - 3; b.d(b.x + b.v * t, b.y + Math.sin(t * 0.9 + b.ph * 6) * 2, k, Math.sign(b.v)); });
      rip(t); reflLeft(t);
      palmA(t, dt, breeze); palmB(t, dt, breeze);

      // shore wash slides up and back
      { const u = (t / 3.4 + 0.15) % 1, k = u < 0.45 ? smooth(0, 1, u / 0.45) : 1 - smooth(0, 1, (u - 0.45) / 0.55);
        const sh = SHORE.map(([x, y]): P => [x + 6 + k * 14, y + 2 - k * 4]);
        wash.setAttribute('d', smoothPath(sh, false));
        wet.setAttribute('d', smoothPath(SHORE, false) + ' L' + sh.slice().reverse().map(pt).join(' L') + 'Z');
        const sh2 = SHORE.map(([x, y], i): P => [x - 10 - k * 3, y + 4 + Math.sin(i * 2 + t) * 1.4]);
        wash2.setAttribute('d', smoothPath(sh2, false)); }

      // boat: bow grounded on the sand, rocking gently in the wash
      pitchP.step(Math.sin(t * 1.3) * 0.6, dt);
      const pitch = -3.2 + pitchP.a * 1.4, bob = waveH(BX - 80, t) * 0.5;
      boatG.setAttribute('transform', `translate(${f(BX)} ${f(BY + bob)}) rotate(${f(pitch)}) scale(${BS})`);
      shaft.setAttribute('d', 'M-90 -30 L-168 -44');
      tiller.setAttribute('d', 'M-80 -32 L-56 -31.4 L-51 -31.2');
      prop.setAttribute('d', 'M-170 -44 q-1 -6 2 -7 q1 3 -1 7 q-1 5 2 7 q-4 0 -3 -7Z');
      drips.forEach((d) => { const u = ((t * 1.2 + d.ph) % 1); d.n.setAttribute('d', oval(-169 + d.ph * 2, -40 + u * 46, 0.55, 0.9)); d.n.setAttribute('opacity', f(1 - u * 0.6)); });
      // world-space spots under the prop and along the hull
      { const a = (pitch * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), wx = (lx: number, ly: number): Vec => [BX + BS * (lx * c - ly * s), BY + bob + BS * (lx * s + ly * c)];
        const p0 = wx(-168, 4);
        dripRings.forEach((r, i) => { const u = ((t + i * 0.45) % 1.35) / 1.35; r.setAttribute('cx', f(p0[0])); r.setAttribute('cy', f(p0[1])); r.setAttribute('rx', f(3 + u * 18)); r.setAttribute('ry', f(1 + u * 3.6)); r.setAttribute('opacity', f((1 - u) * 0.9)); });
        const a0 = wx(-90, 7), a1 = wx(60, 7);
        hullFoam.setAttribute('d', `M${f(a0[0])} ${f(a0[1] + 1 + Math.sin(t * 2) * 0.8)} Q${f((a0[0] + a1[0]) / 2)} ${f((a0[1] + a1[1]) / 2 + 4)} ${f(a1[0])} ${f(a1[1] + 1)} M${f(a0[0] + 30)} ${f(a0[1] + 6)} q30 2 60 0`); }
      tails.forEach((r) => {
        const fl = r.s.step(-10 - breeze * 7, dt), tip: Vec = [103, -54];
        const pts: Vec[] = [];
        for (let j = 0; j <= 5; j++) { const u = j / 5; pts.push([tip[0] + fl * u * (1 + r.k * 0.25) - u * 2, tip[1] + 2 + r.k * 2.2 + u * (4 + r.k * 2) + Math.sin(t * 7 + u * 5 + r.k) * 1.4 * u]); }
        const back = pts.slice().reverse().map(([x, y]): Vec => [x + 0.4, y + 1.6]);
        r.n.setAttribute('d', 'M' + pts.map(pt).join('L') + 'L' + back.map(pt).join('L') + 'Z');
      });
      // boatman
      { const ln = lean.step(-pitch * 0.9, dt) * Math.PI / 180, hl = headLag.step(ln, dt);
        const hip: Vec = [40.5, 71], ank: Vec[] = [[31, 118.6], [50, 118.6]];
        ank.forEach((a, i) => mLegs[i].draw([hip, joint(hip, a, 25, 25, 1), a], [0.2, 0.5]));
        shorts.setAttribute('d', `M${f(hip[0] - 6)} ${f(hip[1] - 2)} L${f(hip[0] + 7)} ${f(hip[1] - 2)} L${f(hip[0] + 10)} ${f(hip[1] + 13)} L${f(hip[0] + 2)} ${f(hip[1] + 14)} L${f(hip[0])} ${f(hip[1] + 6)} L${f(hip[0] - 3)} ${f(hip[1] + 14)} L${f(hip[0] - 10)} ${f(hip[1] + 12)}Z`);
        const sh: Vec = [hip[0] + Math.sin(ln) * 27 + 1.5, hip[1] - Math.cos(ln) * 27];
        shirt.setAttribute('d', `M${f(hip[0] - 6.5)} ${f(hip[1] + 1)} L${f(sh[0] - 6.5)} ${f(sh[1] + 2)} Q${f(sh[0])} ${f(sh[1] - 2.8)} ${f(sh[0] + 6)} ${f(sh[1] + 2)} L${f(hip[0] + 7.5)} ${f(hip[1] + 1)} Q${f(hip[0])} ${f(hip[1] + 3)} ${f(hip[0] - 6.5)} ${f(hip[1] + 1)}Z`);
        shirtFold.setAttribute('d', `M${f(sh[0] + 1)} ${f(sh[1] + 6)} Q${f((sh[0] + hip[0]) / 2 + 2)} ${f((sh[1] + hip[1]) / 2)} ${f(hip[0] + 2)} ${f(hip[1] - 2)}`);
        const hc: Vec = [sh[0] + Math.sin(hl) * 9 + 1.5, sh[1] - Math.cos(hl) * 9 - 1];
        mHead.setAttribute('d', oval(hc[0], hc[1], 4.2, 5.1));
        mHat.setAttribute('d', `M${f(hc[0] - 9)} ${f(hc[1] - 2.4)} Q${f(hc[0])} ${f(hc[1] - 4.6)} ${f(hc[0] + 9.5)} ${f(hc[1] - 2.2)} Q${f(hc[0] + 5)} ${f(hc[1] - 3.6)} ${f(hc[0] + 4.6)} ${f(hc[1] - 7)} Q${f(hc[0])} ${f(hc[1] - 10)} ${f(hc[0] - 4.4)} ${f(hc[1] - 7)} Q${f(hc[0] - 5)} ${f(hc[1] - 3.6)} ${f(hc[0] - 9)} ${f(hc[1] - 2.4)}Z`);
        mHatBand.setAttribute('d', `M${f(hc[0] - 4.6)} ${f(hc[1] - 4.8)} Q${f(hc[0])} ${f(hc[1] - 6)} ${f(hc[0] + 4.8)} ${f(hc[1] - 4.6)} L${f(hc[0] + 4.7)} ${f(hc[1] - 3.4)} Q${f(hc[0])} ${f(hc[1] - 4.8)} ${f(hc[0] - 4.7)} ${f(hc[1] - 3.6)}Z`);
        const handN: Vec = [40 + (-56 + 62) / FS, 120 + (-31.4 + 6) / FS];
        const sN: Vec = [sh[0] + 2, sh[1] + 3], sF: Vec = [sh[0] - 2, sh[1] + 3];
        mNearArm.draw([sN, joint(sN, handN, 13.5, 13.5, -1), handN], [0.2, 0.4]);
        const handF: Vec = [hip[0] - 7, hip[1] - 1];
        mFarArm.draw([sF, joint(sF, handF, 13, 13, -1), handF], [0.2, 0.4]); }
      // passenger: sways, arm rises to point at the cliff
      { const sway = pS.step(-pitch * 0.8, dt) * Math.PI / 180;
        const hipP: Vec = [40, 104], shP: Vec = [hipP[0] + Math.sin(sway) * 28 + 2, hipP[1] - Math.cos(sway) * 28];
        pack.setAttribute('d', `M${f(shP[0] - 13)} ${f(shP[1] + 3)} Q${f(shP[0] - 15)} ${f(shP[1] + 16)} ${f(shP[0] - 11)} ${f(shP[1] + 24)} L${f(shP[0] - 4)} ${f(shP[1] + 24)} L${f(shP[0] - 5)} ${f(shP[1] + 2)}Z`);
        pTorso.setAttribute('d', `M${f(hipP[0] - 7)} ${f(hipP[1])} L${f(shP[0] - 7)} ${f(shP[1] + 2)} Q${f(shP[0])} ${f(shP[1] - 2.6)} ${f(shP[0] + 6.5)} ${f(shP[1] + 2)} L${f(hipP[0] + 8)} ${f(hipP[1])}Z`);
        const hc: Vec = [shP[0] + 1.6, shP[1] - 9];
        pHead.setAttribute('d', oval(hc[0], hc[1], 4, 4.9));
        pHair.setAttribute('d', `M${f(hc[0] - 4.3)} ${f(hc[1] - 0.5)} Q${f(hc[0] - 4.6)} ${f(hc[1] - 6)} ${f(hc[0])} ${f(hc[1] - 5.6)} Q${f(hc[0] + 4.4)} ${f(hc[1] - 5)} ${f(hc[0] + 4.2)} ${f(hc[1] - 1.6)} Q${f(hc[0] - 1)} ${f(hc[1] - 3.4)} ${f(hc[0] - 4.3)} ${f(hc[1] - 0.5)}Z ${oval(hc[0] - 3.4, hc[1] - 6.4, 2.4, 2.2)}`);
        const u = smooth(0.2, 1.1, t), sP: Vec = [shP[0] + 2, shP[1] + 3];
        const hand: Vec = [lerp(shP[0] + 12, shP[0] + 20, u), lerp(shP[1] + 16, shP[1] - 15, u)];
        pArm.draw([sP, joint(sP, hand, 12, 12.5, -1), hand], [0.2, 0.4]); }

      // ---- the woman wading toward the beach (feet planted under the water; legs clipped at the waterline)
      { const ph = t / wade.period + 0.15, x = WX0 + wade.speed * WS * t;
        place(wg, x, WY, 1, WS);
        const p = wade.pose(ph);
        const hip: Vec = [p.hip[0], p.hip[1] + 1];
        [1 - p.front, p.front].forEach((i) => { const fo = p.feet[i]; wLegs[i].draw([[hip[0] + (i ? -1.5 : 1.5), hip[1]], fo.knee, fo.ankle], [0.3, 0.6]); });
        const lean0 = 0.08, sh: Vec = [hip[0] + Math.sin(lean0) * 30, hip[1] - Math.cos(lean0) * 30];
        const swing = hemS.step((p.feet[p.front].ankle[0] - 40) * 0.25 + breeze * 2, dt);
        const hemY = hip[1] + 20;
        dress.setAttribute('d', `M${f(sh[0] - 4.6)} ${f(sh[1] + 3)} Q${f(sh[0] - 6.5)} ${f(sh[1] + 12)} ${f(hip[0] - 5.4)} ${f(hip[1] - 1)} Q${f(hip[0] - 9 - swing * 0.4)} ${f(hemY - 6)} ${f(hip[0] - 10 - swing * 0.6)} ${f(hemY)} Q${f(hip[0])} ${f(hemY + 2.4)} ${f(hip[0] + 10 - swing * 0.2)} ${f(hemY - 1)} Q${f(hip[0] + 7)} ${f(hip[1] + 4)} ${f(hip[0] + 5.4)} ${f(hip[1] - 1)} Q${f(sh[0] + 6.4)} ${f(sh[1] + 12)} ${f(sh[0] + 4.8)} ${f(sh[1] + 3)} Q${f(sh[0])} ${f(sh[1] + 5)} ${f(sh[0] - 4.6)} ${f(sh[1] + 3)}Z`);
        dressFold.setAttribute('d', `M${f(hip[0] - 5)} ${f(hip[1] - 1)} Q${f(hip[0])} ${f(hip[1] + 0.6)} ${f(hip[0] + 5)} ${f(hip[1] - 1)} M${f(hip[0] - 2)} ${f(hip[1] + 3)} Q${f(hip[0] - 3 - swing * 0.3)} ${f(hemY - 6)} ${f(hip[0] - 4 - swing * 0.4)} ${f(hemY)} M${f(hip[0] + 3)} ${f(hip[1] + 4)} l${f(1 - swing * 0.2)} ${f(hemY - hip[1] - 5)}`);
        strap.setAttribute('d', `M${f(sh[0] - 3)} ${f(sh[1] + 3)} l0.6 -4 M${f(sh[0] + 3)} ${f(sh[1] + 3)} l-0.4 -4`);
        const hc: Vec = [sh[0] + 1.4, sh[1] - 8.6];
        wHead.setAttribute('d', oval(hc[0], hc[1], 3.6, 4.6));
        const hs = hairS.step(-wade.speed * 0.05 - breeze * 2, dt);
        hairBack.setAttribute('d', `M${f(hc[0] - 3.6)} ${f(hc[1] - 3)} Q${f(hc[0] - 7 + hs * 0.3)} ${f(hc[1] + 6)} ${f(hc[0] - 6 + hs)} ${f(hc[1] + 16)} Q${f(hc[0] - 3 + hs * 0.6)} ${f(hc[1] + 12)} ${f(hc[0] - 1)} ${f(hc[1] + 4)} Z`);
        hat.setAttribute('d', `M${f(hc[0] - 11)} ${f(hc[1] - 1.4)} Q${f(hc[0])} ${f(hc[1] - 5)} ${f(hc[0] + 11)} ${f(hc[1] - 1.8)} Q${f(hc[0] + 6)} ${f(hc[1] - 3.2)} ${f(hc[0] + 4.4)} ${f(hc[1] - 7.4)} Q${f(hc[0])} ${f(hc[1] - 10)} ${f(hc[0] - 4.4)} ${f(hc[1] - 7.4)} Q${f(hc[0] - 6)} ${f(hc[1] - 3.2)} ${f(hc[0] - 11)} ${f(hc[1] - 1.4)}Z`);
        hatBand.setAttribute('d', `M${f(hc[0] - 4.5)} ${f(hc[1] - 4.6)} L${f(hc[0] + 4.5)} ${f(hc[1] - 4.8)} L${f(hc[0] + 4.4)} ${f(hc[1] - 3.4)} L${f(hc[0] - 4.4)} ${f(hc[1] - 3.2)}Z`);
        // far arm holds the sandals up, near arm out for balance and swinging with the stride
        const sF: Vec = [sh[0] - 3, sh[1] + 3], handF: Vec = [sh[0] - 9, sh[1] - 6];
        wFarArm.draw([sF, joint(sF, handF, 11.5, 11.5, -1), handF], [0.2, 0.4]);
        sandals.setAttribute('d', `M${f(handF[0] - 1)} ${f(handF[1] - 1)} l-2 7 q-0.6 2 1.2 2 l1.8 -8.6Z M${f(handF[0] + 1)} ${f(handF[1] - 1)} l0.4 7.4 q0.4 2 2 1.2 l-0.6 -8.4Z`);
        const a = armS.step(-(p.feet[p.front].ankle[0] - 40) * 0.5, dt), sN: Vec = [sh[0] + 2.5, sh[1] + 3], handN: Vec = [sh[0] + 9 + a * 0.2, sh[1] + 19 - Math.abs(a) * 0.1];
        wNearArm.draw([sN, joint(sN, handN, 11.5, 11.5, -1), handN], [0.2, 0.4]);
        // water around her legs
        const legX = x + (p.hip[0] - 40) * WS;
        legRings.forEach((r, i) => { const u = ((t + i * 0.55) % 2.2) / 2.2; r.setAttribute('cx', f(legX + 4)); r.setAttribute('cy', f(WATER + 1)); r.setAttribute('rx', f(10 + u * 34)); r.setAttribute('ry', f(2 + u * 5)); r.setAttribute('opacity', f((1 - u) * 0.85)); });
        legFoam.setAttribute('d', `M${f(legX - 8)} ${f(WATER)} q6 -2.4 12 0 q5 2 12 -0.6 M${f(legX + 14)} ${f(WATER + 1)} q8 1 18 3`); }

      // foreground bow rocking
      { frontP.step(Math.sin(t * 1.1 + 1) * 0.7, dt); const fx = -30, fy = 974 + waveH(120, t) * 1.2, rot = -2 + frontP.a * 1.6;
        front.setAttribute('transform', `translate(${f(fx)} ${f(fy)}) rotate(${f(rot)}) scale(${FB})`);
        frontFoam.setAttribute('d', `M${f(fx + 60)} ${f(fy + 14)} q60 -6 120 -2 q40 3 80 -6 M${f(fx + 140)} ${f(fy + 4)} q30 -4 60 0`);
        tails2.forEach((r) => {
          const fl = r.s.step(-11 - breeze * 7, dt), tip: Vec = [103, -54];
          const pts: Vec[] = [];
          for (let j = 0; j <= 5; j++) { const u = j / 5; pts.push([tip[0] + fl * u * (1 + r.k * 0.22) - u * 2, tip[1] + 2 + r.k * 2 + u * (4 + r.k * 2) + Math.sin(t * 6.5 + u * 5 + r.k) * 1.5 * u]); }
          const back = pts.slice().reverse().map(([x, y]): Vec => [x + 0.4, y + 1.5]);
          r.n.setAttribute('d', 'M' + pts.map(pt).join('L') + 'L' + back.map(pt).join('L') + 'Z');
        }); }
      tag.draw(t);
    },
  };
}
