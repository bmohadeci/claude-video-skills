// cafe: a woman working on a laptop at a beach-café terrace, the bay behind her. Paper bunting swings overhead,
// a surfer walks the beach with his board, a sailboat drifts, coffee steams. No tag.
import { el, f, place } from '../../../lib/ink.ts';
import { seeded, spring, pendulum } from '../../../lib/motion.ts';
import { W, H, THEME, DUR, tone, darker, lighter, oval, smoothPath, poly, stepT, breeze, type P } from '../common.ts';
import { rig, piece, vignette } from '../_paper.ts';
import { strip, cloud, palm, bigLeaf, hibiscus, capsule } from '../_props.ts';
import { walker, typist } from '../_figures.ts';
import type { Kit } from '../main.ts';

const HZ = 410;

export function build(svg: SVGSVGElement, { defs }: Kit) {
  const rnd = seeded(7);
  const R = rig(svg, defs, { from: [-14, 6, 1.0], to: [12, -6, 1.07], dur: DUR });
  const skyTop = tone(THEME.water, '#ffffff', 0.55), skyLow = THEME.skyLow;

  // ---------------------------------------------------------------- sky (one bitmap)
  const skyL = R.layer(0.02);
  const skyAll = R.group(skyL, 1.4);
  el('rect', { x: -120, y: -140, width: W + 240, height: HZ + 200, fill: skyTop }, R.obj(skyAll, { lift: 0, rough: 0, rim: false, seed: 1 }));
  [150, 236, 306, 362].forEach((y, i, a) => {
    const b = R.obj(skyAll, { lift: 1.2, rough: 3.2, torn: 1.0, shade: 0.2, seed: 2 + i });
    el('path', { d: strip(y, i < a.length - 1 ? a[i + 1] + 24 : HZ + 30, 5 + i, 260 + i * 40, i * 2.2, -110, W + 110), fill: tone(skyTop, skyLow, 0.2 + i * 0.24) }, b);
  });
  const sunG = R.obj(skyAll, { lift: 1.4, rough: 1, shade: 0.2, seed: 8 });
  [1.9, 1.4].forEach((k, i) => piece(sunG, defs, tone(skyLow, THEME.sun, 0.4 + i * 0.3), 1, oval(452, 300, 26 * k, 26 * k)));
  piece(sunG, defs, THEME.sun, 1.2, oval(452, 300, 26, 26));
  const clouds = [[130, 250, 110, 0.8], [360, 190, 84, 0.5]].map(([x, y, w, v], i) => {
    const g = R.sheet(skyL, { lift: 2.4, rough: 1.4, shade: 0.28, seed: 10 + i }, 2);
    cloud(g, defs, 0, 0, w, tone(skyTop, THEME.far, 0.3));
    return { g, x, y, v };
  });
  const gullL = R.layer(0.12);
  const gulls = [[230, 330, 16, 0], [270, 318, 12, 1.1], [80, 290, 10, 2.2]].map(([x, y, v, ph]) => ({ p: piece(gullL, defs, THEME.ink, 0), x, y, v, ph }));

  // ---------------------------------------------------------------- headland across the bay, with a white village
  const far = R.group(R.layer(0.1), 1.6);
  const hillB = R.obj(far, { lift: 1.2, rough: 2.4, torn: 0.6, shade: 0.25, seed: 20 });
  el('path', { d: smoothPath([[300, HZ + 6], [340, 372], [392, 350], [450, 340], [520, 356], [600, 372], [640, HZ + 6]]), fill: tone(THEME.leaf, skyLow, 0.55) }, hillB);
  el('path', { d: smoothPath([[-60, HZ + 6], [-20, 388], [40, 380], [96, 392], [130, HZ + 6]]), fill: tone(THEME.leaf, skyLow, 0.6) }, hillB);
  const hillF = R.obj(far, { lift: 1.6, rough: 2.4, torn: 0.7, shade: 0.3, seed: 21 });
  el('path', { d: smoothPath([[340, HZ + 6], [380, 386], [430, 374], [490, 378], [560, 390], [620, HZ + 6]]), fill: tone(THEME.leaf, skyLow, 0.3) }, hillF);
  const village = R.obj(far, { lift: 0.8, rough: 0.4, shade: 0.3, seed: 22 });
  for (let i = 0; i < 9; i++) {
    const x = 392 + i * 15 + rnd(-3, 3), y = 384 - Math.sin((i / 8) * Math.PI) * 8 + rnd(-2, 2), w = 7 + rnd(0, 4), h = 6 + rnd(0, 3);
    piece(village, defs, '#FBF6EC', 0.6, poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]));
    if (i % 3 === 0) piece(village, defs, THEME.accent, 0, poly([[x - 1, y], [x + w / 2, y - 3.4], [x + w + 1, y]]));
  }

  // ---------------------------------------------------------------- sea: base, sliding strips, a sailboat
  const seaL = R.layer(0.18);
  el('rect', { x: -100, y: HZ, width: W + 200, height: 220, fill: darker(THEME.water, 0.1) }, R.sheet(seaL, { lift: 0, rough: 0, rim: false, seed: 30 }, 1.2));
  const glintG = el('g', {}, seaL);
  const glints = Array.from({ length: 10 }, () => el('path', { fill: THEME.sun, opacity: 0.8 }, glintG));
  const strips = [{ y: 438, c: THEME.water, p: 0.22, v: 5 }, { y: 474, c: tone(THEME.water, THEME.shallow, 0.35), p: 0.3, v: -6 }].map((s, i) => {
    const g = R.sheet(R.layer(s.p), { lift: 1.6 + i * 0.4, rough: 2.4, torn: 1.2, shade: 0.3, seed: 31 + i }, 1.6);
    el('path', { d: strip(s.y, s.y + 70, 2.4 + i, 130 + i * 30, i * 1.7, -140, W + 140), fill: s.c }, g);
    return { ...s, g, ph: i * 1.7 };
  });
  const sailL = R.layer(0.24);
  const sail = R.sheet(sailL, { lift: 1.6, rough: 0.7, shade: 0.35, seed: 35 }, 3);
  piece(sail, defs, '#FBF6EC', 1, 'M0 -4 L0 -46 L22 -6Z');
  piece(sail, defs, lighter(THEME.accent2, 0.3), 1, 'M-2 -6 L-2 -40 L-16 -6Z');
  piece(sail, defs, darker(THEME.wood, 0.2), 1, 'M-20 -4 L24 -4 L18 3 L-15 3Z');
  const sailBob = spring(14, 2.2);

  // ---------------------------------------------------------------- beach strip: sand, little palms, umbrellas, a surfer
  const beachL = R.layer(0.42);
  const beachAll = R.group(beachL, 1.8);
  const sand = R.obj(beachAll, { lift: 2.4, rough: 2.8, torn: 1.2, shade: 0.32, seed: 40 });
  el('path', { d: strip(500, 600, 3, 160, 0.6, -140, W + 140), fill: THEME.sand }, sand);
  const foamB = R.sheet(beachL, { lift: 0.8, rough: 2.4, torn: 1.2, shade: 0.2, seed: 41 }, 1.8);
  el('path', { d: strip(496, 506, 2.4, 120, 1.4, -140, W + 140), fill: lighter(THEME.shallow, 0.5) }, foamB);
  const umbs = R.obj(beachAll, { lift: 1.4, rough: 0.6, shade: 0.34, seed: 42 });
  [[200, 528, THEME.accent], [256, 534, THEME.accent2], [470, 530, '#3FA7B5']].forEach(([x, y, c]) => {
    const X = x as number, Y = y as number;
    piece(umbs, defs, darker(THEME.wood, 0.3), 0.4, poly([[X - 0.6, Y - 20], [X + 0.6, Y - 20], [X + 0.6, Y + 6], [X - 0.6, Y + 6]]));
    piece(umbs, defs, c as string, 1, `M${X - 15} ${Y - 18} Q${X} ${Y - 32} ${X + 15} ${Y - 18} Q${X} ${Y - 21} ${X - 15} ${Y - 18}Z`);
  });
  const palmLook = { lift: 2, rough: 0.8, shade: 0.36, seed: 50 };
  const palms = [
    palm(beachL, defs, { base: [70, 540], top: [86, 452], bend: -10, width: 6, len: 34, fronds: 7, seed: 3 }, palmLook),
    palm(beachL, defs, { base: [118, 542], top: [110, 470], bend: 8, width: 5, len: 28, fronds: 7, seed: 4 }, { ...palmLook, seed: 70 }),
  ];
  const surferG = R.obj(beachL, { lift: 1.4, rough: 0.4, shade: 0.4, seed: 60, pad: 0.4, tex: false });
  const surfer = walker(surferG, defs, { kind: 'shorts', top: '#3FA7B5', bottom: THEME.accent2, skin: darker(THEME.skin, 0.12), hair: THEME.ink, board: '#FBF6EC', period: 1.05, stride: 22 });
  const SX0 = 150, SY = 556, SS = 0.62;

  // ---------------------------------------------------------------- terrace wall and bougainvillea
  const wallL = R.layer(0.68);
  const wallAll = R.group(wallL, 1.8);
  const wall = R.obj(wallAll, { lift: 3, rough: 1.4, torn: 0.5, shade: 0.4, seed: 80 });
  el('path', { d: poly([[-80, 588], [W + 80, 588], [W + 80, 662], [-80, 662]]), fill: '#F7F0E4' }, wall);
  el('path', { d: poly([[-80, 646], [W + 80, 646], [W + 80, 662], [-80, 662]]), fill: darker('#F7F0E4', 0.08) }, wall);
  const cap = R.obj(wallAll, { lift: 2.2, rough: 0.8, shade: 0.4, seed: 81 });
  el('path', { d: poly([[-80, 578], [W + 80, 578], [W + 80, 590], [-80, 590]]), fill: THEME.wood }, cap);
  el('path', { d: poly([[-80, 588], [W + 80, 588], [W + 80, 592], [-80, 592]]), fill: darker(THEME.wood, 0.25) }, cap);
  const bloom = R.obj(wallAll, { lift: 2.6, rough: 1.2, shade: 0.4, seed: 82 });
  piece(bloom, defs, darker(THEME.leaf, 0.25), 1.4, smoothPath([[-30, 600], [-24, 520], [10, 490], [60, 496], [96, 520], [112, 560], [90, 594], [140, 604], [150, 640], [60, 630], [-30, 650]]));
  piece(bloom, defs, '#C9774F', 1.6, smoothPath([[14, 552], [66, 552], [60, 582], [20, 582]], true, 0.2));
  for (let i = 0; i < 64; i++) {
    const big = i < 44, x = big ? rnd(-20, 108) : rnd(20, 150), y = big ? rnd(496, 572) : rnd(596, 640), r = big ? 8 + rnd(0, 6) : 5 + rnd(0, 3);
    if (!big || Math.hypot((x - 44) / 70, (y - 530) / 44) < 1.05)
      { const c = i % 5 === 0 ? THEME.leaf : i % 2 ? '#E2557A' : '#C93F6B', ph = rnd(0, 6.3), pts: P[] = [];
        for (let k = 0; k < 6; k++) { const an = ph + (k / 6) * Math.PI * 2, rr = k % 2 ? r * 0.62 : r; pts.push([x + Math.cos(an) * rr, y + Math.sin(an) * rr]); }
        piece(bloom, defs, c, 1, i % 5 === 0 ? oval(x, y, r, r * 0.6) : smoothPath(pts, true, 0.35)); }
  }
  // a lantern hanging at the right, swinging on a pendulum
  const lantern = R.sheet(wallL, { lift: 2.4, rough: 0.6, shade: 0.4, seed: 83 }, 3);
  piece(lantern, defs, THEME.ink, 0, poly([[499.4, 380], [500.6, 380], [500.6, 470], [499.4, 470]]));
  piece(lantern, defs, darker(THEME.wood, 0.4), 1, poly([[490, 468], [510, 468], [512, 474], [488, 474]]));
  piece(lantern, defs, THEME.accent2, 1.4, smoothPath([[490, 476], [510, 476], [514, 498], [506, 514], [494, 514], [486, 498]]));
  piece(lantern, defs, darker(THEME.wood, 0.4), 1, poly([[492, 514], [508, 514], [506, 520], [494, 520]]));
  const lanternP = pendulum(5, 0.8);

  // ---------------------------------------------------------------- deck floor: planks converging to the horizon
  const deck = R.sheet(R.layer(0.8), { lift: 1.6, rough: 1, shade: 0.3, seed: 90 }, 1.4);
  el('path', { d: poly([[-120, 660], [W + 120, 660], [W + 120, H + 100], [-120, H + 100]]), fill: THEME.wood }, deck);
  for (let i = -8; i <= 8; i++) {
    const vx = 270, x0 = vx + i * 40, x1 = vx + i * 40 * 3.2, w0 = 18, w1 = 18 * 3.2;
    if (i % 2) piece(deck, defs, darker(THEME.wood, 0.1), 0, poly([[x0 - w0 / 2, 662], [x0 + w0 / 2, 662], [x1 + w1 / 2, H + 100], [x1 - w1 / 2, H + 100]]));
  }
  [700, 760, 840].forEach((y, i) => piece(deck, defs, darker(THEME.wood, 0.22), 0, poly([[-120, y], [W + 120, y], [W + 120, y + 1.2 + i * 0.4], [-120, y + 1.2 + i * 0.4]])));
  // a woven rug under the table and dappled leaf shadows falling across the boards
  piece(deck, defs, '#E9D6B4', 1.4, smoothPath([[90, 742], [380, 736], [470, 790], [420, 836], [60, 840], [20, 790]]));
  [0, 1, 2, 3].forEach((i) => piece(deck, defs, i % 2 ? THEME.accent : '#3FA7B5', 0, smoothPath([[70 - i * 6, 760 + i * 18], [400 + i * 6, 756 + i * 18], [404 + i * 6, 761 + i * 18], [66 - i * 6, 765 + i * 18]], true, 0.1)));

  // ---------------------------------------------------------------- the table, the laptop, the chair and her
  const focusL = R.layer(1.0);
  const chair = R.sheet(focusL, { lift: 3.4, rough: 0.8, shade: 0.42, seed: 100 }, 2.4);
  const cane = '#D9B27A';
  piece(chair, defs, darker(cane, 0.3), 1, capsule([338, 676], [332, 768], 3, 3) + capsule([408, 676], [416, 768], 3, 3) + capsule([392, 676], [396, 760], 2.4, 2.4));
  const back = `M370 680 Q366 600 384 566 Q400 540 420 552 Q434 566 428 620 L422 680Z`;
  const holes: string[] = [];
  for (let yy = 572; yy < 672; yy += 9) for (let xx = 378; xx < 426; xx += 9) holes.push(oval(xx + ((yy / 9) % 2) * 4.5, yy, 2.2, 2.6));
  const bk = piece(chair, defs, cane, 1.4, back + holes.join(''));
  bk.p.setAttribute('fill-rule', 'evenodd');
  piece(chair, defs, darker(cane, 0.25), 1, `M372 682 Q366 600 384 564 Q400 536 422 550 Q438 566 430 620 L424 682 L419 682 L424 620 Q430 570 418 558 Q402 548 390 568 Q374 602 378 682Z`);
  piece(chair, defs, '#F4EFE6', 1.6, smoothPath([[318, 666], [414, 664], [420, 676], [410, 684], [322, 684], [314, 676]]));
  const herG = R.obj(focusL, { lift: 3.2, rough: 0.5, shade: 0.42, seed: 101, pad: 0.12, tex: false });
  const her = typist(herG, defs, { shirt: THEME.accent, trousers: '#F1E6D0', hair: '#3A231B', look: [1.4, 2.9] });
  herG.setAttribute('transform', 'translate(372 668)');
  const table = R.sheet(focusL, { lift: 3.6, rough: 0.8, shade: 0.45, seed: 102 }, 2.4);
  piece(table, defs, '#2E2A28', 1.4, poly([[226, 646], [234, 646], [236, 752], [224, 752]]) + smoothPath([[198, 760], [262, 760], [256, 750], [204, 750]]));
  piece(table, defs, darker('#F4EFE6', 0.14), 1, smoothPath([[118, 642], [230, 652], [342, 642], [342, 648], [230, 658], [118, 648]]));
  piece(table, defs, '#F4EFE6', 1.8, oval(230, 640, 112, 12));
  // laptop: keyboard slab on the table, lid leaning back, screen glowing toward her
  piece(table, defs, '#B9BFC6', 1.4, poly([[252, 634], [326, 634], [330, 638], [256, 638]]));
  piece(table, defs, '#CDD2D8', 1.6, poly([[256, 636], [264, 636], [252, 578], [244, 579]]));
  piece(table, defs, '#E3F2F5', 0, poly([[263, 634], [266, 633], [254, 581], [251, 582]]));
  piece(table, defs, '#F4EFE6', 0, oval(256, 604, 2.2, 2.2));
  // cup and saucer, a little vase with a flower
  piece(table, defs, '#FBF6EC', 1, oval(160, 634, 16, 3));
  piece(table, defs, '#FBF6EC', 1.4, `M150 610 L170 610 Q170 630 160 632 Q150 630 150 610Z`);
  piece(table, defs, '#FBF6EC', 0.6, `M170 614 Q178 614 177 620 Q176 626 168 625 L168 622 Q173 622 173 619 Q173 617 170 617Z`);
  piece(table, defs, darker(THEME.wood, 0.4), 0, oval(160, 611, 9.5, 1.6));
  piece(table, defs, '#7FC6C2', 1.2, `M126 634 Q118 620 124 606 L134 606 Q140 620 132 634Z`);
  piece(table, defs, darker(THEME.leaf, 0.1), 0.6, capsule([129, 606], [132, 582], 1, 1));
  hibiscus(table, defs, 133, 578, 9, THEME.accent2);
  const steamO = R.obj(focusL, { lift: 1.2, rough: 0.6, shade: 0.25, seed: 103, tex: false });
  const steam = [0, 1, 2].map(() => el('path', { fill: '#FFFDF8' }, steamO));

  // ---------------------------------------------------------------- a potted bird-of-paradise and a sleeping cat
  const plantL = R.layer(1.12);
  const plant = R.sheet(plantL, { lift: 4, rough: 1, shade: 0.45, seed: 104 }, 1.8);
  [[470, 880, -70, 190], [500, 880, -96, 220], [520, 880, -116, 200], [455, 880, -50, 150]].forEach(([x, y, a, l], i) => {
    const r = (a * Math.PI) / 180, tx = x + Math.cos(r) * l, ty = y + Math.sin(r) * l;
    piece(plant, defs, darker(THEME.leaf, 0.3), 0.6, capsule([x, y], [tx, ty], 2.6, 1.6));
    const nx = -Math.sin(r), ny = Math.cos(r), m: P = [x + Math.cos(r) * l * 0.68, y + Math.sin(r) * l * 0.68], w = 26 + i * 3;
    piece(plant, defs, i % 2 ? THEME.leaf : darker(THEME.leaf, 0.12), 1.6, smoothPath([[x + Math.cos(r) * l * 0.4, y + Math.sin(r) * l * 0.4], [m[0] + nx * w, m[1] + ny * w], [tx + Math.cos(r) * 14, ty + Math.sin(r) * 14], [m[0] - nx * w * 0.8, m[1] - ny * w * 0.8]]));
  });
  piece(plant, defs, '#C9774F', 2, poly([[440, 866], [540, 866], [528, 966], [452, 966]]));
  piece(plant, defs, darker('#C9774F', 0.15), 1, poly([[434, 858], [546, 858], [546, 874], [434, 874]]));
  const catL = R.layer(0.95);
  const cat = R.sheet(catL, { lift: 2.6, rough: 0.6, shade: 0.42, seed: 105 }, 2.4);
  const catC = '#3A3230';
  piece(cat, defs, catC, 1.4, smoothPath([[66, 806], [80, 784], [112, 778], [138, 788], [146, 806], [104, 812]]));
  piece(cat, defs, catC, 1, oval(64, 798, 13, 11) + poly([[54, 790], [56, 776], [64, 788]]) + poly([[68, 787], [76, 776], [76, 790]]));
  piece(cat, defs, '#F4EFE6', 0, `M58 800 Q61 802 64 800 M66 800 Q69 802 72 800`);
  piece(cat, defs, lighter(catC, 0.2), 0, oval(100, 796, 20, 5));
  const tailO = R.obj(catL, { lift: 2, rough: 0.5, shade: 0.4, seed: 106, tex: false });
  const tail = piece(tailO, defs, catC, 0.8);
  const tailP = pendulum(4, 1.1);

  // ---------------------------------------------------------------- bunting overhead (each flag swings on its hinge)
  const buntL = R.layer(1.15);
  const bstr = R.sheet(buntL, { lift: 2, rough: 0.3, shade: 0.3, seed: 110 }, 2);
  const sag = (x: number) => 150 + 40 * Math.sin(((x + 20) / 600) * Math.PI) - (x + 20) * 0.06; // stays below the logo area
  { const xs = Array.from({ length: 42 }, (_, i) => -20 + i * 15);
    el('path', { d: 'M' + xs.map((x) => `${f(x)} ${f(sag(x))}`).join(' L') + ' L' + xs.slice().reverse().map((x) => `${f(x)} ${f(sag(x) + 1.3)}`).join(' L') + 'Z', fill: THEME.ink }, bstr); }
  const flagCols = [THEME.accent, THEME.accent2, '#3FA7B5', '#FBF6EC', '#E2557A'];
  const flags = Array.from({ length: 16 }, (_, i) => {
    const x = 14 + i * 34, y = sag(x);
    const g = R.sheet(buntL, { lift: 2.6, rough: 0.6, shade: 0.35, seed: 120 + i }, 2.4);
    piece(g, defs, flagCols[i % 5], 0, poly([[x - 11, y], [x + 11, y], [x + 1, y + 26]]));
    return { g, x, y, p: pendulum(16 + (i % 3) * 5, 1.4), ph: i * 0.9 };
  });

  // ---------------------------------------------------------------- foreground leaves, out of focus
  const fgL = R.layer(1.45);
  const fgLook = { lift: 5, rough: 1.4, shade: 0.45, blur: 1.4, seed: 140 };
  const leaves = ([
    [[-40, 990], -48, 240, darker(THEME.leaf, 0.3), true], [[-20, 1000], -76, 200, darker(THEME.leaf, 0.12), true],
    [[590, 1000], -128, 230, darker(THEME.leaf, 0.24), true], [[560, 1010], -100, 160, THEME.leaf, false],
  ] as [P, number, number, string, boolean][]).map(([at, ang, len, c, cuts], i) => bigLeaf(fgL, defs, { at, ang, len, c, cuts }, { ...fgLook, seed: 140 + i }));
  vignette(svg, defs, 0.28);

  let lastK = -1;
  return {
    draw(t: number, dt: number) {
      R.draw(t);
      const tq = stepT(t), k = Math.round(tq * 1000), show = k !== lastK; lastK = k;
      const wind = breeze(t);
      palms.forEach((p) => p(t, dt, wind * 0.7, show));
      leaves.forEach((l) => l(t, dt, wind * 0.5, show));
      sailBob.step(Math.sin(t * 1.7) * 1.6, dt);
      lanternP.step(wind * 0.5 - 0.3, dt);
      flags.forEach((fl) => fl.p.step(wind * 1.4 + Math.sin(t * 2.3 + fl.ph) * 0.8, dt));
      her.step(t, dt, wind, show);
      tailP.step(Math.sin(t * 1.3) * 0.9, dt);
      surfer.step(tq, dt, show);
      if (!show) return;
      clouds.forEach((c) => c.g.setAttribute('transform', `translate(${f(c.x + c.v * tq * 3)} ${f(c.y)})`));
      gulls.forEach((b) => {
        const x = b.x + b.v * tq, y = b.y - tq * 1.5 + Math.sin(tq * 1.2 + b.ph) * 2, fl = Math.sin(tq * 5.5 + b.ph) * 3.4;
        b.p.d(`M${f(x - 8)} ${f(y + fl)} Q${f(x - 4)} ${f(y - 3)} ${f(x)} ${f(y + 1)} Q${f(x + 4)} ${f(y - 3)} ${f(x + 8)} ${f(y + fl)} Q${f(x + 4)} ${f(y - 1)} ${f(x)} ${f(y + 2.4)} Q${f(x - 4)} ${f(y - 1)} ${f(x - 8)} ${f(y + fl)}Z`);
      });
      glints.forEach((gl, i) => {
        const y = HZ + 5 + i * 4 + i * i * 0.2, w = 22 - i + ((Math.floor(tq * 6) + i) % 3) * 3, x = 452 + Math.sin(i * 2.1 + Math.floor(tq * 4)) * (5 + i);
        gl.setAttribute('d', `M${f(x - w / 2)} ${f(y)} L${f(x + w / 2)} ${f(y - 0.5)} L${f(x + w / 2 - 2)} ${f(y + 1.4)} L${f(x - w / 2 + 2)} ${f(y + 1.6)}Z`);
        gl.setAttribute('opacity', ((Math.floor(tq * 12) + i * 3) % 6) < 2 ? '0.3' : '0.85');
      });
      strips.forEach((s) => s.g.setAttribute('transform', `translate(${f(s.v * tq)} ${f(Math.sin(tq * 1.3 + s.ph) * 1.4)})`));
      foamB.setAttribute('transform', `translate(${f(-3 * tq)} ${f(Math.sin(tq * 1.6) * 1.6)})`);
      sail.setAttribute('transform', `translate(${f(150 + 9 * tq)} ${f(452 + sailBob.x)}) rotate(${f(sailBob.v * 2)})`);
      lantern.setAttribute('transform', `rotate(${f((lanternP.a * 180) / Math.PI * 3)} 500 380)`);
      flags.forEach((fl) => fl.g.setAttribute('transform', `rotate(${f((fl.p.a * 180) / Math.PI * 3)} ${f(fl.x)} ${f(fl.y)})`));
      { // tapered tail: a curve from the rump whose tip flicks on a pendulum
        const a = tailP.a, P0: P = [140, 804], P1: P = [168, 812], P2: P = [176 + a * 10, 792 - a * 6];
        const L: P[] = [], Rr: P[] = [];
        for (let i = 0; i <= 8; i++) { const u = i / 8, m = 1 - u;
          const x = m * m * P0[0] + 2 * m * u * P1[0] + u * u * P2[0], y = m * m * P0[1] + 2 * m * u * P1[1] + u * u * P2[1];
          const dx = 2 * m * (P1[0] - P0[0]) + 2 * u * (P2[0] - P1[0]), dy = 2 * m * (P1[1] - P0[1]) + 2 * u * (P2[1] - P1[1]), n = Math.hypot(dx, dy) || 1, w = 4 - u * 2;
          L.push([x - (dy / n) * w, y + (dx / n) * w]); Rr.push([x + (dy / n) * w, y - (dx / n) * w]); }
        tail.d(smoothPath([...L, ...Rr.reverse()])); }
      place(surferG, SX0 + surfer.gait.speed * SS * tq, SY, 1, SS);
      // steam: three paper curls rising off the cup and thinning out
      steam.forEach((s, i) => {
        const u = ((tq * 0.55 + i / 3) % 1), y = 604 - u * 46, x = 160 + Math.sin(u * 5 + i * 2) * 4, w = 2.6 * (1 - u * 0.7);
        s.setAttribute('d', `M${f(x - w)} ${f(y + 10)} Q${f(x - 5 - w)} ${f(y + 4)} ${f(x - w * 0.4)} ${f(y - 2)} Q${f(x + 4)} ${f(y - 7)} ${f(x)} ${f(y - 12)} Q${f(x + 6 + w)} ${f(y - 6)} ${f(x + w * 0.6)} ${f(y)} Q${f(x - 3 + w)} ${f(y + 5)} ${f(x + w)} ${f(y + 10)}Z`);
        s.setAttribute('opacity', f(Math.sin(u * Math.PI) * 0.9));
      });
    },
  };
}
