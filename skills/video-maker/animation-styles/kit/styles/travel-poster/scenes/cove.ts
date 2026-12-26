// cove — the cover shot. A limestone cove at golden hour: sunburst sky, karst towers lit on the sun side, a
// long-tail boat crossing the sun's glint, a woman in a red sundress walking the sand toward a striped parasol,
// palm fronds framing the top right. The upper middle (y 150–400) stays calm sky for the hook words.
// "$35 a night" badge pops at ?tag= (2.0 s in the sample).
import { W, H, THEME as T, tone, smoothPath, poly, oval, camera, parallax, priceTag, DUR, TAG_T, lerp, smooth, f, el, type P } from '../common.ts';
import { g, fill, ringSky, rays, cloud, karst, reflection, glint, palm, frondPath, gull, breeze, spring, seeded, type Kit } from '../_poster.ts';
import { figure, place } from '../_figure.ts';
import { gait } from '../../../lib/gait.ts';
import { pendulum } from '../../../lib/motion.ts';

const HZ = 520, SUN: P = [300, 514];

export function build(svg: SVGSVGElement, kit: Kit) {
  const rnd = seeded(35);
  const defs = kit.defs;
  const root = g(svg);
  const L = (depth: number) => ({ g: g(root), depth });
  const sky = L(0), far = L(0.08), mid = L(0.22), sea = L(0.3), near = L(0.45), boatL = L(0.5), beach = L(0.8), fore = L(1.25);

  // ---------------------------------------------------------------- sky: stepped sunburst rings, rays, clouds
  ringSky(sky.g, SUN[0], SUN[1], [
    [0, tone(T.sea, T.paper, 0.5)],
    [800, tone(T.sea, T.paper, 0.66)],
    [640, tone(T.paper, T.sun, 0.1)],
    [500, tone(T.paper, T.warm, 0.22)],
    [380, tone(T.paper, T.warm, 0.4)],
    [270, tone(T.warm, T.paper, 0.32)],
    [180, tone(T.warm, T.sun, 0.35)],
    [110, tone(T.sun, T.warm, 0.25)],
    [70, tone(T.sun, T.paper, 0.15)],
  ]);
  const ray = rays(sky.g, SUN[0], SUN[1], 22, 1000, T.paper, 0.12, 0.42);
  fill(sky.g, tone(T.paper, T.sun, 0.35), oval(SUN[0], SUN[1], 40, 40));
  const clouds = ([[110, 318, 190, 22, 3.2], [446, 226, 150, 18, 4.4], [262, 128, 96, 12, 2.4]] as const).map(([x, y, w, h, v]) => ({
    n: cloud(sky.g, rnd, w, h, tone(T.paper, T.warm, 0.1), tone(T.warm, T.paper, 0.45)), x, y, v,
  }));
  const gulls = [[410, 380, 1.35, 0.0, 9], [446, 356, 1.1, 0.37, 8], [150, 250, 1.0, 0.6, -6]].map(([x, y, s, ph, v]) => ({ x, y, ph, v, d: gull(sky.g, tone(T.ink, T.deep, 0.2), s) }));

  // ---------------------------------------------------------------- far islands and mid karsts
  fill(far.g, tone(tone(T.warm, T.deep, 0.35), T.paper, 0.38), smoothPath([[120, HZ + 2], [150, 506], [190, 500], [230, 506], [262, HZ + 2]], false) + 'Z');
  fill(far.g, tone(tone(T.warm, T.deep, 0.35), T.paper, 0.38), smoothPath([[338, HZ + 2], [360, 502], [400, 494], [446, 502], [480, HZ + 2]], false) + 'Z');
  const midCol = { lit: tone(T.warm, T.paper, 0.25), mid: tone(T.warm, T.deep, 0.22), shade: tone(tone(T.deep, T.warm, 0.3), T.paper, 0.18), streak: tone(T.deep, T.ink, 0.2), jungle: tone(T.deep, T.paper, 0.15), jungleLit: tone(T.deep, T.sun, 0.4) };
  karst(mid.g, defs, 'cv-m1', { ...midCol, pts: [[170, 524], [174, 488], [180, 456], [192, 432], [210, 422], [228, 426], [240, 446], [246, 478], [250, 524]], sunSide: -1, rim: 7, base: 522, streaks: 8, seed: 2,
    tufts: [[196, 430, 7], [214, 422, 8], [232, 430, 6]] });
  karst(mid.g, defs, 'cv-m2', { ...midCol, pts: [[352, 524], [356, 470], [364, 430], [378, 404], [398, 396], [416, 404], [426, 436], [432, 480], [436, 524]], sunSide: 1, rim: 8, base: 522, streaks: 10, seed: 3,
    tufts: [[372, 410, 7], [392, 398, 8], [412, 404, 7]] });
  const r2 = karst(mid.g, defs, 'cv-r2', { lit: tone(T.warm, T.paper, 0.1), mid: tone(T.warm, T.hot, 0.25), shade: tone(T.deep, T.warm, 0.28), streak: T.deep, jungle: tone(T.deep, T.ink, 0.1), jungleLit: tone(T.deep, T.sun, 0.35),
    pts: [[330, 548], [334, 500], [344, 446], [358, 392], [378, 348], [404, 320], [436, 312], [468, 324], [500, 360], [520, 420], [540, 548]], sunSide: 1, rim: 12, base: 546, streaks: 16, seed: 4,
    cap: { from: 3, to: 9, r: 9 } });
  void r2;

  // ---------------------------------------------------------------- sea: stepped bands, glint, wave dashes
  const band = (y0: number, colour: string, amp = 2) => ({ n: fill(sea.g, colour), y0, amp });
  const bands = [band(HZ, tone(T.sea, T.sun, 0.42), 0), band(546, tone(T.sea, T.sun, 0.22), 1.4), band(592, tone(T.sea, T.paper, 0.06), 2), band(660, T.sea, 2.6), band(760, tone(T.sea, T.deep, 0.28), 3)];
  const glintD = glint(sea.g, SUN[0], HZ, 720, tone(T.sun, T.paper, 0.2), T.paper, 24);
  const dashes = Array.from({ length: 34 }, () => ({ x: rnd(-40, 580), y: rnd(560, 900), l: rnd(10, 26), v: rnd(2, 5) }));
  const dashN = fill(sea.g, tone(T.sea, T.paper, 0.32));
  const dashDark = fill(sea.g, tone(T.sea, T.deep, 0.45));

  // ---------------------------------------------------------------- near karsts and their reflections
  const nearCol = { lit: T.warm, mid: tone(T.warm, T.hot, 0.5), shade: tone(T.ink, T.deep, 0.4), streak: tone(T.ink, '#000000', 0.15), jungle: T.deep, jungleLit: tone(T.deep, T.sun, 0.3) };
  const reflCol = tone(T.sea, T.ink, 0.48), slit = tone(T.sea, T.sun, 0.22);
  const LK: P[] = [[-70, 566], [-70, 168], [-40, 150], [0, 138], [42, 144], [74, 164], [98, 198], [108, 244], [116, 296], [128, 352], [138, 412], [150, 466], [158, 508], [154, 532], [144, 544], [150, 556], [154, 566]];
  const RK: P[] = [[620, 612], [620, 86], [580, 66], [540, 70], [500, 92], [470, 124], [452, 166], [440, 222], [430, 290], [420, 360], [410, 428], [402, 488], [398, 536], [406, 566], [398, 586], [394, 604], [400, 612]];
  const reflL = reflection(near.g, smoothPath(LK), 566, reflCol, slit, 100, 0.3);
  const reflR = reflection(near.g, smoothPath(RK), 612, reflCol, slit, 110, 0.26);
  karst(near.g, defs, 'cv-lk', { ...nearCol, pts: LK, sunSide: -1, rim: 16, base: 562, streaks: 30, seed: 7,
    cap: { from: 1, to: 6, r: 13 }, tufts: [[104, 222, 8], [118, 298, 7], [130, 360, 5], [140, 414, 6]] });
  karst(near.g, defs, 'cv-rk', { ...nearCol, pts: RK, sunSide: 1, rim: 20, base: 608, streaks: 40, seed: 8,
    cap: { from: 1, to: 7, r: 14 }, tufts: [[446, 196, 8], [436, 252, 7], [428, 330, 8], [416, 396, 6], [408, 456, 7]] });

  // ---------------------------------------------------------------- the long-tail boat (local: facing +x, waterline y = 0)
  const BS = 0.62, boat = g(boatL.g), wake = fill(boatL.g, tone(T.sea, T.paper, 0.55)), hullShadow = fill(boatL.g, tone(T.sea, T.ink, 0.35));
  boatL.g.insertBefore(wake, boat); boatL.g.insertBefore(hullShadow, boat);
  const bInk = tone(T.ink, T.deep, 0.15);
  const ribbons = [T.hot, T.sun, T.paper].map((c, k) => ({ n: fill(boat, c), s: spring(30, 4), k }));
  const pax = g(boat);
  fill(boat, bInk, 'M-108 -12 Q-40 -6 40 -8 Q82 -10 102 -28 Q110 -40 118 -54 L122 -52 Q115 -32 106 -14 Q94 4 60 7 L-98 7 Q-110 3 -108 -12Z');
  fill(boat, T.hot, 'M-106 -8 Q-40 -2 40 -4 Q78 -6 98 -22 L101 -17 Q80 0 42 1 Q-40 3 -105 -3Z');
  fill(boat, tone(T.sun, T.paper, 0.2), 'M-104 -1 Q-40 4 42 3 Q70 2 90 -6 L91 -3 Q70 6 42 6.5 Q-40 7 -103 2Z');
  // seated passengers: straw hat, then a bare head
  fill(pax, tone(T.paper, T.sun, 0.25), 'M-6 -10 L-6 -30 Q0 -34 6 -30 L7 -10Z');
  fill(pax, tone(T.warm, T.ink, 0.45), oval(0.5, -37, 4.2, 4.8));
  fill(pax, T.sun, 'M-10 -39 Q0 -44 11 -39 Q5 -41 4 -45 Q0 -48 -3 -45 Q-4 -41 -10 -39Z');
  fill(pax, T.deep, 'M24 -10 L24 -28 Q30 -32 36 -28 L37 -10Z');
  fill(pax, tone(T.warm, T.ink, 0.45), oval(30.5, -35, 4, 4.6));
  fill(pax, T.ink, 'M26.4 -36 Q26 -41 30.5 -41 Q35 -41 34.6 -36 Q31 -38.4 26.4 -36Z');
  // engine, tiller and the long shaft trailing into the water
  fill(boat, T.ink, 'M-112 -30 L-92 -30 Q-89 -30 -89 -27 L-89 -16 L-112 -16Z');
  fill(boat, tone(T.ink, T.paper, 0.25), 'M-110 -28 L-96 -28 L-96 -25 L-110 -25Z');
  const shaft = fill(boat, T.ink), tiller = fill(boat, T.ink);
  const spray = Array.from({ length: 9 }, (_, i) => ({ n: fill(boatL.g, i % 2 ? T.paper : tone(T.sea, T.paper, 0.6)), ph: i / 9 }));
  const man = figure(boat, { skin: tone(T.warm, T.ink, 0.5), skinFar: tone(T.warm, T.ink, 0.65), top: T.deep, topShade: tone(T.deep, T.ink, 0.3), legs: T.ink, legsFar: tone(T.ink, '#000000', 0.2), shoe: T.ink, hair: T.ink, hat: tone(T.paper, T.sun, 0.4), hatBand: T.hot });
  const stand = gait({ kind: 'walk' });
  const heave = spring(16, 3.2), pitchS = spring(12, 2.6), manLean = spring(20, 4);

  // ---------------------------------------------------------------- the beach
  const SAND = tone(T.sun, T.paper, 0.5), SAND_SH = tone(T.sun, T.warm, 0.32), WET = tone(tone(T.sun, T.warm, 0.5), T.deep, 0.22);
  const EDGE: P[] = [[-80, 664], [40, 658], [150, 666], [240, 684], [300, 712], [336, 752], [356, 810], [366, 890], [370, 1010]];
  const NRM = EDGE.map((p, i): P => { const a = EDGE[Math.max(0, i - 1)], b = EDGE[Math.min(EDGE.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [dy / l, -dx / l]; });
  const off = (w: number, wob = 0, t = 0): P[] => EDGE.map(([x, y], i): P => { const k = w > 0 ? 0.3 + 0.7 * Math.min(1, i / 5) : 1, ww = w * k + Math.sin(i * 1.7 + t) * wob; return [x + NRM[i][0] * ww, y + NRM[i][1] * ww]; });
  const bandD = (a: P[], b: P[]) => smoothPath(a, false) + ' L' + b.slice().reverse().map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + 'Z';
  const shallowFar = fill(beach.g, tone(T.sea, T.paper, 0.2)), shallow = fill(beach.g, tone(T.sea, T.paper, 0.4));
  // sun sparkles twinkling on the shallows
  const sparks = Array.from({ length: 16 }, () => { const i = Math.floor(rnd(2, EDGE.length - 2)), w = rnd(20, 120); return { p: [EDGE[i][0] + NRM[i][0] * w + rnd(-20, 20), EDGE[i][1] + NRM[i][1] * w + rnd(-14, 14)] as P, ph: rnd(0, 1), sp: rnd(0.5, 0.9) }; }).filter((q) => q.p[0] < 560);
  const sparkN = fill(beach.g, T.paper);
  const wet = fill(beach.g, WET);
  fill(beach.g, SAND, smoothPath(EDGE, false) + ' L-80 1010Z');
  // wind ripples in the dry sand
  const rip: string[] = [];
  for (let i = 0; i < 22; i++) { const x = rnd(-30, 360), y = rnd(730, 980), l = rnd(24, 60); rip.push(`M${f(x)} ${f(y)} q${f(l / 2)} -5 ${f(l)} 0 q${f(-l / 2)} -2.2 ${f(-l)} 0Z`); }
  fill(beach.g, SAND_SH, rip.join(' '));
  const foam = fill(beach.g, T.paper);
  { const sx = 196, sy = 902, pts: P[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2 + 0.2, r = i % 2 ? 4.4 : 12; pts.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r * 0.6]); }
    fill(beach.g, SAND_SH, smoothPath(pts.map(([x, y]): P => [x + 3, y + 2]), true, 0.5)); fill(beach.g, T.hot, smoothPath(pts, true, 0.5));
    fill(beach.g, tone(T.paper, T.sun, 0.5), oval(84, 948, 7, 3.4) + oval(300, 880, 5, 2.6)); }
  // palm on the sand, leaning over the water
  const bPalm = palm(beach.g, { base: [22, 690], top: [118, 512], bend: -30, w0: 12, w1: 6.5, fronds: 10, len: 88, trunk: tone(T.warm, T.ink, 0.55), trunkLit: tone(T.warm, T.sun, 0.2), ring: tone(T.ink, T.warm, 0.2), front: tone(T.deep, T.ink, 0.25), back: tone(T.deep, T.ink, 0.55), nuts: tone(T.warm, T.ink, 0.4), sunSide: -1, seed: 11 });
  // parasol and towel where she's heading
  const PX = 300, PY = 770;
  fill(beach.g, SAND_SH, oval(PX - 26, PY + 4, 40, 6));
  fill(beach.g, T.hot, poly([[PX - 66, PY - 6], [PX - 22, PY - 12], [PX - 14, PY + 2], [PX - 60, PY + 8]]));
  fill(beach.g, T.paper, poly([[PX - 56, PY - 7.3], [PX - 46, PY - 8.7], [PX - 39, PY + 5.4], [PX - 50, PY + 6.6]]) + poly([[PX - 36, PY - 10], [PX - 28, PY - 11], [PX - 21, PY + 3], [PX - 30, PY + 4.2]]));
  fill(beach.g, tone(T.ink, T.warm, 0.2), poly([[PX - 1.2, PY], [PX + 1.2, PY], [PX - 11, PY - 76], [PX - 13.4, PY - 76]]));
  const canopy = g(beach.g);
  const CX = PX - 12, CY = PY - 76, CR = 46;
  { // a dome seen from the side: vertical gores alternating vermilion and paper, scalloped hem, a shaded underside
    const gores: string[][] = [[], []], N = 7;
    for (let i = 0; i < N; i++) {
      const xa = -1 + (2 * i) / N, xb = -1 + (2 * (i + 1)) / N, top = (x: number) => -Math.sqrt(Math.max(0, 1 - x * x)) * 0.5;
      const pts: P[] = [];
      for (let k = 0; k <= 6; k++) { const x = xa + ((xb - xa) * k) / 6; pts.push([CX + x * CR, CY + top(x) * CR]); }
      const mid = (xa + xb) / 2;
      gores[i % 2].push('M' + pts.map((q) => `${f(q[0])} ${f(q[1])}`).join(' L') + ` L${f(CX + xb * CR)} ${f(CY + 2)} Q${f(CX + mid * CR)} ${f(CY + 9)} ${f(CX + xa * CR)} ${f(CY + 2)}Z`);
    }
    fill(canopy, T.hot, gores[0].join(' ')); fill(canopy, T.paper, gores[1].join(' '));
    fill(canopy, tone(T.hot, T.ink, 0.35), `M${f(CX - CR)} ${f(CY + 2)} Q${f(CX)} ${f(CY + 12)} ${f(CX + CR)} ${f(CY + 2)} Q${f(CX)} ${f(CY + 6)} ${f(CX - CR)} ${f(CY + 2)}Z`);
    fill(canopy, T.ink, oval(CX, CY - CR * 0.5 - 2, 2.2, 2.6)); }
  const fringeP = pendulum(8, 1.6);

  // the woman: red sundress, straw hat, sandals in hand, long golden-hour shadow
  const shadow = g(beach.g);
  const shLegs = [0, 1].map(() => el('path', { fill: 'none', stroke: SAND_SH, 'stroke-width': 5, 'stroke-linecap': 'round' }, shadow));
  const shBody = el('path', { fill: 'none', stroke: SAND_SH, 'stroke-width': 13, 'stroke-linecap': 'round' }, shadow);
  const shHead = fill(shadow, SAND_SH);
  const FS = 1.28, FY = 716, FX0 = 92;
  const woman = figure(beach.g, { skin: tone(T.warm, T.ink, 0.22), skinFar: tone(T.warm, T.ink, 0.42), top: T.hot, topShade: tone(T.hot, T.ink, 0.28), dress: true, shoe: T.ink, hair: T.ink, hairLong: true, hat: tone(T.sun, T.paper, 0.15), hatBand: T.ink });
  const sandals = fill(woman.g, T.ink);
  const walk = gait({ kind: 'walk', period: 1.3, stride: 19 });
  const armS = spring(26, 5), hairS = spring(18, 3), hemS = spring(30, 4), sandalP = pendulum(30, 3);

  // ---------------------------------------------------------------- foreground framing: palm fronds top right, leaves bottom left
  const topFronds = [[168, 214, 0.45, 54, tone(T.ink, T.deep, 0.35)], [206, 176, 0.55, 48, tone(T.ink, T.deep, 0.2)], [190, 200, 0.5, 56, T.ink], [146, 228, 0.35, 52, T.ink], [228, 150, 0.6, 42, T.ink]] as const;
  const tf = topFronds.map(([deg, len, droop, w, c]) => ({ n: fill(fore.g, c), a: (deg * Math.PI) / 180, len, droop, w, s: spring(10 + len * 0.02, 2.4) }));
  const botLeaves = [[-62, 180, 0.25, 46, tone(T.ink, T.deep, 0.3)], [-38, 200, 0.3, 50, T.ink], [-18, 160, 0.4, 44, tone(T.ink, T.deep, 0.15)], [-82, 140, 0.15, 40, T.ink]] as const;
  const bl = botLeaves.map(([deg, len, droop, w, c]) => ({ n: fill(fore.g, c), a: (deg * Math.PI) / 180, len, droop, w, s: spring(14, 3) }));

  const cam = camera(svg, [0, 0, W, H], [16, 24, W - 32, H - 58], DUR);
  const tag = priceTag(svg, { text: '$35', sub: 'A NIGHT', x: 132, y: 452, t0: TAG_T, size: 54, rot: -8 });

  return {
    draw(t: number, dt: number) {
      const u = cam(t), wind = breeze(t);
      [sky, far, mid, sea, near, boatL, beach, fore].forEach((l) => parallax(l.g, l.depth, u, -18, -4));
      ray(t, 1.4);
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      gulls.forEach((b) => b.d(b.x + b.v * t, b.y + Math.sin(t * 0.8 + b.ph * 5) * 2.5, t / 0.62 + b.ph));

      // sea bands with gentle swell on their edges
      bands.forEach((b, i) => {
        const pts: string[] = [];
        for (let x = -80; x <= W + 80; x += 30) pts.push(`${f(x)} ${f(b.y0 + Math.sin(x * 0.03 + t * 0.9 + i) * b.amp)}`);
        b.n.setAttribute('d', `M${pts.join(' L')} L${W + 80} ${H + 80} L-80 ${H + 80}Z`);
      });
      glintD(t);
      const dA: string[] = [], dB: string[] = [];
      dashes.forEach((d, i) => { const x = ((d.x + d.v * t + 60) % 660) - 60, k = (d.y - 560) / 340, l = d.l * (0.6 + k), h = 1 + k * 1.6;
        (i % 3 ? dA : dB).push(`M${f(x)} ${f(d.y)} h${f(l)} a${f(h / 2)} ${f(h / 2)} 0 0 1 0 ${f(h)} h${f(-l)}Z`); });
      dashN.setAttribute('d', dA.join(' ')); dashDark.setAttribute('d', dB.join(' '));
      reflL(t, -70, 160); reflR(t, 390, 620);

      // boat: crosses the glint right to left, heaving and pitching on springs fed by the swell
      { const bx = 392 - 34 * t, by = 596;
        const sw = (x: number) => Math.sin(x * 0.045 + t * 1.8) * 2.2 + Math.sin(x * 0.02 - t * 1.1) * 1.2;
        const y = heave.step((sw(bx - 30) + sw(bx + 30)) / 2, dt), p = pitchS.step((sw(bx + 30) - sw(bx - 30)) * 0.9, dt);
        boat.setAttribute('transform', `translate(${f(bx)} ${f(by + y)}) rotate(${f(-p)}) scale(${-BS} ${BS})`);
        hullShadow.setAttribute('d', `M${f(bx - 70)} ${f(by + 5)} Q${f(bx)} ${f(by + 10)} ${f(bx + 72)} ${f(by + 5)} L${f(bx + 66)} ${f(by + 8)} Q${f(bx)} ${f(by + 13)} ${f(bx - 64)} ${f(by + 8)}Z`);
        // V wake opening behind the stern (to the right), drawn as tapered foam streaks
        const sx = bx + 64, wk: string[] = [];
        for (let k = 0; k < 2; k++) { const s = k ? 1 : -1; let d = `M${f(sx)} ${f(by + 4)}`; const back: string[] = [];
          for (let j = 1; j <= 7; j++) { const x = sx + j * 15, yy = by + 4 + s * j * 3.4 + Math.sin(j * 1.3 - t * 3) * 1.2, w = (0.5 + j * 0.3) * (1 - j / 8); d += ` L${f(x)} ${f(yy - w)}`; back.unshift(`L${f(x)} ${f(yy + w)}`); }
          wk.push(d + ' ' + back.join(' ') + 'Z'); }
        wk.push(`M${f(bx - 76)} ${f(by + 3)} q8 -4 18 -1 q-8 4 -18 1Z`);
        wake.setAttribute('d', wk.join(' '));
        // prop spray: drops thrown up and back, falling
        const prop: P = [bx + 0.62 * 150, by + 4];
        spray.forEach((s) => { const k = (t * 1.6 + s.ph) % 1; s.n.setAttribute('d', oval(prop[0] + k * 26, prop[1] - 10 * Math.sin(k * Math.PI) - 2, 2.6 - k * 1.6, 1.8 - k)); s.n.setAttribute('opacity', f(1 - k * 0.7)); });
        shaft.setAttribute('d', 'M-104 -22 L-150 2 L-148 5 L-102 -18Z');
        // boatman stands at the stern, leaning into the tiller
        const ln = manLean.step(-p * 0.04 + 0.12, dt);
        const pose = stand.pose(0.25, 0); pose.feet[0].ankle = [34, 118.4]; pose.feet[1].ankle = [48, 118.4];
        place(man.g as SVGGElement, -74, -6, 1, 0.56);
        const tipLocal: P = [-89 + (Math.sin(t * 0.9) * 2), -36];
        const handF: P = [40 + (tipLocal[0] + 74) / 0.56, 120 + (tipLocal[1] + 6) / 0.56];
        const k = man.draw(pose, { lean: ln, handN: [handF[0] + 3, handF[1] + 1], handF, hair: 0, nod: 0.1 });
        void k;
        tiller.setAttribute('d', `M-96 -24 L${f(tipLocal[0])} ${f(tipLocal[1] - 1.4)} L${f(tipLocal[0])} ${f(tipLocal[1] + 1.4)} L-96 -20Z`);
        ribbons.forEach((r) => { const fl = r.s.step(-14 - wind * 6, dt), tip: P = [119, -52], pts: P[] = [];
          for (let j = 0; j <= 6; j++) { const v = j / 6; pts.push([tip[0] + fl * v * (1 + r.k * 0.2), tip[1] + 2 + r.k * 2.4 + v * (6 + r.k * 2) + Math.sin(t * 8 + v * 5 + r.k) * 1.6 * v]); }
          r.n.setAttribute('d', 'M' + pts.map((q) => `${f(q[0])} ${f(q[1])}`).join('L') + 'L' + pts.slice().reverse().map((q) => `${f(q[0] + 0.5)} ${f(q[1] + 2.2)}`).join('L') + 'Z'); });
      }

      // shoreline wash slides up the sand and back
      { const w = (t / 3.6 + 0.2) % 1, k = w < 0.42 ? smooth(0, 1, w / 0.42) : 1 - smooth(0, 1, (w - 0.42) / 0.58);
        shallowFar.setAttribute('d', bandD(off(-2), off(96, 6, t * 0.6)));
        shallow.setAttribute('d', bandD(off(-2), off(36 - k * 6, 3, t)));
        wet.setAttribute('d', bandD(off(2), off(-8 - k * 12)));
        foam.setAttribute('d', bandD(off(-k * 12 + 1.5, 1.2, t * 2), off(-k * 12 - 2.2, 1.2, t * 2))); }

      bPalm(t, dt, wind);
      { const a = fringeP.step(wind * 1.4, dt); canopy.setAttribute('transform', `rotate(${f(a * 2.2)} ${PX} ${PY})`); }
      { const S: string[] = [];
        sparks.forEach((q) => { const k = Math.max(0, Math.sin(((t * q.sp + q.ph) % 1) * Math.PI)), r = 0.3 + k * 3.2, [x, y] = q.p;
          S.push(`M${f(x - r * 1.6)} ${f(y)} L${f(x)} ${f(y - r * 0.5)} L${f(x + r * 1.6)} ${f(y)} L${f(x)} ${f(y + r * 0.5)}Z`); });
        sparkN.setAttribute('d', S.join(' ')); }

      // the woman walks toward the parasol
      { const ph = t / walk.period + 0.1, x = FX0 + walk.speed * FS * t;
        const p = walk.pose(ph), off = p.feet[p.front].ankle[0] - 40;
        place(woman.g as SVGGElement, x, FY, 1, FS);
        const sw = armS.step(-off * 0.9, dt), hl = hairS.step(2 + wind * 1.6, dt), hm = hemS.step(1.2 + wind * 1.4 + Math.abs(off) * 0.06, dt);
        const k = woman.draw(p, { lean: 0.06, armSwing: sw, hair: hl, hem: hm, handF: undefined });
        // sandals hang from the near hand on a pendulum
        const a = sandalP.step(-sw * 0.05, dt), h = k.hN;
        const S = (lx: number, ly: number) => { const c = Math.cos(a), s = Math.sin(a); return `${f(h[0] + lx * c - ly * s)} ${f(h[1] + 1.5 + lx * s + ly * c)}`; };
        sandals.setAttribute('d', `M${S(-1.2, 0)} L${S(-3.6, 8)} Q${S(-3.4, 10.4)} ${S(-1, 10)} L${S(0.2, 0.4)}Z M${S(0.8, 0)} L${S(1.8, 8.6)} Q${S(2.6, 10.6)} ${S(4.2, 9.2)} L${S(1.8, 0)}Z`);
        // long shadow cast away from the low sun
        const toS = (lx: number, ly: number): P => [x + FS * (lx - 40), FY + FS * (ly - 120)];
        const dir: P = [-0.82, 0.38], proj = (q: P): P => { const hgt = FY - q[1]; return [q[0] + dir[0] * hgt * 0.9, FY + 2 + dir[1] * hgt * 0.9]; };
        const hipW = toS(k.hip[0], k.hip[1]), headW = toS(k.hc[0], k.hc[1]);
        [0, 1].forEach((i) => { const an = toS(p.feet[i].ankle[0], 120), kn = toS(p.feet[i].knee[0], p.feet[i].knee[1]);
          const a0 = proj(an), a1 = proj(kn), a2 = proj(hipW); shLegs[i].setAttribute('d', `M${f(an[0])} ${f(FY + 1)} L${f(a1[0])} ${f(a1[1])} L${f(a2[0])} ${f(a2[1])}`); void a0; });
        const h0 = proj(hipW), h1 = proj(headW);
        shBody.setAttribute('d', `M${f(h0[0])} ${f(h0[1])} L${f(lerp(h0[0], h1[0], 0.82))} ${f(lerp(h0[1], h1[1], 0.82))}`);
        shHead.setAttribute('d', oval(h1[0] - 4, h1[1] + 1, 11, 4.6)); }

      tf.forEach((q, i) => { const fl = q.s.step(wind * 0.08 + Math.sin(t * 0.6 + i) * 0.015, dt);
        q.n.setAttribute('d', frondPath([576, 22], q.a - fl, q.len, q.droop, q.w, 16)); });
      bl.forEach((q, i) => { const fl = q.s.step(wind * 0.06 + Math.sin(t * 0.7 + i * 2) * 0.02, dt);
        q.n.setAttribute('d', frondPath([-20, 1000], q.a + fl, q.len, q.droop, q.w, 13)); });
      tag.draw(t);
    },
  };
}
