// cove — the cover shot: a limestone cove at golden hour in a travel sketchbook. Karst towers frame a pale sky (room for
// the hook words at y 150–400), the sun sits low between them with a glitter path on turquoise water, a long-tail boat
// crosses it trailing a reserved-paper wake, a woman in a sun hat walks the wet sand leaving footprints, a palm sways
// in the foreground and throws its shadow toward us over a towel and a straw bag. Slow push-in. Price tag at ?tag=.
import { el, place, toScene, f } from '../../../lib/ink.ts';
import { spring, pendulum, seeded } from '../../../lib/motion.ts';
import { gait } from '../../../lib/gait.ts';
import { W, THEME, tone, camera, DUR, priceTag, smoothPath, oval, lerp, smooth, type P } from '../common.ts';
import { layer, wash, gradient, blob, inkLayer, sketch, stroke, densify, tick, spatter, breeze, paintIn } from '../_wash.ts';
import { karstLayers, karst, reflection, palm } from '../_scenery.ts';
import { figure, swingArms } from '../_figure.ts';

const HORIZON = 487;
const SUN: P = [334, 458];
const SHORE: P[] = [[-70, 688], [80, 697], [200, 707], [300, 716], [380, 726], [470, 744], [610, 776]];

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) {
  const rnd = seeded(61), defs = ink.defs;
  const shoreLine = densify(SHORE, false, 6);
  const shoreY = (x: number) => { for (let i = 1; i < shoreLine.length; i++) if (shoreLine[i][0] >= x) { const a = shoreLine[i - 1], b = shoreLine[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return shoreLine[shoreLine.length - 1][1]; };

  // ------------------------------------------------------------------ sky: bare paper above, a warm glow wet-in-wet near the horizon
  const sky = layer(svg, defs, 'wet', 3, { blotch: 0.45 });
  el('rect', { x: -80, y: -80, width: W + 160, height: HORIZON + 86, fill: gradient(defs, 'cv-sky', [[0, THEME.skyCool, 0.3], [0.13, THEME.skyCool, 0.12], [0.36, THEME.paper, 0], [0.62, THEME.sky, 0.1], [0.8, THEME.sky, 0.42], [0.93, tone(THEME.sky, THEME.sun, 0.5), 0.62], [1, THEME.sun, 0.7]]) }, sky.g);
  const cloud = layer(svg, defs, 'wet', 9, { disp: 9 });
  const pinkish = tone(THEME.sky, THEME.bloom, 0.32);
  [[[200, 432], [262, 424], [318, 428], [270, 436]], [[214, 448], [240, 444], [300, 446], [250, 452]], [[360, 410], [420, 402], [470, 406], [420, 414]], [[150, 396], [190, 392], [214, 396], [186, 400]]].forEach((pts) =>
    wash(cloud.g, pinkish, 0.45, blob(pts as P[], rnd, 1.5)));
  const cloudIn = paintIn(defs, cloud, { x: SUN[0], y: SUN[1], r0: 95, r1: 260, t0: 0, dur: 2.6, seed: 4 });
  const glow = layer(svg, defs, 'wet', 13, { blotch: 0.3 });
  const glowC = el('circle', { cx: SUN[0], cy: SUN[1], r: 120, fill: gradient(defs, 'cv-glow', [[0, THEME.sun, 0.85], [0.25, THEME.sun, 0.5], [0.6, THEME.sky, 0.18], [1, THEME.sky, 0]], 0, 0, 0, 1, true) }, glow.g);
  // the sun itself is reserved paper: cut from every warm layer
  [sky, glow, cloud].forEach((l) => el('circle', { cx: SUN[0], cy: SUN[1], r: 14.5 }, l.holes()));

  // ------------------------------------------------------------------ far islands and the mid karst, pale with distance
  const far = layer(svg, defs, 'wash', 21, { edge: 1.4 });
  const farC = tone(THEME.shade, THEME.sky, 0.45);
  wash(far.g, farC, 0.42, smoothPath([[282, HORIZON + 1], [287, 480], [296, 474.5], [307, 476], [316, 482], [322, HORIZON + 1]], true));
  wash(far.g, farC, 0.32, smoothPath([[170, HORIZON + 1], [190, 481], [226, 478], [262, 483], [276, HORIZON + 1]], true));
  const MID: P[] = [[204, 498], [208, 474], [212, 452], [219, 432], [229, 418], [242, 410], [256, 410], [266, 420], [272, 438], [278, 462], [283, 484], [286, 498]];
  wash(far.g, gradient(defs, 'cv-mid', [[0, tone(THEME.rock, THEME.sky, 0.3), 0.45], [1, tone(THEME.shade, THEME.rock, 0.3), 0.55]]), 1, smoothPath(MID, true));
  wash(far.g, tone(THEME.leaf, THEME.shade, 0.45), 0.5, blob([[222, 424], [236, 410], [256, 408], [270, 420], [248, 422]], rnd, 1.5));
  wash(far.g, THEME.shade, 0.3, smoothPath([[254, 414], [268, 422], [276, 450], [284, 496], [262, 496], [262, 450]], true));

  // ------------------------------------------------------------------ the sea (its bottom edge laps the sand every frame)
  const sea = layer(svg, defs, 'wash', 51, { blotch: 0.6 });
  const seaGrad = el('linearGradient', { id: 'cv-sea', gradientUnits: 'userSpaceOnUse', x1: 0, y1: HORIZON, x2: 0, y2: 780 }, defs);
  ([[0, tone(THEME.water, THEME.sky, 0.4), 0.55], [0.14, THEME.water, 0.62], [0.45, tone(THEME.water, THEME.waterDeep, 0.2), 0.64], [0.75, THEME.water, 0.58], [0.92, tone(THEME.water, '#cdf2e2', 0.5), 0.46], [1, tone(THEME.water, '#e2f6ea', 0.6), 0.36]] as Array<[number, string, number]>)
    .forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, seaGrad));
  const seaP = el('path', { fill: 'url(#cv-sea)' }, sea.g);
  const seaHoles = sea.holes();
  // the sun's path on the water: broken horizontal strokes of bare paper, painted gold, denser near the sun
  const goldD: string[] = [];
  for (let y = HORIZON + 2; y < 712; y += 2.2 + (y - HORIZON) * 0.028) {
    const half = 10 + (y - HORIZON) * 0.36, cx = SUN[0] + 2 + (y - HORIZON) * 0.08;
    let x = cx - half * rnd(0.6, 1);
    while (x < cx + half * rnd(0.6, 1)) {
      const len = rnd(4, 16) * (1 + (y - HORIZON) * 0.006), h = 0.7 + (y - HORIZON) * 0.006, xe = x + len;
      if (rnd() < 0.72 - (y - HORIZON) * 0.0014) goldD.push(`M${f(x)} ${f(y)} Q${f(x + len / 2)} ${f(y - h)} ${f(xe)} ${f(y)} Q${f(x + len / 2)} ${f(y + h * 0.7)} ${f(x)} ${f(y)}Z`);
      x = xe + rnd(2, 8) * (1 + (y - HORIZON) * 0.008);
    }
  }
  el('path', { d: goldD.join(' ') }, seaHoles);
  // highlights: wave dashes of bare paper (longer toward us) and twinkling glitter under the sun
  const waves = Array.from({ length: 52 }, () => {
    const y = HORIZON + 8 + Math.pow(rnd(0, 1), 1.25) * 215;
    return { n: el('path', {}, seaHoles), x: rnd(-40, 580), y, len: 4 + (y - HORIZON) * 0.1 * rnd(0.6, 1.4), v: rnd(1.5, 4), ph: rnd(0, 6.28) };
  });
  const glit = Array.from({ length: 40 }, () => {
    const y = HORIZON + 3 + Math.pow(rnd(0, 1), 1.4) * 215, spread = 12 + (y - HORIZON) * 0.4;
    return { n: el('path', {}, seaHoles), x: SUN[0] + 4 + rnd(-spread, spread) * rnd(0.3, 1), y, len: 2.5 + (y - HORIZON) * 0.07, ph: rnd(0, 6.28), sp: rnd(2.2, 4.5) };
  });
  const wake = el('path', {}, seaHoles);
  const sunPath = layer(svg, defs, 'figure', 55, { disp: 0.8, edge: 1.2 });
  const goldG = el('linearGradient', { id: 'cv-gold', gradientUnits: 'userSpaceOnUse', x1: 0, y1: HORIZON, x2: 0, y2: 712 }, defs);
  ([[0, THEME.sun, 0.85], [0.5, tone(THEME.sun, THEME.sky, 0.3), 0.6], [1, tone(THEME.sun, THEME.sky, 0.5), 0.3]] as Array<[number, string, number]>).forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, goldG));
  wash(sunPath.g, 'url(#cv-gold)', 1, goldD.join(' '));
  // reflections of the towers: broken horizontal strokes, cool and dark
  const refl = layer(svg, defs, 'soft', 57, { edge: 1.6, disp: 4 });
  const reflC = tone(THEME.waterDeep, THEME.shade, 0.12);
  reflection(refl.g, reflC, 568, (dy) => [-80, 184 - dy * 0.55], 70, rnd, 0.32);
  reflection(refl.g, reflC, 554, (dy) => [352 + dy * 0.7, 620], 70, rnd, 0.32);
  reflection(refl.g, tone(THEME.shade, THEME.rock, 0.3), HORIZON + 11, (dy) => [208 + dy, 284 - dy * 0.6], 26, rnd, 0.32, 3.5);
  const boatShadow = wash(refl.g, reflC, 0.45);

  // ------------------------------------------------------------------ beach: dry sand, a wet band that mirrors the sky, footprints, shadows
  const sand = layer(svg, defs, 'wash', 61, { blotch: 0.5, edge: 1.2 });
  wash(sand.g, gradient(defs, 'cv-sand', [[0, tone(THEME.sand, THEME.sky, 0.35), 0.5], [0.4, THEME.sand, 0.58], [1, tone(THEME.sand, THEME.accent2, 0.2), 0.66]]), 1,
    smoothPath([...shoreLine.map(([x, y]) => [x, y + 7] as P), [610, 1040], [-70, 1040]], true));
  const wet = layer(svg, defs, 'soft', 63, { edge: 1.5 });
  wash(wet.g, tone(THEME.sand, THEME.shade, 0.3), 0.5, smoothPath([...shoreLine.map(([x, y]) => [x, y + 6] as P), ...[...shoreLine].reverse().map(([x, y]) => [x, y + 22 + Math.sin(x * 0.03) * 3] as P)], true));
  const printsL = layer(svg, defs, 'figure', 65, { disp: 0.6, edge: 1.4 });
  const prints = wash(printsL.g, tone(THEME.sand, THEME.ink, 0.4), 0.5);
  const lowShadow = layer(svg, defs, 'wet', 67, { disp: 7 });
  const herShadow = wash(lowShadow.g, THEME.shade, 0.45);

  // ------------------------------------------------------------------ the karst towers
  const L: P[] = [[-70, 568], [-70, 250], [-52, 222], [-30, 214], [-14, 190], [6, 176], [22, 160], [40, 150], [58, 141], [78, 137], [96, 142], [112, 150], [124, 166], [134, 186], [138, 210], [146, 228], [148, 262], [146, 292], [152, 318], [160, 350], [164, 380], [172, 410], [178, 440], [185, 470], [188, 500], [184, 524], [178, 542], [170, 554], [178, 568], [100, 568], [20, 568]];
  const R: P[] = [[358, 554], [350, 540], [357, 524], [362, 498], [364, 466], [368, 438], [366, 412], [372, 386], [378, 352], [382, 322], [390, 292], [398, 264], [404, 238], [412, 214], [424, 194], [432, 172], [446, 150], [460, 130], [478, 110], [496, 94], [512, 82], [534, 66], [556, 52], [584, 42], [614, 36], [614, 554], [540, 554], [450, 554]];
  [L, R].forEach((pts) => el('path', { d: smoothPath(pts, true) }, seaHoles)); // the sea is painted around the rocks
  const K = karstLayers(svg, defs, 30);
  const rockInk = karst(K, defs, L, { id: 'kl', base: 568, lit: 'right', litWidth: 38, ledges: [[-40, 300, 50], [60, 248, 40], [100, 380, 34], [-50, 430, 60]] }, rnd)
    + ' ' + karst(K, defs, R, { id: 'kr', base: 554, lit: 'left', litWidth: 40, ledges: [[400, 300, 50], [470, 220, 60], [520, 380, 70], [420, 460, 50]] }, rnd);

  // ------------------------------------------------------------------ the long-tail boat (its own group: texture travels with it)
  const BS = 0.95;
  const boatG = el('g', {}, svg);
  const boatPaint = layer(boatG, defs, 'figure', 71, { warp: 0.05, disp: 1.1, blur: 0.8 }, { knockout: true, opacity: 0.9 });
  const boatInk = inkLayer(boatG, ink.filter);
  boatPaint.part(tone(THEME.rock, THEME.accent, 0.3)).set(smoothPath([[-46, -5.5], [-20, -6.5], [12, -6.8], [32, -8.5], [42, -16], [48, -27], [50.5, -30], [47, -21], [39, -8], [26, 0.5], [0, 2.6], [-30, 2], [-46, -1]], true));
  boatPaint.part(tone(THEME.water, THEME.waterDeep, 0.3)).set(smoothPath([[-46, -5.5], [-20, -6.5], [12, -6.8], [32, -8.5], [40, -14], [36, -11.5], [12, -4], [-20, -3.4], [-46, -2.8]], true));
  boatPaint.part(tone(THEME.rock, THEME.ink, 0.4)).set(smoothPath([[-44, 0], [0, 2.6], [26, 0.5], [30, -1.4], [0, 0.6], [-44, -1.6]], true));
  // a striped canopy on poles, passengers under it, the boatman standing at the stern on the tiller
  boatPaint.part(tone(THEME.paper, THEME.accent, 0.55)).set(smoothPath([[-14, -25], [24, -26], [26, -23], [-16, -22]], true));
  const seat = (x: number, shirt: string, hairC: string) => {
    boatPaint.part(shirt).set(smoothPath([[x - 3.6, -6.5], [x - 3.2, -13], [x + 0.2, -15], [x + 3.4, -13], [x + 3.8, -6.5]], true));
    boatPaint.part(THEME.skin).set(oval(x + 0.3, -18, 2.4, 2.8));
    boatPaint.part(hairC).set(smoothPath([[x - 2.4, -18.4], [x - 1.6, -20.8], [x + 1.6, -21], [x + 2.6, -18.8], [x, -19.6]], true));
  };
  seat(-2, THEME.water, THEME.ink); seat(12, THEME.bloom, '#6b4a2e');
  const manPaint = layer(boatG, defs, 'figure', 73, { warp: 0.05, disp: 1, blur: 0.7 }, { knockout: true, opacity: 0.9 });
  manPaint.part(tone(THEME.waterDeep, THEME.ink, 0.2)).set(smoothPath([[-40.5, -6.5], [-40, -18], [-36.5, -19], [-35, -6.5]], true));
  manPaint.part(tone(THEME.sand, '#ffffff', 0.4)).set(smoothPath([[-41, -18], [-40.4, -29], [-36.8, -31], [-34, -28.5], [-35.5, -18]], true));
  manPaint.part(THEME.skin).set(oval(-37.6, -34, 2.3, 2.7) + ' ' + smoothPath([[-35, -27.5], [-31, -22], [-28.5, -19.5], [-29.4, -18.6], [-32.5, -21], [-36.4, -25.5]], true));
  manPaint.part(tone(THEME.sand, THEME.accent2, 0.4)).set(smoothPath([[-42.6, -35], [-37.6, -39], [-32.4, -35], [-37.6, -35.8]], true));
  boatPaint.part(tone(THEME.ink, THEME.waterDeep, 0.35)).set(smoothPath([[-47, -14], [-42, -15.5], [-40.5, -10], [-46, -9]], true));
  const ribbons = [THEME.accent, THEME.bloom, THEME.accent2, THEME.water].map((c, i) => ({ part: boatPaint.part(c), p: pendulum(9 + i * 1.5, 1.4), len: 9 + i * 2.2 }));
  el('path', { d: [
    sketch([[-40.5, -6.5], [-40.2, -18], [-40.6, -29], [-37, -31], [-34, -28.4], [-35.6, -18], [-35, -6.5]], rnd, { w: 0.7, gaps: 1, jitter: 0.2 }),
    stroke(densify([[-42.8, -35], [-37.6, -39.2], [-32.2, -35]], false, 1), 0.7), stroke([[-35, -27.5], [-31, -22], [-28.8, -19.2]], 0.6),
    stroke([[-28.6, -19.4], [-44, -12], [-82, 5]], 0.95, [0.1, 0.1]),                       // tiller shaft to the propeller
    sketch([[-15, -22], [-14, -25.2], [24, -26.2], [26.4, -23]], rnd, { w: 0.6, gaps: 0, jitter: 0.2 }),
    tick([-13, -22], [-13, -7], 0.45), tick([24, -23], [24.5, -7.4], 0.45),
    sketch([[-47, -5.6], [-20, -6.6], [12, -7], [32, -8.6], [42, -16.4], [48.2, -27.4], [50.6, -30.4]], rnd, { w: 1, gaps: 1, jitter: 0.3, over: 1 }),
    sketch([[50.4, -30], [47, -21], [39, -8], [26, 0.6], [0, 2.8], [-30, 2.2], [-46.5, -1], [-46.5, -5.6]], rnd, { w: 0.9, gaps: 2, jitter: 0.3 }),
    tick([-20, -6.2], [-21, 1.8], 0.45), tick([0, -6.4], [-0.6, 2.4], 0.45), tick([20, -7.2], [19.4, 1.8], 0.45)].join(' ') }, boatInk);
  const ribbonInk = el('path', {}, boatInk);
  const heave = spring(16, 3.2), pitchS = spring(12, 2.6);

  // ------------------------------------------------------------------ the walker on the wet sand
  const walk = gait({ kind: 'walk', period: 1.08 });
  const FS = 0.72, X0 = 282, speed = walk.speed * FS;
  const her = figure(svg, defs, ink.filter, { top: THEME.accent, dress: 'midi', hat: 'sun', hairStyle: 'long', ribbon: THEME.ink, hair: tone(THEME.ink, '#7a5230', 0.45) }, FS, 81);
  const arms = [spring(30, 6), spring(30, 6)], hemS = spring(14, 3), hairS = spring(10, 2.4), ribS = spring(8, 1.8);
  const feetY = (x: number) => shoreY(x) + 14;
  // walk the gait from before the shot so frame 0 already has a trail of footprints behind her
  const footprints: P[] = [], stanceWas = [true, true];
  const track = (t: number) => {
    const x = X0 + speed * t, p = walk.pose(t / walk.period + 0.25);
    p.feet.forEach((fo, i) => {
      if (fo.stance && !stanceWas[i]) footprints.push(toScene(x, feetY(x), 1, fo.ankle[0] + 2.4, 120, FS) as P);
      stanceWas[i] = fo.stance;
    });
    return { x, p };
  };
  for (let t = -7; t < 0; t += 1 / 60) track(t);
  const printD = () => footprints.map(([x, y], i) => oval(x, y + (i % 2 ? 0.9 : -0.9), 2.7, 1.1)).join(' ');
  prints.setAttribute('d', printD());

  // ------------------------------------------------------------------ foreground: palm, its shadow, her towel and bag
  const fg = layer(svg, defs, 'wet', 69, { disp: 8 });
  const P1 = palm(svg, defs, rnd, { base: [-34, 1010], bend: [40, 820], crown: [86, 650], len: 132, fronds: 13, shadow: { g: fg.g, at: [96, 958], k: 0.32 }, seed: 90 });
  const towel = layer(svg, defs, 'wash', 101, { edge: 1.6 }, { knockout: true, opacity: 0.88 });
  const TW: P[] = [[340, 880], [470, 862], [500, 930], [366, 952]];
  towel.part(tone(THEME.paper, THEME.water, 0.25)).set(smoothPath(TW, true, 0.3));
  for (let k = 0; k < 4; k++) { const u = 0.12 + k * 0.22, a = (i: number, j: number, v: number): P => [lerp(TW[i][0], TW[j][0], v), lerp(TW[i][1], TW[j][1], v)];
    const p0 = a(0, 1, u), p1 = a(0, 1, u + 0.1), p2 = a(3, 2, u + 0.1), p3 = a(3, 2, u);
    towel.part(THEME.accent).set(smoothPath([p0, p1, p2, p3], true, 0.2)); }
  towel.part(tone(THEME.sand, THEME.accent2, 0.45)).set(smoothPath([[396, 872], [436, 866], [444, 904], [400, 910]], true, 0.5));        // straw tote
  towel.part(tone(THEME.waterDeep, THEME.ink, 0.1)).set(oval(470, 940, 9, 3.4) + oval(486, 934, 9, 3.4));                                 // flip-flops
  const edges = (q: P[], w: number) => q.map((a, i) => tick(a, q[(i + 1) % q.length], w * rnd(0.8, 1.1), rnd(-0.03, 0.03))).join(' ');
  const towelInk = [edges(TW, 0.9), edges([[396, 872], [436, 866], [444, 904], [400, 910]], 0.8),
    stroke(densify([[402, 872], [410, 852], [424, 851], [430, 868]], false, 1.5), 0.7), stroke(densify([[406, 880], [440, 876]], false, 2), 0.4),
    stroke(densify([[408, 890], [442, 886]], false, 2), 0.4), stroke(densify([[461, 940], [470, 936.6], [479, 940]], false, 1), 0.55), stroke(densify([[477, 934], [486, 930.6], [495, 934]], false, 1), 0.55)].join(' ');

  // ------------------------------------------------------------------ spatter, then the ink on top of everything painted
  const spat = layer(svg, defs, 'wash', 99, { disp: 1.5, edge: 2 });
  spatter(spat.g, rnd, 504, 820, 30, 14, THEME.water, 0.6);
  spatter(spat.g, rnd, 26, 860, 22, 9, THEME.accent, 0.5);
  const sceneInk = inkLayer(svg, ink.filter);
  const still: string[] = [rockInk, towelInk];
  still.push(sketch(MID, rnd, { w: 0.6, gaps: 2, jitter: 0.5 }));
  still.push(sketch([[186, HORIZON], [240, HORIZON + 0.5], [300, HORIZON], [354, HORIZON + 0.4]], rnd, { w: 0.7, gaps: 2, jitter: 0.3 }));
  still.push(sketch([[282, HORIZON], [287, 480], [296, 474.5], [307, 476], [316, 482], [322, HORIZON]], rnd, { w: 0.5, gaps: 1, jitter: 0.3 }));
  still.push(stroke(densify([[320, 452], [326, 444], [338, 443.5], [347, 451]], false, 1.5), 0.6, [0.3, 0.3]));
  el('path', { d: still.join(' ') }, sceneInk);
  const waveInk = el('path', {}, sceneInk), foamInk = el('path', {}, sceneInk), palmInk = el('path', {}, sceneInk), birdInk = el('path', {}, sceneInk);
  const inkWaves = Array.from({ length: 16 }, () => { const y = HORIZON + 14 + rnd(0, 1) * 190; return { x: rnd(-20, 560), y, len: 5 + (y - HORIZON) * 0.09, v: rnd(2, 4.5) }; });
  const birds = [[300, 418, -7, 0], [318, 428, -6.4, 1.3]];

  const tag = priceTag(svg, defs, { text: '$35', sub: 'a night', x: 144, y: 470, rot: -6, size: 52 });
  const cam = camera(svg, [0, 0, W, 960], [14, 26, 512, 910.22], DUR);

  return {
    draw(t: number, dt: number) {
      cam(t);
      cloudIn.draw(t);
      glowC.setAttribute('r', f(120 * (1 + 0.035 * Math.sin(t * 1.6))));   // the sun's glow breathes, very slowly

      // the lapping edge: quick run-up, slow draw-back
      const cyc = ((t + 0.6) % 3.6) / 3.6, swash = cyc < 0.35 ? -3 + 10 * smooth(0, 0.35, cyc) : 7 - 10 * smooth(0.35, 1, cyc);
      const edge = shoreLine.map(([x, y]) => [x, y + swash + Math.sin(x * 0.05 + t * 0.8) * 1.2] as P);
      seaP.setAttribute('d', `M-80 ${HORIZON} L620 ${HORIZON} L620 ${f(edge[edge.length - 1][1])} ` + smoothPath([...edge].reverse(), false).replace(/^M/, 'L') + ` L-80 ${f(edge[0][1])}Z`);
      foamInk.setAttribute('d', [sketch(edge.map(([x, y]) => [x, y + 0.5] as P), seeded(5), { w: 0.75, gaps: 5, jitter: 0.4 }),
        ...[40, 140, 230, 330, 430, 520].map((x, i) => { const y = shoreY(x) + swash - 5 - (i % 2) * 2; return stroke(densify([[x - 12, y], [x, y - 1.5], [x + 14, y]], false, 2), 0.5); })].join(' '));

      waves.forEach((w) => {
        const x = ((w.x + w.v * t + 60) % 660) - 60, l = w.len * (0.75 + 0.25 * Math.sin(t * 1.3 + w.ph)), th = 0.6 + (w.y - HORIZON) * 0.006;
        w.n.setAttribute('d', `M${f(x)} ${f(w.y)} q${f(l / 2)} ${f(-th * 1.4)} ${f(l)} 0 q${f(-l / 2)} ${f(th)} ${f(-l)} 0Z`);
      });
      glit.forEach((g2) => {
        const s = Math.max(0, Math.sin(t * g2.sp + g2.ph)), l = g2.len * s;
        g2.n.setAttribute('d', l < 0.3 ? '' : `M${f(g2.x - l / 2)} ${f(g2.y)} l${f(l)} ${f(-0.5)} l${f(-l * 0.1)} ${f(1.3)} Z`);
      });
      waveInk.setAttribute('d', inkWaves.map((w) => { const x = ((w.x + w.v * t + 40) % 620) - 40; return stroke(densify([[x, w.y], [x + w.len * 0.5, w.y - 1.2], [x + w.len, w.y]], false, 2), 0.55, [0.3, 0.4]); }).join(' '));

      // boat: crosses left to right, heaving and pitching on the swell through springs
      const bx = 196 + 28 * t, by = 606;
      const hv = heave.step(Math.sin(t * 1.9 + bx * 0.02) * 1.6 + Math.sin(t * 3.1 + 1) * 0.7, dt), pt2 = pitchS.step(Math.cos(t * 1.9 + bx * 0.02) * 2.2, dt);
      boatG.setAttribute('transform', `translate(${f(bx)} ${f(by + hv)}) rotate(${f(-pt2 * 0.8)}) scale(${BS})`);
      boatShadow.setAttribute('d', oval(bx + 2, by + 4, 46, 3.4));
      ribbons.forEach((r, i) => {
        const a = r.p.step(-hv * 0.4 - 1.2 + breeze(t, i) * 0.8, dt) - 0.35;
        const tip: P = [50 - Math.sin(a) * r.len - i * 0.7, -29 + Math.cos(a) * r.len];
        r.part.set(`M${f(49.8 - i * 0.6)} -29.6 L${f(50.8 - i * 0.6)} -29 L${f(tip[0] + 0.6)} ${f(tip[1])} L${f(tip[0] - 0.6)} ${f(tip[1] - 0.3)}Z`);
        if (i === 0) ribbonInk.setAttribute('d', stroke([[49.6, -29.4], tip], 0.4));
      });
      // wake: a V of bare paper behind the stern and a churned trail from the propeller
      const sx = bx - 80 * BS, sy = by + 5;
      const wk: string[] = [];
      for (let k = 0; k < 10; k++) {
        const u0 = k / 10, u1 = (k + 0.7) / 10, len = 150, p0: P = [sx - u0 * len, sy + u0 * 10], p1: P = [sx - u1 * len, sy + u1 * 10], w0 = (1 - u0) * 2.6 + 0.4, spr = u0 * 24;
        wk.push(`M${f(p0[0])} ${f(p0[1] - w0)} L${f(p1[0])} ${f(p1[1] - w0 * 0.7)} L${f(p1[0])} ${f(p1[1] + w0 * 0.7)} L${f(p0[0])} ${f(p0[1] + w0)}Z`);
        wk.push(`M${f(p0[0] + 30)} ${f(p0[1] - spr - 0.6)} L${f(p1[0] + 30)} ${f(p1[1] - spr - 4)} L${f(p1[0] + 30)} ${f(p1[1] - spr - 2.8)} L${f(p0[0] + 30)} ${f(p0[1] - spr + 0.4)}Z`);
      }
      wk.push(oval(sx + 2, sy - 1, 8, 2.8));
      wake.setAttribute('d', wk.join(' '));

      // the walker: real gait (feet planted), arms on springs, hem, hair and hat ribbon on the breeze
      const { x, p } = track(t);
      prints.setAttribute('d', printD());
      const bz = breeze(t, 2);
      her.draw({ ...p, lean: 4, arms: swingArms(p, arms, dt, 4), hem: hemS.step(1.6 + bz * 1.4, dt), hair: hairS.step(1.2 + bz, dt), ribbon: ribS.step(2.2 + bz * 2, dt), headTurn: -3 });
      place(her.g, x, feetY(x), 1, FS);
      const fy = feetY(x);
      herShadow.setAttribute('d', smoothPath([[x - 3, fy], [x + 5, fy + 1], [x - 4, fy + 40], [x - 16, fy + 86], [x - 21, fy + 84], [x - 11, fy + 36]], true));

      P1.draw(t, dt);
      palmInk.setAttribute('d', P1.ink());
      birdInk.setAttribute('d', birds.map(([x0, y0, v, ph]) => { const bx2 = x0 + v * t, by2 = y0 - t * 1.5, fl = Math.sin(t * 7 + ph) * 2.4;
        return stroke([[bx2 - 6, by2 + fl], [bx2 - 2.5, by2 - 1.8], [bx2, by2 + 0.6]], 0.6, [0.2, 0.2]) + stroke([[bx2, by2 + 0.6], [bx2 + 2.5, by2 - 1.8], [bx2 + 6, by2 + fl]], 0.6, [0.2, 0.2]); }).join(' '));
      tag.draw(t);
    },
  };
}
