// pillar: "Wind, rain and ice carved this soft volcanic rock." One big fairy chimney in a winter squall, its right
// half cut away like a paper cross-section to show the layers of soft volcanic ash (tuff) under a hard dark cap.
// Wind streaks sweep across, sleet slants down, and chips of tuff crumble off its sides and blow away.
import { el, f } from '../../../lib/ink.ts';
import { seeded } from '../../../lib/motion.ts';
import { THEME, DUR, tone, darker, lighter, smoothPath, stepT, oval, type P } from '../common.ts';
import { rig, piece, vignette } from '../_paper.ts';
import { skyBands, chimney, ridge, snowField, SNOW, SNOW_SH, SNOW_MID, CAP } from '../_winter.ts';
import type { Kit } from '../main.ts';

const HZ = 600;

export function build(svg: SVGSVGElement, { defs }: Kit) {
  const rnd = seeded(23);
  const R = rig(svg, defs, { from: [0, 18, 1.0], to: [6, -4, 1.08], dur: DUR });

  // a grey-lavender squall sky
  const skyL = R.layer(0.02);
  const skyAll = R.group(skyL, 1.3);
  skyBands(R, skyAll, HZ, [90, 180, 270, 360, 450, 530], '#8C88B2', '#EADFE2', 30, '#C7B3C9');

  // far snowy ridge and side chimneys
  const farS = R.sheet(R.layer(0.12), { lift: 1.6, rough: 2.2, torn: 0.7, shade: 0.26, seed: 40 }, 1.6);
  ridge(farS, defs, { rnd, top: [[-120, 610], [-20, 596], [80, 604], [180, 590], [300, 600], [420, 588], [520, 598], [660, 592]], yb: 760, ribs: 12, rock: tone(THEME.rock, THEME.far, 0.45), snow: 7 });
  const sideS = R.sheet(R.layer(0.35), { lift: 2.6, rough: 1.6, torn: 0.8, shade: 0.34, seed: 41 }, 1.8);
  chimney(sideS, defs, { x: 48, y: 790, h: 250, w: 58, seed: 4, rock: tone(THEME.rock, THEME.far, 0.25), lit: 'left', lean: 4 });
  chimney(sideS, defs, { x: 500, y: 800, h: 290, w: 62, seed: 7, rock: tone(THEME.rock, THEME.far, 0.25), lit: 'left', lean: -5 });
  chimney(sideS, defs, { x: 452, y: 804, h: 180, w: 40, seed: 9, rock: tone(THEME.rock, THEME.far, 0.25), lit: 'left' });
  const groundS = R.sheet(R.layer(0.4), { lift: 2.4, rough: 2.4, torn: 1.1, shade: 0.3, seed: 42 }, 1.5);
  snowField(groundS, defs, 790, 1100, rnd, 6);

  // ---------------------------------------------------------------- the big pillar, half cut away
  const X = 270, Y = 820, Hh = 560, Wb = 150;
  const pillarL = R.layer(0.85);
  const pS = R.sheet(pillarL, { lift: 4.4, rough: 1.6, torn: 1.0, shade: 0.42, seed: 50 }, 2.2);
  const prof = (u: number) => Wb * (0.22 + 0.78 * Math.pow(1 - u, 2.1)); // half-width at height fraction u
  const L: P[] = [], Rt: P[] = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10 * 0.97; L.push([X - prof(u) + Math.sin(i * 2.1) * 2.5, Y - Hh * u]); }
  for (let i = 10; i >= 0; i--) { const u = i / 10 * 0.97; Rt.push([X + prof(u) - Math.sin(i * 1.7) * 2.5, Y - Hh * u]); }
  const body = smoothPath([[X - Wb - 6, Y + 8], ...L, ...Rt, [X + Wb + 6, Y + 8]], true, 0.8);
  piece(pS, defs, THEME.rock, 1.8, body);
  const clipB = el('clipPath', { id: 'pl-body' }, defs); el('path', { d: body }, clipB);
  const inB = el('g', { 'clip-path': 'url(#pl-body)' }, pS);
  // outside of the left half: lit tuff with a soft rim and a few weathered hollows
  piece(inB, defs, lighter(THEME.rock, 0.16), 1, smoothPath([[X - Wb - 20, Y + 10], [X - Wb - 20, Y - Hh], [X - prof(0.9) + 8, Y - Hh * 0.9], [X - prof(0.6) + 16, Y - Hh * 0.6], [X - prof(0.3) + 24, Y - Hh * 0.3], [X - Wb + 40, Y + 10]]));
  [[0.28, 14, 8], [0.5, 9, 6], [0.72, 7, 5]].forEach(([u, rx, ry]) => piece(inB, defs, darker(THEME.rock, 0.25), 0.6, oval(X - prof(u) * 0.55, Y - Hh * u, rx, ry)));
  // the cut face: the right half shows the stacked layers of volcanic ash
  const cut = el('g', {}, inB);
  const layers = ['#F3DEC2', '#E8B396', '#D7976A', '#BEB0A8', '#F0D0AC', '#DE9F86', '#CBB8AE', '#EDC9A2', '#D9A27C', '#F4E0C6'];
  const clipCut = el('clipPath', { id: 'pl-cut' }, defs); el('rect', { x: X, y: Y - Hh - 40, width: Wb + 40, height: Hh + 80 }, clipCut);
  const cutG = el('g', { 'clip-path': 'url(#pl-cut)' }, cut);
  piece(cutG, defs, layers[0], 0, `M${X} ${Y - Hh - 40} L${X + Wb + 40} ${Y - Hh - 40} L${X + Wb + 40} ${Y + 40} L${X} ${Y + 40}Z`);
  let yy = Y + 10;
  layers.forEach((c, i) => {
    const th = Hh / layers.length * (0.75 + ((i * 7) % 5) * 0.12);
    const top = yy - th;
    piece(cutG, defs, c, 1.2, `M${X - 4} ${f(yy + 2)} L${X - 4} ${f(top + Math.sin(i) * 3)} Q${f(X + Wb * 0.5)} ${f(top - 6 + (i % 2) * 10)} ${X + Wb + 40} ${f(top + Math.cos(i) * 4)} L${X + Wb + 40} ${f(yy + 2)}Z`);
    // speckles of pumice in the ash
    for (let k = 0; k < 5; k++) piece(cutG, defs, darker(c, 0.18), 0, oval(X + 10 + rnd() * Wb, top + th * (0.25 + rnd() * 0.5), 1.4 + rnd() * 1.8, 1 + rnd() * 1.2));
    yy = top;
  });
  // the white torn edge where the pillar is cut open, down the middle
  piece(inB, defs, THEME.fringe, 0.8, `M${X - 3} ${Y + 20} L${X - 3} ${Y - Hh - 20} L${X + 3} ${Y - Hh - 20} L${X + 3} ${Y + 20}Z`);
  // hard cap, its cut face, and snow on top
  const cy = Y - Hh * 0.97, cw = Wb * 0.42;
  const capD = smoothPath([[X - cw * 1.05, cy + 6], [X - cw, cy - cw * 0.3], [X - cw * 0.4, cy - cw * 0.56], [X + cw * 0.4, cy - cw * 0.54], [X + cw, cy - cw * 0.28], [X + cw * 1.05, cy + 6], [X, cy + cw * 0.24]]);
  piece(pS, defs, CAP, 1.6, capD);
  const clipC = el('clipPath', { id: 'pl-cap' }, defs); el('path', { d: capD }, clipC);
  const capCut = el('g', { 'clip-path': 'url(#pl-cap)' }, pS);
  piece(capCut, defs, darker(CAP, 0.25), 0, `M${X} ${cy - 60} L${X + 90} ${cy - 60} L${X + 90} ${cy + 60} L${X} ${cy + 60}Z`);
  for (let k = 0; k < 7; k++) piece(capCut, defs, lighter(CAP, 0.18), 0, oval(X + 8 + rnd() * (cw - 14), cy - cw * 0.35 + rnd() * cw * 0.5, 2 + rnd() * 2, 1.4 + rnd()));
  piece(capCut, defs, THEME.fringe, 0, `M${X - 2.4} ${cy - 60} L${X + 2.4} ${cy - 60} L${X + 2.4} ${cy + 60} L${X - 2.4} ${cy + 60}Z`);
  const top = cy - cw * 0.52, sh = cw * 0.42;
  piece(pS, defs, SNOW, 1.6, smoothPath([[X - cw * 1.1, cy - cw * 0.14], [X - cw, top - sh * 0.4], [X - cw * 0.5, top - sh], [X, top - sh * 1.15], [X + cw * 0.5, top - sh * 0.95], [X + cw, top - sh * 0.35], [X + cw * 1.1, cy - cw * 0.1], [X + cw * 0.6, cy + cw * 0.06], [X + cw * 0.2, cy - cw * 0.08], [X - cw * 0.4, cy + cw * 0.1], [X - cw * 0.8, cy - cw * 0.04]]));
  piece(pS, defs, SNOW_SH, 0, smoothPath([[X + cw * 0.2, top - sh], [X + cw * 0.7, top - sh * 0.7], [X + cw * 1.08, cy - cw * 0.12], [X + cw * 0.5, cy - cw * 0.1], [X + cw * 0.4, top - sh * 0.3]]));
  // snow drift at its foot
  piece(pS, defs, SNOW, 1.4, smoothPath([[X - Wb - 90, Y + 200], [X - Wb - 80, Y + 10], [X - Wb - 40, Y - 14], [X - Wb + 10, Y - 26], [X - 40, Y - 12], [X + 40, Y - 20], [X + Wb, Y - 30], [X + Wb + 60, Y - 8], [X + Wb + 140, Y + 10], [X + Wb + 260, Y + 4], [X + Wb + 270, Y + 200]], true, 0.6));
  piece(pS, defs, SNOW_MID, 0, smoothPath([[X - 20, Y + 6], [X + 40, Y - 12], [X + Wb, Y - 20], [X + Wb + 70, Y + 4], [X + Wb + 40, Y + 20]]));

  // ---------------------------------------------------------------- weather (live, unfiltered)
  const wxL = R.layer(1.0);
  // wind: long pale paper streaks sliding across (baked, moved)
  const winds = [[300, 1.2], [470, 1.0], [560, 1.4], [210, 0.9], [390, 1.1], [690, 1.3]].map(([y, s], i) => {
    const g = R.sheet(wxL, { lift: 1.2, rough: 1.8, torn: 0.6, shade: 0.12, seed: 60 + i }, 1.6);
    const len = 220 * s;
    el('path', { d: `M0 0 Q${f(len * 0.5)} ${f(-7 * s)} ${f(len)} ${f(-2)} Q${f(len * 0.55)} ${f(2 * s)} 0 0Z M${f(len * 0.2)} ${f(10 * s)} Q${f(len * 0.55)} ${f(5 * s)} ${f(len * 0.8)} ${f(9 * s)} Q${f(len * 0.55)} ${f(11 * s)} ${f(len * 0.2)} ${f(10 * s)}Z`, fill: '#FFFDF8', opacity: 0.95 }, g);
    return { g, y, speed: 260 + i * 35, off: i * 173 };
  });
  // sleet: slanted dashes; ice: little flakes
  const sleetG = el('g', { opacity: 0.9 }, wxL);
  const sleet = Array.from({ length: 120 }, () => ({ x: rnd() * 700 - 120, y: rnd() * 1000, v: 520 + rnd() * 200, n: el('path', { fill: '#EEF3FB' }, sleetG) }));
  // chips of tuff crumbling off the sides
  const chipG = el('g', {}, wxL);
  const chips = Array.from({ length: 40 }, (_, i) => {
    const left = i % 3 === 0, u = 0.12 + rnd() * 0.7;
    return { x0: left ? X - prof(u) : X + prof(u), y0: Y - Hh * u, b: rnd() * 1.6, s: 3.4 + rnd() * 3.6, c: ['#C98A5E', '#D7976A', '#B9876A', '#E8B396'][i % 4], n: el('path', { fill: '#000' }, chipG), rot: rnd() * 6 };
  });
  chips.forEach((c) => c.n.setAttribute('fill', c.c));
  // foreground snow bank, out of focus, with dry stalks
  const fg = R.sheet(R.layer(1.4), { lift: 5, rough: 2.4, torn: 1.4, shade: 0.4, blur: 1.4, seed: 90 }, 1.4);
  piece(fg, defs, SNOW_SH, 2, smoothPath([[-80, 1010], [-60, 920], [40, 896], [150, 912], [230, 950], [250, 1010]]));
  piece(fg, defs, SNOW, 0, smoothPath([[-60, 990], [60, 930], [180, 940], [220, 990]]));
  piece(fg, defs, SNOW_MID, 2, smoothPath([[360, 1010], [390, 936], [480, 916], [580, 924], [620, 1010]]));
  let dd = '';
  for (let k = 0; k < 8; k++) { const bx = 30 + k * 17 + (k % 3) * 5, h = 44 + (k % 4) * 16; dd += `M${bx} 920 L${f(bx + 3 + (k % 2) * 7)} ${920 - h} L${bx + 3} 920Z `; }
  piece(fg, defs, tone(THEME.wood, THEME.accent2, 0.35), 1, dd);
  vignette(svg, defs, 0.3);

  let lastK = -1;
  return {
    draw(t: number) {
      R.draw(t);
      const tq = stepT(t), k = Math.round(tq * 1000), show = k !== lastK; lastK = k;
      if (!show) return;
      winds.forEach((w) => { const x = ((w.off + w.speed * tq) % 1000) - 340; w.g.setAttribute('transform', `translate(${f(x)} ${f(w.y + Math.sin(tq * 2 + w.off) * 4)})`); });
      sleet.forEach((s) => {
        const y = (s.y + s.v * tq) % 1040 - 40, x = s.x + (s.v * tq) * 0.35 % 700;
        s.n.setAttribute('d', `M${f(x)} ${f(y)} L${f(x + 7.6)} ${f(y + 22)} L${f(x + 9.4)} ${f(y + 21.2)} L${f(x + 1.6)} ${f(y - 0.6)}Z`);
      });
      chips.forEach((c) => {
        const per = 1.6, a = ((tq + c.b) % per);
        const x = c.x0 + a * 60 + a * a * 30, y = c.y0 + a * a * 140, r = c.s * (1 - a / per * 0.3), th = c.rot + a * 5;
        const p = (q: number) => `${f(x + Math.cos(th + q) * r)} ${f(y + Math.sin(th + q) * r)}`;
        c.n.setAttribute('d', `M${p(0)} L${p(2)} L${p(3.6)} L${p(5)}Z`);
        c.n.setAttribute('opacity', a < 0.05 ? '0' : f(1 - a / per));
      });
    },
  };
}
