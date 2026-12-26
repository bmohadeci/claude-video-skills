// dolphins — deep in a narrow khor. Bare walls step back on both sides toward a bright gap of sky, a dhow motors up
// the inlet, and in the foreground a pod of dolphins arcs out of the water one after another beside it.
import { W, H, THEME as T, tone, smoothPath, oval, camera, parallax, DUR, f, type P } from '../common.ts';
import { g, fill, cloud, reflection, gull, breeze, spring, seeded, type Kit } from '../_poster.ts';
import { cliff, dhow, dolphin } from '../_khor.ts';

const HZ = 478;

export function build(svg: SVGSVGElement, kit: Kit) {
  const rnd = seeded(52), defs = kit.defs, root = g(svg);
  const L = (depth: number) => ({ g: g(root), depth });
  const sky = L(0), far = L(0.1), sea = L(0.2), mid = L(0.3), near = L(0.55), boatL = L(0.35), pod = L(0.8);

  // ---------------------------------------------------------------- sky: horizontal stepped bands, bright near the gap
  [[-100, tone(T.sea, T.paper, 0.42)], [140, tone(T.sea, T.paper, 0.58)], [250, tone(T.sea, T.paper, 0.74)], [340, tone(T.paper, T.sun, 0.12)], [410, tone(T.paper, T.sun, 0.3)]].forEach(([y, c]) => fill(sky.g, c as string, `M-100 ${y} L${W + 100} ${y} L${W + 100} 700 L-100 700Z`));
  fill(sky.g, tone(T.paper, T.sun, 0.45), oval(300, 360, 26, 26));
  const clouds = ([[180, 250, 110, 13, 3], [400, 300, 90, 11, 4]] as const).map(([x, y, w, h, v]) => ({ n: cloud(sky.g, rnd, w, h, tone(T.paper, T.sun, 0.08), tone(T.sea, T.paper, 0.6)), x, y, v }));
  const gulls = [[250, 300, 1, 0.2, 9], [330, 286, 0.8, 0.6, 8]].map(([x, y, s, ph, v]) => ({ x, y, ph, v, d: gull(sky.g, tone(T.ink, T.deep, 0.3), s) }));

  // ---------------------------------------------------------------- far: the inlet's end, hazy
  fill(far.g, tone(tone(T.warm, T.sea, 0.4), T.paper, 0.5), smoothPath([[180, HZ + 4], [214, 440], [250, 452], [282, 430], [314, 446], [350, 424], [384, 444], [420, HZ + 4]], false, 0.6) + 'Z');

  // ---------------------------------------------------------------- water
  const bands = [[HZ, tone(T.sea, T.paper, 0.3), 0.6], [520, tone(T.sea, T.paper, 0.14), 1.2], [580, tone(T.sea, T.paper, 0.02), 1.8], [660, T.sea, 2.4], [760, tone(T.sea, T.deep, 0.25), 3], [860, tone(T.sea, T.deep, 0.45), 3.4]] as const;
  const seaB = bands.map(([y, c, a]) => ({ n: fill(sea.g, c), y, a }));
  const sparks = Array.from({ length: 18 }, () => ({ p: [rnd(160, 420), rnd(490, 640)] as P, ph: rnd(0, 1), sp: rnd(0.6, 1.1) }));
  const sparkN = fill(sea.g, T.paper);
  const dashes = Array.from({ length: 30 }, () => ({ x: rnd(-40, 580), y: rnd(560, 940), l: rnd(10, 26), v: rnd(2, 5) }));
  const dashA = fill(sea.g, tone(T.sea, T.paper, 0.35)), dashB = fill(sea.g, tone(T.sea, T.deep, 0.5));

  // ---------------------------------------------------------------- walls stepping back on both sides (sun high and slightly left)
  const C = (k: number) => ({ lit: tone(tone(T.warm, T.sun, 0.2), T.paper, 0.4 * k), mid: tone(tone(T.warm, T.ink, 0.25), T.paper, 0.4 * k), shade: tone(tone(tone(T.warm, T.ink, 0.6), T.deep, 0.3), T.paper, 0.42 * k), streak: tone(T.ink, T.paper, 0.4 * k) });
  cliff(mid.g, defs, 'dl-l2', { ...C(0.75), pts: [[-40, HZ + 6], [-40, 300], [20, 286], [70, 318], [120, 330], [170, 370], [200, 410], [224, 450], [236, HZ + 6]], base: HZ + 4, sunSide: 1, rim: 8, strata: 12, tilt: 4, streaks: 6, seed: 21 });
  cliff(mid.g, defs, 'dl-r2', { ...C(0.75), pts: [[580, HZ + 6], [580, 290], [530, 300], [480, 318], [436, 350], [400, 390], [376, 430], [362, HZ + 6]], base: HZ + 4, sunSide: 1, rim: 8, strata: 12, tilt: -4, streaks: 6, seed: 22 });
  const NL: P[] = [[-80, 560], [-80, -80], [44, -80], [52, 20], [62, 90], [76, 160], [92, 230], [112, 300], [132, 380], [150, 450], [162, 520], [168, 560]];
  const NR: P[] = [[640, 590], [640, -80], [520, -80], [516, 10], [508, 90], [496, 180], [480, 270], [460, 350], [444, 430], [432, 510], [426, 590]];
  const reflL = reflection(near.g, smoothPath(NL), 560, tone(T.sea, T.ink, 0.45), tone(T.sea, T.paper, 0.2), 90, 0.28);
  const reflR = reflection(near.g, smoothPath(NR), 590, tone(T.sea, T.ink, 0.45), tone(T.sea, T.paper, 0.2), 100, 0.26);
  cliff(near.g, defs, 'dl-l1', { ...C(0), pts: NL, base: 556, sunSide: -1, rim: 16, strata: 20, tilt: 5, streaks: 20, seed: 23 });
  cliff(near.g, defs, 'dl-r1', { ...C(0), pts: NR, base: 586, sunSide: 1, rim: 24, strata: 20, tilt: -5, streaks: 22, seed: 24 });

  // ---------------------------------------------------------------- the dhow and the pod
  const boat = dhow(boatL.g, { seed: 13, pax: 6 });
  const heave = spring(14, 3), roll = spring(10, 2.4);
  // five leaps, staggered, all heading the dhow's way (+x); [start s, centre x0, speed, water y, span, height, scale]
  const leaps = [[-0.35, 170, 20, 760, 150, 52, 1.7], [0.15, 330, 20, 800, 170, 60, 1.95], [0.7, 90, 20, 840, 180, 66, 2.2], [1.35, 250, 20, 775, 150, 54, 1.8], [1.85, 400, 20, 815, 170, 60, 2.0], [2.45, 120, 20, 850, 180, 64, 2.25], [2.9, 300, 20, 790, 160, 56, 1.85]] as const;
  const fins = leaps.map((_, i) => dolphin(pod.g, defs, `dl-d${i}`, 1));
  const LEAP = 1.25;

  const cam = camera(svg, [0, 0, W, H], [12, 30, W - 24, H - 44], DUR);

  return {
    draw(t: number, dt: number) {
      const u = cam(t), wind = breeze(t);
      [sky, far, sea, mid, near, boatL, pod].forEach((l) => parallax(l.g, l.depth, u, -18, -4));
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      gulls.forEach((b) => b.d(b.x + b.v * t, b.y + Math.sin(t * 0.8 + b.ph * 5) * 2, t / 0.6 + b.ph));
      seaB.forEach((b, i) => { const pts: string[] = [];
        for (let x = -80; x <= W + 80; x += 30) pts.push(`${f(x)} ${f(b.y + Math.sin(x * 0.03 + t * 0.9 + i) * b.a)}`);
        b.n.setAttribute('d', `M${pts.join(' L')} L${W + 80} ${H + 80} L-80 ${H + 80}Z`); });
      { const S: string[] = []; sparks.forEach((q) => { const k = Math.max(0, Math.sin(((t * q.sp + q.ph) % 1) * Math.PI)), r = 0.3 + k * 3, [x, y] = q.p;
        S.push(`M${f(x - r * 1.6)} ${f(y)} L${f(x)} ${f(y - r * 0.5)} L${f(x + r * 1.6)} ${f(y)} L${f(x)} ${f(y + r * 0.5)}Z`); }); sparkN.setAttribute('d', S.join(' ')); }
      const A: string[] = [], B: string[] = [];
      dashes.forEach((d, i) => { const x = ((d.x + d.v * t + 60) % 660) - 60, k = (d.y - 560) / 380, l = d.l * (0.6 + k), h = 1 + k * 1.6;
        (i % 3 ? A : B).push(`M${f(x)} ${f(d.y)} h${f(l)} a${f(h / 2)} ${f(h / 2)} 0 0 1 0 ${f(h)} h${f(-l)}Z`); });
      dashA.setAttribute('d', A.join(' ')); dashB.setAttribute('d', B.join(' '));
      reflL(t, -80, 170); reflR(t, 420, 640);
      { const bx = 222 + 16 * t, sw = (x: number) => Math.sin(x * 0.04 + t * 1.7) * 1.8 + Math.sin(x * 0.02 - t) * 0.9;
        const y = heave.step((sw(bx - 40) + sw(bx + 40)) / 2, dt), r = roll.step((sw(bx + 40) - sw(bx - 40)) * 0.8, dt);
        boat.draw(t, dt, bx, 566 + y, 0.66, 1, -r, wind); }
      leaps.forEach(([t0, x0, v, wy, span, ht, s], i) => { const p = (t - t0) / LEAP; fins[i](p, x0 + v * t, wy, span, ht, s); });
    },
  };
}
