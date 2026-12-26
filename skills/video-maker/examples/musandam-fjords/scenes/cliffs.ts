// cliffs — the cover. A Musandam khor in morning light: bare limestone walls plunge straight into turquoise water on
// both sides, lower ridges step back toward a sun sitting in a notch of the far ridge, and a tourist dhow slides across
// the glint. The upper middle (y 150–400) stays calm stepped sky for the hook words.
import { W, H, THEME as T, tone, smoothPath, oval, camera, parallax, DUR, f, type P } from '../common.ts';
import { g, fill, ringSky, rays, cloud, reflection, glint, gull, breeze, spring, seeded, type Kit } from '../_poster.ts';
import { cliff, dhow } from '../_khor.ts';

const HZ = 540, SUN: P = [292, 486];

export function build(svg: SVGSVGElement, kit: Kit) {
  const rnd = seeded(71), defs = kit.defs, root = g(svg);
  const L = (depth: number) => ({ g: g(root), depth });
  const sky = L(0), far = L(0.1), sea = L(0.22), mid = L(0.28), near = L(0.5), boatL = L(0.42);

  // ---------------------------------------------------------------- sky
  ringSky(sky.g, SUN[0], SUN[1], [
    [0, tone(T.sea, T.paper, 0.48)], [760, tone(T.sea, T.paper, 0.62)], [600, tone(T.sea, T.paper, 0.78)], [470, tone(T.paper, T.sun, 0.12)],
    [350, tone(T.paper, T.sun, 0.32)], [240, tone(T.sun, T.paper, 0.38)], [150, tone(T.sun, T.warm, 0.12)], [90, tone(T.sun, T.paper, 0.2)],
  ]);
  const ray = rays(sky.g, SUN[0], SUN[1], 24, 1000, T.paper, 0.13, 0.4);
  fill(sky.g, tone(T.paper, T.sun, 0.4), oval(SUN[0], SUN[1], 34, 34));
  const clouds = ([[120, 132, 150, 16, 3.5], [430, 218, 120, 14, 4.6]] as const).map(([x, y, w, h, v]) => ({ n: cloud(sky.g, rnd, w, h, tone(T.paper, T.sun, 0.08), tone(T.sea, T.paper, 0.6)), x, y, v }));
  const gulls = [[360, 330, 1.2, 0, 10], [392, 312, 0.95, 0.4, 9], [150, 420, 0.9, 0.7, -7]].map(([x, y, s, ph, v]) => ({ x, y, ph, v, d: gull(sky.g, tone(T.ink, T.deep, 0.3), s) }));

  // ---------------------------------------------------------------- far ridges: hazy sawtooth with a notch for the sun
  const haze1 = tone(tone(T.warm, T.sea, 0.45), T.paper, 0.5), haze2 = tone(tone(T.warm, T.deep, 0.4), T.paper, 0.36);
  fill(far.g, haze1, smoothPath([[90, HZ + 4], [120, 482], [150, 470], [182, 478], [214, 456], [246, 474], [268, 492], [292, 506], [316, 490], [338, 468], [368, 452], [398, 470], [430, 460], [470, HZ + 4]], false, 0.6) + 'Z');
  fill(far.g, haze2, smoothPath([[60, HZ + 4], [92, 506], [132, 498], [176, 512], [214, 500], [252, 518], [280, HZ + 4]], false, 0.6) + 'Z');
  fill(far.g, haze2, smoothPath([[318, HZ + 4], [352, 512], [390, 498], [430, 506], [470, 492], [500, HZ + 4]], false, 0.6) + 'Z');

  // ---------------------------------------------------------------- sea
  const bands = [[HZ, tone(T.sea, T.sun, 0.36), 0], [560, tone(T.sea, T.paper, 0.18), 1.2], [600, tone(T.sea, T.paper, 0.04), 1.8], [672, T.sea, 2.4], [770, tone(T.sea, T.deep, 0.3), 3], [870, tone(T.sea, T.deep, 0.55), 3.4]] as const;
  const seaB = bands.map(([y, c, a]) => ({ n: fill(sea.g, c), y, a }));
  const glintD = glint(sea.g, SUN[0], HZ, 760, tone(T.sun, T.paper, 0.3), T.paper, 22);
  const dashes = Array.from({ length: 30 }, () => ({ x: rnd(-40, 580), y: rnd(600, 940), l: rnd(10, 28), v: rnd(2, 5) }));
  const dashA = fill(sea.g, tone(T.sea, T.paper, 0.35)), dashB = fill(sea.g, tone(T.sea, T.deep, 0.5));

  // ---------------------------------------------------------------- mid walls (sun between them: rims face the middle)
  const midC = { lit: tone(T.warm, T.paper, 0.3), mid: tone(T.warm, T.sea, 0.25), shade: tone(tone(T.deep, T.warm, 0.35), T.paper, 0.22), streak: tone(T.deep, T.ink, 0.1) };
  cliff(mid.g, defs, 'cl-m1', { ...midC, pts: [[-20, 552], [-20, 330], [20, 318], [52, 336], [80, 322], [112, 350], [140, 380], [166, 420], [188, 470], [202, 520], [210, 552]], base: 550, sunSide: -1, rim: 9, strata: 16, tilt: 4, streaks: 8, seed: 3 });
  cliff(mid.g, defs, 'cl-m2', { ...midC, pts: [[360, 560], [368, 506], [384, 454], [404, 412], [430, 380], [458, 360], [490, 372], [520, 352], [560, 362], [560, 560]], base: 558, sunSide: 1, rim: 9, strata: 15, tilt: -3, streaks: 8, seed: 4 });

  // ---------------------------------------------------------------- near walls and their reflections
  const nearC = { lit: tone(T.warm, T.sun, 0.22), mid: tone(T.warm, T.ink, 0.28), shade: tone(tone(T.warm, T.ink, 0.62), T.deep, 0.3), streak: tone(T.ink, '#000000', 0.15) };
  const LK: P[] = [[-90, 612], [-90, 70], [-60, 60], [-36, 76], [-14, 52], [10, 72], [30, 64], [52, 98], [70, 92], [86, 146], [100, 196], [112, 252], [122, 318], [132, 392], [142, 460], [152, 528], [158, 580], [154, 600], [160, 612]];
  const RK: P[] = [[630, 650], [630, 120], [606, 132], [584, 116], [560, 140], [540, 130], [518, 164], [500, 176], [478, 222], [462, 280], [450, 350], [440, 420], [430, 490], [424, 556], [420, 612], [426, 632], [420, 650]];
  const reflL = reflection(near.g, smoothPath(LK), 612, tone(T.sea, T.ink, 0.5), tone(T.sea, T.sun, 0.18), 110, 0.3);
  const reflR = reflection(near.g, smoothPath(RK), 650, tone(T.sea, T.ink, 0.5), tone(T.sea, T.sun, 0.18), 120, 0.26);
  cliff(near.g, defs, 'cl-lk', { ...nearC, pts: LK, base: 608, sunSide: -1, rim: 26, strata: 20, tilt: 6, streaks: 30, seed: 7 });
  cliff(near.g, defs, 'cl-rk', { ...nearC, pts: RK, base: 646, sunSide: 1, rim: 28, strata: 20, tilt: -5, streaks: 34, seed: 8 });

  // ---------------------------------------------------------------- the dhow
  const boat = dhow(boatL.g, { seed: 5, pax: 6 });
  const heave = spring(14, 3), roll = spring(10, 2.4);

  const cam = camera(svg, [0, 0, W, H], [14, 22, W - 28, H - 50], DUR);

  return {
    draw(t: number, dt: number) {
      const u = cam(t), wind = breeze(t);
      [sky, far, sea, mid, near, boatL].forEach((l) => parallax(l.g, l.depth, u, -16, -3));
      ray(t, 1.5);
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      gulls.forEach((b) => b.d(b.x + b.v * t, b.y + Math.sin(t * 0.8 + b.ph * 5) * 2.5, t / 0.6 + b.ph));
      seaB.forEach((b, i) => { const pts: string[] = [];
        for (let x = -80; x <= W + 80; x += 30) pts.push(`${f(x)} ${f(b.y + Math.sin(x * 0.03 + t * 0.9 + i) * b.a)}`);
        b.n.setAttribute('d', `M${pts.join(' L')} L${W + 80} ${H + 80} L-80 ${H + 80}Z`); });
      glintD(t);
      const A: string[] = [], B: string[] = [];
      dashes.forEach((d, i) => { const x = ((d.x + d.v * t + 60) % 660) - 60, k = (d.y - 600) / 340, l = d.l * (0.6 + k), h = 1 + k * 1.6;
        (i % 3 ? A : B).push(`M${f(x)} ${f(d.y)} h${f(l)} a${f(h / 2)} ${f(h / 2)} 0 0 1 0 ${f(h)} h${f(-l)}Z`); });
      dashA.setAttribute('d', A.join(' ')); dashB.setAttribute('d', B.join(' '));
      reflL(t, -90, 160); reflR(t, 410, 630);
      { const bx = 226 + 14 * t, sw = (x: number) => Math.sin(x * 0.04 + t * 1.7) * 2 + Math.sin(x * 0.02 - t) * 1;
        const y = heave.step((sw(bx - 40) + sw(bx + 40)) / 2, dt), r = roll.step((sw(bx + 40) - sw(bx - 40)) * 0.8, dt);
        boat.draw(t, dt, bx, 690 + y, 0.9, 1, -r, wind); }
    },
  };
}
