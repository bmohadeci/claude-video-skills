// golden — the close. Golden hour at the mouth of the khor: a big low sun in a sunburst sky between two dark walls
// rimmed in orange, a long glint down the water, and the dhow heading home across it as a silhouette. The camera
// eases back for the last line.
import { W, H, THEME as T, tone, smoothPath, oval, camera, parallax, DUR, f, type P } from '../common.ts';
import { g, fill, ringSky, rays, cloud, reflection, glint, gull, breeze, spring, seeded, type Kit } from '../_poster.ts';
import { cliff, dhow } from '../_khor.ts';

const HZ = 520, SUN: P = [268, 478];

export function build(svg: SVGSVGElement, kit: Kit) {
  const rnd = seeded(88), defs = kit.defs, root = g(svg);
  const L = (depth: number) => ({ g: g(root), depth });
  const sky = L(0), far = L(0.08), sea = L(0.2), mid = L(0.3), near = L(0.55), boatL = L(0.4);

  ringSky(sky.g, SUN[0], SUN[1], [
    [0, tone(T.deep, T.warm, 0.35)], [820, tone(T.warm, T.deep, 0.42)], [660, tone(T.warm, T.hot, 0.35)], [520, tone(T.warm, T.hot, 0.12)],
    [390, T.warm], [280, tone(T.warm, T.sun, 0.35)], [190, tone(T.sun, T.warm, 0.2)], [120, T.sun], [74, tone(T.sun, T.paper, 0.3)],
  ]);
  const ray = rays(sky.g, SUN[0], SUN[1], 22, 1000, T.sun, 0.12, 0.42);
  fill(sky.g, tone(T.sun, T.paper, 0.55), oval(SUN[0], SUN[1], 54, 54));
  { const cuts: string[] = []; [[470, 2], [480, 3], [490, 4], [500, 5]].forEach(([y, h]) => cuts.push(`M${SUN[0] - 60} ${y} h120 v${h} h-120Z`));
    fill(sky.g, tone(T.sun, T.warm, 0.25), cuts.join(' ')); }
  const clouds = ([[120, 300, 170, 16, 3.5], [420, 236, 130, 14, 4.5], [300, 150, 100, 11, 2.5]] as const).map(([x, y, w, h, v]) => ({ n: cloud(sky.g, rnd, w, h, tone(T.sun, T.paper, 0.3), tone(T.hot, T.warm, 0.4)), x, y, v }));
  const gulls = [[380, 380, 1.2, 0, 9], [410, 362, 0.9, 0.4, 8], [130, 420, 1, 0.7, 7]].map(([x, y, s, ph, v]) => ({ x, y, ph, v, d: gull(sky.g, tone(T.ink, T.hot, 0.25), s) }));

  // far ridge across the mouth, low against the sun
  fill(far.g, tone(T.hot, T.warm, 0.45), smoothPath([[100, HZ + 4], [140, 498], [190, 506], [230, 492], [262, 504], [300, 510], [340, 494], [380, 502], [430, HZ + 4]], false, 0.6) + 'Z');

  const bands = [[HZ, tone(T.sun, T.warm, 0.35), 0], [546, tone(T.warm, T.hot, 0.35), 1.2], [596, tone(T.deep, T.warm, 0.38), 1.8], [690, tone(T.deep, T.ink, 0.12), 2.4], [800, tone(T.deep, T.ink, 0.35), 3]] as const;
  const seaB = bands.map(([y, c, a]) => ({ n: fill(sea.g, c), y, a }));
  const glintD = glint(sea.g, SUN[0], HZ, 840, T.sun, tone(T.sun, T.paper, 0.5), 26);

  const midC = { lit: tone(T.warm, T.sun, 0.2), mid: tone(T.hot, T.warm, 0.4), shade: tone(tone(T.hot, T.ink, 0.55), T.deep, 0.2), streak: tone(T.ink, T.hot, 0.3) };
  cliff(mid.g, defs, 'gd-m1', { ...midC, pts: [[-30, 534], [-30, 380], [20, 370], [60, 392], [100, 400], [140, 430], [170, 470], [188, 534]], base: 532, sunSide: -1, rim: 8, strata: 14, tilt: 3, streaks: 6, seed: 31 });
  cliff(mid.g, defs, 'gd-m2', { ...midC, pts: [[570, 540], [570, 370], [520, 382], [470, 400], [430, 430], [400, 470], [384, 540]], base: 538, sunSide: 1, rim: 8, strata: 14, tilt: -3, streaks: 6, seed: 32 });
  const nearC = { lit: T.warm, mid: tone(T.hot, T.ink, 0.35), shade: tone(T.ink, T.deep, 0.25), streak: tone(T.ink, '#000000', 0.2) };
  const NL: P[] = [[-90, 600], [-90, -80], [30, -80], [40, 30], [56, 120], [76, 210], [96, 300], [112, 390], [126, 470], [134, 540], [140, 600]];
  const NR: P[] = [[640, 620], [640, -80], [500, -80], [494, 40], [482, 140], [470, 240], [456, 340], [444, 440], [436, 530], [430, 620]];
  const reflL = reflection(near.g, smoothPath(NL), 600, tone(T.deep, T.ink, 0.45), tone(T.warm, T.deep, 0.3), 110, 0.28);
  const reflR = reflection(near.g, smoothPath(NR), 620, tone(T.deep, T.ink, 0.45), tone(T.warm, T.deep, 0.3), 120, 0.26);
  cliff(near.g, defs, 'gd-l', { ...nearC, pts: NL, base: 596, sunSide: -1, rim: 14, strata: 22, tilt: 4, streaks: 18, seed: 33 });
  cliff(near.g, defs, 'gd-r', { ...nearC, pts: NR, base: 616, sunSide: 1, rim: 14, strata: 22, tilt: -4, streaks: 18, seed: 34 });

  const boat = dhow(boatL.g, { seed: 17, pax: 6 });
  const heave = spring(14, 3), roll = spring(10, 2.4);
  // the silhouette: a dark overlay of the dhow drawn in one ink (hides its colours, keeps the shapes)
  const ink = tone(T.ink, T.hot, 0.12);
  boatL.g.querySelectorAll('path').forEach((p, i) => { if (i > 1) p.setAttribute('fill', ink); });
  const lamps = fill(boatL.g, T.sun);

  const cam = camera(svg, [26, 40, W - 52, H - 80], [0, 0, W, H], DUR);

  return {
    draw(t: number, dt: number) {
      const u = cam(t), wind = breeze(t);
      [sky, far, sea, mid, near, boatL].forEach((l) => parallax(l.g, l.depth, u, 14, 2));
      ray(t, 1.2);
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      gulls.forEach((b) => b.d(b.x + b.v * t, b.y + Math.sin(t * 0.8 + b.ph * 5) * 2.5, t / 0.62 + b.ph));
      seaB.forEach((b, i) => { const pts: string[] = [];
        for (let x = -80; x <= W + 80; x += 30) pts.push(`${f(x)} ${f(b.y + Math.sin(x * 0.03 + t * 0.9 + i) * b.a)}`);
        b.n.setAttribute('d', `M${pts.join(' L')} L${W + 80} ${H + 80} L-80 ${H + 80}Z`); });
      glintD(t);
      reflL(t, -90, 140); reflR(t, 430, 640);
      { const bx = 300 - 15 * t, by = 566, sw = (x: number) => Math.sin(x * 0.04 + t * 1.7) * 1.8 + Math.sin(x * 0.02 - t) * 0.9;
        const y = heave.step((sw(bx - 40) + sw(bx + 40)) / 2, dt), r = roll.step((sw(bx + 40) - sw(bx - 40)) * 0.8, dt);
        boat.draw(t, dt, bx, by + y, 0.62, -1, -r, wind);
        // canopy lamps glowing along the valance
        const L: string[] = []; for (let i = 0; i < 6; i++) { const lx = bx - (-70 + i * 26) * 0.62, ly = by + y - 52 * 0.62, k = 0.8 + 0.2 * Math.sin(t * 3 + i * 1.7); L.push(oval(lx, ly, 2.2 * k, 2.2 * k)); }
        lamps.setAttribute('d', L.join(' ')); }
    },
  };
}
