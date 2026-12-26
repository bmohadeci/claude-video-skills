// s02 terrace: a traveller at a beach-café terrace in Ao Nang, legs crossed, typing on her laptop with a
// coconut beside her; behind the balustrade the bay, karst islands, moored and passing longtails, palms
// and string lights swaying. Slow push-in.
import { el, pen, shape, blot, paint, limb, joint, curve, f, pt, PAPER, type Vec } from '../../../../lib/ink.ts';
import { spring, pendulum, seeded } from '../../../../lib/motion.ts';
import { W, H, SP, TURQ, TURQ_FAR, TURQ_DEEP, TANG, PAPER_HEX, SUN, smoothPath, camera, oval, lerp, smooth, DUR } from '../common.ts';
import { g, sky, karst, reflection, ripples, palm, tinyLongtail, gull, clump, waveH, type P } from './_kit-a.ts';

const HORIZON = 430, RAIL = 606, FLOOR = 700;

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(202);
  const defs = ink.defs;
  sky(svg, defs, 'tr-sky', -80, HORIZON + 2, [[0, '#F7F2E8'], [0.7, '#F6EBDA'], [1, '#F3DFC4']]);

  const scene = g(svg, { filter: ink.filter });
  const cloudL = g(scene), birdL = g(scene), farL = g(scene), seaL = g(scene), reflL = g(scene), rockL = g(scene), rippleL = g(scene), boatL = g(scene),
    railL = g(scene), floorL = g(scene), lightsL = g(scene), chairL = g(scene), farLegL = g(scene), tableL = g(scene), girlL = g(scene), frontL = g(scene), plantL = g(scene), palmL = g(scene);

  const clouds = [[120, 80, 1.2], [400, 56, 1], [300, 170, 0.7]].map(([x, y, s]) => {
    const n = pen(cloudL, SP * 0.6);
    const bumps: string[] = []; let cx = -40 * s;
    while (cx < 40 * s) { const r = (6 + rnd(0, 9)) * s; bumps.push(`a${f(r)} ${f(r * 0.8)} 0 0 1 ${f(r * 1.6)} 0`); cx += r * 1.6; }
    n.setAttribute('d', `M${f(-40 * s)} 0 ${bumps.join(' ')} M${f(-34 * s)} 3 Q0 ${f(6 * s)} ${f(30 * s)} 3`);
    return { n, x, y, v: 1.5 + rnd(0, 1) };
  });
  const gulls = [[300, 210, -10, 0.3, 1], [380, 250, -8, 0.8, 0.75]].map(([x, y, v, ph, s]) => ({ x, y, v, ph, s, d: gull(birdL, 9 * s) }));

  // the bay: far islands, sea, karst islands
  const far = g(farL, { opacity: 0.5 });
  ([[[200, HORIZON], [208, 416], [222, 404], [236, 402], [246, 414], [252, HORIZON]], [[330, HORIZON], [336, 420], [346, 412], [356, 418], [362, HORIZON]]] as P[][])
    .forEach((pts) => shape(far, SP * 0.8).setAttribute('d', smoothPath(pts, false) + 'Z'));
  el('path', { d: `M-60 ${HORIZON} L${W + 60} ${HORIZON} L${W + 60} 500 L-60 500Z`, fill: TURQ_FAR }, seaL);
  el('path', { d: `M-60 498 L${W + 60} 498 L${W + 60} ${RAIL + 10} L-60 ${RAIL + 10}Z`, fill: TURQ }, seaL);
  pen(seaL, SP * 0.9).setAttribute('d', `M-60 ${HORIZON} L${W + 60} ${HORIZON}`);
  const kBig = karst(rockL, defs, 'tr-k0', { pts: [[20, 470], [26, 420], [34, 370], [48, 320], [66, 284], [90, 262], [116, 258], [140, 270], [156, 296], [164, 330], [174, 372], [186, 410], [196, 446], [200, 470]], base: 470, notch: 458, ledges: 3, clumps: 4, shade: 'right', crownDepth: 30 }, rnd);
  const kMid = karst(rockL, defs, 'tr-k1', { pts: [[400, 462], [404, 430], [412, 398], [424, 372], [440, 358], [458, 360], [470, 378], [478, 406], [486, 436], [490, 462]], base: 462, notch: 452, ledges: 1, clumps: 2, shade: 'right', crownDepth: 18, w: 0.85 }, rnd);
  const kSmall = karst(rockL, defs, 'tr-k2', { pts: [[262, 452], [266, 432], [274, 416], [286, 410], [296, 420], [302, 438], [306, 452]], base: 452, notch: 446, ledges: 1, clumps: 1, shade: 'right', crownDepth: 10, streaks: 20, w: 0.6 }, rnd);
  const refl = [reflection(reflL, kBig.poly, kBig.bot), reflection(reflL, kMid.poly, kMid.bot), reflection(reflL, kSmall.poly, kSmall.bot)];
  const rip = ripples(rippleL, rnd, 110, HORIZON + 4, RAIL + 6);
  const moored = [[90, 560, 0.75, 0], [210, 540, 0.6, 1.3], [470, 580, 0.9, 2.1], [330, 520, 0.5, 0.7]].map(([x, y, s, ph]) => ({ d: tinyLongtail(boatL, s, TANG), x, y, ph }));
  const passing = tinyLongtail(boatL, 0.7, TANG);

  // ------------------------------------------------------------ the balustrade and the terrace floor
  el('rect', { x: -60, y: RAIL + 8, width: W + 120, height: FLOOR - RAIL - 8, fill: '#EFE6D6' }, railL);
  const bal: string[] = [];
  for (let x = -40; x < W + 40; x += 24) {
    const top = RAIL + 10, bot = FLOOR - 8;
    bal.push(`M${f(x - 4)} ${f(top)} Q${f(x - 7)} ${f(top + 20)} ${f(x - 3)} ${f(top + 36)} Q${f(x - 8.5)} ${f(top + 58)} ${f(x - 5)} ${f(bot)} L${f(x + 5)} ${f(bot)} Q${f(x + 8.5)} ${f(top + 58)} ${f(x + 3)} ${f(top + 36)} Q${f(x + 7)} ${f(top + 20)} ${f(x + 4)} ${f(top)}Z`);
  }
  el('path', { d: bal.join(' '), fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.75 }, railL);
  shape(railL, SP * 0.9).setAttribute('d', `M-60 ${RAIL} L${W + 60} ${RAIL} L${W + 60} ${RAIL + 10} L-60 ${RAIL + 10}Z`);
  shape(railL, SP * 0.9).setAttribute('d', `M-60 ${FLOOR - 8} L${W + 60} ${FLOOR - 8} L${W + 60} ${FLOOR} L-60 ${FLOOR}Z`);
  pen(railL, SP * 0.4).setAttribute('d', `M-60 ${RAIL + 3} L${W + 60} ${RAIL + 3}`);
  // a pot of bougainvillea on the rail at the left
  shape(railL, SP * 0.8).setAttribute('d', `M30 ${RAIL} L34 ${RAIL - 24} L74 ${RAIL - 24} L78 ${RAIL}Z`);
  pen(railL, SP * 0.4).setAttribute('d', `M33 ${RAIL - 18} L75 ${RAIL - 18}`);
  clump(railL, rnd, 54, RAIL - 44, 34, 22, 3, 1.1);
  const petals: string[] = []; for (let i = 0; i < 26; i++) { const a = rnd(0, Math.PI * 2), r = Math.sqrt(rnd(0, 1)); petals.push(oval(54 + Math.cos(a) * 30 * r, RAIL - 44 + Math.sin(a) * 18 * r, 2.2, 1.8)); }
  el('path', { d: petals.join(' '), fill: TANG, stroke: 'currentColor', 'stroke-width': SP * 0.3 }, railL);
  // floor planks
  el('rect', { x: -60, y: FLOOR, width: W + 120, height: 400, fill: '#E9D7B9' }, floorL);
  const planks: string[] = [];
  for (let y = FLOOR + 10, k = 0; y < 1000; y += 10 + k * 3, k++) { planks.push(`M-60 ${f(y)} L${W + 60} ${f(y + 0.6)}`); for (let x = rnd(-40, 40); x < W + 40; x += rnd(90, 170)) planks.push(`M${f(x)} ${f(y)} l0 ${f(10 + k * 3)}`); }
  pen(floorL, SP * 0.45).setAttribute('d', planks.join(' '));

  // ------------------------------------------------------------ chair, table, laptop, coconut
  const WX = 128, WY = 812, WS = 3.0, FP = (SP * 1.1) / WS;
  const toW = (lx: number, ly: number): Vec => [WX + (lx - 40) * WS, WY + (ly - 120) * WS];
  // rattan chair: back behind her, seat, legs
  { const [sx, sy] = toW(40, 82), legEnd = sy + (WY + 2 - sy) / (WS / 2.25), back = smoothPath([[sx - 50, sy + 4], [sx - 56, sy - 50], [sx - 50, sy - 82], [sx - 30, sy - 94], [sx - 12, sy - 82], [sx - 16, sy - 40], [sx - 10, sy + 4]], false);
    shape(chairL, SP * 0.9).setAttribute('d', back + 'Z');
    const weave: string[] = []; for (let k = 0; k < 13; k++) { const y = sy - 88 + k * 7; weave.push(`M${f(sx - 52)} ${f(y)} q${f(18)} 3 ${f(38)} 0`); }
    pen(chairL, SP * 0.35).setAttribute('d', weave.join(' '));
    chairL.setAttribute('transform', `translate(${f(sx)} ${f(sy)}) scale(${f(WS / 2.25)}) translate(${f(-sx)} ${f(-sy)})`);
    shape(chairL, SP * 0.9).setAttribute('d', `M${f(sx - 52)} ${f(sy - 2)} L${f(sx + 34)} ${f(sy - 2)} L${f(sx + 34)} ${f(sy + 8)} L${f(sx - 52)} ${f(sy + 8)}Z`);
    pen(chairL, SP * 0.9).setAttribute('d', `M${f(sx - 46)} ${f(sy + 8)} Q${f(sx - 50)} ${f(sy + 50)} ${f(sx - 54)} ${f(legEnd)} M${f(sx + 28)} ${f(sy + 8)} Q${f(sx + 32)} ${f(sy + 50)} ${f(sx + 36)} ${f(legEnd)} M${f(sx - 48)} ${f(sy + 56)} L${f(sx + 32)} ${f(sy + 56)}`); }
  // table
  const TOP = 648;
  shape(tableL, SP * 1).setAttribute('d', `M186 ${TOP} L444 ${TOP} Q448 ${TOP + 3.5} 444 ${TOP + 8} L186 ${TOP + 8} Q182 ${TOP + 3.5} 186 ${TOP}Z`);
  pen(tableL, SP * 0.4).setAttribute('d', `M192 ${TOP + 3.8} L438 ${TOP + 4}`);
  shape(tableL, SP * 0.9).setAttribute('d', `M322 ${TOP + 8} L317 ${WY - 4} L335 ${WY - 4} L330 ${TOP + 8}Z`);
  shape(tableL, SP * 0.9).setAttribute('d', `M282 ${WY} Q326 ${WY - 11} 370 ${WY} L370 ${WY + 3.4} L282 ${WY + 3.4}Z`);
  // laptop: base on the table, lid open toward her, a tangerine sticker on its back
  shape(tableL, SP * 0.8).setAttribute('d', `M194 ${TOP - 3.4} L254 ${TOP - 3.4} L256 ${TOP} L192 ${TOP}Z`);
  shape(tableL, SP * 0.8).setAttribute('d', `M249 ${TOP - 3.4} L266 ${TOP - 72} L272.5 ${TOP - 71} L256 ${TOP - 2.4}Z`);
  el('path', { d: `M251 ${TOP - 6} L266.4 ${TOP - 68}`, stroke: SUN, 'stroke-width': SP * 1.4, fill: 'none', opacity: 0.9 }, tableL);
  el('path', { d: oval(262, TOP - 36, 2.8, 4), fill: TANG, stroke: 'currentColor', 'stroke-width': SP * 0.35, transform: `rotate(14 262 ${TOP - 36})` }, tableL);
  // coconut with a straw and a hibiscus; a phone beside it
  paint(tableL, '#B8C98C', SP * 0.85).setAttribute('d', `M354 ${TOP} Q344 ${TOP - 12} 350 ${TOP - 30} Q358 ${TOP - 44} 372 ${TOP - 44} Q388 ${TOP - 42} 392 ${TOP - 26} Q394 ${TOP - 10} 386 ${TOP}Z`);
  shape(tableL, SP * 0.6).setAttribute('d', `M358 ${TOP - 36} Q372 ${TOP - 42} 386 ${TOP - 36} Q372 ${TOP - 31} 358 ${TOP - 36}Z`);
  pen(tableL, SP * 0.35).setAttribute('d', `M352 ${TOP - 18} q4 -10 10 -16 M360 ${TOP - 6} q2 -14 8 -24 M388 ${TOP - 20} q-2 -8 -6 -14`);
  el('path', { d: `M370 ${TOP - 38} L362 ${TOP - 72} L366 ${TOP - 76}`, fill: 'none', stroke: TANG, 'stroke-width': SP * 2, 'stroke-linecap': 'round' }, tableL);
  pen(tableL, SP * 0.4).setAttribute('d', `M368 ${TOP - 38} L360.4 ${TOP - 71} M372 ${TOP - 38} L364 ${TOP - 72}`);
  { const fx = 388, fy = TOP - 42, pet: string[] = []; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 - 0.4; pet.push(`M${fx} ${fy} Q${f(fx + Math.cos(a - 0.5) * 9)} ${f(fy + Math.sin(a - 0.5) * 9)} ${f(fx + Math.cos(a) * 10)} ${f(fy + Math.sin(a) * 10)} Q${f(fx + Math.cos(a + 0.5) * 9)} ${f(fy + Math.sin(a + 0.5) * 9)} ${fx} ${fy}Z`); }
    el('path', { d: pet.join(' '), fill: TANG, stroke: 'currentColor', 'stroke-width': SP * 0.45 }, tableL);
    pen(tableL, SP * 0.5).setAttribute('d', `M${fx} ${fy} l5 -6 M${fx + 5} ${fy - 6} l1 -1`); }
  shape(tableL, SP * 0.6).setAttribute('d', `M404 ${TOP - 2} L428 ${TOP - 4} L429 ${TOP - 1} L405 ${TOP}Z`);

  // ------------------------------------------------------------ the traveller (figure space, seated, facing +x)
  const fg = g(farLegL), gg = g(girlL), front = g(frontL);
  [fg, gg, front].forEach((n) => n.setAttribute('transform', `translate(${f(WX)} ${f(WY)}) scale(${WS}) translate(-40 -120)`));
  const farLeg = limb(fg, 4.6, FP), farShoe = blot(fg);
  const hairBack = blot(gg);
  const farArm = limb(gg, 3.5, FP);
  const dress = paint(gg, SUN, FP), dressLines = pen(gg, FP * 0.5);
  const neck = limb(gg, 2.6, FP);
  const head = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FP }, gg);
  const hairTop = blot(gg), shades = blot(gg), clip = paint(gg, TANG, FP * 0.5), nose = pen(gg, FP * 0.8);
  const nearLeg = limb(front, 4.6, FP), sandal = blot(front), strapN = pen(front, FP * 0.7);
  const skirt = paint(front, SUN, FP), skirtLines = pen(front, FP * 0.5);
  const nearArm = limb(front, 3.5, FP);
  const bracelet = pen(front, FP * 0.9);
  const hairS = spring(18, 3.2), lookS = spring(12, 5), footP = pendulum(16, 2.2);
  const typeA = curve([[0, 0], [0.09, 1.6], [0.18, 0], [0.33, 0], [0.42, 1.4], [0.5, 0], [0.62, 0.3], [0.72, 1.6], [0.8, 0], [1, 0]], 1);
  const typeB = curve([[0, 1.2], [0.12, 0], [0.27, 0], [0.36, 1.5], [0.45, 0], [0.58, 0], [0.66, 1.3], [0.74, 0], [0.9, 0.2], [1, 1.2]], 1);
  const bounce = curve([[0, 0], [0.4, 2.4], [1, 0], [1.6, 0]], 1.6);

  // ------------------------------------------------------------ palms and string lights in front
  const palmR = palm(palmL, rnd, [600, 1000], [492, 130], -40, 10, 2.1);
  const palmL2 = palm(palmL, rnd, [-140, 520], [-10, 40], 30, 9, 2.0);
  const wire = pen(lightsL, SP * 0.7);
  const bulbs = Array.from({ length: 11 }, (_, i) => ({ u: (i + 0.5) / 11, p: pendulum(10 + rnd(-2, 2), 1.2), n: el('path', { fill: '#FFF4D6', stroke: 'currentColor', 'stroke-width': SP * 0.55 }, lightsL), cord: pen(lightsL, SP * 0.45), glow: el('circle', { r: 7, fill: SUN, opacity: 0.18 }, lightsL) }));
  const wireAt = (u: number, t: number): Vec => { const a: Vec = [-10, 70], b: Vec = [470, 150], sag = 70 + Math.sin(t * 0.8) * 2; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + sag * 4 * u * (1 - u)]; };

  // a monstera in the near corner and the table's shadow on the planks
  el('path', { d: `M262 ${WY + 2} Q330 ${WY + 16} 420 ${WY + 6} Q336 ${WY - 2} 262 ${WY + 2}Z`, fill: '#D9C29C' }, floorL);
  el('path', { d: `M60 ${WY + 4} Q120 ${WY + 14} 200 ${WY + 8} Q130 ${WY} 60 ${WY + 4}Z`, fill: '#D9C29C' }, floorL);
  const leaves = [[470, 980, -0.55, 150, 0], [520, 990, -0.2, 170, 1.1], [420, 990, -0.95, 120, 2.2], [560, 960, 0.15, 130, 0.6], [380, 1000, -1.3, 100, 1.7], [30, 990, 0.55, 120, 0.9], [-20, 975, 0.95, 140, 2.6]].map(([x, y, a, len, ph]) => ({ x, y, a, len, ph, s: spring(14 + ph * 2, 3),
    fill: paint(plantL, '#9FBF86', SP * 0.9), vein: pen(plantL, SP * 0.5), stem: pen(plantL, SP * 0.9) }));
  const leafAt = (L: typeof leaves[number], sway: number) => {
    const a = L.a + sway, len = L.len, ux = Math.sin(a), uy = -Math.cos(a), nx = -uy, ny = ux;
    const base: Vec = [L.x + ux * len * 0.35, L.y + uy * len * 0.35], tip: Vec = [L.x + ux * len, L.y + uy * len];
    const at = (u: number, side: number, w: number): Vec => [lerp(base[0], tip[0], u) + nx * side * w, lerp(base[1], tip[1], u) + ny * side * w];
    const wMax = len * 0.32, prof = (u: number) => Math.sin(Math.PI * Math.pow(u, 0.8)) * wMax;
    const outline: Vec[] = [];
    for (let k = 0; k <= 12; k++) { const u = k / 12; outline.push(at(u, 1, prof(u) * (k % 3 === 2 && k < 11 ? 0.55 : 1))); }
    for (let k = 12; k >= 0; k--) { const u = k / 12; outline.push(at(u, -1, prof(u) * (k % 3 === 1 && k > 1 ? 0.55 : 1))); }
    L.fill.setAttribute('d', smoothPath(outline as P[], true));
    const v: string[] = [`M${pt(base)} L${pt(tip)}`];
    for (let k = 1; k < 6; k++) { const u = k / 6; [-1, 1].forEach((sd) => { const a0 = at(u, 0, 0), a1 = at(Math.min(1, u + 0.08), sd, prof(u) * 0.8); v.push(`M${pt(a0)} L${pt(a1)}`); }); }
    L.vein.setAttribute('d', v.join(' '));
    L.stem.setAttribute('d', `M${f(L.x)} ${f(L.y)} Q${f(L.x + ux * len * 0.15 + 4)} ${f(L.y + uy * len * 0.2)} ${pt(base)}`);
  };

  const cam = camera(svg, [0, 0, W, H], [26, 34, W - 52, H - 92.4], DUR);

  return {
    draw(t: number, dt: number) {
      cam(t);
      const breeze = 0.5 + 0.2 * Math.sin(t * 0.7);
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      gulls.forEach((b) => { const k = (0.5 + 0.5 * Math.sin((t / 0.7 + b.ph) * Math.PI * 2)) * 9 * b.s - 3; b.d(b.x + b.v * t, b.y + Math.sin(t * 0.9 + b.ph * 6) * 2, k, Math.sign(b.v)); });
      rip(t); refl.forEach((r) => r(t));
      moored.forEach((m) => m.d(m.x + Math.sin(t * 0.5 + m.ph) * 1.5, m.y + waveH(m.x, t) * 0.6));
      passing(150 + 16 * t, 588 + waveH(150 + 16 * t, t) * 0.5);
      palmR(t, dt, breeze); palmL2(t, dt, breeze);
      leaves.forEach((L) => leafAt(L, L.s.step(Math.sin(t * 1.1 + L.ph) * 0.06 + (breeze - 0.5) * 0.12, dt)));
      // string lights
      { const pts: Vec[] = []; for (let k = 0; k <= 20; k++) pts.push(wireAt(k / 20, t)); wire.setAttribute('d', 'M' + pts.map(pt).join('L'));
        bulbs.forEach((b, i) => { const a = b.p.step(breeze * 0.5 + Math.sin(t * 1.3 + i) * 0.15, dt), top = wireAt(b.u, t), len = 9, c: Vec = [top[0] + Math.sin(a) * len, top[1] + Math.cos(a) * len];
          b.cord.setAttribute('d', `M${pt(top)} L${pt(c)}`);
          b.n.setAttribute('d', `M${f(c[0] - 2.4)} ${f(c[1])} Q${f(c[0] - 4.2)} ${f(c[1] + 6)} ${f(c[0])} ${f(c[1] + 9)} Q${f(c[0] + 4.2)} ${f(c[1] + 6)} ${f(c[0] + 2.4)} ${f(c[1])}Z`);
          b.glow.setAttribute('cx', f(c[0])); b.glow.setAttribute('cy', f(c[1] + 5)); }); }

      // ---- the traveller
      const look = lookS.step(smooth(1.9, 2.5, t) - smooth(3.6, 4.1, t) * 0.6, dt);   // glances up at the bay, then back to work
      const typing = 1 - look * 0.9;
      const hip: Vec = [40, 80];
      const lean = 0.18 - look * 0.12;
      const sh: Vec = [hip[0] + Math.sin(lean) * 28, hip[1] - Math.cos(lean) * 28];
      // far leg: knee forward, foot on the floor
      { const knee: Vec = [64, 82], ank: Vec = [61, 117.5];
        farLeg.draw([[hip[0] + 2, hip[1] + 1], knee, ank], [0.3, 0.6]);
        farShoe.setAttribute('d', `M${f(ank[0] - 2)} ${f(ank[1] - 0.4)} L${f(ank[0] + 5.6)} ${f(ank[1] + 0.2)} Q${f(ank[0] + 6.4)} ${f(ank[1] + 1.6)} ${f(ank[0] + 5)} ${f(ank[1] + 2)} L${f(ank[0] - 2)} ${f(ank[1] + 2)}Z`); }
      // near leg crossed over the far knee, the foot bobbing, sandal dangling
      { const b = bounce(t), knee: Vec = [63, 77 - b * 0.3], ank: Vec = [76 + b * 0.3, 102 - b];
        nearLeg.draw([[hip[0] + 1, hip[1] - 1], knee, ank], [0.3, 0.6]);
        const a = footP.step(-b * 3 + breeze, dt) * 0.4 + 0.7;
        const toe: Vec = [ank[0] + Math.cos(a) * 6.4, ank[1] + Math.sin(a) * 6.4];
        sandal.setAttribute('d', `M${f(ank[0] - 1)} ${f(ank[1] + 1.8)} L${f(toe[0] + 0.6)} ${f(toe[1] + 1.8)} L${f(toe[0] + 0.4)} ${f(toe[1] + 3)} L${f(ank[0] - 1.4)} ${f(ank[1] + 3.2)}Z`);
        strapN.setAttribute('d', `M${f(ank[0] + 1.2)} ${f(ank[1] - 0.6)} L${f(ank[0] + 3.4)} ${f(ank[1] + 2.4)}`); }
      // dress: bodice and a skirt draped over the crossed thighs
      dress.setAttribute('d', `M${f(hip[0] - 6)} ${f(hip[1] - 1)} Q${f(hip[0] - 7.4)} ${f(hip[1] - 12)} ${f(sh[0] - 5)} ${f(sh[1] + 3)} Q${f(sh[0])} ${f(sh[1] + 1.4)} ${f(sh[0] + 4.6)} ${f(sh[1] + 3.6)} Q${f(sh[0] + 6.8)} ${f(sh[1] + 9)} ${f(sh[0] + 3.4)} ${f(sh[1] + 13)} Q${f(hip[0] + 6)} ${f(hip[1] - 10)} ${f(hip[0] + 6)} ${f(hip[1] - 1)}Z`);
      dressLines.setAttribute('d', `M${f(sh[0] - 3.4)} ${f(sh[1] + 3)} l0.4 -4.4 M${f(sh[0] + 2.8)} ${f(sh[1] + 3.4)} l-0.6 -4.4 M${f(hip[0] - 5)} ${f(hip[1] - 4)} Q${f(hip[0])} ${f(hip[1] - 2.4)} ${f(hip[0] + 5.6)} ${f(hip[1] - 4)}`);
      { const sw = hairS.step(breeze * 2.2 + look * 2, dt) * 0.5;
        skirt.setAttribute('d', `M${f(hip[0] - 7)} ${f(hip[1] - 4)} Q${f(hip[0] - 9)} ${f(hip[1] + 4)} ${f(hip[0] - 6)} ${f(hip[1] + 8)} L${f(hip[0] + 14)} ${f(hip[1] + 9)} Q${f(hip[0] + 22 + sw)} ${f(hip[1] + 10)} ${f(hip[0] + 26 + sw)} ${f(hip[1] + 4.6)} Q${f(hip[0] + 24)} ${f(hip[1] - 4.6)} ${f(hip[0] + 14)} ${f(hip[1] - 6)} Q${f(hip[0] + 4)} ${f(hip[1] - 6.4)} ${f(hip[0] - 7)} ${f(hip[1] - 4)}Z`);
        skirtLines.setAttribute('d', `M${f(hip[0] + 4)} ${f(hip[1] - 3)} Q${f(hip[0] + 14)} ${f(hip[1] - 1)} ${f(hip[0] + 22 + sw)} ${f(hip[1] + 4)} M${f(hip[0] + 8)} ${f(hip[1] + 3)} Q${f(hip[0] + 16)} ${f(hip[1] + 5)} ${f(hip[0] + 24 + sw)} ${f(hip[1] + 6.4)}`); }
      // head: tips down to the screen, lifts to the view
      const hd = 0.25 - look * 0.4;
      const neckTop: Vec = [sh[0] + 1.6 + Math.sin(hd) * 3, sh[1] - 4.4];
      neck.draw([[sh[0] + 0.6, sh[1] + 2], neckTop], [0.2, 0.2]);
      const hc: Vec = [neckTop[0] + Math.sin(hd) * 4.6 + 0.6, neckTop[1] - Math.cos(hd) * 4.6];
      head.setAttribute('d', oval(hc[0], hc[1], 3.7, 4.7));
      hairTop.setAttribute('d', `M${f(hc[0] + 3.4)} ${f(hc[1] - 2.4)} Q${f(hc[0] + 1)} ${f(hc[1] - 5.8)} ${f(hc[0] - 3)} ${f(hc[1] - 4.4)} Q${f(hc[0] - 4.6)} ${f(hc[1] - 2)} ${f(hc[0] - 3.8)} ${f(hc[1] + 2.4)} Q${f(hc[0] - 1)} ${f(hc[1] - 1.4)} ${f(hc[0] + 3.4)} ${f(hc[1] - 2.4)}Z`);
      { const sw = hairS.x;
        hairBack.setAttribute('d', `M${f(hc[0] - 0.6)} ${f(hc[1] - 4.6)} Q${f(hc[0] - 5.6)} ${f(hc[1] - 3)} ${f(hc[0] - 5.4 - sw * 0.3)} ${f(hc[1] + 6)} Q${f(hc[0] - 6 - sw * 0.6)} ${f(hc[1] + 14)} ${f(hc[0] - 8 - sw)} ${f(hc[1] + 19)} Q${f(hc[0] - 3 - sw * 0.5)} ${f(hc[1] + 16)} ${f(hc[0] - 1.6)} ${f(hc[1] + 8)} Q${f(hc[0] - 1)} ${f(hc[1] + 4)} ${f(hc[0] - 0.6)} ${f(hc[1] - 4.6)}Z`); }
      shades.setAttribute('d', `M${f(hc[0] - 2.6)} ${f(hc[1] - 5.2)} q2.6 -1.6 5.6 -0.6 l0 1.4 q-3 -0.8 -5.6 0.6Z`);
      clip.setAttribute('d', oval(hc[0] - 3.6, hc[1] - 1, 1.2, 1.6));
      nose.setAttribute('d', `M${f(hc[0] + 3.5)} ${f(hc[1] - 0.6)} l1.1 1.5 l-0.9 0.4 M${f(hc[0] + 2.2)} ${f(hc[1] + 2.5)} l1 -0.1`);
      // arms: both hands typing on the laptop, the near one lifts a touch when she looks up
      { const sN: Vec = [sh[0] + 1.6, sh[1] + 2.4], hN: Vec = [70.5, 65.4 - typeA(t * 2.2) * typing - look * 2];
        nearArm.draw([sN, joint(sN, hN, 12.5, 12.5, -1), hN], [0.2, 0.4]);
        bracelet.setAttribute('d', `M${f(hN[0] - 3.4)} ${f(hN[1] - 1.8)} q0.8 2 1.6 3`);
        const sF: Vec = [sh[0] - 1, sh[1] + 2.4], hF: Vec = [67, 65.4 - typeB(t * 2.2) * typing];
        farArm.draw([sF, joint(sF, hF, 12.5, 12.5, -1), hF], [0.2, 0.4]); }
    },
  };
}
