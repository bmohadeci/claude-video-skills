// sunrise: the closing wide. The sun clears the far mesas over a snow-white valley of fairy chimneys while a sky full
// of balloons drifts up in the warm light. Ends on the closing question.
import { el, f } from '../../../lib/ink.ts';
import { seeded } from '../../../lib/motion.ts';
import { THEME, DUR, tone, smoothPath, stepT, type P } from '../common.ts';
import { rig, piece, vignette } from '../_paper.ts';
import { sun } from '../_props.ts';
import { skyBands, chimney, ridge, snowField, poplar, balloon, SNOW, SNOW_SH } from '../_winter.ts';
import type { Kit } from '../main.ts';

const HZ = 590;

export function build(svg: SVGSVGElement, { defs }: Kit) {
  const rnd = seeded(91);
  const R = rig(svg, defs, { from: [10, 4, 1.06], to: [-6, 0, 1.0], dur: DUR }); // a gentle pull back

  const skyL = R.layer(0.02);
  const skyAll = R.group(skyL, 1.3);
  skyBands(R, skyAll, HZ, [110, 210, 300, 380, 450, 510, 556], '#B19BD0', '#FFE7B4', 130, '#F7B59C');
  // the rising sun is its own baked sheet so it can climb
  const sunL = R.layer(0.04);
  const sunG = R.sheet(sunL, { lift: 1.6, rough: 1.2, shade: 0.2, seed: 140 }, 1.6);
  sun(sunG, defs, 0, 0, 40, '#FFE7B4');

  // far mesas in front of the sun
  const farS = R.sheet(R.layer(0.08), { lift: 1.4, rough: 2.2, torn: 0.7, shade: 0.26, seed: 141 }, 1.6);
  const mesa = (pts: P[], c: string) => {
    el('path', { d: smoothPath(pts, false) + ` L${pts[pts.length - 1][0]} ${HZ + 60} L${pts[0][0]} ${HZ + 60}Z`, fill: c }, farS);
    el('path', { d: smoothPath(pts.map(([x, y]): P => [x, y - 1]), false) + ' L' + pts.slice().reverse().map(([x, y], i) => `${f(x)} ${f(y + 3 + (i % 2) * 2)}`).join(' L') + 'Z', fill: tone(SNOW, THEME.far, 0.2) }, farS);
  };
  mesa([[-120, 600], [-30, 586], [60, 590], [140, 600], [200, 604], [260, 596], [320, 600], [400, 588], [480, 592], [560, 584], [660, 592]], tone(THEME.far, '#FFE7B4', 0.25));

  // balloons all over the sky
  const balL = R.layer(0.12);
  const flG = el('g', {}, balL);
  const palette = [[THEME.accent, THEME.accent2], ['#2F6DB0', '#F5EFE4'], [THEME.accent2, '#F5EFE4'], ['#3E9C8C', '#F5EFE4'], ['#7A4FA0', THEME.accent2], [THEME.accent, '#F5EFE4'], ['#2F6DB0', THEME.accent2]];
  const spots = [[90, 470, 16], [170, 520, 10], [230, 432, 12], [330, 488, 9], [420, 452, 14], [480, 530, 8], [60, 360, 9], [360, 380, 8], [140, 300, 7], [500, 350, 10], [280, 548, 6], [24, 540, 7], [400, 560, 6]];
  const bals = spots.map(([x, y, r], i) => {
    const g = R.sheet(balL, { lift: 1.2, rough: 0.6, shade: 0.3, seed: 150 + i }, 3);
    const fl = el('g', {}, flG);
    const b = balloon(g, fl, defs, { r, cols: palette[i % palette.length], gores: 6 });
    return { g, fl, b, x, y, v: 4 + (r / 16) * 6 };
  });

  // the valley
  const r1 = R.sheet(R.layer(0.18), { lift: 2, rough: 2, torn: 0.9, shade: 0.3, seed: 160 }, 1.6);
  ridge(r1, defs, { rnd, top: [[-120, 640], [-30, 626], [60, 632], [150, 620], [250, 630], [350, 618], [450, 628], [560, 616], [660, 626]], yb: 800, ribs: 13, rock: tone(THEME.rock, THEME.far, 0.3), snow: 8 });
  const cs = R.sheet(R.layer(0.32), { lift: 2.6, rough: 1.6, torn: 0.8, shade: 0.34, seed: 161 }, 1.8);
  const mids = [[40, 742, 100, 24], [80, 750, 70, 17], [150, 746, 120, 26], [186, 752, 84, 19], [268, 756, 64, 15], [330, 748, 108, 24], [372, 754, 72, 17], [440, 744, 124, 27], [490, 752, 80, 18], [540, 746, 94, 22]];
  mids.forEach(([x, y, h, w], i) => chimney(cs, defs, { x, y, h, w, seed: 50 + i, lit: 'left', rock: tone(THEME.rock, '#FFD9A8', 0.08), lean: (i % 3 - 1) * 2.5, foot: false }));
  const gs = R.sheet(R.layer(0.42), { lift: 2.6, rough: 2.6, torn: 1.2, shade: 0.32, seed: 162 }, 1.6);
  snowField(gs, defs, 748, 1100, rnd, 6);
  [[120, 772, 58], [134, 776, 46], [300, 778, 52], [420, 774, 50]].forEach(([x, y, h]) => poplar(gs, defs, x, y, h, rnd));
  // long blue morning shadows across the snow
  const sh = el('g', { opacity: 0.35 }, gs);
  [[60, 790], [180, 800], [350, 796], [470, 792]].forEach(([x, y]) => el('path', { d: `M${x} ${y} q70 6 150 30 q-80 -10 -150 -22Z`, fill: SNOW_SH }, sh));
  const row = R.sheet(R.layer(0.5), { lift: 3, rough: 1.7, torn: 0.9, shade: 0.38, seed: 166 }, 2);
  ([[180, 880, 120, 30], [214, 884, 84, 20], [350, 890, 140, 32], [390, 884, 92, 22]] as number[][]).forEach(([x, y, h, w], i) => chimney(row, defs, { x, y, h, w, seed: 80 + i, lit: 'left', lean: (i % 2 ? -3 : 3) }));
  // near chimneys framing the bottom corners
  const near = R.sheet(R.layer(0.7), { lift: 4, rough: 1.8, torn: 1, shade: 0.42, seed: 163 }, 2);
  chimney(near, defs, { x: 30, y: 1000, h: 300, w: 92, seed: 70, lit: 'left', lean: 6, holes: [[22, -150, 12, 18], [40, -96, 16, 28]] });
  chimney(near, defs, { x: 520, y: 1010, h: 260, w: 84, seed: 71, lit: 'left', lean: -6 });
  const fg = R.sheet(R.layer(1.3), { lift: 5, rough: 2.4, torn: 1.4, shade: 0.4, blur: 1.4, seed: 164 }, 1.4);
  piece(fg, defs, SNOW, 2, smoothPath([[100, 1010], [140, 950], [260, 930], [380, 944], [430, 1010]]));
  vignette(svg, defs, 0.26);

  let lastK = -1;
  return {
    draw(t: number) {
      R.draw(t);
      const tq = stepT(t), k = Math.round(tq * 1000), show = k !== lastK; lastK = k;
      // the sun climbs smoothly (raw t), it is the light source
      sunG.setAttribute('transform', `translate(380 ${f(620 - 34 * (t / DUR))})`);
      if (!show) return;
      bals.forEach((b, i) => {
        const tr = `translate(${f(b.x + Math.sin(tq * 0.6 + i) * 1.4)} ${f(b.y - b.v * tq)})`;
        b.g.setAttribute('transform', tr); b.fl.setAttribute('transform', tr);
        b.b.set(((Math.floor(tq * 12) + i * 5) % 22) < 4 ? 0.8 : 0);
      });
    },
  };
}
