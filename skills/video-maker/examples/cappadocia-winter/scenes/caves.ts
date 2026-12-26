// caves: "People dug homes into it. Some are hotels now." Blue hour in falling snow: two fairy chimneys carved into a
// cave home, arched windows and a door glowing warm, someone with a cup at the big window, smoke from a stovepipe,
// a far village of lit windows on the ridge. Dark scene: the page timeline marks it tone "dark".
import { el, f } from '../../../lib/ink.ts';
import { seeded, spring } from '../../../lib/motion.ts';
import { THEME, DUR, tone, darker, lighter, smoothPath, stepT, oval, type P } from '../common.ts';
import { rig, piece, vignette } from '../_paper.ts';
import { skyBands, chimney, ridge, snowfall, SNOW } from '../_winter.ts';
import type { Kit } from '../main.ts';

const HZ = 560;
const NIGHT = '#2C3160';
const GLOW = '#FFC46A';
const nightRock = tone(THEME.rock, '#4A4C80', 0.5);
const nightSnow = tone(SNOW, '#9AA7D4', 0.32);

export function build(svg: SVGSVGElement, { defs }: Kit) {
  const rnd = seeded(61);
  const R = rig(svg, defs, { from: [-4, 6, 1.0], to: [-16, -10, 1.09], dur: DUR });

  const skyL = R.layer(0.02);
  const skyAll = R.group(skyL, 1.3);
  skyBands(R, skyAll, HZ, [120, 220, 310, 390, 460, 520], '#232857', '#7A74A8', 70, '#3E3F74');

  // far ridge with a village of tiny lit windows
  const farL = R.layer(0.14);
  const farS = R.sheet(farL, { lift: 1.6, rough: 2.2, torn: 0.7, shade: 0.3, seed: 71 }, 1.6);
  ridge(farS, defs, { rnd, top: [[-120, 580], [-40, 560], [40, 548], [120, 566], [200, 552], [300, 540], [380, 556], [460, 544], [560, 556], [660, 548]], yb: 760, ribs: 10, rock: tone(nightRock, NIGHT, 0.35), snow: 7, lit: 'right' });
  [[30, 600], [52, 612], [90, 596], [130, 618], [330, 590], [356, 604], [400, 598], [470, 610], [500, 594], [258, 620]].forEach(([x, y]) => piece(farS, defs, GLOW, 0, `M${x - 2.2} ${y} L${x - 2.2} ${y - 3} Q${x} ${y - 5.4} ${x + 2.2} ${y - 3} L${x + 2.2} ${y}Z`));

  const snowFar = el('g', {}, R.layer(0.2));
  const fallFar = snowfall(snowFar, rnd, 60, { size: 1.2, speed: 22, drift: 5, c: '#DDE3F6', op: 0.7, y1: 820 });

  // the cave house: two chimneys with lit openings
  const X = 220, Y = 900;
  const houseL = R.layer(0.8);
  const hS = R.sheet(houseL, { lift: 4.4, rough: 1.7, torn: 1.0, shade: 0.5, seed: 80 }, 2.2);
  chimney(hS, defs, { x: 440, y: 900, h: 470, w: 130, rock: nightRock, lit: 'left', seed: 6, lean: -6, glow: GLOW, holes: [[-30, -300, 16, 24], [-4, -180, 22, 36]], foot: false });
  chimney(hS, defs, { x: X, y: Y, h: 640, w: 230, rock: lighter(nightRock, 0.06), lit: 'left', seed: 3, lean: 8, glow: GLOW,
    holes: [[-36, -330, 56, 78], [58, -340, 22, 34], [-86, -200, 24, 36], [60, -196, 30, 46], [0, -440, 16, 26], [-8, 0, 44, 86]], foot: false });
  // a ledge terrace under the big window, with snow, and steps up to the door
  piece(hS, defs, darker(nightRock, 0.2), 1.4, `M${X - 110} ${Y - 326} L${X + 30} ${Y - 326} L${X + 26} ${Y - 314} L${X - 106} ${Y - 314}Z`);
  piece(hS, defs, nightSnow, 1, smoothPath([[X - 114, Y - 324], [X - 90, Y - 333], [X - 40, Y - 334], [X + 10, Y - 333], [X + 34, Y - 325], [X - 40, Y - 322]]));
  // stovepipe on the shoulder of the big chimney
  piece(hS, defs, '#3A3A4A', 1.2, `M${X + 50} ${Y - 424} L${X + 84} ${Y - 424} L${X + 84} ${Y - 470} L${X + 74} ${Y - 470} L${X + 74} ${Y - 416} L${X + 50} ${Y - 416}Z`);
  piece(hS, defs, '#4A4A5C', 0.8, `M${X + 70} ${Y - 476} L${X + 88} ${Y - 476} L${X + 88} ${Y - 469} L${X + 70} ${Y - 469}Z`);
  piece(hS, defs, nightSnow, 0, `M${X + 69} ${Y - 476} Q${X + 79} ${Y - 482} ${X + 89} ${Y - 476}Z`);
  // the deep snow the house stands in
  const groundS = R.sheet(R.layer(0.86), { lift: 3, rough: 2.6, torn: 1.2, shade: 0.4, seed: 82 }, 1.6);
  piece(groundS, defs, nightSnow, 2, smoothPath([[-120, 1100], [-120, 900], [-20, 880], [80, 896], [190, 902], [300, 890], [420, 880], [520, 890], [680, 880], [680, 1100]]));
  // window light falling on the snow

  // glow halos (screen-ish, unfiltered) and the person at the window
  const rg = el('radialGradient', { id: 'cv-glow' }, defs);
  el('stop', { offset: 0, 'stop-color': GLOW, 'stop-opacity': 0.55 }, rg);
  el('stop', { offset: 1, 'stop-color': GLOW, 'stop-opacity': 0 }, rg);
  const glowG = el('g', {}, houseL);
  const halos = ([[X - 36, Y - 366, 72], [X + 58, Y - 360, 30], [X - 86, Y - 220, 30], [X + 60, Y - 222, 36], [X - 8, Y - 46, 62], [440 - 4, 900 - 200, 34], [440 - 30, 900 - 312, 24]] as number[][])
    .map(([x, y, r]) => el('ellipse', { cx: x, cy: y, rx: r, ry: r * 1.1, fill: 'url(#cv-glow)' }, glowG));
  const wx = X - 36, wy = Y - 330; // big window: bottom centre
  const person = R.obj(houseL, { lift: 0.8, rough: 0.4, shade: 0.4, tex: false, rim: false, seed: 85 });
  const clipW = el('clipPath', { id: 'cv-win' }, defs);
  el('path', { d: `M${wx - 28} ${wy} L${wx - 28} ${wy - 50} A28 28 0 0 1 ${wx + 28} ${wy - 50} L${wx + 28} ${wy}Z` }, clipW);
  const pw = el('g', { 'clip-path': 'url(#cv-win)' }, person);
  const torso = piece(pw, defs, '#7B3F3A', 0, `M${wx - 20} ${wy + 2} Q${wx - 18} ${wy - 34} ${wx - 2} ${wy - 36} Q${wx + 14} ${wy - 34} ${wx + 16} ${wy + 2}Z`);
  const headG = el('g', {}, pw);
  const head = piece(headG, defs, '#A5704F', 0, oval(wx - 2, wy - 46, 8.5, 9.5));
  const hair = piece(headG, defs, '#3A2420', 0, `M${wx - 11} ${wy - 44} Q${wx - 12} ${wy - 58} ${wx - 1} ${wy - 57} Q${wx + 9} ${wy - 57} ${wx + 8} ${wy - 48} Q${wx + 2} ${wy - 52} ${wx - 6} ${wy - 50} Q${wx - 8} ${wy - 44} ${wx - 11} ${wy - 38}Z`);
  const armG = el('g', {}, pw);
  piece(armG, defs, '#8F4A43', 0, `M${wx + 6} ${wy - 26} Q${wx + 14} ${wy - 22} ${wx + 12} ${wy - 14} L${wx + 4} ${wy - 16}Z`);
  piece(armG, defs, '#F3EEE6', 0, `M${wx + 8} ${wy - 26} L${wx + 17} ${wy - 26} L${wx + 16} ${wy - 15} L${wx + 9} ${wy - 15}Z`);
  void torso; void head; void hair;
  const steamG = el('g', { opacity: 0.6 }, houseL);
  const steam = [0, 1].map(() => el('path', { fill: 'none', stroke: '#FFF4E0', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, steamG));
  const tilt = spring(14, 3.2), sip = spring(18, 4);

  // smoke from the stovepipe
  const smokeG = el('g', {}, houseL);
  const puffs = Array.from({ length: 7 }, (_, i) => ({ b: i * 0.55, n: el('path', { fill: '#C8CCE2' }, smokeG) }));

  // near snowfall and a blurred snowy branch in front
  const fgL = R.layer(1.35);
  const fg = R.sheet(fgL, { lift: 5, rough: 2, torn: 1.2, shade: 0.45, blur: 1.4, seed: 95 }, 1.4);
  piece(fg, defs, nightSnow, 2, smoothPath([[-80, 1010], [-60, 930], [40, 912], [130, 930], [170, 1010]]));
  const snowNear = el('g', {}, fgL);
  const fallNear = snowfall(snowNear, rnd, 34, { size: 3.4, speed: 60, drift: 10, op: 0.95 });
  const snowMid = el('g', {}, houseL);
  const fallMid = snowfall(snowMid, rnd, 50, { size: 2, speed: 38, drift: 7, op: 0.85 });
  vignette(svg, defs, 0.42);

  let lastK = -1;
  return {
    draw(t: number, dt: number) {
      R.draw(t);
      const tq = stepT(t), k = Math.round(tq * 1000), show = k !== lastK; lastK = k;
      tilt.step(tq > 1.2 ? -6 : 0, dt);           // glances out at the snow
      sip.step(tq > 2.6 && tq < 3.6 ? 1 : 0, dt);  // and lifts the cup
      if (!show) return;
      fallFar(tq); fallMid(tq); fallNear(tq);
      halos.forEach((h, i) => h.setAttribute('opacity', f(0.85 + 0.15 * Math.sin(tq * 9 + i * 2.1) * Math.sin(tq * 5.3 + i))));
      headG.setAttribute('transform', `rotate(${f(tilt.x)} ${wx - 2} ${wy - 38})`);
      armG.setAttribute('transform', `translate(${f(-sip.x * 5)} ${f(-sip.x * 9)})`);
      steam.forEach((s, i) => {
        const x0 = wx + 12 - sip.x * 5 + i * 3, y0 = wy - 28 - sip.x * 9, w = Math.sin(tq * 3 + i * 2) * 2.4;
        s.setAttribute('d', `M${f(x0)} ${f(y0)} Q${f(x0 + w)} ${f(y0 - 6)} ${f(x0 - w * 0.5)} ${f(y0 - 12)}`);
      });
      puffs.forEach((p) => {
        const a = (tq + p.b) % 3.85, r = 5 + a * 7, x = X + 79 + a * 10 + Math.sin(a * 2) * 4, y = Y - 482 - a * 34;
        p.n.setAttribute('d', oval(x, y, r, r * 0.8));
        p.n.setAttribute('opacity', f(Math.max(0, 0.5 * (1 - a / 3.85)) * Math.min(1, a * 4)));
      });
    },
  };
}
