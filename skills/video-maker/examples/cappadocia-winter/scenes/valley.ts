// valley: the cover. A snowy valley of fairy chimneys at dawn: lavender-to-peach torn sky, a low paper sun,
// hazy snow-capped mesas, a crest of eroded tuff, a cluster of capped chimneys, bare poplars, two big chimneys
// framing the shot (one with carved dovecote holes) and two far balloons rising. Hook room: y 140–400.
import { el, f } from '../../../lib/ink.ts';
import { seeded } from '../../../lib/motion.ts';
import { W, THEME, DUR, tone, darker, lighter, smoothPath, stepT, type P } from '../common.ts';
import { rig, piece, vignette } from '../_paper.ts';
import { sun } from '../_props.ts';
import { skyBands, chimney, ridge, snowField, poplar, balloon, SNOW, SNOW_MID, SNOW_SH } from '../_winter.ts';
import type { Kit } from '../main.ts';

const HZ = 520;

export function build(svg: SVGSVGElement, { defs }: Kit) {
  const rnd = seeded(85);
  const R = rig(svg, defs, { from: [-8, 10, 1.0], to: [8, -6, 1.07], dur: DUR });

  // sky + sun, one bitmap
  const skyL = R.layer(0.02);
  const skyAll = R.group(skyL, 1.4);
  skyBands(R, skyAll, HZ, [110, 190, 262, 330, 392, 446, 490]);
  sun(R.obj(skyAll, { lift: 1.6, rough: 1.2, shade: 0.22, seed: 20 }), defs, 392, 506, 30, tone(THEME.skyTop, THEME.skyLow, 0.95));

  // far balloons, rising slowly (baked, moved)
  const balL = R.layer(0.08);
  const fl = el('g', {}, balL);
  const bals = ([[138, 452, 15, [THEME.accent, THEME.accent2]], [204, 420, 10, ['#4C7FB8', '#F4EFE6']], [292, 470, 8, [THEME.accent2, '#7A4FA0']], [440, 392, 9, ['#3E9C8C', '#F4EFE6']], [250, 486, 6, [THEME.accent, '#F4EFE6']]] as [number, number, number, string[]][]).map(([x, y, r, cols], i) => {
    const g = R.sheet(balL, { lift: 1.2, rough: 0.6, shade: 0.3, seed: 40 + i }, 3);
    const flame = el('g', {}, fl);
    const b = balloon(g, flame, defs, { r, cols, gores: 6 });
    return { g, flame, b, x, y, v: 3.2 + i * 0.8 };
  });

  // far mesas, hazy with snow tops
  const farS = R.sheet(R.layer(0.1), { lift: 1.2, rough: 2.2, torn: 0.6, shade: 0.24, seed: 50 }, 1.6);
  const mesa = (pts: P[], c: string) => {
    el('path', { d: smoothPath(pts, false) + ` L${pts[pts.length - 1][0]} ${HZ + 40} L${pts[0][0]} ${HZ + 40}Z`, fill: c }, farS);
    el('path', { d: smoothPath(pts.map(([x, y]): P => [x, y - 1]), false) + ' L' + pts.slice().reverse().map(([x, y], i) => `${f(x)} ${f(y + 3 + (i % 2) * 2)}`).join(' L') + 'Z', fill: tone(SNOW, THEME.far, 0.25) }, farS);
  };
  mesa([[-120, 500], [-40, 492], [40, 494], [70, 504], [110, 506], [150, 500], [210, 504]], tone(THEME.far, THEME.skyLow, 0.35));
  mesa([[300, 512], [340, 498], [440, 494], [500, 500], [560, 492], [660, 496]], tone(THEME.far, THEME.skyLow, 0.35));
  const far2 = R.sheet(R.layer(0.16), { lift: 1.4, rough: 2.2, torn: 0.7, shade: 0.28, seed: 51 }, 1.8);
  [[[-120, 528], [-60, 514], [10, 518], [60, 528], [120, 532]], [[230, 532], [280, 516], [350, 512], [380, 522], [420, 530]]].forEach((pts) => {
    el('path', { d: smoothPath(pts as P[], false) + ` L${(pts as P[])[pts.length - 1][0]} ${HZ + 50} L${(pts as P[])[0][0]} ${HZ + 50}Z`, fill: THEME.far }, far2);
    el('path', { d: smoothPath((pts as P[]).map(([x, y]): P => [x, y - 1]), false) + ' L' + (pts as P[]).slice().reverse().map(([x, y], i) => `${f(x)} ${f(y + 4 + (i % 2) * 2)}`).join(' L') + 'Z', fill: tone(SNOW, THEME.far, 0.15) }, far2);
  });

  // mid crest of eroded tuff with snow
  const crestS = R.sheet(R.layer(0.26), { lift: 2.4, rough: 2, torn: 0.9, shade: 0.32, seed: 60 }, 1.8);
  ridge(crestS, defs, { rnd, top: [[-120, 560], [-30, 548], [40, 540], [110, 552], [180, 556], [250, 546], [330, 538], [410, 548], [480, 552], [560, 542], [660, 550]], yb: 700, ribs: 13, rock: tone(THEME.rock, THEME.far, 0.22), snow: 8 });

  // cluster of mid fairy chimneys
  const midS = R.sheet(R.layer(0.42), { lift: 2.8, rough: 1.6, torn: 0.8, shade: 0.36, seed: 70 }, 2);
  const mids: [number, number, number, number][] = [[150, 642, 104, 24], [184, 648, 138, 28], [222, 644, 92, 21], [300, 650, 118, 26], [334, 646, 84, 19], [404, 652, 128, 28], [258, 656, 70, 17], [100, 654, 84, 20], [448, 650, 78, 18], [40, 650, 96, 22]];
  mids.sort((a, b) => a[1] - b[1]).forEach(([x, y, h, w], i) => chimney(midS, defs, { x, y, h, w, seed: i + 3, rock: tone(THEME.rock, THEME.far, 0.12), detail: i % 2 === 0, lean: (i % 3 - 1) * 2, foot: false }));
  const midSnow = R.sheet(R.layer(0.46), { lift: 2.2, rough: 2.4, torn: 1.1, shade: 0.3, seed: 72 }, 1.6);
  snowField(midSnow, defs, 646, 760, rnd, 5);
  // bare poplars in the snow
  const popS = R.sheet(R.layer(0.5), { lift: 1.8, rough: 0.7, shade: 0.34, seed: 74 }, 2.2);
  [[352, 676, 64], [366, 680, 52], [70, 684, 58], [470, 690, 46]].forEach(([x, y, h]) => poplar(popS, defs, x, y, h, rnd));

  // near snowfield
  const nearSnow = R.sheet(R.layer(0.62), { lift: 2.6, rough: 2.6, torn: 1.2, shade: 0.32, seed: 76 }, 1.6);
  snowField(nearSnow, defs, 700, 1100, rnd, 8);
  // second row of chimneys standing in the near snow
  const rowS = R.sheet(R.layer(0.66), { lift: 3.2, rough: 1.7, torn: 0.9, shade: 0.38, seed: 77 }, 2);
  ([[176, 790, 196, 40, 1], [214, 784, 150, 32, -1], [366, 800, 210, 44, 1], [404, 792, 140, 30, 0]] as number[][]).forEach(([x, y, h, w, l], i) =>
    chimney(rowS, defs, { x, y, h, w, seed: 20 + i, lit: 'right', lean: l * 4, holes: i === 2 ? [[-6, -70, 12, 20], [10, -110, 8, 12]] : [] }));
  // footpath through the snow
  piece(nearSnow, defs, SNOW_MID, 0, 'M250 1000 Q262 880 286 820 Q300 784 300 760 L306 760 Q308 786 296 824 Q280 884 292 1000Z');
  for (let i = 0; i < 10; i++) { const t = i / 10, x = 272 + 26 * t, y = 960 - t * 190; piece(nearSnow, defs, SNOW_SH, 0, `M${f(x - 3 + (i % 2) * 6)} ${f(y)} q2 -3 4 0 q-2 2 -4 0Z`); }
  const popS2 = R.sheet(R.layer(0.7), { lift: 2, rough: 0.7, shade: 0.34, seed: 78 }, 2.2);
  [[300, 806, 96], [318, 812, 78], [128, 820, 84]].forEach(([x, y, h]) => poplar(popS2, defs, x, y, h, rnd));

  // the two big framing chimneys (focus plane)
  const bigL = R.layer(0.9);
  const big1 = R.sheet(bigL, { lift: 4.2, rough: 1.8, torn: 1.0, shade: 0.42, seed: 80 }, 2.2);
  chimney(big1, defs, { x: 40, y: 1000, h: 560, w: 128, lit: 'right', seed: 2, lean: 10, snow: 1.1,
    holes: [[20, -250, 14, 22], [44, -196, 12, 18], [36, -110, 24, 42], [12, -360, 9, 14]] });
  const big2 = R.sheet(bigL, { lift: 4.2, rough: 1.8, torn: 1.0, shade: 0.42, seed: 81 }, 2.2);
  chimney(big2, defs, { x: 512, y: 1010, h: 470, w: 118, lit: 'left', seed: 5, lean: -10, snow: 1.15, holes: [[-36, -250, 11, 16], [-30, -130, 20, 34]] });

  // foreground drift, out of focus, with dry stalks through the snow
  const fgL = R.layer(1.4);
  const fg = R.sheet(fgL, { lift: 5, rough: 2.4, torn: 1.4, shade: 0.4, blur: 1.4, seed: 90 }, 1.4);
  piece(fg, defs, SNOW, 2, smoothPath([[-60, 1000], [-40, 930], [40, 912], [120, 930], [170, 960], [190, 1010]]));
  piece(fg, defs, SNOW, 2, smoothPath([[380, 1010], [400, 950], [470, 928], [560, 936], [600, 1010]]));
  let d = '';
  for (let k = 0; k < 9; k++) { const bx = 20 + k * 16 + (k % 3) * 5, h = 40 + (k % 4) * 14; d += `M${bx} 940 L${f(bx + 2 + (k % 2) * 6)} ${940 - h} L${bx + 3} 940Z `; }
  for (let k = 0; k < 7; k++) { const bx = 430 + k * 15, h = 34 + (k % 3) * 16; d += `M${bx} 948 L${f(bx - 3 - (k % 2) * 5)} ${948 - h} L${bx + 3} 948Z `; }
  piece(fg, defs, tone(THEME.wood, THEME.accent2, 0.35), 1, d);

  // birds
  const birdL = R.layer(0.12);
  const birds = [[250, 300, 16, 0], [276, 318, 12, 1.6], [232, 326, 14, 3]].map(([x, y, v, ph]) => ({ p: piece(birdL, defs, darker(THEME.skyTop, 0.5), 0), x, y, v, ph }));
  vignette(svg, defs, 0.28);

  let lastK = -1;
  return {
    draw(t: number) {
      R.draw(t);
      const tq = stepT(t), k = Math.round(tq * 1000), show = k !== lastK; lastK = k;
      if (!show) return;
      bals.forEach((b, i) => {
        const tr = `translate(${f(b.x + Math.sin(tq * 0.6 + i) * 1.2)} ${f(b.y - b.v * tq)})`;
        b.g.setAttribute('transform', tr); b.flame.setAttribute('transform', tr);
        const burn = ((Math.floor(tq * 12) + i * 7) % 26) < 5;
        b.b.set(burn ? 0.7 + ((Math.floor(tq * 12)) % 2) * 0.25 : 0);
      });
      birds.forEach((b) => {
        const x = b.x + b.v * tq, y = b.y - tq * 3 + Math.sin(tq * 1.4 + b.ph) * 2, fl = Math.sin(tq * 6 + b.ph) * 3.4;
        b.p.d(`M${f(x - 7)} ${f(y + fl)} Q${f(x - 3)} ${f(y - 2.4)} ${f(x)} ${f(y + 1)} Q${f(x + 3)} ${f(y - 2.4)} ${f(x + 7)} ${f(y + fl)} Q${f(x + 3)} ${f(y - 0.8)} ${f(x)} ${f(y + 2.2)} Q${f(x - 3)} ${f(y - 0.8)} ${f(x - 7)} ${f(y + fl)}Z`);
      });
    },
  };
}
