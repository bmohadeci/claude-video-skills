// s02 — a Krabi night market at dusk: stalls under strings of bulbs, a vendor tossing
// noodles in a wok, lanterns swinging, people walking past on a wet street.
import { el, pen, shape, blot, paint, limb, solid, shoe, joint, place, curve, f, pt, PAPER, type Vec } from '../../../lib/ink.ts';
import { gait } from '../../../lib/gait.ts';
import { spring, pendulum, seeded } from '../../../lib/motion.ts';
import { palette, applyPalette, nightTint, rgb, mix, toRGB } from '../../../lib/daynight.ts';
import { W, H, SP, TANG, TURQ, TURQ_DEEP, camera, oval, smooth, lerp , DUR } from './common.ts';

const rnd = seeded(62);
const GROUND = 690, LANE = 702, SW = 600; // scene is a little wider than the frame so the camera can drift
const TAU = 0.785;
const WARM = '#ffcf7e';

export function buildMarket(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const P = palette(TAU);
  applyPalette(svg, P);
  const defs = ink.defs;
  const g = (parent: Element, attrs: Record<string, string | number> = {}) => el('g', attrs, parent);
  const tint = (c: string, a = 0.3) => nightTint(c, P, a);
  const lit = (c: string, k = 0.35) => rgb(mix(P.paper, toRGB(c), k));

  const sky = el('linearGradient', { id: 'mk-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': rgb(mix(P.top, [8, 10, 24], 0.3)) }, sky);
  el('stop', { offset: 0.65, 'stop-color': rgb(P.top) }, sky);
  el('stop', { offset: 1, 'stop-color': rgb(mix(P.bottom, toRGB('#c9795f'), 0.35)) }, sky);
  el('rect', { x: -60, y: -60, width: SW + 120, height: 460, fill: 'url(#mk-sky)' }, svg);
  const wg = el('radialGradient', { id: 'mk-warm' }, defs);
  el('stop', { offset: 0, 'stop-color': WARM, 'stop-opacity': 0.85 }, wg);
  el('stop', { offset: 1, 'stop-color': WARM, 'stop-opacity': 0 }, wg);
  const fg = el('radialGradient', { id: 'mk-fire' }, defs);
  el('stop', { offset: 0, 'stop-color': '#ffb35c', 'stop-opacity': 0.95 }, fg);
  el('stop', { offset: 1, 'stop-color': '#ff6a13', 'stop-opacity': 0 }, fg);

  const starL = g(svg);
  const scene = g(svg, { filter: ink.filter });
  const backL = g(scene), stallL = g(scene), vendorL = g(scene), counterL = g(scene), lampL = g(scene), streetL = g(scene), walkL = g(scene), frontL = g(scene);
  const glow = g(svg, { style: 'mix-blend-mode:screen' });

  // ------------------------------------------------------------ sky: stars, crescent moon, karst silhouettes, palms
  const stars = Array.from({ length: 46 }, () => ({ x: rnd(-20, SW + 20), y: rnd(10, 300), r: rnd(0.5, 1.3), ph: rnd(0, 6), n: el('circle', { fill: '#f6efd8' }, starL) }));
  stars.forEach((s) => { s.n.setAttribute('cx', f(s.x)); s.n.setAttribute('cy', f(s.y)); s.n.setAttribute('r', f(s.r)); });
  el('path', { d: 'M462 96 a20 20 0 1 0 22 30 a16 16 0 1 1 -22 -30Z', fill: '#f6efd8' }, starL);
  el('circle', { cx: 470, cy: 116, r: 46, fill: 'url(#mk-warm)', opacity: 0.18 }, glow);
  const karstBack = g(backL, { opacity: 0.55 });
  [[[-20, 400], [-10, 330], [10, 290], [40, 276], [64, 296], [74, 340], [86, 400]], [[120, 400], [128, 352], [146, 318], [168, 312], [182, 336], [190, 400]], [[420, 400], [430, 340], [452, 300], [482, 292], [508, 310], [520, 356], [540, 400]], [[530, 400], [540, 360], [560, 342], [590, 350], [610, 400]]]
    .forEach((pts) => {
      const s = 'M' + pts.map((p) => pt(p)).join(' L');
      shape(karstBack, SP * 0.8).setAttribute('d', pts.map((p, i) => (i ? 'L' : 'M') + pt(p)).join(' ') + 'Z');
      void s;
    });
  // palm silhouettes behind the stalls
  [[230, 400, 250, 300], [376, 400, 352, 314]].forEach(([rx, ry, tx, ty]) => {
    pen(backL, SP * 2.2).setAttribute('d', `M${rx} ${ry} Q${(rx + tx) / 2 + 8} ${(ry + ty) / 2} ${tx} ${ty}`);
    const fr: string[] = [];
    for (let i = 0; i < 8; i++) { const a = -Math.PI + i * 0.44 + rnd(-0.1, 0.1), l = rnd(22, 32); fr.push(`M${tx} ${ty} q${f(Math.cos(a) * l * 0.5)} ${f(Math.sin(a) * l * 0.5 - 4)} ${f(Math.cos(a) * l)} ${f(Math.sin(a) * l + 8)}`); }
    pen(backL, SP * 0.9).setAttribute('d', fr.join(' '));
  });

  // ------------------------------------------------------------ string of bulbs across the top (a sagging catenary that sways)
  const bulbString = pen(lampL, SP * 0.7);
  const bulbs = Array.from({ length: 26 }, (_, i) => ({ u: (i + 0.5) / 26, n: el('path', { stroke: 'currentColor', 'stroke-width': SP * 0.5 }, lampL), gl: el('circle', { r: 16, fill: 'url(#mk-warm)' }, glow), on: 0.75 + rnd(0, 0.25) }));
  const sway = pendulum(4, 0.9);

  // ------------------------------------------------------------ stalls
  interface Stall { x0: number; x1: number; sign: string; stripe: string }
  const STALLS: Stall[] = [
    { x0: -6, x1: 196, sign: 'มะม่วง', stripe: TURQ },
    { x0: 200, x1: 404, sign: 'ผัดไทย', stripe: TANG },
    { x0: 408, x1: 612, sign: 'ชาไทย', stripe: TURQ },
  ];
  const lanterns: Array<{ x: number; y: number; len: number; p: ReturnType<typeof pendulum>; body: SVGPathElement; ribs: SVGPathElement; cord: SVGPathElement; gl: SVGCircleElement }> = [];
  const AW_TOP = 392, AW_BOT = 432;
  STALLS.forEach((S, si) => {
    const G = g(stallL);
    const w = S.x1 - S.x0;
    // lit interior and a back wall with shelves
    el('path', { d: `M${S.x0 + 6} ${AW_BOT} L${S.x1 - 6} ${AW_BOT} L${S.x1 - 6} ${GROUND} L${S.x0 + 6} ${GROUND}Z`, fill: lit(WARM, 0.32) }, G);
    pen(G, SP * 0.5).setAttribute('d', [470, 512].map((y) => `M${S.x0 + 14} ${y} L${S.x1 - 14} ${y}`).join(' '));
    const jars: string[] = [];
    [470, 512].forEach((y) => { for (let x = S.x0 + 18; x < S.x1 - 26; x += rnd(12, 20)) { const h = rnd(8, 16), w2 = rnd(6, 10); jars.push(`M${f(x)} ${y} L${f(x)} ${f(y - h)} Q${f(x + w2 / 2)} ${f(y - h - 3)} ${f(x + w2)} ${f(y - h)} L${f(x + w2)} ${y}Z`); } });
    el('path', { d: jars.join(' '), fill: lit(WARM, 0.5), stroke: 'currentColor', 'stroke-width': SP * 0.5 }, G);
    // posts
    shape(G, SP * 0.9).setAttribute('d', `M${S.x0 + 4} ${AW_TOP} L${S.x0 + 9} ${AW_TOP} L${S.x0 + 9} ${GROUND} L${S.x0 + 4} ${GROUND}Z M${S.x1 - 9} ${AW_TOP} L${S.x1 - 4} ${AW_TOP} L${S.x1 - 4} ${GROUND} L${S.x1 - 9} ${GROUND}Z`);
    // sign board with Thai lettering
    shape(G, SP * 0.9).setAttribute('d', `M${S.x0 + w * 0.22} ${AW_TOP - 40} L${S.x1 - w * 0.22} ${AW_TOP - 40} L${S.x1 - w * 0.22} ${AW_TOP - 4} L${S.x0 + w * 0.22} ${AW_TOP - 4}Z`);
    pen(G, SP * 0.6).setAttribute('d', `M${S.x0 + w * 0.3} ${AW_TOP - 40} L${S.x0 + w * 0.32} ${AW_TOP - 52} M${S.x1 - w * 0.3} ${AW_TOP - 40} L${S.x1 - w * 0.32} ${AW_TOP - 52}`);
    const tx = el('text', { x: (S.x0 + S.x1) / 2, y: AW_TOP - 14, 'text-anchor': 'middle', 'font-family': 'Thonburi, Silom, sans-serif', 'font-size': 24, 'font-weight': 700, fill: si === 1 ? tint(TANG, 0.1) : 'currentColor' }, G);
    tx.textContent = S.sign;
    // striped awning with a scalloped valance
    const aw: string[] = [];
    const nS = 10;
    for (let k = 0; k < nS; k++) {
      const a = S.x0 + (k / nS) * w, b = S.x0 + ((k + 1) / nS) * w;
      aw.push(`M${f(a + 8 * (1 - k / nS) - 4)} ${AW_TOP} L${f(b + 8 * (1 - (k + 1) / nS) - 4)} ${AW_TOP} L${f(b)} ${AW_BOT - 10} L${f(a)} ${AW_BOT - 10}Z`);
    }
    aw.forEach((d, k) => el('path', { d, fill: k % 2 ? tint(S.stripe, 0.25) : PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.7 }, G));
    let val = `M${S.x0} ${AW_BOT - 10}`;
    for (let k = 0; k < nS; k++) { const a = S.x0 + (k / nS) * w, b = S.x0 + ((k + 1) / nS) * w; val += ` L${f(b)} ${AW_BOT - 10}`; void a; }
    let sc = `M${S.x0} ${AW_BOT - 10} L${S.x1} ${AW_BOT - 10}`;
    for (let k = nS; k > 0; k--) { const a = S.x0 + ((k - 1) / nS) * w, b = S.x0 + (k / nS) * w; sc += ` L${f(b)} ${AW_BOT - 10} Q${f((a + b) / 2)} ${AW_BOT + 6} ${f(a)} ${AW_BOT - 10}`; }
    el('path', { d: sc + 'Z', fill: tint(S.stripe, 0.25), stroke: 'currentColor', 'stroke-width': SP * 0.7 }, G);
    void val;
    // two bare bulbs under each awning
    [0.3, 0.7].forEach((u) => {
      const bx = lerp(S.x0, S.x1, u);
      pen(G, SP * 0.5).setAttribute('d', `M${f(bx)} ${AW_BOT} L${f(bx)} ${AW_BOT + 14}`);
      el('path', { d: oval(bx, AW_BOT + 18, 3.4, 4.2), fill: '#fff1c8', stroke: 'currentColor', 'stroke-width': SP * 0.5 }, G);
      el('circle', { cx: bx, cy: AW_BOT + 18, r: 40, fill: 'url(#mk-warm)', opacity: 0.7 }, glow);
    });
    el('ellipse', { cx: (S.x0 + S.x1) / 2, cy: 560, rx: w * 0.5, ry: 110, fill: 'url(#mk-warm)', opacity: 0.22 }, glow);
    // paper lanterns on the front edge of the awning
    [0.12, 0.88].forEach((u, k) => {
      const lx = lerp(S.x0, S.x1, u), len = 20 + k * 6;
      lanterns.push({ x: lx, y: AW_BOT - 4, len, p: pendulum(9, 1.0, rnd(-0.05, 0.05)), body: el('path', { fill: tint(TANG, 0.05), stroke: 'currentColor', 'stroke-width': SP * 0.7 }, lampL), ribs: pen(lampL, SP * 0.45), cord: pen(lampL, SP * 0.5), gl: el('circle', { r: 30, fill: 'url(#mk-fire)', opacity: 0.55 }, glow) });
    });
    // counter
    const C = g(counterL);
    shape(C, SP * 1).setAttribute('d', `M${S.x0 + 2} 592 L${S.x1 - 2} 592 L${S.x1 - 2} ${GROUND} L${S.x0 + 2} ${GROUND}Z`);
    shape(C, SP * 0.9).setAttribute('d', `M${S.x0 - 2} 586 L${S.x1 + 2} 586 L${S.x1 + 2} 594 L${S.x0 - 2} 594Z`);
    pen(C, SP * 0.45).setAttribute('d', Array.from({ length: Math.floor(w / 14) }, (_, k) => `M${S.x0 + 8 + k * 14} 598 l0 ${GROUND - 604}`).join(' '));
  });

  // counter goods: mangoes in a pyramid with sticky rice trays; Thai tea cups with ice
  const goods: string[] = [], goodsFill: string[] = [];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6 - r * 2; k++) { const x = 30 + k * 13 + r * 13, y = 578 - r * 9; goodsFill.push(`M${x - 6} ${y} Q${x - 6} ${y - 7} ${x} ${y - 7} Q${x + 7} ${y - 6} ${x + 6} ${y} Q${x} ${y + 3} ${x - 6} ${y}Z`); }
  el('path', { d: goodsFill.join(' '), fill: tint('#f2b632', 0.2), stroke: 'currentColor', 'stroke-width': SP * 0.6 }, counterL);
  for (let k = 0; k < 4; k++) { const x = 122 + k * 17; goods.push(`M${x} 584 L${x + 14} 584 L${x + 12} 578 L${x + 2} 578Z`); }
  el('path', { d: goods.join(' '), fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.6 }, counterL);
  const cups: string[] = [], tea: string[] = [];
  for (let k = 0; k < 7; k++) { const x = 440 + k * 19; cups.push(`M${x} 560 L${x + 11} 560 L${x + 9} 584 L${x + 2} 584Z M${x - 1} 560 L${x + 12} 560`); tea.push(`M${x + 1} 568 L${x + 10} 568 L${x + 9} 584 L${x + 2} 584Z`); }
  el('path', { d: tea.join(' '), fill: tint(TANG, 0.15), opacity: 0.85 }, counterL);
  pen(counterL, SP * 0.6).setAttribute('d', cups.join(' '));

  // ------------------------------------------------------------ vendors
  // fruit seller (left), idle; wok cook (centre), tossing noodles
  const fruit = g(vendorL);
  const fTorso = paint(fruit, tint('#f2b632', 0.2), 1.4), fHead = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': 1.4 }, fruit), fHair = blot(fruit);
  const fArms = [limb(fruit, 5, 1.4), limb(fruit, 5, 1.4)];
  const cook = g(vendorL);
  const kTorso = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': 1.4 }, cook), kApron = paint(cook, tint(TURQ_DEEP, 0.2), 1.1);
  const kHead = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': 1.4 }, cook), kCap = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': 1.4 }, cook);
  const kArms = [limb(cook, 5, 1.4), limb(cook, 5, 1.4)];
  const wokG = g(counterL);
  const flames = Array.from({ length: 5 }, () => el('path', { fill: tint(TANG, 0.05), stroke: 'currentColor', 'stroke-width': SP * 0.5 }, wokG));
  shape(wokG, SP * 0.9).setAttribute('d', 'M286 586 L320 586 L316 576 L290 576Z');
  const wok = el('path', { fill: rgb(mix(P.paper, [10, 10, 14], 0.5)), stroke: 'currentColor', 'stroke-width': SP * 1 }, wokG);
  const wokHandle = pen(wokG, SP * 1.4);
  const noodles = Array.from({ length: 7 }, () => el('path', { fill: 'none', stroke: '#f3e2b0', 'stroke-width': SP * 0.9, 'stroke-linecap': 'round' }, wokG));
  const fireGlow = el('circle', { r: 46, fill: 'url(#mk-fire)' }, glow);
  const steam = Array.from({ length: 9 }, (_, i) => ({ n: pen(wokG, SP * 0.6), s: spring(6, 2), ph: i / 9 }));
  const toss = curve([[0, 0], [0.35, 0], [0.55, 1], [0.7, 0.2], [0.85, 0], [1.6, 0]], 1.6);

  // ------------------------------------------------------------ the wet street: tiles, puddles with reflections, plastic stools
  el('path', { d: `M-60 ${GROUND} L${SW + 60} ${GROUND} L${SW + 60} ${H + 60} L-60 ${H + 60}Z`, fill: PAPER }, streetL);
  pen(streetL, SP * 0.9).setAttribute('d', `M-60 ${GROUND} L${SW + 60} ${GROUND}`);
  const tiles: string[] = [];
  [728, 772, 830, 900].forEach((y, r) => { tiles.push(`M-60 ${y} L${SW + 60} ${y + rnd(-1, 1)}`); for (let x = rnd(0, 40) - (r * 17) % 40; x < SW + 40; x += 60 + r * 14) tiles.push(`M${f(x)} ${y} l${f(-4 - r * 6)} ${[44, 58, 70, 80][r]}`); });
  pen(streetL, SP * 0.4).setAttribute('d', tiles.join(' '));
  const puddles = [[120, 812, 70, 9], [360, 860, 96, 12], [530, 790, 54, 7]].map(([x, y, rx, ry]) => {
    el('path', { d: oval(x, y, rx, ry), fill: rgb(mix(P.paper, [8, 10, 26], 0.45)), stroke: 'currentColor', 'stroke-width': SP * 0.5 }, streetL);
    return { x, y, rx, ry, s: Array.from({ length: 5 }, () => el('path', { stroke: WARM, 'stroke-width': SP * 1.3, 'stroke-linecap': 'round', fill: 'none' }, streetL)) };
  });
  // two plastic stools in the foreground
  [[70, 900], [480, 920]].forEach(([x, y]) => {
    paint(frontL, tint(TURQ, 0.25), SP * 0.9).setAttribute('d', `M${x - 22} ${y - 34} L${x + 22} ${y - 34} L${x + 18} ${y - 28} L${x - 18} ${y - 28}Z`);
    paint(frontL, tint(TURQ, 0.25), SP * 0.9).setAttribute('d', `M${x - 17} ${y - 28} L${x - 22} ${y + 10} L${x - 15} ${y + 10} L${x - 10} ${y - 28}Z M${x + 17} ${y - 28} L${x + 22} ${y + 10} L${x + 15} ${y + 10} L${x + 10} ${y - 28}Z`);
    pen(frontL, SP * 0.5).setAttribute('d', `M${x - 6} ${y - 18} L${x + 6} ${y - 18} M${x - 8} ${y - 8} L${x + 8} ${y - 8}`);
  });

  // ------------------------------------------------------------ people walking past (gait-solved legs, springs for arms and bags)
  const walk = gait({ kind: 'walk' });
  const SC = 1.22;
  type Look = { shirt: string; bottom: 'shorts' | 'skirt' | 'trousers'; hair: 'short' | 'bun' | 'cap' | 'long'; bag?: string };
  const people = ([
    [70, 1, 0.0, { shirt: tint('#e8d9b8', 0.4), bottom: 'shorts', hair: 'cap', bag: tint(TANG, 0.15) }],
    [-24, 1, 0.37, { shirt: tint(TURQ, 0.3), bottom: 'skirt', hair: 'long' }],
    [640, -1, 0.62, { shirt: PAPER, bottom: 'trousers', hair: 'bun' }],   // starts off frame so she passes the others after the shot ends
  ] as Array<[number, 1 | -1, number, Look]>).map(([x, dir, ph, look]) => createWalker(walkL, x, dir, ph, look));

  function createWalker(parent: Element, x0: number, dir: 1 | -1, ph0: number, look: Look) {
    const G = g(parent);
    const FPW = SP / SC * 1.1;
    const farArm = limb(G, 4, FPW);
    const legs = [limb(G, 4.6, FPW), limb(G, 4.6, FPW)];
    if (look.bottom === 'trousers') legs.forEach((l) => solid(l, rgb(mix(P.paper, [12, 14, 22], 0.6))));
    const shoes = [blot(G), blot(G)];
    const bottom = look.bottom === 'skirt' ? paint(G, look.shirt, FPW) : blot(G);
    const torso = el('path', { fill: look.shirt, stroke: 'currentColor', 'stroke-width': FPW, 'stroke-linejoin': 'round' }, G);
    if (look.shirt === PAPER) torso.classList.add('pp');
    const head = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FPW }, G);
    const hair = look.hair === 'cap' ? el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': FPW }, G) : blot(G);
    const nearArm = limb(G, 4, FPW);
    const bag = look.bag ? paint(G, look.bag, FPW * 0.8) : null;
    const arms = [spring(60, 9), spring(60, 9)], bagP = pendulum(14, 1.8), hairS = spring(30, 5);
    let phase = ph0, x = x0;
    return {
      get x() { return x; },
      draw(t: number, dt: number) {
        phase += dt / walk.period; x += dir * walk.speed * SC * dt;
        place(G, x, LANE, dir, SC);
        const p = walk.pose(phase), b = p.bob;
        p.feet.forEach((fo, i) => { legs[i].draw([p.hip, fo.knee, fo.ankle], [0.3, 0.8]); shoe(shoes[i], fo.ankle, fo.pitch); });
        G.insertBefore(legs[p.front].g, bottom); G.insertBefore(shoes[p.front], bottom);
        const hip = p.hip, kF = p.feet[p.front].knee, kR = p.feet[1 - p.front].knee, aF = p.feet[p.front].ankle, aR = p.feet[1 - p.front].ankle;
        const m = (k: Vec, u: number): Vec => [lerp(hip[0], k[0], u), lerp(hip[1], k[1], u)];
        if (look.bottom === 'shorts') { const a = m(kF, 0.7), c = m(kR, 0.7); bottom.setAttribute('d', `M${f(hip[0] - 7)} ${f(hip[1] - 4)} L${f(hip[0] + 7)} ${f(hip[1] - 4)} L${f(a[0] + 3.4)} ${f(a[1])} L${f(a[0] - 3)} ${f(a[1] + 1)} L${f(hip[0])} ${f(hip[1] + 6)} L${f(c[0] + 3)} ${f(c[1] + 1)} L${f(c[0] - 3.6)} ${f(c[1])}Z`); }
        else if (look.bottom === 'skirt') { const fx = Math.max(kF[0] + 3, 47); bottom.setAttribute('d', `M${f(hip[0] - 6)} ${f(hip[1] - 4)} L${f(hip[0] + 6.5)} ${f(hip[1] - 4)} Q${f(fx)} ${f(hip[1] + 14)} ${f(Math.max(fx, aF[0] - 5))} ${f(100 + b * 0.4)} L${f(Math.min(aR[0] + 2, 31))} ${f(101 + b * 0.4)} Q${f(32)} ${f(hip[1] + 10)} ${f(hip[0] - 6)} ${f(hip[1] - 4)}Z`); }
        else bottom.setAttribute('d', `M${f(hip[0] - 6.5)} ${f(hip[1] - 4)} L${f(hip[0] + 6.5)} ${f(hip[1] - 4)} L${f(hip[0] + 7)} ${f(hip[1] + 4)} L${f(hip[0] - 7)} ${f(hip[1] + 4)}Z`);
        const sh: Vec = [41.5, 41 + b];
        torso.setAttribute('d', `M${f(sh[0] - 6.5)} ${f(sh[1] + 1)} Q${f(sh[0])} ${f(sh[1] - 2.6)} ${f(sh[0] + 6)} ${f(sh[1] + 1)} L${f(hip[0] + 7.5)} ${f(hip[1] - 2)} Q${f(hip[0])} ${f(hip[1] + 0.6)} ${f(hip[0] - 7.5)} ${f(hip[1] - 2)}Z`);
        const hc: Vec = [43, 31.6 + b];
        head.setAttribute('d', oval(hc[0], hc[1], 3.8, 4.7));
        const hs = hairS.step(-walk.speed * 0.04, dt);
        if (look.hair === 'cap') hair.setAttribute('d', `M${f(hc[0] - 4.4)} ${f(hc[1] - 1.6)} Q${f(hc[0] - 4)} ${f(hc[1] - 6.6)} ${f(hc[0] + 0.6)} ${f(hc[1] - 6.4)} Q${f(hc[0] + 4.4)} ${f(hc[1] - 6)} ${f(hc[0] + 4.2)} ${f(hc[1] - 2.4)} L${f(hc[0] + 9)} ${f(hc[1] - 2)} L${f(hc[0] + 8.4)} ${f(hc[1] - 0.8)} L${f(hc[0] - 4.4)} ${f(hc[1] - 1.6)}Z`);
        else if (look.hair === 'long') hair.setAttribute('d', `M${f(hc[0] + 3.8)} ${f(hc[1] - 1)} Q${f(hc[0] + 3)} ${f(hc[1] - 6.4)} ${f(hc[0] - 1)} ${f(hc[1] - 5.6)} Q${f(hc[0] - 5.4)} ${f(hc[1] - 4)} ${f(hc[0] - 4.6 + hs * 0.3)} ${f(hc[1] + 4)} Q${f(hc[0] - 5 + hs)} ${f(hc[1] + 9)} ${f(hc[0] - 3 + hs)} ${f(hc[1] + 11)} L${f(hc[0] - 1.6)} ${f(hc[1] + 3)} Q${f(hc[0] - 1)} ${f(hc[1] - 3)} ${f(hc[0] + 3.8)} ${f(hc[1] - 1)}Z`);
        else hair.setAttribute('d', `M${f(hc[0] + 3.8)} ${f(hc[1] - 1.4)} Q${f(hc[0] + 3)} ${f(hc[1] - 6.2)} ${f(hc[0] - 1)} ${f(hc[1] - 5.4)} Q${f(hc[0] - 4.6)} ${f(hc[1] - 4.4)} ${f(hc[0] - 3.8)} ${f(hc[1] + 0.6)} Q${f(hc[0] - 1)} ${f(hc[1] - 3)} ${f(hc[0] + 3.8)} ${f(hc[1] - 1.4)}Z ${oval(hc[0] - 4.2, hc[1] - 4.6, 2.6, 2.4)}`);
        const legSwing = (p.feet[0].ankle[0] - 40) / (walk.stride / 2);
        const fa = arms[0].step(-legSwing * 15, dt) * Math.PI / 180, na = arms[1].step(legSwing * (bag ? 6 : 14), dt) * Math.PI / 180;
        const sF: Vec = [sh[0] - 1, sh[1] + 2], sN: Vec = [sh[0] + 1.6, sh[1] + 2.4];
        const eF: Vec = [sF[0] + 16 * Math.sin(fa), sF[1] + 16 * Math.cos(fa)];
        farArm.draw([sF, eF, [eF[0] + 15 * Math.sin(fa + 0.25), eF[1] + 15 * Math.cos(fa + 0.25)]], [0.2, 0.5]);
        const eN: Vec = [sN[0] + 16 * Math.sin(na), sN[1] + 16 * Math.cos(na)], hand: Vec = [eN[0] + 15 * Math.sin(na + 0.12), eN[1] + 15 * Math.cos(na + 0.12)];
        nearArm.draw([sN, eN, hand], [0.2, 0.4]);
        if (bag) {
          const acc = Math.cos(2 * Math.PI * phase * 2) * 1.6, a = bagP.step(-acc, dt);
          bag.setAttribute('transform', `rotate(${f(a * 57.3)} ${pt(hand)})`);
          bag.setAttribute('d', `M${f(hand[0] - 1.6)} ${f(hand[1])} L${f(hand[0] - 5.5)} ${f(hand[1] + 6)} L${f(hand[0] - 6.5)} ${f(hand[1] + 18)} L${f(hand[0] + 6.5)} ${f(hand[1] + 18)} L${f(hand[0] + 5.5)} ${f(hand[1] + 6)} L${f(hand[0] + 1.6)} ${f(hand[1])} M${f(hand[0] - 5.5)} ${f(hand[1] + 6)} L${f(hand[0] + 5.5)} ${f(hand[1] + 6)}`);
        }
      },
    };
  }

  // ------------------------------------------------------------ camera: slow sideways drift with a touch of push-in
  const cam = camera(svg, [0, 0, W, H], [44, 22, W - 18, H - 32], DUR);

  return {
    people,
    draw(t: number, dt: number) {
      cam(t);
      stars.forEach((s) => s.n.setAttribute('opacity', f(0.45 + 0.55 * Math.pow(Math.max(0, Math.sin(t * (1.2 + s.r) + s.ph)), 2))));
      // bulb string
      const sw = sway.step(Math.sin(t * 0.7) * 0.25, dt);
      const ax: Vec = [-30, 168], bx: Vec = [SW + 30, 146];
      const cat = (u: number): Vec => [lerp(ax[0], bx[0], u) + sw * 6 * Math.sin(Math.PI * u), lerp(ax[1], bx[1], u) + 74 * 4 * u * (1 - u)];
      bulbString.setAttribute('d', 'M' + Array.from({ length: 41 }, (_, i) => pt(cat(i / 40))).join(' L'));
      bulbs.forEach((b, i) => {
        const [x, y] = cat(b.u), fl = 0.85 + 0.15 * Math.sin(t * 13 + i * 2.3) * Math.sin(t * 7.1 + i);
        b.n.setAttribute('d', `${oval(x, y + 5, 2.6, 3.4)} M${f(x)} ${f(y)} L${f(x)} ${f(y + 1.8)}`);
        b.n.setAttribute('fill', '#fff1c8');
        b.gl.setAttribute('cx', f(x)); b.gl.setAttribute('cy', f(y + 5)); b.gl.setAttribute('opacity', f(b.on * fl));
      });
      // lanterns swing on pendulums
      lanterns.forEach((L, i) => {
        const a = L.p.step(Math.sin(t * 0.9 + i) * 0.35 + sw * 0.6, dt);
        const c: Vec = [L.x + Math.sin(a) * L.len, L.y + Math.cos(a) * L.len];
        L.cord.setAttribute('d', `M${f(L.x)} ${f(L.y)} L${pt(c)}`);
        const rx = 8, ry = 11, cx = c[0] + Math.sin(a) * ry, cy = c[1] + Math.cos(a) * ry;
        L.body.setAttribute('d', `${oval(cx, cy, rx, ry)}`);
        L.body.setAttribute('transform', `rotate(${f(-a * 57.3)} ${f(cx)} ${f(cy)})`);
        L.ribs.setAttribute('d', `M${f(cx - rx * 0.5)} ${f(cy - ry * 0.9)} Q${f(cx - rx * 0.7)} ${f(cy)} ${f(cx - rx * 0.5)} ${f(cy + ry * 0.9)} M${f(cx + rx * 0.5)} ${f(cy - ry * 0.9)} Q${f(cx + rx * 0.7)} ${f(cy)} ${f(cx + rx * 0.5)} ${f(cy + ry * 0.9)} M${f(cx)} ${f(cy + ry)} l0 7`);
        L.ribs.setAttribute('transform', `rotate(${f(-a * 57.3)} ${f(cx)} ${f(cy)})`);
        L.gl.setAttribute('cx', f(cx)); L.gl.setAttribute('cy', f(cy)); L.gl.setAttribute('opacity', f(0.5 + 0.1 * Math.sin(t * 9 + i)));
      });
      // fruit seller: breathing, one hand resting, one arranging
      { const b = Math.sin(t * 1.6) * 0.35, s = 1.0, x = 84, y = 594;
        fruit.setAttribute('transform', `translate(${x} ${y}) scale(${s}) translate(-40 -120)`);
        const hip: Vec = [40, 120], sh: Vec = [41, 82 + b];
        fTorso.setAttribute('d', `M${f(hip[0] - 9)} ${hip[1]} L${f(sh[0] - 8)} ${f(sh[1] + 2)} Q${f(sh[0])} ${f(sh[1] - 3)} ${f(sh[0] + 8)} ${f(sh[1] + 2)} L${f(hip[0] + 9)} ${hip[1]}Z`);
        const hc: Vec = [sh[0] + 1, sh[1] - 11];
        fHead.setAttribute('d', oval(hc[0], hc[1], 5, 6));
        fHair.setAttribute('d', `M${f(hc[0] + 5)} ${f(hc[1] - 1)} Q${f(hc[0] + 4)} ${f(hc[1] - 8)} ${f(hc[0] - 1)} ${f(hc[1] - 7)} Q${f(hc[0] - 7)} ${f(hc[1] - 5)} ${f(hc[0] - 6)} ${f(hc[1] + 7)} L${f(hc[0] - 2)} ${f(hc[1] + 2)} Q${f(hc[0])} ${f(hc[1] - 3)} ${f(hc[0] + 5)} ${f(hc[1] - 1)}Z`);
        const reachU = smooth(0, 1, (Math.sin(t * 1.1) + 1) / 2);
        fArms[0].draw([[sh[0] + 6, sh[1] + 3], [sh[0] + 14, sh[1] + 18], [sh[0] + 24 + reachU * 8, sh[1] + 26 - reachU * 4]], [0.2, 0.4]);
        fArms[1].draw([[sh[0] - 6, sh[1] + 3], [sh[0] - 12, sh[1] + 18], [sh[0] - 4, sh[1] + 30]], [0.2, 0.4]); }
      // wok cook: lift, toss, catch; the flame flares on each toss
      const u = toss(t), cx = 300, cy = 596, s = 1.0;
      cook.setAttribute('transform', `translate(${cx} ${cy}) scale(${s}) translate(-40 -120)`);
      { const b = Math.sin(t * 1.6) * 0.35, lean = u * 3;
        const hip: Vec = [40, 120], sh: Vec = [42 + lean, 80 + b];
        kTorso.setAttribute('d', `M${f(hip[0] - 10)} ${hip[1]} L${f(sh[0] - 9)} ${f(sh[1] + 2)} Q${f(sh[0])} ${f(sh[1] - 3)} ${f(sh[0] + 9)} ${f(sh[1] + 2)} L${f(hip[0] + 10)} ${hip[1]}Z`);
        kApron.setAttribute('d', `M${f(sh[0] - 5)} ${f(sh[1] + 8)} L${f(sh[0] + 6)} ${f(sh[1] + 8)} L${f(hip[0] + 8)} ${hip[1]} L${f(hip[0] - 8)} ${hip[1]}Z`);
        const hc: Vec = [sh[0] + 1.5, sh[1] - 11.5];
        kHead.setAttribute('d', oval(hc[0], hc[1], 5, 6));
        kCap.setAttribute('d', `M${f(hc[0] - 5.4)} ${f(hc[1] - 2)} Q${f(hc[0] - 6)} ${f(hc[1] - 9)} ${f(hc[0])} ${f(hc[1] - 9.4)} Q${f(hc[0] + 6)} ${f(hc[1] - 9)} ${f(hc[0] + 5.4)} ${f(hc[1] - 2)} Q${f(hc[0])} ${f(hc[1] - 4)} ${f(hc[0] - 5.4)} ${f(hc[1] - 2)}Z`);
        // wok position in scene; hands meet the handle
        const lift = u * 9, tilt = u * 18;
        const wc: Vec = [303, 574 - lift];
        const rot = (x: number, y: number): Vec => { const r = (-tilt * Math.PI) / 180; return [wc[0] + x * Math.cos(r) - y * Math.sin(r), wc[1] + x * Math.sin(r) + y * Math.cos(r)]; };
        const w0 = rot(-16, -2), w1 = rot(16, -2), wb = rot(0, 9);
        wok.setAttribute('d', `M${pt(w0)} Q${pt(rot(-14, 9))} ${pt(wb)} Q${pt(rot(14, 9))} ${pt(w1)} Z`);
        const hEnd = rot(-34, -9);
        wokHandle.setAttribute('d', `M${pt(rot(-15, -2))} L${pt(hEnd)}`);
        const toFig = (p: Vec): Vec => [(p[0] - cx) / s + 40, (p[1] - cy) / s + 120];
        const hN = toFig(hEnd), hF = toFig(rot(10, -4));
        kArms[0].draw([[sh[0] - 6, sh[1] + 3], joint([sh[0] - 6, sh[1] + 3], hN, 15, 15, -1), hN], [0.2, 0.4]);
        kArms[1].draw([[sh[0] + 6, sh[1] + 3], joint([sh[0] + 6, sh[1] + 3], hF, 15, 15, -1), hF], [0.2, 0.4]);
        // noodles leave the pan on the flick and fall back in
        noodles.forEach((n, i) => {
          const air = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (((t % 1.6) / 1.6) - 0.5) / 0.28))));
          const x0 = wc[0] - 8 + i * 2.6, h = air * (16 + (i % 3) * 5), y0 = wc[1] - 2 - h;
          n.setAttribute('d', `M${f(x0 - 4)} ${f(y0 + 2 + air * 3)} Q${f(x0)} ${f(y0 - 3 - air * 2)} ${f(x0 + 4)} ${f(y0 + 1)} Q${f(x0 + 7)} ${f(y0 + 4)} ${f(x0 + 9)} ${f(y0 + 1 + air * 2)}`);
        });
        flames.forEach((fl, i) => {
          const fx = 292 + i * 5.5, hgt = 6 + 3 * Math.sin(t * 17 + i * 1.9) + u * 10 + (i % 2) * 2;
          fl.setAttribute('d', `M${f(fx - 2.6)} 577 Q${f(fx - 2)} ${f(577 - hgt * 0.6)} ${f(fx + Math.sin(t * 11 + i) * 1.2)} ${f(577 - hgt)} Q${f(fx + 2)} ${f(577 - hgt * 0.6)} ${f(fx + 2.6)} 577Z`);
        });
        fireGlow.setAttribute('cx', '303'); fireGlow.setAttribute('cy', '574'); fireGlow.setAttribute('opacity', f(0.55 + u * 0.4 + 0.08 * Math.sin(t * 19)));
        // steam: puffs rise from the wok, drift with a spring, fade
        steam.forEach((st) => {
          const a = ((t / 2.2 + st.ph) % 1), drift = st.s.step(Math.sin(t * 0.8 + st.ph * 9) * 8, dt);
          const sx = wc[0] - 14 + ((st.ph * 7) % 1) * 28 + drift * a * 2.2, sy = wc[1] - 10 - a * 80, r = 3 + a * 6;
          st.n.setAttribute('d', `M${f(sx - r)} ${f(sy)} a${f(r)} ${f(r * 0.8)} 0 0 1 ${f(r * 1.2)} ${f(-r * 0.6)} a${f(r)} ${f(r * 0.8)} 0 0 1 ${f(r * 1.4)} ${f(r * 0.4)}`);
          st.n.setAttribute('opacity', f(Math.sin(Math.PI * a) * 0.7));
        }); }
      // puddles shimmer with the lights above them
      puddles.forEach((pd, j) => pd.s.forEach((s, k) => {
        const y = pd.y - pd.ry * 0.5 + k * pd.ry * 0.28, w = pd.rx * (0.3 + 0.25 * Math.sin(t * 1.9 + k + j)), cx = pd.x + Math.sin(t * 1.3 + k * 1.7 + j) * pd.rx * 0.25;
        s.setAttribute('d', `M${f(cx - w / 2)} ${f(y)} L${f(cx + w / 2)} ${f(y)}`);
        s.setAttribute('opacity', f(0.75 - k * 0.12));
      }));
      people.forEach((p) => p.draw(t, dt));
    },
  };
}
