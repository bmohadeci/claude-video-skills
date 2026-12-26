// s12 — golden hour: two kayakers gliding between karsts on still water, paddles dipping, rings spreading, the sun low between the towers.
import { el, pen, shape, blot, paint, limb, solid, curve, f, pt, PAPER, type Vec } from '../../../../lib/ink.ts';
import { spring, seeded } from '../../../../lib/motion.ts';
import { W, H, SP, TURQ, TURQ_DEEP, TANG, SUN, PAPER_HEX, smoothPath, camera, oval, clamp, lerp, smooth, DUR, priceTag, TAG_T } from '../common.ts';
import { karst, clump, GULL_KEYS, paperStroke, type P } from './fb-kit.ts';

const HORIZON = 560;
const ROCK = '#F6E3C6', GOLD = '#F6C77E', WATER = '#86BDB5', WATER_FAR = '#C6CFB4';
const ease = (x: number) => smooth(0, 1, x);

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const defs = ink.defs, rnd = seeded(612);
  const g = (parent: Element, attrs: Record<string, string | number> = {}) => el('g', attrs, parent);

  // sky and sun (gradients only for sky and light)
  const sky = el('linearGradient', { id: 'ky-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  [[0, '#F8F0E0'], [0.45, '#F7E4C4'], [0.78, '#F4C898'], [1, '#F0A877']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, sky));
  el('rect', { x: -60, y: -60, width: W + 120, height: HORIZON + 62, fill: 'url(#ky-sky)' }, svg);
  const glow = el('radialGradient', { id: 'ky-glow' }, defs);
  [[0, '#FFF3D6', 0.95], [0.35, '#FBDCA6', 0.55], [1, '#F6C27F', 0]].forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, glow));
  const SUNX = 300, SUNY = 520;
  el('circle', { cx: SUNX, cy: SUNY, r: 150, fill: 'url(#ky-glow)' }, svg);
  el('circle', { cx: SUNX, cy: SUNY, r: 30, fill: '#FFF0CF' }, svg);

  const scene = g(svg, { filter: ink.filter });
  const cloudL = g(scene), birdL = g(scene), farL = g(scene), seaL = g(scene), glitL = g(scene), reflL = g(scene), rockL = g(scene),
    rippleL = g(scene), ringL = g(scene), kayakL = g(scene), frontL = g(scene);

  pen(scene, SP * 0.7).setAttribute('d', oval(SUNX, SUNY, 30, 30));

  // clouds: long lit streaks and a couple of soft heaps
  const clouds = [[60, 120, 1.1], [330, 70, 1.4], [450, 210, 0.9], [150, 290, 0.8]].map(([x, y, s]) => {
    const n = pen(cloudL, SP * 0.6);
    const bumps: string[] = []; let cx = -40 * s;
    while (cx < 40 * s) { const r = (6 + rnd(0, 9)) * s; bumps.push(`a${f(r)} ${f(r * 0.8)} 0 0 1 ${f(r * 1.6)} 0`); cx += r * 1.6; }
    n.setAttribute('d', `M${f(-40 * s)} 0 ${bumps.join(' ')} M${f(-34 * s)} 3 Q0 ${f(6 * s)} ${f(30 * s)} 3`);
    return { n, x, y, v: 1 + rnd(0, 1) };
  });
  const streaks = Array.from({ length: 7 }, (_, i) => ({ n: paperStroke(cloudL, SP * (1.2 + rnd(0, 1)), 0.9), x: rnd(-40, W), y: 330 + i * 26 + rnd(-6, 6), len: rnd(40, 120), v: 1.5 + rnd(0, 1) }));
  const streakInk = streaks.map(() => pen(cloudL, SP * 0.4));

  // gulls
  const flap = curve(GULL_KEYS, 1);
  const gulls = [[60, 200, 11, 0, 0.9], [110, 232, 10, 0.35, 0.7], [420, 150, -8, 0.6, 0.8], [250, 120, 6, 0.15, 0.55]].map(([x, y, v, ph, s]) => ({ x, y, v, ph, s, n: pen(birdL, SP * 0.85) }));

  // far karsts on the horizon, warm and diluted
  const far = g(farL, { opacity: 0.55 });
  const farHumps: P[][] = [
    [[150, HORIZON], [160, 538], [174, 524], [188, 521], [198, 534], [206, HORIZON]],
    [[204, HORIZON], [212, 546], [224, 540], [234, 548], [240, HORIZON]],
    [[352, HORIZON], [358, 534], [370, 512], [384, 506], [394, 518], [400, 540], [408, HORIZON]],
    [[398, HORIZON], [408, 548], [422, 543], [434, HORIZON]],
  ];
  farHumps.forEach((p) => { const s = shape(far, SP * 0.8); s.setAttribute('d', smoothPath(p, false) + 'Z'); s.setAttribute('fill', '#F3D6B2'); });

  // water: flat, still; the far band picks up the sky
  el('path', { d: `M-60 ${HORIZON} L${W + 60} ${HORIZON} L${W + 60} 610 L-60 610Z`, fill: WATER_FAR }, seaL);
  el('path', { d: `M-60 608 L${W + 60} 608 L${W + 60} ${H + 60} L-60 ${H + 60}Z`, fill: WATER }, seaL);
  pen(seaL, SP * 0.9).setAttribute('d', `M-60 ${HORIZON} L${W + 60} ${HORIZON}`);
  // the sun's path on the water (light, so a gradient)
  const path = el('linearGradient', { id: 'ky-path', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  [[0, '#FFE7B8', 0.95], [0.5, '#F8D193', 0.55], [1, '#F6C27F', 0]].forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, path));
  [[10, 50, 0.22], [18, 80, 0.2], [26, 116, 0.16]].forEach(([w0, w1, op]) => el('path', { d: `M${SUNX - w0} ${HORIZON} L${SUNX + w0} ${HORIZON} L${SUNX + w1} ${H + 60} L${SUNX - w1} ${H + 60}Z`, fill: 'url(#ky-path)', opacity: op * 1.6 }, glitL));
  const glints = Array.from({ length: 70 }, () => {
    const y = HORIZON + 4 + Math.pow(rnd(0, 1), 1.4) * 400, spread = 18 + (y - HORIZON) * 0.22;
    return { x: SUNX + rnd(-1, 1) * spread, y, len: 3 + (y - HORIZON) * 0.05 + rnd(0, 6), ph: rnd(0, 6.28), sp: rnd(1.5, 3.5), n: el('path', { fill: 'none', stroke: rnd(0, 1) < 0.5 ? '#FFF6E2' : GOLD, 'stroke-linecap': 'round', 'stroke-width': SP * (0.7 + (y - HORIZON) / 400) }, glitL) };
  });

  // karsts framing the frame
  const KS = [
    { pts: [[-40, 650], [-40, 160], [-20, 128], [6, 104], [30, 92], [58, 90], [84, 100], [104, 122], [114, 150], [116, 184], [110, 216], [120, 248], [134, 290], [138, 330], [134, 370], [146, 410], [158, 452], [166, 494], [176, 540], [186, 584], [190, 612], [182, 630], [172, 640], [170, 650]] as P[], base: 650, notch: 630, ledges: 5, clumps: 7, shade: 'right' as const, crownDepth: 46, fill: ROCK },
    { pts: [[580, 632], [580, 238], [560, 214], [534, 204], [508, 210], [490, 228], [478, 254], [472, 286], [462, 320], [454, 358], [452, 396], [444, 430], [438, 466], [430, 504], [422, 540], [412, 574], [404, 600], [408, 618], [416, 626], [418, 632]] as P[], base: 632, notch: 612, ledges: 4, clumps: 5, shade: 'left' as const, crownDepth: 40, fill: ROCK },
    { pts: [[226, 592], [226, 566], [230, 540], [238, 516], [250, 500], [264, 494], [276, 502], [284, 520], [288, 546], [292, 572], [286, 586], [288, 592]] as P[], base: 592, notch: 578, ledges: 1, clumps: 1, shade: 'right' as const, crownDepth: 16, fill: ROCK },
  ];
  const refl: Array<{ x0: number; x1: number; y: number; n: SVGPathElement[] }> = [];
  KS.forEach((K, i) => {
    const k = karst(rockL, defs, `ky-k${i}`, K, rnd, W);
    // long reflection on still water
    const len = (K.base - k.top) * 0.2;
    el('path', { d: smoothPath([[k.bx0 - 8, K.base], [k.bx0 + 2, K.base + len * 0.6], [(k.bx0 + k.bx1) / 2, K.base + len], [k.bx1 - 2, K.base + len * 0.55], [k.bx1 + 8, K.base]], false) + 'Z', fill: TURQ_DEEP, opacity: 0.3 }, reflL);
    refl.push({ x0: k.bx0, x1: k.bx1, y: K.base, n: Array.from({ length: 10 }, () => paperStroke(reflL, SP * 0.9, 0.7)) });
  });

  // ripples
  const ripples = Array.from({ length: 110 }, () => {
    const y = HORIZON + 8 + Math.pow(rnd(0, 1), 1.2) * 400, near = (y - HORIZON) / 400;
    const glint = rnd(0, 1) < 0.3;
    return { x: rnd(-40, W + 40), y, len: 6 + near * 26 + rnd(0, 8), v: 0.8 + near * 2.4, near, n: el('path', { fill: 'none', 'stroke-linecap': 'round', stroke: glint ? PAPER_HEX : 'currentColor', 'stroke-width': f(SP * (glint ? 0.6 + near : 0.32 + near * 0.35)), opacity: glint ? '0.85' : f(0.3 + near * 0.25) }, rippleL) };
  });

  // ------------------------------------------------------------ kayaks
  interface Kayak { x0: number; y: number; v: number; s: number; hull: string; top: string; ph: number; g: SVGGElement; refl: SVGGElement; back: SVGGElement; front: SVGGElement; paddle: { shaft: SVGPathElement; bA: SVGPathElement; bB: SVGPathElement }[]; arms: ReturnType<typeof limb>[]; torso: SVGPathElement; head: SVGPathElement; hair: SVGPathElement; hairTail: SVGPathElement; tail: ReturnType<typeof spring>; sway: ReturnType<typeof spring>; wake: SVGPathElement[]; rings: SVGEllipseElement[]; woman: boolean }
  const PERIOD = 1.9, HALF = PERIOD / 2;
  const mk = (x0: number, y: number, v: number, s: number, hull: string, top: string, ph: number, woman: boolean): Kayak => {
    const rl = g(reflL), rings = Array.from({ length: 5 }, () => el('ellipse', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.8 }, ringL));
    const wake = Array.from({ length: 2 }, () => paperStroke(ringL, SP * 0.9, 0.8));
    const kg = g(kayakL);
    const back = g(kg);
    const paddleB = { shaft: pen(back, SP * 1.0 / s), bA: blot(back), bB: blot(back) };
    const body = g(kg);
    const farArm = limb(body, 3.4, SP * 0.95 / s);
    const torso = paint(body, top, SP / s);
    const arms = [farArm, limb(body, 3.4, SP * 0.95 / s)];
    const head = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': SP / s }, body);
    const hair = blot(body), hairTail = blot(body);
    const hullG = g(kg);
    paint(hullG, hull, SP * 1.0 / s).setAttribute('d', 'M-48 -1 Q-24 -4.5 0 -4.5 Q26 -4.5 50 -2 Q44 2.5 30 4.2 Q0 6 -30 4.4 Q-44 3 -48 -1Z');
    pen(hullG, SP * 0.5 / s).setAttribute('d', 'M-44 0.6 Q0 2.6 46 -0.4 M-30 -3.6 L-34 1.8 M34 -3.4 L38 1.4');
    el('path', { d: 'M-9 -4.6 Q0 -6.6 9 -4.6 Q0 -3.2 -9 -4.6Z', fill: 'currentColor' }, hullG);
    const front = g(kg);
    const paddleF = { shaft: pen(front, SP * 1.0 / s), bA: blot(front), bB: blot(front) };
    return { x0, y, v, s, hull, top, ph, g: kg, refl: rl, back, front, paddle: [paddleB, paddleF], arms, torso, head, hair, hairTail, tail: spring(30, 4), sway: spring(20, 4), wake, rings, woman };
  };
  const kayaks = [mk(118, 668, 9, 1.45, SUN, PAPER, 0.42, false), mk(176, 712, 10, 2.0, TANG, '#FFFFFF', 0, true)];
  kayaks.forEach((k) => {
    // reflection: hull and figure, stretched down
    el('path', { d: 'M-48 1 Q0 12 50 1 Q0 7 -48 1Z', fill: TURQ_DEEP, opacity: 0.55 }, k.refl);
  });

  // paddle angle of end A from straight down (deg, + = forward); decreases 180° per half period
  const psi = (t: number) => {
    const k = Math.floor(t / HALF), s = (t / HALF) - k, PULL = 0.6;
    const d = s < PULL ? 62 * ease(s / PULL) : 62 + 118 * ease((s - PULL) / (1 - PULL));
    return { ang: 34 - 180 * k - d, k, s, pulling: s < PULL };
  };
  const elbow = (a: Vec, b: Vec, l1: number, l2: number): Vec => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01), th = Math.atan2(dy, dx);
    const al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const c1: Vec = [a[0] + l1 * Math.cos(th - al), a[1] + l1 * Math.sin(th - al)], c2: Vec = [a[0] + l1 * Math.cos(th + al), a[1] + l1 * Math.sin(th + al)];
    return c1[1] > c2[1] ? c1 : c2;
  };
  const blade = (c: Vec, dir: Vec, R: number) => {
    const tip: Vec = [c[0] + dir[0] * R, c[1] + dir[1] * R], base: Vec = [c[0] + dir[0] * (R - 10), c[1] + dir[1] * (R - 10)], nx = -dir[1], ny = dir[0];
    return `M${pt(base)} Q${f(base[0] + nx * 3.2 + dir[0] * 3)} ${f(base[1] + ny * 3.2 + dir[1] * 3)} ${f(tip[0] + nx * 2.4)} ${f(tip[1] + ny * 2.4)} Q${f(tip[0] + dir[0] * 1.4)} ${f(tip[1] + dir[1] * 1.4)} ${f(tip[0] - nx * 2.4)} ${f(tip[1] - ny * 2.4)} Q${f(base[0] - nx * 3.2 + dir[0] * 3)} ${f(base[1] - ny * 3.2 + dir[1] * 3)} ${pt(base)}Z`;
  };
  const WATERLINE = 3.2, R = 25;

  // a waterline clip for each kayak's paddles so the blade sinks
  kayaks.forEach((k, i) => {
    const cp = el('clipPath', { id: `ky-cl${i}` }, defs); el('rect', { x: -120, y: -120, width: 240, height: 120 + WATERLINE + 1 }, cp);
    k.back.setAttribute('clip-path', `url(#ky-cl${i})`); k.front.setAttribute('clip-path', `url(#ky-cl${i})`);
  });

  const cam = camera(svg, [0, 0, W, H], [26, 44, W - 52, H - 92], DUR);

  return {
    draw(t: number, dt: number) {
      cam(t);
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      streaks.forEach((s, i) => { const x = s.x + s.v * t; s.n.setAttribute('d', `M${f(x)} ${f(s.y)} Q${f(x + s.len / 2)} ${f(s.y - 1.5)} ${f(x + s.len)} ${f(s.y)}`); streakInk[i].setAttribute('d', `M${f(x + 6)} ${f(s.y + 2.4)} Q${f(x + s.len / 2)} ${f(s.y + 3.4)} ${f(x + s.len - 10)} ${f(s.y + 2.2)}`); });
      gulls.forEach((b) => {
        const x = b.x + b.v * t, y = b.y + Math.sin(t * 0.9 + b.ph * 6) * 2, k = flap(t / 0.8 + b.ph) * b.s, w = 9 * b.s, dir = Math.sign(b.v);
        b.n.setAttribute('d', `M${f(x - w)} ${f(y + k * 0.4)} Q${f(x - w * 0.45)} ${f(y - k)} ${f(x)} ${f(y)} Q${f(x + w * 0.45)} ${f(y - k)} ${f(x + w)} ${f(y + k * 0.4)} M${f(x)} ${f(y)} l${f(dir * 1.6)} 0.8`);
      });
      glints.forEach((gl) => { const a = 0.5 + 0.5 * Math.sin(t * gl.sp + gl.ph), w = gl.len * (0.4 + a); gl.n.setAttribute('d', `M${f(gl.x - w / 2)} ${f(gl.y)} L${f(gl.x + w / 2)} ${f(gl.y)}`); gl.n.setAttribute('opacity', f(0.25 + a * 0.75)); });
      ripples.forEach((r) => {
        let x = r.x + r.v * t; x = ((x + 60) % (W + 120) + (W + 120)) % (W + 120) - 60;
        const y = r.y + Math.sin(0.04 * x + t) * 0.4 * r.near, bow = 0.6 + r.near * 1.2;
        r.n.setAttribute('d', `M${f(x)} ${f(y)} Q${f(x + r.len / 2)} ${f(y - bow)} ${f(x + r.len)} ${f(y)}`);
      });
      refl.forEach((rf) => rf.n.forEach((s, k) => {
        const y = rf.y + 6 + k * 6.5, w = (rf.x1 - rf.x0) * (0.22 + 0.1 * Math.sin(t * 1.1 + k * 2.1)), cx = rf.x0 + (rf.x1 - rf.x0) * (0.25 + 0.5 * ((k * 0.37) % 1)) + Math.sin(t * 0.9 + k) * 4;
        s.setAttribute('d', `M${f(cx - w / 2)} ${f(y)} L${f(cx + w / 2)} ${f(y)}`);
      }));

      // kayaks
      kayaks.forEach((k, ki) => {
        const tt = t + k.ph * PERIOD;
        const P0 = psi(tt);
        const surge = P0.pulling ? 1.6 * Math.sin(Math.PI * P0.s / 0.6) : 0;
        const X = k.x0 + k.v * t + surge * 0.6, Y = k.y + Math.sin(t * 1.3 + ki) * 0.4;
        const roll = k.sway.step((P0.k % 2 ? -1 : 1) * (P0.pulling ? 1.6 : 0), dt);
        k.g.setAttribute('transform', `translate(${f(X)} ${f(Y)}) scale(${k.s}) rotate(${f(roll * 0.6)})`);
        k.refl.setAttribute('transform', `translate(${f(X)} ${f(Y + 4 * k.s)}) scale(${k.s} ${f(k.s * 1.25)})`);
        // body
        const hip: Vec = [-1, -3.5], lean = (P0.pulling ? 4 * Math.sin(Math.PI * P0.s / 0.6) : 0) * (P0.k % 2 ? -1 : 1) * 0.3;
        const sh: Vec = [1.5 + lean, -21];
        k.torso.setAttribute('d', `M${f(hip[0] - 5.5)} ${f(hip[1])} L${f(sh[0] - 5.2)} ${f(sh[1] + 2)} Q${f(sh[0])} ${f(sh[1] - 2.4)} ${f(sh[0] + 5.4)} ${f(sh[1] + 2)} L${f(hip[0] + 6.5)} ${f(hip[1])}Z`);
        const hc: Vec = [sh[0] + 1.4, sh[1] - 7.8];
        k.head.setAttribute('d', oval(hc[0], hc[1], 3.6, 4.4));
        if (k.woman) {
          k.hair.setAttribute('d', `M${f(hc[0] - 3.8)} ${f(hc[1] + 0.5)} Q${f(hc[0] - 4.2)} ${f(hc[1] - 5.4)} ${f(hc[0] + 0.4)} ${f(hc[1] - 5)} Q${f(hc[0] + 4)} ${f(hc[1] - 4.6)} ${f(hc[0] + 3.7)} ${f(hc[1] - 1.4)} Q${f(hc[0] - 0.6)} ${f(hc[1] - 3)} ${f(hc[0] - 3.8)} ${f(hc[1] + 0.5)}Z`);
          const sw = k.tail.step(-2 - k.v * 0.15 + Math.sin(t * 3) * 0.3, dt);
          const b0: Vec = [hc[0] - 3.4, hc[1] - 2.4];
          k.hairTail.setAttribute('d', `M${pt(b0)} Q${f(b0[0] - 3 + sw * 0.5)} ${f(b0[1] + 3)} ${f(b0[0] - 2 + sw)} ${f(b0[1] + 9)} Q${f(b0[0] - 0.5 + sw * 0.6)} ${f(b0[1] + 4)} ${f(b0[0] + 1)} ${f(b0[1] + 0.6)}Z`);
        } else {
          k.hair.setAttribute('d', `M${f(hc[0] - 4)} ${f(hc[1] - 0.6)} Q${f(hc[0] - 3.6)} ${f(hc[1] - 5.6)} ${f(hc[0] + 0.6)} ${f(hc[1] - 5.4)} Q${f(hc[0] + 4)} ${f(hc[1] - 5)} ${f(hc[0] + 4)} ${f(hc[1] - 2)} L${f(hc[0] + 8)} ${f(hc[1] - 1.6)} L${f(hc[0] + 3.6)} ${f(hc[1] - 0.6)}Z`);
          k.hairTail.setAttribute('d', '');
        }
        // paddle
        const a = (P0.ang * Math.PI) / 180, dirA: Vec = [Math.sin(a), Math.cos(a)];
        const C: Vec = [7 + (P0.pulling ? lerp(3, -3, ease(P0.s / 0.6)) : lerp(-3, 3, ease((P0.s - 0.6) / 0.4))), -14];
        const near = P0.k % 2 === 0;   // end A strokes on the near side
        const live = k.paddle[near ? 1 : 0], idle = k.paddle[near ? 0 : 1];
        idle.shaft.setAttribute('d', ''); idle.bA.setAttribute('d', ''); idle.bB.setAttribute('d', '');
        const eA: Vec = [C[0] + dirA[0] * R, C[1] + dirA[1] * R], eB: Vec = [C[0] - dirA[0] * R, C[1] - dirA[1] * R];
        live.shaft.setAttribute('d', `M${pt(eA)} L${pt(eB)}`);
        live.bA.setAttribute('d', blade(C, dirA, R));
        live.bB.setAttribute('d', blade(C, [-dirA[0], -dirA[1]], R));
        // hands on the shaft, arms by IK with elbows down
        const hN: Vec = [C[0] + dirA[0] * 8, C[1] + dirA[1] * 8], hF: Vec = [C[0] - dirA[0] * 8, C[1] - dirA[1] * 8];
        const sN: Vec = [sh[0] + 2, sh[1] + 2.4], sF: Vec = [sh[0] - 1.5, sh[1] + 2.4];
        k.arms[0].draw([sF, elbow(sF, hF, 8.5, 8.5), hF], [0.2, 0.4]);
        k.arms[1].draw([sN, elbow(sN, hN, 8.5, 8.5), hN], [0.2, 0.4]);
        // rings where each blade went in, left behind on the water
        k.rings.forEach((rg, j) => {
          const kk = P0.k - j, tk = kk * HALF - k.ph * PERIOD, age = t - tk;
          if (age < 0 || age > 2.6) { rg.setAttribute('opacity', '0'); return; }
          const xk = k.x0 + k.v * Math.max(0, tk) + 24 * k.s, sideY = kk % 2 === 0 ? 5 : -1;
          const u = age / 2.6;
          rg.setAttribute('cx', f(xk)); rg.setAttribute('cy', f(k.y + sideY * k.s + 2));
          rg.setAttribute('rx', f((4 + u * 22) * k.s)); rg.setAttribute('ry', f((1 + u * 3.6) * k.s));
          rg.setAttribute('opacity', f((1 - u) * 0.9));
        });
        // soft V wake trailing the stern
        k.wake.forEach((w, side) => {
          const sx = X - 46 * k.s, sy = Y + 3 * k.s, L = 48 * k.s, spread = (side ? 9 : -4) * k.s;
          w.setAttribute('d', `M${f(sx)} ${f(sy)} Q${f(sx - L * 0.5)} ${f(sy + spread * 0.6)} ${f(sx - L)} ${f(sy + spread)}`);
          w.setAttribute('opacity', f(0.5 - side * 0.12));
        });
      });
    },
  };
}
void [solid, clump, H, TURQ, priceTag, TAG_T];
