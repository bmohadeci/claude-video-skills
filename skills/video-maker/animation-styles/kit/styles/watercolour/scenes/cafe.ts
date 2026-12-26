// cafe — a rooftop café over a tropical bay in the late afternoon, painted in a travel sketchbook. A woman works on her
// laptop at a marble table (legs crossed, typing, glancing at the view, hair in the breeze), a waiter crosses behind
// with a tray of drinks, bougainvillea drapes from the pergola and drops a petal, a palm sways over the water, a
// sailboat drifts past a headland of white villas, steam rises from her coffee. Slow push-in toward her. No tag.
import { el, place, toScene, f, curve, type Vec } from '../../../lib/ink.ts';
import { spring, pendulum, seeded } from '../../../lib/motion.ts';
import { gait } from '../../../lib/gait.ts';
import { W, THEME, tone, camera, DUR, smoothPath, oval, lerp, smooth, type P } from '../common.ts';
import { layer, wash, gradient, blob, inkLayer, sketch, stroke, densify, tick, spatter, breeze, paintIn } from '../_wash.ts';
import { palm, reflection } from '../_scenery.ts';
import { figure, swingArms } from '../_figure.ts';

const HORIZON = 372, WALL = 556, FLOOR = 652;
const VP: P = [270, HORIZON];

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(77), defs = ink.defs;

  // ------------------------------------------------------------------ sky
  const sky = layer(svg, defs, 'wet', 4, { blotch: 0.5 });
  el('rect', { x: -80, y: -80, width: W + 160, height: HORIZON + 84, fill: gradient(defs, 'cf-sky', [[0, THEME.skyCool, 0.34], [0.4, THEME.skyCool, 0.16], [0.75, THEME.sky, 0.18], [1, THEME.sky, 0.5]]) }, sky.g);
  const clouds = layer(svg, defs, 'wet', 6, { disp: 10 });
  [[[60, 236], [130, 226], [190, 232], [150, 242]], [[230, 300], [300, 292], [350, 298], [290, 306]], [[300, 180], [340, 174], [372, 180], [340, 186]]].forEach((pts) => wash(clouds.g, tone(THEME.sky, THEME.bloom, 0.2), 0.32, blob(pts as P[], rnd, 2)));

  // ------------------------------------------------------------------ headland with white villas, far left
  const hill = layer(svg, defs, 'wash', 11, { edge: 1.6, blotch: 0.7 });
  const HILL: P[] = [[-80, HORIZON + 2], [-80, 268], [-30, 262], [20, 276], [70, 296], [120, 318], [170, 342], [220, 362], [256, HORIZON + 2]];
  wash(hill.g, gradient(defs, 'cf-hill', [[0, tone(THEME.leaf, THEME.sky, 0.25), 0.55], [1, tone(THEME.leaf, THEME.shade, 0.35), 0.65]]), 1, smoothPath(HILL, true));
  const villas: Array<[number, number, number]> = [[-10, 286, 14], [30, 300, 12], [64, 318, 13], [100, 330, 11], [140, 346, 12], [10, 322, 11], [80, 344, 10], [176, 356, 9], [44, 340, 9]];
  const hillHoles = hill.holes();
  const roofs = layer(svg, defs, 'figure', 13, { disp: 0.8 });
  villas.forEach(([x, y, w]) => {
    el('path', { d: `M${f(x)} ${f(y)} l${f(w)} 0 l0 ${f(w * 0.8)} l${f(-w)} 0Z` }, hillHoles);
    wash(roofs.g, tone(THEME.accent, THEME.sand, 0.35), 0.7, `M${f(x - 1.5)} ${f(y + 0.5)} L${f(x + w / 2)} ${f(y - w * 0.32)} L${f(x + w + 1.5)} ${f(y + 0.5)}Z`);
    wash(roofs.g, THEME.shade, 0.32, `M${f(x + w * 0.6)} ${f(y)} l${f(w * 0.4)} 0 l0 ${f(w * 0.8)} l${f(-w * 0.4)} 0Z`);
    wash(roofs.g, tone(THEME.waterDeep, THEME.ink, 0.3), 0.6, `M${f(x + w * 0.2)} ${f(y + w * 0.3)} l${f(w * 0.18)} 0 l0 ${f(w * 0.25)} l${f(-w * 0.18)} 0Z`);
  });
  for (let i = 0; i < 14; i++) { const x = rnd(-60, 200), y = 272 + (x + 60) * 0.34 + rnd(-6, 10); wash(roofs.g, THEME.leafDark, 0.55, blob([[x - 5, y], [x, y - 7], [x + 5, y], [x, y + 3]], rnd, 1)); }

  // ------------------------------------------------------------------ the bay
  const sea = layer(svg, defs, 'wash', 21, { blotch: 0.6 });
  wash(sea.g, gradient(defs, 'cf-sea', [[0, tone(THEME.water, THEME.sky, 0.35), 0.5], [0.3, THEME.water, 0.6], [1, tone(THEME.water, THEME.waterDeep, 0.3), 0.66]]), 1, `M-80 ${HORIZON} L620 ${HORIZON} L620 ${WALL + 10} L-80 ${WALL + 10}Z`);
  el('path', { d: smoothPath(HILL, true) }, sea.holes());
  const seaHoles = sea.holes();
  const sparks = Array.from({ length: 46 }, () => { const y = HORIZON + 4 + Math.pow(rnd(), 1.2) * 180; return { n: el('path', {}, seaHoles), x: rnd(-40, 580), y, len: 4 + (y - HORIZON) * 0.1 * rnd(0.6, 1.4), v: rnd(1.5, 3.5), ph: rnd(0, 6.28) }; });
  const sailHole = el('path', {}, seaHoles);
  const refl = layer(svg, defs, 'soft', 23, { disp: 4 });
  reflection(refl.g, tone(THEME.leaf, THEME.waterDeep, 0.5), HORIZON + 1, (dy) => [-80, 250 - dy * 3], 22, rnd, 0.35, 3);
  const boatL = layer(svg, defs, 'figure', 25, { disp: 0.8 }, { knockout: true, opacity: 0.9 });
  const hull = boatL.part(tone(THEME.waterDeep, THEME.ink, 0.15)), stripe = boatL.part(THEME.accent);

  // ------------------------------------------------------------------ a palm rising from below the terrace, left
  const PL = palm(svg, defs, rnd, { base: [30, 640], bend: [4, 500], crown: [26, 384], len: 100, fronds: 12, seed: 40, w: [9, 5] });

  // ------------------------------------------------------------------ terrace: white-washed parapet, terracotta floor
  const wall = layer(svg, defs, 'wash', 31, { edge: 1.4, blotch: 0.5 });
  wash(wall.g, tone(THEME.paper, THEME.rock, 0.35), 0.5, `M-80 ${WALL + 8} L620 ${WALL + 8} L620 ${FLOOR} L-80 ${FLOOR}Z`);
  wash(wall.g, THEME.shade, 0.3, smoothPath([[-80, FLOOR - 26], [100, FLOOR - 30], [260, FLOOR - 22], [420, FLOOR - 28], [620, FLOOR - 24], [620, FLOOR], [-80, FLOOR]], true));
  wash(wall.g, tone(THEME.accent, THEME.sand, 0.4), 0.62, `M-80 ${WALL - 2} L620 ${WALL - 2} L620 ${WALL + 9} L-80 ${WALL + 9}Z`);   // terracotta coping
  // a potted plant on the parapet, right
  wash(wall.g, tone(THEME.accent, THEME.sand, 0.25), 0.72, `M452 ${WALL - 2} L446 ${WALL - 30} L494 ${WALL - 30} L488 ${WALL - 2}Z`);
  const floor = layer(svg, defs, 'wash', 33, { edge: 1.2, blotch: 0.6 });
  wash(floor.g, gradient(defs, 'cf-floor', [[0, tone(THEME.accent, THEME.sand, 0.55), 0.5], [1, tone(THEME.accent, THEME.sand, 0.35), 0.64]]), 1, `M-80 ${FLOOR} L620 ${FLOOR} L620 1040 L-80 1040Z`);
  // tile variation: a few tiles a shade darker
  const tileY: number[] = []; for (let k = 0, y = FLOOR + 8; y < 1000; k++) { tileY.push(y); y += 8 + k * 4.5; }
  const atY = (x0: number, y: number) => VP[0] + (x0 - VP[0]) * (y - VP[1]) / (1000 - VP[1]); // x on a floor line through (x0, bottom)
  for (let i = 0; i < 22; i++) {
    const r = Math.floor(rnd(0, tileY.length - 1)), c = Math.floor(rnd(-6, 8)), x0 = 270 + c * 90, x1 = x0 + 90, y0 = tileY[r], y1 = tileY[r + 1];
    wash(floor.g, tone(THEME.accent, THEME.ink, 0.15), 0.2, `M${f(atY(x0, y0))} ${f(y0)} L${f(atY(x1, y0))} ${f(y0)} L${f(atY(x1, y1))} ${f(y1)} L${f(atY(x0, y1))} ${f(y1)}Z`);
  }
  const shadows = layer(svg, defs, 'wet', 35, { disp: 6 });
  wash(shadows.g, THEME.shade, 0.42, oval(300, 752, 96, 13) + ' ' + oval(170, 756, 70, 10));
  const waiterShadow = wash(shadows.g, THEME.shade, 0.36);
  const bgInk = inkLayer(svg, ink.filter);   // the hill, wall and floor lines sit under the people

  // ------------------------------------------------------------------ the waiter crossing behind, tray held high
  const WS = 1.9, WY = 702;
  const wgait = gait({ kind: 'walk', stride: 12, period: 1.12 });
  const waiter = figure(svg, defs, ink.filter, { top: tone(THEME.paper, THEME.skyCool, 0.2), bottom: tone(THEME.ink, THEME.waterDeep, 0.35), trousers: 'long', hairStyle: 'short', hair: THEME.ink, skin: tone(THEME.skin, '#8a5a3c', 0.35) }, WS, 51);
  const wArms = [spring(30, 6), spring(30, 6)];
  const trayG = el('g', {}, svg);
  const trayL = layer(trayG, defs, 'figure', 53, { disp: 0.9 }, { knockout: true, opacity: 0.9 });
  const glassA = trayL.part(tone(THEME.accent2, THEME.accent, 0.3)), glassB = trayL.part(THEME.water), trayP = trayL.part(tone(THEME.rock, THEME.ink, 0.25));
  const trayInk = el('path', {}, inkLayer(trayG, ink.filter));
  const trayTilt = spring(14, 2.5), slosh = spring(20, 3);
  const WX0 = 492, wspeed = wgait.speed * WS;

  // ------------------------------------------------------------------ table, laptop, coffee, flowers, chair
  const furn = layer(svg, defs, 'wash', 61, { edge: 1.5 }, { knockout: true, opacity: 0.9 });
  const TC: P = [266, 640];
  furn.part(tone(THEME.paper, THEME.skyCool, 0.18)).set(oval(TC[0], TC[1], 74, 11));                             // marble top
  furn.part(tone(THEME.paper, THEME.shade, 0.45)).set(`M${TC[0] - 74} ${TC[1]} Q${TC[0]} ${TC[1] + 15} ${TC[0] + 74} ${TC[1]} L${TC[0] + 74} ${TC[1] + 4} Q${TC[0]} ${TC[1] + 19} ${TC[0] - 74} ${TC[1] + 4}Z`);
  furn.part(tone(THEME.ink, THEME.rock, 0.35)).set(`M${TC[0] - 4} ${TC[1] + 14} L${TC[0] + 4} ${TC[1] + 14} L${TC[0] + 3} 744 L${TC[0] - 3} 744Z ` + oval(TC[0], 748, 26, 5));
  // rattan chair behind her
  furn.part(tone(THEME.sand, THEME.accent2, 0.35)).set(smoothPath([[110, 688], [104, 640], [106, 600], [116, 586], [128, 590], [130, 630], [134, 684]], true) + ' ' + `M108 682 L196 682 L196 690 L108 690Z`);
  furn.part(tone(THEME.sand, THEME.ink, 0.35)).set(`M112 690 L116 690 L110 752 L106 752Z M190 690 L194 690 L200 752 L196 752Z`);
  // laptop: base on the table, lid raised away from her (we see its back), a sticker
  furn.part(tone(THEME.rock, THEME.skyCool, 0.55)).set(`M198 632 L246 632 L248 636 L196 636Z M242 633 L254 586 L259 587.5 L248 634Z`);
  furn.part(THEME.accent).set(oval(251, 608, 2.4, 3.2));
  // coffee cup and saucer, a little glass of frangipani, her phone
  furn.part(tone(THEME.paper, THEME.skyCool, 0.3)).set(oval(286, 636, 12, 2.6) + ` M278 634 L279 622 L293 622 L294 634Z`);
  furn.part(tone(THEME.accent2, THEME.ink, 0.45)).set(oval(286, 622.5, 7, 1.6));
  furn.part(tone(THEME.skyCool, '#ffffff', 0.5)).set(`M308 636 L307 618 L319 618 L318 636Z`);
  furn.part(tone(THEME.paper, THEME.ink, 0.2)).set(`M318 636.5 L338 635 L339 637.5 L319 639Z`);
  const flowers = layer(svg, defs, 'soft', 63, { disp: 2, edge: 1.6 });
  [[310, 612], [316, 608], [313, 604]].forEach(([x, y], i) => wash(flowers.g, i === 1 ? tone(THEME.bloom, THEME.paper, 0.35) : tone(THEME.sun, THEME.paper, 0.2), 0.75, blob([[x - 4, y], [x, y - 4], [x + 4, y], [x, y + 3.5]], rnd, 0.8)));
  wash(flowers.g, THEME.leaf, 0.7, blob([[318, 612], [326, 606], [324, 614]], rnd, 0.6));

  const chairInk = inkLayer(svg, ink.filter);
  // ------------------------------------------------------------------ her: seated, legs crossed, typing
  const S = 2.6, X = 150, Y = 752;
  const her = figure(svg, defs, ink.filter, { top: THEME.accent2, bottom: tone(THEME.paper, THEME.skyCool, 0.4), trousers: 'long', hairStyle: 'long', hair: tone(THEME.ink, '#5a3a22', 0.4) }, S, 41);
  const look = spring(10, 5), hairS = spring(9, 2.2), foot = pendulum(14, 1.8);
  const typeA = curve([[0, 0], [0.09, 1.3], [0.18, 0], [0.33, 0], [0.42, 1.1], [0.5, 0], [0.62, 0.3], [0.72, 1.3], [0.8, 0], [1, 0]], 0.9);
  const typeB = curve([[0, 1], [0.12, 0], [0.27, 0], [0.36, 1.2], [0.45, 0], [0.58, 0], [0.66, 1.1], [0.74, 0], [0.9, 0.2], [1, 1]], 0.8);
  const local = (sx: number, sy: number): Vec => [(sx - X) / S + 40, (sy - Y) / S + 120];

  // ------------------------------------------------------------------ a potted palm in the near corner, framing her
  const potL = layer(svg, defs, 'wash', 67, { edge: 1.8 }, { knockout: true, opacity: 0.92 });
  potL.part(tone(THEME.accent, THEME.sand, 0.15)).set(`M44 858 L52 926 L118 926 L126 858Z`);
  potL.part(tone(THEME.accent, THEME.ink, 0.25)).set(`M40 850 L130 850 L128 862 L42 862Z`);
  potL.part(tone(THEME.accent, THEME.shade, 0.55)).set(`M104 862 L126 862 L118 926 L108 926Z`);
  const PP = palm(svg, defs, rnd, { base: [86, 856], bend: [80, 820], crown: [90, 776], len: 74, fronds: 10, seed: 66, w: [5, 3] });
  const potInk = sketch([[40, 850], [130, 850], [128, 862], [42, 862], [40, 850]], rnd, { w: 0.9, gaps: 1, jitter: 0.4 }) + sketch([[44, 862], [52, 926], [118, 926], [126, 862]], rnd, { w: 0.9, gaps: 1, jitter: 0.4 });

  // ------------------------------------------------------------------ bougainvillea draping from the pergola (front)
  const bougG = el('g', {}, svg);
  const beam = layer(bougG, defs, 'wash', 71, { edge: 1.6 });
  wash(beam.g, tone(THEME.rock, THEME.ink, 0.3), 0.66, `M300 -40 L620 -40 L620 18 L300 6Z`);
  wash(beam.g, THEME.shade, 0.4, `M300 2 L620 12 L620 20 L300 8Z`);
  const leaves = layer(bougG, defs, 'soft', 73, { edge: 1.6 });
  const bracts = layer(bougG, defs, 'soft', 75, { edge: 2, blotch: 0.8 });
  const bractsDeep = layer(bougG, defs, 'soft', 77, { edge: 2 });
  const vine: P[] = [[600, 4], [520, 26], [452, 40], [392, 52], [350, 70], [330, 96]];
  const hangs: P[][] = [[[452, 40], [446, 100], [438, 160], [430, 208]], [[520, 26], [524, 90], [516, 150]], [[392, 52], [384, 96], [372, 130]], [[580, 10], [584, 80], [576, 132], [582, 180]]];
  const blossom = (cx: number, cy: number, r: number) => {
    for (let i = 0; i < 4; i++) { const x = cx + rnd(-r, r), y = cy + rnd(-r, r) * 0.8, s = rnd(4, 8);
      wash(rnd() < 0.6 ? bracts.g : bractsDeep.g, rnd() < 0.5 ? THEME.bloom : tone(THEME.bloom, THEME.accent, 0.3), rnd(0.55, 0.8), blob([[x - s, y], [x - s * 0.3, y - s], [x + s * 0.7, y - s * 0.4], [x + s * 0.5, y + s * 0.7], [x - s * 0.5, y + s * 0.6]], rnd, s * 0.15)); }
    if (rnd() < 0.7) { const x = cx + rnd(-r, r), y = cy + rnd(-r, r); wash(leaves.g, THEME.leaf, 0.65, blob([[x - 6, y], [x, y - 3], [x + 7, y + 1], [x, y + 3]], rnd, 0.6)); }
  };
  densify(vine, false, 9).forEach(([x, y]) => blossom(x, y + 6, 14));
  hangs.forEach((h) => densify(h, false, 10).forEach(([x, y], i, arr) => blossom(x, y, 12 * (1 - i / arr.length * 0.5))));
  const bougInk = [sketch(vine, rnd, { w: 1, gaps: 2, jitter: 1 }), ...hangs.map((h) => sketch(h, rnd, { w: 0.6, gaps: 1, jitter: 1 })),
    stroke(densify([[300, 6], [620, 18]], false, 4), 1.1), stroke(densify([[300, -40], [300, 6]], false, 4), 1)];
  for (let i = 0; i < 26; i++) { const [x, y] = densify([...vine, ...hangs.flat()], false, 30)[Math.floor(rnd(0, 30))] ?? [400, 60]; const s = rnd(3, 6), a = rnd(0, 6.28);
    bougInk.push(stroke([[x + Math.cos(a) * s, y + Math.sin(a) * s], [x + Math.cos(a + 2.1) * s, y + Math.sin(a + 2.1) * s], [x + Math.cos(a + 4.2) * s, y + Math.sin(a + 4.2) * s]], 0.45, [0.3, 0.3])); }
  el('path', { d: bougInk.join(' ') }, inkLayer(bougG, ink.filter));
  const vineSway = spring(6, 1.6);
  // a single bract drifting down past her, fluttering on a pendulum
  const petalL = layer(svg, defs, 'figure', 79, { disp: 0.6 }, { knockout: true, opacity: 0.9 });
  const petal = petalL.part(THEME.bloom), petalP = pendulum(5, 0.6, 0.6);

  // ------------------------------------------------------------------ ink: the still line work, then the moving bits
  const sceneInk = inkLayer(svg, ink.filter);
  const still: string[] = [];
  still.push(sketch(HILL.slice(1, 8), rnd, { w: 0.8, gaps: 3, jitter: 0.8 }));
  villas.forEach(([x, y, w]) => still.push(stroke([[x - 1.5, y + 0.5], [x + w / 2, y - w * 0.32], [x + w + 1.5, y + 0.5]], 0.45), tick([x, y + 0.5], [x, y + w * 0.8], 0.4), tick([x + w, y + 0.5], [x + w, y + w * 0.8], 0.4)));
  still.push(sketch([[250, HORIZON], [400, HORIZON + 0.4], [560, HORIZON]], rnd, { w: 0.6, gaps: 2, jitter: 0.3 }));
  still.push(sketch([[-60, WALL - 2], [200, WALL - 2.5], [420, WALL - 1.6], [600, WALL - 2]], rnd, { w: 1.1, gaps: 3, jitter: 0.6 }));
  still.push(sketch([[-60, WALL + 9], [200, WALL + 9.5], [420, WALL + 8.6], [600, WALL + 9]], rnd, { w: 0.8, gaps: 3, jitter: 0.5 }));
  still.push(sketch([[-60, FLOOR], [220, FLOOR + 0.5], [600, FLOOR]], rnd, { w: 1, gaps: 3, jitter: 0.5 }));
  for (let x = -40; x < 600; x += rnd(60, 110)) still.push(tick([x, WALL - 1], [x + 1, WALL + 8], 0.5));
  still.push(sketch([[452, WALL - 2], [446, WALL - 30], [494, WALL - 30], [488, WALL - 2]], rnd, { w: 0.8, gaps: 1, jitter: 0.4 }));
  // floor: perspective tile lines, loose
  for (let c = -8; c <= 9; c++) { const x0 = 270 + c * 90; still.push(stroke(densify([[atY(x0, FLOOR + 2), FLOOR + 2], [x0, 1000]], false, 8), 0.5, [0.1, 0.3])); }
  tileY.forEach((y) => still.push(sketch([[-60, y], [270, y + rnd(-0.5, 0.5)], [600, y]], rnd, { w: 0.45, gaps: 3, jitter: 0.4 })));
  el('path', { d: still.splice(0).join(' ') }, bgInk);
  // table, chair, laptop, cup, glass, phone
  still.push(sketch(densify([[TC[0] - 74, TC[1]], [TC[0], TC[1] - 11], [TC[0] + 74, TC[1]], [TC[0], TC[1] + 11]], true, 8), rnd, { w: 0.9, gaps: 2, jitter: 0.3, closed: true }));
  still.push(stroke(densify([[TC[0] - 74, TC[1] + 4], [TC[0], TC[1] + 19], [TC[0] + 74, TC[1] + 4]], false, 4), 0.8));
  still.push(tick([TC[0] - 4, TC[1] + 15], [TC[0] - 3, 744], 0.7), tick([TC[0] + 4, TC[1] + 15], [TC[0] + 3, 744], 0.7), sketch(densify([[TC[0] - 26, 748], [TC[0], 743], [TC[0] + 26, 748], [TC[0], 753]], true, 4), rnd, { w: 0.7, gaps: 1, closed: true }));
  still.push(sketch([[110, 688], [104, 640], [106, 600], [116, 586], [128, 590], [130, 630], [134, 684]], rnd, { w: 0.9, gaps: 1, jitter: 0.4 }));
  for (let y = 596; y < 680; y += 7) still.push(stroke([[107, y], [118, y + 1.5], [129, y]], 0.35));
  still.push(tick([108, 690], [196, 690], 0.8), tick([112, 690], [106, 752], 0.8), tick([194, 690], [200, 752], 0.8));
  el('path', { d: still.splice(5, 1 + 12 + 3).join(' ') }, chairInk);
  still.push(sketch([[196, 636], [198, 632], [246, 632], [248, 636], [196, 636]], rnd, { w: 0.7, gaps: 0, jitter: 0.2 }), sketch([[242, 633], [254, 586], [259, 587.5], [248, 634]], rnd, { w: 0.8, gaps: 0, jitter: 0.2 }));
  still.push(sketch(densify([[274, 636], [286, 633.4], [298, 636], [286, 638.6]], true, 2), rnd, { w: 0.6, gaps: 0, closed: true }), sketch([[278, 634], [279, 622], [293, 622], [294, 634]], rnd, { w: 0.7, gaps: 0, jitter: 0.2 }),
    stroke(densify([[293, 625], [298, 626], [297.5, 631], [293.5, 631]], false, 1), 0.6));
  still.push(sketch([[308, 636], [307, 618]], rnd, { w: 0.6, gaps: 0 }), sketch([[319, 618], [318, 636]], rnd, { w: 0.6, gaps: 0 }), stroke([[313, 618], [312, 606]], 0.5), stroke([[316, 618], [320, 608]], 0.45));
  still.push(sketch([[318, 636.5], [338, 635], [339, 637.5], [319, 639], [318, 636.5]], rnd, { w: 0.5, gaps: 0, jitter: 0.1 }));
  el('path', { d: still.join(' ') }, sceneInk);
  el('path', { d: potInk }, sceneInk);
  const waveInk = el('path', {}, sceneInk), palmInk = el('path', {}, sceneInk), potPalmInk = el('path', {}, sceneInk), steamInk = el('path', {}, sceneInk), sailInk = el('path', {}, sceneInk), birdInk = el('path', {}, sceneInk);
  const inkWaves = Array.from({ length: 14 }, () => { const y = HORIZON + 10 + rnd() * 170; return { x: rnd(-20, 560), y, len: 5 + (y - HORIZON) * 0.08, v: rnd(1.5, 3.5) }; });
  // a soft wash of light paints in across the floor from the left: the late sun moving onto the terrace
  const sunL = layer(svg, defs, 'wet', 81, { disp: 14 });
  wash(sunL.g, THEME.sun, 0.22, smoothPath([[-80, FLOOR + 6], [120, FLOOR + 10], [220, 700], [150, 840], [-80, 900]], true));
  const sunIn = paintIn(defs, sunL, { x: -40, y: 760, r0: 60, r1: 330, t0: 0, dur: 3.6, seed: 9 });
  spatter(layer(svg, defs, 'wash', 83, { disp: 1.5, edge: 2 }).g, rnd, 500, 900, 28, 12, THEME.bloom, 0.55);

  const cam = camera(svg, [30, 190, 420, 746.67], [58, 222, 372, 661.33], DUR);

  return {
    draw(t: number, dt: number) {
      cam(t);
      sunIn.draw(t);
      // sea sparkle and ink ripples drift
      sparks.forEach((w) => { const x = ((w.x + w.v * t + 60) % 660) - 60, l = w.len * (0.75 + 0.25 * Math.sin(t * 1.3 + w.ph)), th = 0.6 + (w.y - HORIZON) * 0.006;
        w.n.setAttribute('d', `M${f(x)} ${f(w.y)} q${f(l / 2)} ${f(-th * 1.4)} ${f(l)} 0 q${f(-l / 2)} ${f(th)} ${f(-l)} 0Z`); });
      waveInk.setAttribute('d', inkWaves.map((w) => { const x = ((w.x + w.v * t + 40) % 620) - 40; return stroke(densify([[x, w.y], [x + w.len * 0.5, w.y - 1.2], [x + w.len, w.y]], false, 2), 0.5, [0.3, 0.4]); }).join(' '));
      // the sailboat: white sail is bare paper (a hole in the sea), hull and stripe painted, leaning on the breeze
      const sx = 330 + t * 4.5, sy = 440 + Math.sin(t * 1.4) * 0.8, lean = Math.sin(t * 0.9) * 1.5;
      const sail = `M${f(sx + 1)} ${f(sy - 3)} L${f(sx + 3 + lean)} ${f(sy - 44)} L${f(sx + 22)} ${f(sy - 4)}Z M${f(sx - 1)} ${f(sy - 6)} L${f(sx + 1 + lean)} ${f(sy - 36)} L${f(sx - 14)} ${f(sy - 6)}Z`;
      sailHole.setAttribute('d', sail);
      hull.set(`M${f(sx - 18)} ${f(sy - 3)} L${f(sx + 24)} ${f(sy - 3)} L${f(sx + 18)} ${f(sy + 3)} L${f(sx - 14)} ${f(sy + 3)}Z`);
      stripe.set(`M${f(sx - 17)} ${f(sy - 3)} L${f(sx + 23)} ${f(sy - 3)} L${f(sx + 22)} ${f(sy - 1.6)} L${f(sx - 16)} ${f(sy - 1.6)}Z`);
      sailInk.setAttribute('d', [stroke([[sx + 1.5, sy - 3], [sx + 3 + lean, sy - 46]], 0.6), stroke(densify([[sx + 3 + lean, sy - 44], [sx + 14, sy - 22], [sx + 22, sy - 4]], false, 2), 0.5),
        stroke(densify([[sx + 1 + lean, sy - 36], [sx - 8, sy - 18], [sx - 14, sy - 6]], false, 2), 0.45), stroke([[sx - 18, sy - 3], [sx + 24, sy - 3]], 0.55), stroke(densify([[sx - 14, sy + 4], [sx + 2, sy + 5], [sx + 18, sy + 4]], false, 2), 0.35)].join(' '));
      birdInk.setAttribute('d', [[180, 150, 9, 0], [204, 162, 8, 1.6]].map(([x0, y0, v, ph]) => { const bx = x0 + v * t, by = y0 - t * 2, fl = Math.sin(t * 6.5 + ph) * 2.6;
        return stroke([[bx - 6, by + fl], [bx - 2.5, by - 1.8], [bx, by + 0.6]], 0.6, [0.2, 0.2]) + stroke([[bx, by + 0.6], [bx + 2.5, by - 1.8], [bx + 6, by + fl]], 0.6, [0.2, 0.2]); }).join(' '));
      PL.draw(t, dt);
      palmInk.setAttribute('d', PL.ink());
      PP.draw(t, dt);
      potPalmInk.setAttribute('d', PP.ink());

      // waiter: walks right to left at the gait's own speed, tray on his raised near hand, drinks sloshing on springs
      const wx = WX0 - wspeed * t, wp = wgait.pose(t / wgait.period + 0.1);
      const arms = swingArms(wp, wArms, dt, 3, [null, [64, 60 + wp.bob * 0.6]]);
      arms[1] = { hand: arms[1].hand, bend: 1 };
      waiter.draw({ ...wp, lean: 3, arms, headTurn: -2 });
      place(waiter.g, wx, WY, -1, WS);
      waiterShadow.setAttribute('d', oval(wx + 22, WY + 2, 30, 4.5));
      const [hx, hy] = toScene(wx, WY, -1, 64, 57.5 + wp.bob * 0.6, WS);
      const tilt = trayTilt.step(wp.bob * 1.2, dt), sl = slosh.step(-tilt * 0.6, dt);
      trayG.setAttribute('transform', `translate(${f(hx)} ${f(hy)}) rotate(${f(tilt)})`);
      trayP.set(oval(0, 0, 17, 3));
      glassA.set(`M-11 -1 L-12 -14 L-3 -14 L-4 -1Z M-12 -14 L-11 ${f(-16 + sl * 0.3)} L-3 ${f(-16 - sl * 0.3)} L-3 -14Z`);
      glassB.set(`M3 -1 L1.5 -12 L11 -12 L9.5 -1Z`);
      trayInk.setAttribute('d', [stroke(densify([[-17, 0], [0, -3], [17, 0], [0, 3], [-17, 0]], false, 2), 0.7), stroke([[-11, -1], [-12, -16], [-3, -16], [-4, -1]], 0.5), stroke([[3, -1], [1.5, -12], [11, -12], [9.5, -1]], 0.5), stroke([[-6, -16], [-2, -22]], 0.45), stroke([[7, -12], [10, -18]], 0.45)].join(' '));

      // her: typing (keyed finger taps), glancing up at the view around t = 2.2 s, crossed foot bouncing, hair in the breeze
      const glance = smooth(1.9, 2.4, t) * (1 - smooth(3.2, 3.7, t));
      const head = look.step(lerp(9, -8, glance), dt);
      const kA = local(214, 636), kB = local(230, 635);
      const handA: Vec = [kA[0], kA[1] - typeA(t) * (1 - glance * 0.8)], handB: Vec = [kB[0] + glance * 1.5, kB[1] - typeB(t + 0.3) * (1 - glance)];
      const bounce = foot.step(Math.sin(t * 3.4) * 1.8 + breeze(t, 5) * 0.4, dt);
      const fa = ((48 + bounce * 6) * Math.PI) / 180;
      const nearKnee: Vec = [61.5, 88.6];
      her.draw({
        hip: [40, 94], front: 1, lean: 13 - glance * 4,
        feet: [{ knee: [62, 93.6], ankle: [63, 118.4], pitch: 0 }, { knee: nearKnee, ankle: [nearKnee[0] + Math.sin(fa) * 23, nearKnee[1] + Math.cos(fa) * 23], pitch: -18 + bounce * 8 }],
        arms: [{ hand: handA, bend: -1 }, { hand: handB, bend: -1 }],
        headTurn: head, hair: hairS.step(1.4 + breeze(t, 1) * 1.6, dt),
      });
      place(her.g, X, Y, 1, S);

      // steam: three wisps rising and curling from the cup
      const steam: string[] = [];
      for (let k = 0; k < 3; k++) { const ph = (t * 0.45 + k / 3) % 1, y0 = 618 - ph * 34, a = Math.sin(t * 1.3 + k * 2) * 3;
        steam.push(stroke(densify([[284 + k * 2.5, y0 + 8], [282 + k * 2.5 + a, y0], [286 + k * 2.5 - a, y0 - 8], [283 + k * 2.5 + a * 0.5, y0 - 14]], false, 1.5), 0.45 * (1 - ph) + 0.05, [0.4, 0.4])); }
      steamInk.setAttribute('d', steam.join(' '));

      // bougainvillea sways as one mass from the beam; a petal drifts down on a pendulum flutter
      bougG.setAttribute('transform', `translate(-70 180) rotate(${f(vineSway.step(breeze(t, 3) * 0.9, dt))} 600 0)`);
      const pa = petalP.step(breeze(t, 7) * 0.8, dt), py = 300 + t * 38, px = 340 - t * 16 + Math.sin(pa) * 14;
      petal.set(smoothPath([[px - 5, py], [px, py - 4 + pa * 2], [px + 5, py], [px, py + 3.5 - pa * 2]], true));
    },
  };
}
