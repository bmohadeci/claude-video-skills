// deck — on the dhow's deck under the striped canopy. Two travellers stand at the rail: a woman in a red sundress and
// straw hat points up at the cliff wall, a man raises his phone to photograph it. Across the narrow khor a bare
// limestone wall rises from the water to the sky; the wall slides past as the dhow motors on, the deck rocks gently,
// the valance and the hat ribbon flutter.
import { W, H, THEME as T, tone, smoothPath, oval, poly, camera, parallax, DUR, f, type P } from '../common.ts';
import { g, fill, cloud, reflection, gull, breeze, spring, seeded, type Kit } from '../_poster.ts';
import { cliff } from '../_khor.ts';
import { figure, place } from '../_figure.ts';
import { gait } from '../../../lib/gait.ts';
import { pendulum } from '../../../lib/motion.ts';

const WL = 566;

export function build(svg: SVGSVGElement, kit: Kit) {
  const rnd = seeded(14), defs = kit.defs, root = g(svg);
  const L = (depth: number) => ({ g: g(root), depth });
  const sky = L(0.05), far = L(0.2), wall = L(0.55), water = L(0.55), buttress = L(0.9), boat = L(0);

  // ---------------------------------------------------------------- sky strip above the wall
  [[-100, tone(T.sea, T.paper, 0.5)], [120, tone(T.sea, T.paper, 0.66)], [190, tone(T.paper, T.sun, 0.1)], [250, tone(T.paper, T.sun, 0.28)]].forEach(([y, c]) => fill(sky.g, c as string, `M-200 ${y} L${W + 300} ${y} L${W + 300} 700 L-200 700Z`));
  const clouds = ([[150, 170, 120, 14, 3], [420, 120, 100, 12, 4]] as const).map(([x, y, w, h, v]) => ({ n: cloud(sky.g, rnd, w, h, tone(T.paper, T.sun, 0.08), tone(T.sea, T.paper, 0.6)), x, y, v }));
  const gulls = [[240, 230, 1.1, 0.1, 8], [270, 214, 0.9, 0.5, 7]].map(([x, y, s, ph, v]) => ({ x, y, ph, v, d: gull(sky.g, tone(T.ink, T.deep, 0.3), s) }));

  // ---------------------------------------------------------------- the far wall across the khor (lit from the left)
  fill(far.g, tone(tone(T.warm, T.deep, 0.4), T.paper, 0.3), smoothPath([[-200, WL], [-200, 300], [-120, 280], [-40, 306], [20, 290], [80, 318], [140, 300], [200, 330], [260, WL]], false, 0.6) + 'Z');
  const wallC = { lit: tone(T.warm, T.sun, 0.22), mid: tone(T.warm, T.ink, 0.22), shade: tone(tone(T.warm, T.ink, 0.5), T.deep, 0.25), streak: tone(T.ink, '#000000', 0.1) };
  const WP: P[] = [[150, WL + 4], [150, 360], [170, 330], [190, 300], [204, 268], [226, 250], [244, 214], [262, 200], [284, 160], [306, 150], [330, 110], [352, 96], [378, 60], [404, 40], [430, 0], [470, -30], [560, -60], [800, -60], [800, WL + 4]];
  cliff(wall.g, defs, 'dk-w', { ...wallC, pts: WP, base: WL, sunSide: 1, rim: 22, strata: 18, tilt: 3, streaks: 16, seed: 12 });

  // two lit spurs standing proud of the wall face, so it reads as folded rock rather than one flat slab
  const spurC = { lit: tone(T.warm, T.sun, 0.35), mid: tone(T.warm, T.ink, 0.12), shade: tone(tone(T.warm, T.ink, 0.38), T.deep, 0.15), streak: tone(T.ink, T.warm, 0.2) };
  cliff(wall.g, defs, 'dk-s1', { ...spurC, pts: [[236, WL + 4], [240, 430], [258, 384], [284, 330], [314, 296], [344, 312], [366, 370], [384, 460], [396, WL + 4]], base: WL, sunSide: 1, rim: 14, strata: 14, tilt: 3, streaks: 8, seed: 16 });
  cliff(wall.g, defs, 'dk-s2', { ...spurC, pts: [[450, WL + 4], [458, 440], [480, 370], [514, 318], [556, 290], [610, 300], [660, 340], [700, WL + 4]], base: WL, sunSide: 1, rim: 16, strata: 14, tilt: 3, streaks: 8, seed: 17 });

  // ---------------------------------------------------------------- water strip with the wall's reflection
  const wbands = [[WL, tone(T.sea, T.paper, 0.1)], [590, T.sea], [640, tone(T.sea, T.deep, 0.25)]] as const;
  const wb = wbands.map(([y, c], i) => ({ n: fill(water.g, c), y, i }));
  const refl = reflection(water.g, smoothPath(WP), WL, tone(T.sea, T.ink, 0.42), tone(T.sea, T.paper, 0.2), 90, 0.25);
  const dashes = Array.from({ length: 22 }, () => ({ x: rnd(-60, 800), y: rnd(574, 690), l: rnd(10, 24) }));
  const dashN = fill(water.g, tone(T.sea, T.paper, 0.4));

  // a near buttress on the left edge, towering out of frame, sliding past faster
  const BP: P[] = [[860, 700], [860, -60], [640, -60], [610, 40], [590, 150], [574, 270], [566, 390], [560, 500], [556, 600], [560, 700]];
  cliff(buttress.g, defs, 'dk-b', { lit: tone(T.warm, T.sun, 0.1), mid: tone(T.warm, T.ink, 0.35), shade: tone(tone(T.warm, T.ink, 0.66), T.deep, 0.3), streak: tone(T.ink, '#000000', 0.2), pts: BP, base: 640, sunSide: 1, rim: 18, strata: 22, tilt: -3, streaks: 10, seed: 15 });

  // ---------------------------------------------------------------- the boat: deck, rail, canopy (rocks as one group)
  const deck = g(boat.g);
  const WOOD = tone(T.warm, T.ink, 0.4), WOOD_D = tone(T.warm, T.ink, 0.62), WOOD_L = tone(T.warm, T.sun, 0.3);
  // rail behind the travellers
  { const posts: string[] = [], sh: string[] = [];
    for (let x = -10; x < W + 20; x += 34) { posts.push(`M${x - 4} 640 L${x + 4} 640 L${x + 4} 780 L${x - 4} 780Z`); sh.push(`M${x + 1} 640 L${x + 4} 640 L${x + 4} 780 L${x + 1} 780Z`); }
    fill(deck, WOOD, posts.join(' ')); fill(deck, WOOD_D, sh.join(' '));
    fill(deck, WOOD_D, `M-40 628 L${W + 40} 628 L${W + 40} 644 L-40 644Z`);
    fill(deck, WOOD_L, `M-40 624 L${W + 40} 624 L${W + 40} 630 L-40 630Z`);
    fill(deck, T.hot, `M-40 700 L${W + 40} 700 L${W + 40} 708 L-40 708Z`); }
  // deck planks, a patterned carpet and cushions
  { const a: string[] = [], b: string[] = []; let y = 776, h = 10, i = 0;
    while (y < H + 80) { (i % 2 ? a : b).push(`M-40 ${f(y)} L${W + 40} ${f(y)} L${W + 40} ${f(y + h)} L-40 ${f(y + h)}Z`); y += h; h *= 1.14; i++; }
    fill(deck, tone(T.warm, T.paper, 0.2), a.join(' ')); fill(deck, tone(T.warm, T.sun, 0.22), b.join(' ')); }
  fill(deck, tone(T.ink, T.warm, 0.1), poly([[-40, 770], [W + 40, 770], [W + 40, 780], [-40, 780]]));
  fill(deck, T.hot, poly([[60, 880], [500, 880], [540, 990], [10, 990]]));
  fill(deck, tone(T.hot, T.ink, 0.35), poly([[76, 892], [486, 892], [492, 904], [70, 904]]) + poly([[44, 960], [516, 960], [522, 972], [38, 972]]));
  { const d: string[] = []; for (let x = 100; x < 470; x += 40) d.push(poly([[x, 930], [x + 12, 918], [x + 24, 930], [x + 12, 942]]));
    fill(deck, T.sun, d.join(' ')); }
  fill(deck, tone(T.sea, T.deep, 0.2), oval(470, 852, 44, 20)); fill(deck, tone(T.sea, T.paper, 0.3), oval(470, 846, 40, 14));
  fill(deck, T.sun, oval(410, 862, 34, 16)); fill(deck, tone(T.sun, T.paper, 0.4), oval(410, 857, 30, 11));
  // a small tea tray on the carpet
  fill(deck, tone(T.sun, T.warm, 0.3), oval(250, 914, 34, 9)); fill(deck, tone(T.paper, T.sun, 0.3), oval(240, 906, 6, 7) + oval(258, 906, 6, 7));
  fill(deck, tone(T.warm, T.ink, 0.2), `M266 890 Q272 880 280 890 L282 910 L264 910Z`);

  // the travellers
  const woman = figure(deck, { skin: tone(T.warm, T.ink, 0.2), skinFar: tone(T.warm, T.ink, 0.4), top: T.hot, topShade: tone(T.hot, T.ink, 0.3), dress: true, shoe: T.ink, hair: T.ink, hairLong: true, hat: tone(T.sun, T.paper, 0.2), hatBand: T.ink });
  const ribbon = fill(deck, T.ink);
  const man = figure(deck, { skin: tone(T.warm, T.ink, 0.45), skinFar: tone(T.warm, T.ink, 0.6), top: tone(T.sea, T.paper, 0.25), topShade: tone(T.sea, T.deep, 0.35), legs: tone(T.paper, T.warm, 0.25), legsFar: tone(T.paper, T.warm, 0.45), shoe: T.ink, hair: T.ink, hat: T.deep, hatBand: T.paper });
  const phone = fill(deck, T.ink), phoneLit = fill(deck, tone(T.sea, T.paper, 0.5));
  const still = gait({ kind: 'walk' });
  const hairS = spring(18, 3), hemS = spring(26, 4), ribS = spring(22, 3.5), pointS = spring(9, 3.2), camS = spring(7, 3);

  // canopy overhead: beam, striped scalloped valance, two posts
  fill(boat.g, WOOD_D, `M-40 -40 L${W + 40} -40 L${W + 40} 40 L-40 40Z`);
  fill(boat.g, WOOD, `M-40 32 L${W + 40} 32 L${W + 40} 44 L-40 44Z`);
  const val = Array.from({ length: 16 }, (_, i) => ({ n: fill(boat.g, i % 2 ? T.paper : T.hot), x: -40 + i * 38, p: pendulum(14, 2.2) }));
  fill(boat.g, WOOD_D, 'M8 40 L22 40 L22 780 L8 780Z'); fill(boat.g, WOOD_L, 'M8 40 L12 40 L12 780 L8 780Z');
  fill(boat.g, WOOD_D, `M${W - 22} 40 L${W - 8} 40 L${W - 8} 780 L${W - 22} 780Z`);

  const cam = camera(svg, [0, 0, W, H], [10, 16, W - 20, H - 36], DUR);
  const roll = spring(6, 2);

  return {
    draw(t: number, dt: number) {
      const u = cam(t), wind = breeze(t);
      // the boat moves forward (+x), so the scenery slides left, near layers faster
      [sky, far, wall, water, buttress].forEach((l) => parallax(l.g, l.depth, u, -150, 0));
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      gulls.forEach((b) => b.d(b.x + b.v * t, b.y + Math.sin(t * 0.9 + b.ph * 5) * 2, t / 0.6 + b.ph));
      wb.forEach((b) => { const pts: string[] = [];
        for (let x = -200; x <= 900; x += 30) pts.push(`${f(x)} ${f(b.y + Math.sin(x * 0.035 + t * 1.1 + b.i) * 1.5)}`);
        b.n.setAttribute('d', `M${pts.join(' L')} L900 760 L-200 760Z`); });
      refl(t, 140, 780);
      dashN.setAttribute('d', dashes.map((d) => { const x = ((d.x - 30 * t + 900) % 960) - 160; return `M${f(x)} ${f(d.y)} h${f(d.l)} l-2 1.6 h${f(-d.l + 2)}Z`; }).join(' '));

      // gentle roll of the whole boat about the deck centre
      const r = roll.step(Math.sin(t * 1.1) * 0.6 + Math.sin(t * 0.47 + 1) * 0.4, dt);
      boat.g.setAttribute('transform', `rotate(${f(r)} ${W / 2} 800)`);
      val.forEach((v, i) => { const a = v.p.step(wind * 0.8 + Math.sin(t * 2 + i) * 0.3, dt) * 6;
        v.n.setAttribute('d', `M${f(v.x)} 44 L${f(v.x + 38)} 44 L${f(v.x + 38 + a)} 62 Q${f(v.x + 19 + a)} 76 ${f(v.x + a)} 62Z`); });

      // woman: lifts her arm to point up at the wall within the first half second
      { const pose = still.pose(0, 0);
        const S = 3.4; place(woman.g as SVGGElement, 120, 778, 1, S);
        const k = pointS.step(1, dt);
        const hand: P = [42 + 15 * k, 74 - 50 * k];
        const kp = woman.draw(pose, { lean: 0.02 - 0.05 * k, handN: hand, armSwing: 2, hair: hairS.step(3 + wind * 2.4, dt), hem: hemS.step(1 + wind * 1.8, dt), nod: -0.35 * k });
        const rb = ribS.step(-8 - wind * 6, dt), h = kp.hc, pts: P[] = [];
        for (let j = 0; j <= 5; j++) { const v = j / 5; pts.push([h[0] - 5 + rb * v * 0.8 - v * 4, h[1] - 6 + v * 8 + Math.sin(t * 9 + v * 4) * v * 1.2]); }
        ribbon.setAttribute('d', 'M' + pts.map((q) => `${f(120 + (q[0] - 40) * S)} ${f(778 + (q[1] - 120) * S)}`).join(' L') + ' L' + pts.slice().reverse().map((q) => `${f(120 + (q[0] - 40) * S)} ${f(778 + (q[1] - 117.6) * S)}`).join(' L') + 'Z'); }

      // man: raises his phone to his eyes, then holds it steady
      { const pose = still.pose(0, 0);
        const S = 3.3, X = 370, Y = 782; place(man.g as SVGGElement, X, Y, 1, S);
        const k = camS.step(1, dt), hand: P = [44 + 9 * k, 76 - 42 * k];
        const kp = man.draw(pose, { lean: -0.06 * k, handN: hand, handF: [hand[0] - 1.5, hand[1] + 1.2], armSwing: 0, nod: -0.25 * k });
        void kp;
        const w = (x: number, y: number) => `${f(X + (x - 40) * S)} ${f(Y + (y - 120) * S)}`;
        const px = hand[0] + 1.6, py = hand[1] - 4.6;
        phone.setAttribute('d', `M${w(px, py)} L${w(px + 2.2, py - 0.4)} L${w(px + 3.2, py + 8.6)} L${w(px + 1, py + 9)}Z`);
        phoneLit.setAttribute('d', `M${w(px + 0.5, py + 0.8)} L${w(px + 1.4, py + 0.6)} L${w(px + 2.2, py + 7.6)} L${w(px + 1.3, py + 7.8)}Z`); }
    },
  };
}
