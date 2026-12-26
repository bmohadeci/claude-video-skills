// s07 — a well-rated beach resort near Ao Nang: a thatched bungalow, an infinity pool spilling toward
// the karst bay, a woman floating, palms in the breeze. Keep y 545–605 calm (the footnote pill lands there).
import { el, pen, shape, blot, paint, limb, curve, f, pt, PAPER, type Vec } from '../../../../lib/ink.ts';
import { spring, seeded } from '../../../../lib/motion.ts';
import { W, H, SP, TURQ, TURQ_FAR, TURQ_DEEP, TANG, PAPER_HEX, smoothPath, camera, DUR, lerp } from '../common.ts';
import { g, clump, karst, palm, oval, cloud, ripples, type P } from './_c-kit.ts';

const HORIZON = 470, EDGE = 520, POOL_BOT = 722;
const POOL = '#a6d8cf';

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(707), defs = ink.defs;
  const sky = el('linearGradient', { id: 'bg-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#F7F3EA' }, sky);
  el('stop', { offset: 0.7, 'stop-color': '#F6EEDF' }, sky);
  el('stop', { offset: 1, 'stop-color': '#F3E2C8' }, sky);
  el('rect', { x: -60, y: -60, width: W + 120, height: HORIZON + 62, fill: 'url(#bg-sky)' }, svg);
  // warm light pooling on the water toward the horizon
  const glow = el('radialGradient', { id: 'bg-glow', cx: 0.62, cy: 0.5, r: 0.5 }, defs);
  el('stop', { offset: 0, 'stop-color': '#FFF4DC', 'stop-opacity': 0.9 }, glow);
  el('stop', { offset: 1, 'stop-color': '#FFF4DC', 'stop-opacity': 0 }, glow);

  const scene = g(svg, { filter: ink.filter });
  const cloudL = g(scene), birdL = g(scene), farL = g(scene), seaL = g(scene), rockL = g(scene), poolL = g(scene), reflL = g(scene),
    rippleL = g(scene), swimL = g(scene), deckL = g(scene), hutL = g(scene), palmL = g(scene);

  // ---- clouds and birds
  const clouds = [[90, 92, 1.1], [330, 60, 1.3], [480, 150, 0.8], [230, 190, 0.7]].map(([x, y, s]) => ({ n: cloud(cloudL, rnd, s), x, y, v: 1.4 + rnd(0, 1.2) }));
  const gulls = [[300, 170, 11, 0, 0.9], [360, 210, -8, 0.4, 0.7], [130, 230, 9, 0.7, 0.6]].map(([x, y, v, ph, s]) => ({ x, y, v, ph, s, n: pen(birdL, SP * 0.85) }));
  const flap = curve([[0, 6], [0.22, -3.5], [0.5, 5], [0.62, 6.2], [1, 6]], 1);

  // ---- far karsts on the horizon
  const far = g(farL, { opacity: 0.5 });
  [[[250, HORIZON], [258, 452], [270, 440], [284, 444], [292, HORIZON]], [[188, HORIZON], [196, 458], [208, 452], [218, HORIZON]], [[520, HORIZON], [526, 448], [540, 436], [560, HORIZON]]]
    .forEach((pts) => shape(far, SP * 0.8).setAttribute('d', smoothPath(pts as P[], false) + 'Z'));

  // ---- sea band beyond the pool edge
  el('path', { d: `M-60 ${HORIZON} L${W + 60} ${HORIZON} L${W + 60} ${EDGE + 2} L-60 ${EDGE + 2}Z`, fill: TURQ_FAR }, seaL);
  el('ellipse', { cx: 360, cy: HORIZON + 22, rx: 260, ry: 40, fill: 'url(#bg-glow)' }, seaL);
  pen(seaL, SP * 0.9).setAttribute('d', `M-60 ${HORIZON} L${W + 60} ${HORIZON}`);
  const seaRip = ripples(seaL, rnd, 40, -40, W + 40, HORIZON + 4, EDGE - 4, { v: 0.6 });

  // ---- karsts in the bay
  karst(rockL, defs, 'bg-k0', rnd, [[300, 484], [304, 450], [312, 400], [318, 350], [330, 300], [344, 262], [362, 238], [384, 226], [408, 228], [430, 242], [446, 266], [458, 300], [470, 340], [482, 380], [500, 420], [516, 452], [530, 474], [536, 484]], 484, { shade: 'right', crown: 34 });
  karst(rockL, defs, 'bg-k1', rnd, [[152, 482], [158, 452], [166, 420], [176, 392], [190, 372], [206, 366], [222, 374], [234, 396], [242, 426], [250, 456], [256, 482]], 482, { shade: 'left', crown: 18, detail: 0.6 });

  // ---- infinity pool: lighter water, a crisp lip, the bay reflected in it
  el('path', { d: `M100 ${EDGE} L${W + 60} ${EDGE} L${W + 60} ${POOL_BOT} L100 ${POOL_BOT}Z`, fill: POOL }, poolL);
  el('path', { d: `M100 ${EDGE + 1} L${W + 60} ${EDGE + 1} L${W + 60} ${EDGE + 5} L100 ${EDGE + 5}Z`, fill: '#c3e6de' }, poolL);
  pen(poolL, SP * 1.0).setAttribute('d', `M100 ${EDGE} L${W + 60} ${EDGE}`);
  pen(poolL, SP * 0.5).setAttribute('d', `M100 ${EDGE + 5} L${W + 60} ${EDGE + 5}`);
  // reflection of the big karst, broken by ripples
  el('path', { d: smoothPath([[300, EDGE + 6], [330, EDGE + 60], [384, EDGE + 120], [420, EDGE + 118], [470, EDGE + 70], [536, EDGE + 6]], false) + 'Z', fill: TURQ_DEEP, opacity: 0.28 }, reflL);
  const reflCuts = Array.from({ length: 10 }, () => el('path', { fill: 'none', stroke: POOL, 'stroke-width': SP * 1.2, 'stroke-linecap': 'round' }, reflL));
  // pool's far wall tiles on the left where it meets the deck
  pen(poolL, SP * 0.9).setAttribute('d', `M100 ${EDGE} L100 ${POOL_BOT}`);
  const tiles: string[] = []; for (let y = EDGE + 14; y < POOL_BOT; y += 14) tiles.push(`M100 ${y} l8 0`);
  pen(poolL, SP * 0.45).setAttribute('d', tiles.join(' '));
  const poolRip = ripples(rippleL, rnd, 70, 104, W + 40, EDGE + 10, POOL_BOT - 8, { v: 0.35, glint: '#E8F6F2' });
  // caustic light lines drifting on the floor
  const caustics = Array.from({ length: 14 }, () => ({ x: rnd(110, W + 20), y: rnd(EDGE + 30, POOL_BOT - 14), r: rnd(6, 14), n: el('path', { fill: 'none', stroke: '#E8F6F2', 'stroke-width': SP * 0.7, opacity: 0.8 }, rippleL) }));

  // ---- the swimmer floating on her back (local: head at 0,0, body along +x)
  const sw = g(swimL);
  const rings = [0, 1, 2].map(() => el('ellipse', { fill: 'none', stroke: '#E8F6F2', 'stroke-width': SP * 0.8 }, swimL));
  const hair = blot(sw);
  const legs = [limb(sw, 5.2, SP * 0.95), limb(sw, 5.2, SP * 0.95)];
  const arms = [limb(sw, 4.2, SP * 0.95), limb(sw, 4.2, SP * 0.95)];
  const suit = paint(sw, TANG, SP * 0.95);
  const suitTop = paint(sw, TANG, SP * 0.95);
  const head = el('path', { fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.95 }, sw);
  const shades = blot(sw);
  const scull = curve([[0, 0], [0.6, 1], [1.2, 0], [1.8, -1], [2.4, 0]], 2.4);
  const bob = spring(14, 3), turn = spring(6, 2);

  // ---- deck, lounger and drink (low in frame, under the captions)
  el('path', { d: `M-60 ${POOL_BOT} L${W + 60} ${POOL_BOT} L${W + 60} ${H + 60} L-60 ${H + 60}Z`, fill: '#EAD9BC' }, deckL);
  pen(deckL, SP * 1.0).setAttribute('d', `M-60 ${POOL_BOT} L${W + 60} ${POOL_BOT}`);
  pen(deckL, SP * 0.6).setAttribute('d', `M-60 ${POOL_BOT + 6} L${W + 60} ${POOL_BOT + 6}`);
  const planks: string[] = [];
  for (let y = POOL_BOT + 22, k = 0; y < H + 40; y += 16 + k * 2.5, k++) {
    planks.push(`M-60 ${f(y)} L${W + 60} ${f(y + 0.6)}`);
    for (let x = -40 + (k % 2) * 46; x < W + 40; x += 92 + rnd(-10, 10)) planks.push(`M${f(x)} ${f(y)} l0 ${f(16 + k * 2.5)}`);
  }
  pen(deckL, SP * 0.45).setAttribute('d', planks.join(' '));
  // lounger with a striped towel
  const lg = g(deckL);
  shape(lg, SP * 0.9).setAttribute('d', 'M330 812 L486 800 Q500 799 506 788 L524 744 Q528 736 520 738 L512 744 L494 786 L332 798 Q324 800 324 806 Q324 813 330 812Z');
  pen(lg, SP * 0.9).setAttribute('d', 'M342 812 l-4 34 M478 802 l4 34 M500 790 l8 42');
  pen(lg, SP * 0.4).setAttribute('d', Array.from({ length: 16 }, (_, i) => `M${f(338 + i * 10)} ${f(811 - i * 0.8)} l0 -11`).join(' '));
  paint(lg, TANG, SP * 0.7).setAttribute('d', 'M402 805 L452 801 L466 803 L470 818 L412 822 L398 818Z');
  pen(lg, SP * 0.45).setAttribute('d', 'M412 805 l2 14 M426 804 l2 15 M440 803 l2 15 M454 802 l2 15');
  // side table, coconut drink with a straw and a paper umbrella
  shape(deckL, SP * 0.8).setAttribute('d', 'M262 786 L314 784 L312 790 L264 792Z');
  pen(deckL, SP * 0.8).setAttribute('d', 'M270 791 l-2 40 M306 789 l2 40');
  shape(deckL, SP * 0.8).setAttribute('d', oval(288, 774, 11, 10));
  pen(deckL, SP * 0.5).setAttribute('d', 'M280 768 q8 -3 16 0 M292 766 l8 -22 l5 1');
  paint(deckL, TANG, SP * 0.5).setAttribute('d', 'M285 752 Q296 738 312 748 Q300 750 285 752Z');

  // ---- thatched bungalow on the left
  // posts and the open front with a swaying curtain
  shape(hutL, SP * 1.0).setAttribute('d', `M-40 420 L176 420 L176 ${POOL_BOT} L-40 ${POOL_BOT}Z`);
  const weave: string[] = [];
  for (let y = 430; y < POOL_BOT - 4; y += 7) for (let x = -36 + ((y / 7) % 2) * 6; x < 172; x += 12) weave.push(`M${f(x)} ${f(y)} l6 0`);
  pen(hutL, SP * 0.35).setAttribute('d', weave.join(' '));
  el('path', { d: `M30 470 L140 470 L140 ${POOL_BOT} L30 ${POOL_BOT}Z`, fill: '#3a2f28' }, hutL);
  pen(hutL, SP * 0.9).setAttribute('d', `M30 470 L140 470 L140 ${POOL_BOT} M30 ${POOL_BOT} L30 470`);
  // glimpse inside: a bed with white sheets and a lamp glow
  const lamp = el('radialGradient', { id: 'bg-lamp' }, defs);
  el('stop', { offset: 0, 'stop-color': '#FFD27A', 'stop-opacity': 0.85 }, lamp);
  el('stop', { offset: 1, 'stop-color': '#FFD27A', 'stop-opacity': 0 }, lamp);
  el('circle', { cx: 112, cy: 560, r: 46, fill: 'url(#bg-lamp)' }, hutL);
  shape(hutL, SP * 0.8).setAttribute('d', 'M40 640 L128 636 L134 662 L38 668Z');
  shape(hutL, SP * 0.7).setAttribute('d', 'M44 632 Q58 622 74 630 L72 640 L46 642Z');
  shape(hutL, SP * 0.7).setAttribute('d', 'M106 548 L118 548 L114 566 L110 566Z');
  pen(hutL, SP * 0.7).setAttribute('d', 'M112 566 l0 24 M104 590 l16 0');
  const curtain = { n: el('path', { fill: '#FBF8F1', 'fill-opacity': 0.85, stroke: 'currentColor', 'stroke-width': SP * 0.6 }, hutL), folds: pen(hutL, SP * 0.4), s: spring(10, 2.2) };
  pen(hutL, SP * 1.1).setAttribute('d', `M-36 420 L-36 ${POOL_BOT} M172 420 L172 ${POOL_BOT}`);
  // the roof: a steep thatch, layered rows of straw with a ragged eave
  const roof: P[] = [[-80, 438], [-40, 380], [8, 300], [52, 232], [70, 220], [88, 232], [140, 300], [192, 382], [222, 438]];
  const rd = smoothPath(roof, false, 0.6) + 'Z';
  el('path', { d: rd, fill: '#E6D2A8', stroke: 'currentColor', 'stroke-width': SP * 1.1, 'stroke-linejoin': 'round' }, hutL);
  const cpR = el('clipPath', { id: 'bg-roof' }, defs); el('path', { d: rd }, cpR);
  const straw = g(hutL, { 'clip-path': 'url(#bg-roof)' }), sts: string[] = [], rows: string[] = [];
  for (let y = 236; y < 440; y += 16) {
    rows.push(`M-80 ${f(y + 10)} Q70 ${f(y + 4)} 222 ${f(y + 10)}`);
    for (let x = -80; x < 222; x += 3.2) sts.push(`M${f(x + rnd(-1, 1))} ${f(y + rnd(-2, 2))} l${f((x - 70) * 0.02 + rnd(-0.6, 0.6))} ${f(rnd(9, 15))}`);
  }
  el('path', { d: sts.join(' '), fill: 'none', stroke: 'currentColor', 'stroke-width': SP * 0.38, opacity: 0.85 }, straw);
  el('path', { d: rows.join(' '), fill: 'none', stroke: 'currentColor', 'stroke-width': SP * 0.6 }, straw);
  // ragged eave fringe
  const fringe: string[] = []; for (let x = -76; x < 220; x += 2.6) fringe.push(`M${f(x)} ${f(436 + rnd(-1, 1))} l${f(rnd(-0.6, 0.6))} ${f(rnd(5, 11))}`);
  pen(hutL, SP * 0.45).setAttribute('d', fringe.join(' '));
  pen(hutL, SP * 1.0).setAttribute('d', 'M58 226 L82 226 M70 214 L70 226');
  // flowering shrubs at the foot of the hut
  clump(hutL, rnd, 196, 708, 24, 14, 0); clump(hutL, rnd, -10, 712, 30, 16, 0);
  const blooms: string[] = []; for (let i = 0; i < 9; i++) blooms.push(oval(180 + rnd(0, 34), 700 + rnd(0, 14), 2.2, 2), oval(-30 + rnd(0, 44), 702 + rnd(0, 14), 2.2, 2));
  el('path', { d: blooms.join(' '), fill: TANG, stroke: 'currentColor', 'stroke-width': SP * 0.4 }, hutL);

  // ---- palms framing the shot
  const palmBack = palm(rockL, rnd, [214, 470], [226, 304], -8, 7, 0.75);
  const palmFront = palm(palmL, rnd, [620, 1010], [446, 292], 70, 11, 1.55);

  const cam = camera(svg, [0, 0, W, H], [18, 28, W - 36, H - 64], DUR);
  return {
    draw(t: number, dt: number) {
      cam(t);
      const breeze = 0.4 + 0.15 * Math.sin(t * 0.6);
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      gulls.forEach((b) => {
        const x = b.x + b.v * t, y = b.y + Math.sin(t * 0.9 + b.ph * 6) * 2, k = flap(t / 0.75 + b.ph) * b.s, w = 9 * b.s, dir = Math.sign(b.v);
        b.n.setAttribute('d', `M${f(x - w)} ${f(y + k * 0.4)} Q${f(x - w * 0.45)} ${f(y - k)} ${f(x)} ${f(y)} Q${f(x + w * 0.45)} ${f(y - k)} ${f(x + w)} ${f(y + k * 0.4)} M${f(x)} ${f(y)} l${f(dir * 1.6)} 0.8`);
      });
      seaRip(t); poolRip(t);
      reflCuts.forEach((c, k) => {
        const y = EDGE + 12 + k * 10, w = 40 + 30 * Math.sin(t * 1.2 + k * 1.7), cx = 330 + ((k * 53) % 180) + Math.sin(t * 0.9 + k) * 8;
        c.setAttribute('d', `M${f(cx - w / 2)} ${f(y)} L${f(cx + w / 2)} ${f(y)}`);
      });
      caustics.forEach((c, i) => {
        const x = c.x + Math.sin(t * 0.7 + i) * 5, y = c.y + Math.cos(t * 0.6 + i * 1.3) * 2, r = c.r * (0.8 + 0.2 * Math.sin(t * 1.5 + i));
        c.n.setAttribute('d', `M${f(x - r)} ${f(y)} q${f(r * 0.5)} ${f(-r * 0.35)} ${f(r)} 0 q${f(r * 0.5)} ${f(r * 0.3)} ${f(r)} ${f(-0.5)}`);
      });

      // swimmer: drifts slowly, bobs on the water, sculls with her hands
      { const X = 262 + t * 3.2, wave = Math.sin(0.05 * X - 1.4 * t) * 1.4, Y = 652 + bob.step(wave, dt), rot = -14 + turn.step(Math.sin(t * 0.4) * 3, dt);
        sw.setAttribute('transform', `translate(${f(X)} ${f(Y)}) rotate(${f(rot)}) scale(1.55)`);
        const sc = scull(t);
        // hair fanned out in the water
        { const w = Math.sin(t * 1.1) * 1.2;
          hair.setAttribute('d', `M3 -6 Q-4 -12 -12 -12 Q${f(-20 + w)} -13 ${f(-24 + w)} -8 Q-17 -7 ${f(-22 - w)} -2 Q-15 -1 ${f(-23 + w)} 4 Q-16 4 ${f(-21 - w)} 10 Q-12 12 -6 10 Q0 9 3 6Z`); }
        head.setAttribute('d', oval(0, 0, 5.6, 6.6));
        shades.setAttribute('d', `M3.4 -4 l2 0 l0 3 l-2 0Z M3.4 1 l2 0 l0 3 l-2 0Z`);
        // torso: one-piece in tangerine, slightly turned
        suitTop.setAttribute('d', `M7 -7 Q16 -9 22 -7 L24 7 Q16 9 7 7 Q5 0 7 -7Z`);
        suit.setAttribute('d', `M20 -7.5 Q28 -5.5 34 -6.5 Q38 0 34 6.5 Q28 5.5 20 7.5Z`);
        // arms out to the side, forearms sculling
        const shoulders: Vec[] = [[10, -8], [10, 8]];
        shoulders.forEach((s, i) => {
          const side = i ? 1 : -1, elbow: Vec = [s[0] - 3, s[1] + side * 13], hand: Vec = [elbow[0] - 9 + sc * 2.5, elbow[1] + side * (8 + sc * 1.5)];
          arms[i].draw([s, elbow, hand], [0.2, 0.3]);
        });
        // legs long and relaxed, one knee softly bent
        legs[0].draw([[34, -3.5], [52, -5 - 1.5 * Math.sin(t * 0.8)], [70, -4.5]], [0.2, 0.3]);
        legs[1].draw([[34, 3.5], [50, 7.5], [68, 5.5]], [0.2, 0.3]);
        rings.forEach((r, i) => { const a = ((t + i * 1.1) % 3.3) / 3.3; r.setAttribute('cx', f(X + 30)); r.setAttribute('cy', f(Y + 4)); r.setAttribute('rx', f(66 + a * 50)); r.setAttribute('ry', f(16 + a * 12)); r.setAttribute('opacity', f((1 - a) * 0.85)); }); }

      // curtain billows in the doorway
      { const b = curtain.s.step(breeze * 14, dt), x0 = 40, x1 = 74 + b;
        curtain.n.setAttribute('d', `M${x0} 472 L72 472 Q${f(78 + b * 0.4)} 560 ${f(x1 + 4)} 640 Q${f(x1 - 10)} 660 ${f(x0 + b * 0.3)} 662 Q${f(x0 - 2)} 560 ${x0} 472Z`);
        curtain.folds.setAttribute('d', `M50 474 Q${f(52 + b * 0.3)} 560 ${f(50 + b * 0.5)} 656 M62 474 Q${f(66 + b * 0.5)} 560 ${f(64 + b * 0.8)} 652`); }

      palmBack(t, dt, breeze); palmFront(t, dt, breeze);
    },
  };
}
void lerp; void TURQ; void PAPER_HEX; void pt;
