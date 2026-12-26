// rise: "Balloons rise when winds allow." Dawn over white ridges: a big balloon lifts past the camera on bursts of
// its burner, a second one climbs behind it and more float far off over the snowy chimney valley.
import { el, f } from '../../../lib/ink.ts';
import { seeded } from '../../../lib/motion.ts';
import { THEME, DUR, tone, smoothPath, stepT, smooth, type P } from '../common.ts';
import { rig, piece, vignette } from '../_paper.ts';
import { sun } from '../_props.ts';
import { skyBands, chimney, ridge, snowField, poplar, balloon, SNOW } from '../_winter.ts';
import type { Kit } from '../main.ts';

const HZ = 640;

export function build(svg: SVGSVGElement, { defs }: Kit) {
  const rnd = seeded(47);
  const R = rig(svg, defs, { from: [4, 16, 1.0], to: [-4, -14, 1.05], dur: DUR });

  const skyL = R.layer(0.02);
  const skyAll = R.group(skyL, 1.3);
  skyBands(R, skyAll, HZ, [100, 200, 290, 380, 460, 530, 590], '#A495CF', '#FFE2B8', 90, '#F3AFA2');
  sun(R.obj(skyAll, { lift: 1.6, rough: 1.2, shade: 0.22, seed: 95 }), defs, 140, 640, 34, '#FFE2B8');

  // far balloons (small, slow)
  const farB = R.layer(0.1);
  const farFl = el('g', {}, farB);
  const fars = ([[70, 520, 9], [250, 560, 7], [300, 470, 8], [470, 540, 10], [520, 430, 6], [200, 410, 6]] as number[][]).map(([x, y, r], i) => {
    const g = R.sheet(farB, { lift: 1, rough: 0.6, shade: 0.28, seed: 100 + i }, 3);
    const cols = [[THEME.accent2, '#FFF4E4'], ['#4C7FB8', '#FFF4E4'], [THEME.accent, THEME.accent2], ['#3E9C8C', '#FFF4E4'], ['#7A4FA0', THEME.accent2], [THEME.accent, '#FFF4E4']][i];
    const fl = el('g', {}, farFl);
    const b = balloon(g, fl, defs, { r, cols, gores: 6 });
    return { g, fl, b, x, y, v: 5 + (i % 3) * 2 };
  });

  // snowy ridges and chimneys below
  const r1 = R.sheet(R.layer(0.16), { lift: 1.6, rough: 2.2, torn: 0.7, shade: 0.28, seed: 110 }, 1.6);
  ridge(r1, defs, { rnd, top: [[-120, 660], [-20, 642], [80, 650], [180, 636], [280, 648], [380, 630], [480, 642], [660, 632]], yb: 800, ribs: 12, rock: tone(THEME.rock, THEME.far, 0.4), snow: 7 });
  const r2 = R.sheet(R.layer(0.3), { lift: 2.4, rough: 2, torn: 0.9, shade: 0.32, seed: 111 }, 1.8);
  ridge(r2, defs, { rnd, top: [[-120, 720], [-40, 704], [60, 696], [150, 712], [240, 700], [330, 690], [420, 706], [520, 694], [660, 708]], yb: 880, ribs: 10, rock: tone(THEME.rock, THEME.far, 0.18), snow: 9 });
  const cs = R.sheet(R.layer(0.45), { lift: 2.8, rough: 1.6, torn: 0.8, shade: 0.36, seed: 112 }, 2);
  ([[60, 820, 110, 26], [100, 826, 80, 20], [250, 830, 96, 22], [420, 824, 130, 30], [462, 830, 84, 20], [330, 836, 70, 17]] as number[][])
    .forEach(([x, y, h, w], i) => chimney(cs, defs, { x, y, h, w, seed: 30 + i, lit: 'right', rock: tone(THEME.rock, THEME.far, 0.06), lean: (i % 3 - 1) * 3, foot: false }));
  const gs = R.sheet(R.layer(0.55), { lift: 2.6, rough: 2.6, torn: 1.2, shade: 0.32, seed: 113 }, 1.6);
  snowField(gs, defs, 826, 1100, rnd, 7);
  [[180, 850, 60], [196, 856, 48], [370, 852, 56]].forEach(([x, y, h]) => poplar(gs, defs, x, y, h, rnd));

  const near = R.sheet(R.layer(0.72), { lift: 4, rough: 1.8, torn: 1, shade: 0.42, seed: 114 }, 2);
  chimney(near, defs, { x: 40, y: 1010, h: 230, w: 86, seed: 77, lit: 'right', lean: 5, holes: [[20, -110, 14, 24]] });
  chimney(near, defs, { x: 100, y: 1020, h: 150, w: 56, seed: 78, lit: 'right' });
  chimney(near, defs, { x: 500, y: 1020, h: 190, w: 74, seed: 79, lit: 'right', lean: -4 });
  const fgd = R.sheet(R.layer(1.3), { lift: 5, rough: 2.4, torn: 1.4, shade: 0.4, blur: 1.3, seed: 115 }, 1.4);
  piece(fgd, defs, SNOW, 2, smoothPath([[120, 1010], [170, 950], [280, 930], [400, 946], [450, 1010]]));

  // the mid balloon and the big one (focus plane)
  const balL = R.layer(0.9);
  const flL = el('g', {}, balL);
  const midG = R.sheet(balL, { lift: 3, rough: 0.8, shade: 0.4, seed: 120 }, 2.6);
  const midFl = el('g', {}, flL);
  const mid = balloon(midG, midFl, defs, { r: 40, cols: ['#2F6DB0', '#F5EFE4', '#F6B83A'], gores: 9, people: 2 });
  const bigG = R.sheet(balL, { lift: 4.6, rough: 0.9, shade: 0.45, seed: 121 }, 2.4);
  const bigFl = el('g', {}, flL);
  const big = balloon(bigG, bigFl, defs, { r: 92, cols: [THEME.accent, THEME.accent2, '#F5EFE4', THEME.accent2], gores: 12, band: '#2F6DB0', people: 3 });
  vignette(svg, defs, 0.26);

  let lastK = -1;
  return {
    draw(t: number) {
      R.draw(t);
      const tq = stepT(t), k = Math.round(tq * 1000), show = k !== lastK; lastK = k;
      if (!show) return;
      fars.forEach((b, i) => {
        const tr = `translate(${f(b.x + Math.sin(tq * 0.7 + i) * 1.4)} ${f(b.y - b.v * tq)})`;
        b.g.setAttribute('transform', tr); b.fl.setAttribute('transform', tr);
        b.b.set(((Math.floor(tq * 12) + i * 5) % 20) < 4 ? 0.8 : 0);
      });
      // big balloon: rises in surges after each burn, sways a touch
      const lift = 70 * smooth(0, 1, tq / DUR) + 8 * Math.sin(tq * 1.1);
      const bt = `translate(${f(386 + Math.sin(tq * 0.8) * 3)} ${f(548 - lift)}) rotate(${f(Math.sin(tq * 1.3) * 1.2)})`;
      bigG.setAttribute('transform', bt); bigFl.setAttribute('transform', bt);
      const burn = tq < 0.9 || (tq > 1.6 && tq < 2.2);
      big.set(burn ? 0.75 + (Math.floor(tq * 12) % 2) * 0.25 : 0.05);
      const mt = `translate(${f(140 + Math.sin(tq * 0.9 + 1) * 2)} ${f(420 - 34 * tq / DUR)})`;
      midG.setAttribute('transform', mt); midFl.setAttribute('transform', mt);
      mid.set(tq > 0.5 && tq < 1.4 ? 0.7 + (Math.floor(tq * 12) % 2) * 0.25 : 0);
    },
  };
}
