// cafe — working from a beach café terrace at golden hour. Under a striped awning and a string of pennants, a
// woman in a sun-yellow top types on her laptop at a round table, iced drink and coffee beside her; she pauses
// to look up at the sea, then carries on. A paddleboarder strokes through the sun's glint, a seaplane and a sailboat drift past
// the islands; the palm, the pennants and the steam all move. No tag.
import { W, H, THEME as T, tone, smoothPath, poly, oval, camera, parallax, DUR, lerp, smooth, clamp, f, el, type P } from '../common.ts';
import { g, fill, cloud, glint, palm, frondPath, gull, breeze, spring, seeded, type Kit } from '../_poster.ts';
import { figure, place, headPath } from '../_figure.ts';
import { joint } from '../../../lib/ink.ts';
import { gait } from '../../../lib/gait.ts';
import { pendulum } from '../../../lib/motion.ts';

const HZ = 456, SUN: P = [344, 452];

export function build(svg: SVGSVGElement, kit: Kit) {
  const rnd = seeded(61);
  const root = g(svg);
  const L = (depth: number) => ({ g: g(root), depth });
  const sky = L(0), sea = L(0.15), terrace = L(0.55), table = L(0.72), fore = L(1.2), top = L(1.0);

  // ---------------------------------------------------------------- sky: horizontal stepped bands and a striped sun
  const skyBands: [number, string][] = [[-100, tone(T.sea, T.paper, 0.52)], [150, tone(T.sea, T.paper, 0.68)], [230, tone(T.paper, T.sun, 0.12)], [296, tone(T.paper, T.warm, 0.25)], [350, tone(T.paper, T.warm, 0.42)], [396, tone(T.warm, T.paper, 0.3)], [430, tone(T.warm, T.sun, 0.3)]];
  skyBands.forEach(([y, c]) => el('rect', { x: -100, y, width: W + 200, height: HZ - y + 4, fill: c }, sky.g));
  fill(sky.g, tone(T.sun, T.paper, 0.35), oval(SUN[0], SUN[1], 44, 44));
  // the art-deco cut: paper-coloured stripes across the sun's lower half, thinning upward
  { const cuts: string[] = []; [[440, 1.6], [446, 2.2], [451, 2.8]].forEach(([y, h]) => cuts.push(`M${SUN[0] - 50} ${y} h100 v${h} h-100Z`));
    fill(sky.g, tone(T.warm, T.sun, 0.3), cuts.join(' ')); }
  const clouds = ([[120, 268, 150, 18, 3], [420, 196, 120, 15, 4.2], [240, 360, 110, 12, 2.2]] as const).map(([x, y, w, h, v]) => ({ n: cloud(sky.g, rnd, w, h, tone(T.paper, T.warm, 0.12), tone(T.warm, T.paper, 0.45)), x, y, v }));
  // a little seaplane crossing the sky: the airline-poster touch
  const plane = g(sky.g), prop = fill(plane, tone(T.ink, T.paper, 0.3), ''), planeBob = spring(10, 3);
  { const B = tone(T.paper, T.sun, 0.15), Bs = tone(T.paper, T.warm, 0.4), I = tone(T.ink, T.deep, 0.2);
    fill(plane, I, 'M-14 6 L-12 14 M-12 14 Z M6 6 L8 14Z');
    fill(plane, I, 'M-15 6 L-13 6 L-11 14 L-13 14Z M5 6 L7 6 L9 14 L7 14Z');
    fill(plane, Bs, 'M-24 14 L16 14 Q20 14 21 16.5 L-22 17 Q-25 16 -24 14Z');
    fill(plane, B, 'M-30 -2 Q-22 -6 4 -6 L20 -5 Q25 -3 24 1 Q22 4 16 4 L-6 4 Q-22 3 -30 -2Z');
    fill(plane, T.hot, 'M-30 -2 Q-22 -4 4 -4 L20 -3 L21 -1 L4 -1.6 Q-20 -1.8 -29.4 -0.6Z');
    fill(plane, Bs, 'M-30 -2 L-36 -14 L-30 -14 L-22 -3Z');
    fill(plane, T.hot, 'M-36 -14 L-30 -14 L-28.4 -10.4 L-34.4 -10.4Z');
    fill(plane, B, 'M-16 -7 L18 -7 L18 -9 L-16 -9Z');
    fill(plane, tone(T.sea, T.paper, 0.5), 'M8 -5 L14 -5 L17 -1 L8 -1Z');
    fill(plane, I, 'M24 -4 L26 -4 L26 4 L24 4Z'); }
  const gulls = [[120, 330, 1.1, 0.2, 8], [160, 312, 0.9, 0.55, 7]].map(([x, y, s, ph, v]) => ({ x, y, ph, v, d: gull(sky.g, tone(T.ink, T.deep, 0.25), s) }));

  // ---------------------------------------------------------------- sea, islands, glint, sailboat
  const isl = tone(tone(T.deep, T.warm, 0.3), T.paper, 0.2), islLit = tone(T.warm, T.paper, 0.2);
  fill(sea.g, isl, smoothPath([[-40, HZ + 2], [-40, 380], [-10, 352], [24, 344], [52, 360], [70, 396], [92, 420], [120, 436], [150, HZ + 2]], false) + 'Z');
  fill(sea.g, islLit, smoothPath([[52, 360], [64, 380], [70, 396], [92, 420], [120, 436], [150, HZ + 2], [140, HZ + 2], [110, 440], [84, 424], [62, 400], [54, 378]], false) + 'Z');
  fill(sea.g, tone(isl, T.paper, 0.3), smoothPath([[430, HZ + 2], [452, 438], [490, 430], [530, 436], [580, HZ + 2]], false) + 'Z');
  const seaB = [[HZ, tone(T.sea, T.sun, 0.42)], [478, tone(T.sea, T.sun, 0.2)], [510, tone(T.sea, T.paper, 0.05)], [548, T.sea]] as const;
  const seaBands = seaB.map(([y, c], i) => ({ n: fill(sea.g, c), y, i }));
  const glintD = glint(sea.g, SUN[0], HZ, 600, tone(T.sun, T.paper, 0.2), T.paper, 16);
  const sail = g(sea.g), sailBob = spring(14, 3);
  fill(sail, tone(T.ink, T.deep, 0.2), 'M-20 0 L22 0 L16 6 L-15 6Z');
  fill(sail, T.paper, 'M1 -3 L1 -52 L24 -4Z');
  fill(sail, tone(T.paper, T.sun, 0.4), 'M-2 -3 L-2 -44 L-20 -4Z');
  fill(sail, T.hot, 'M1 -20 L14 -20 L18 -12 L1 -12Z');
  fill(sail, tone(T.ink, T.deep, 0.2), 'M-0.6 -54 L0.8 -54 L0.8 0 L-0.6 0Z');

  // ---------------------------------------------------------------- terrace: deck, railing
  const WOOD = tone(T.warm, T.ink, 0.38), WOOD_D = tone(T.warm, T.ink, 0.55), DECK = tone(T.warm, T.paper, 0.18), DECK2 = tone(T.warm, T.sun, 0.25);
  { const planks: string[] = [], planks2: string[] = []; let y = 636, h = 8, i = 0;
    while (y < H + 80) { (i % 2 ? planks2 : planks).push(`M-80 ${f(y)} L${W + 80} ${f(y)} L${W + 80} ${f(y + h)} L-80 ${f(y + h)}Z`); y += h; h *= 1.16; i++; }
    fill(terrace.g, DECK, planks.join(' ')); fill(terrace.g, DECK2, planks2.join(' '));
    // long warm light falling across the boards between the balusters' shadows
    const bars: string[] = []; for (let x = -100; x < W + 100; x += 26) bars.push(poly([[x, 640], [x + 9, 640], [x - 60, 760], [x - 76, 760]]));
    fill(terrace.g, tone(DECK, T.ink, 0.12), bars.join(' '), { opacity: 0.55 }); }
  const RAIL = tone(T.paper, T.sun, 0.1), RAIL_SH = tone(T.paper, T.warm, 0.38);
  { const posts: string[] = [], shade: string[] = [];
    for (let x = -12; x < W + 30; x += 24) { posts.push(`M${x - 4} 584 L${x + 4} 584 L${x + 3} 596 Q${x + 6.5} 608 ${x + 3} 620 L${x + 4} 636 L${x - 4} 636 L${x - 3} 620 Q${x - 6.5} 608 ${x - 3} 596Z`); shade.push(`M${x + 1} 584 L${x + 4} 584 L${x + 3} 596 Q${x + 6.5} 608 ${x + 3} 620 L${x + 4} 636 L${x + 1} 636Z`); }
    fill(terrace.g, RAIL, posts.join(' ')); fill(terrace.g, RAIL_SH, shade.join(' '));
    fill(terrace.g, WOOD, `M-80 572 L${W + 80} 572 L${W + 80} 584 L-80 584Z`);
    fill(terrace.g, tone(WOOD, T.sun, 0.35), `M-80 572 L${W + 80} 572 L${W + 80} 575 L-80 575Z`);
    fill(terrace.g, WOOD_D, `M-80 634 L${W + 80} 634 L${W + 80} 642 L-80 642Z`); }

  // palm beyond the rail on the right
  const pal = palm(terrace.g, { base: [548, 640], top: [470, 262], bend: 30, w0: 16, w1: 8, fronds: 11, len: 118, trunk: tone(T.warm, T.ink, 0.5), trunkLit: tone(T.warm, T.sun, 0.25), ring: tone(T.ink, T.warm, 0.2), front: tone(T.deep, T.ink, 0.15), back: tone(T.deep, T.ink, 0.5), nuts: tone(T.warm, T.ink, 0.4), sunSide: -1, seed: 6 });

  // ---------------------------------------------------------------- a paddleboarder gliding through the sun's glint
  const pbG = g(sea.g), pbWake = fill(sea.g, tone(T.sea, T.paper, 0.5));
  sea.g.insertBefore(pbWake, pbG);
  fill(pbG, tone(T.paper, T.sun, 0.2), 'M8 121 Q40 117 78 119.5 Q80 121 76 122.6 Q40 124.6 10 123.4 Q6 122 8 121Z');
  fill(pbG, T.hot, 'M14 121.6 Q40 119.4 74 120.6 L74 121.6 Q40 121 14 122.6Z');
  const pbFig = figure(pbG, { skin: tone(T.warm, T.ink, 0.4), skinFar: tone(T.warm, T.ink, 0.55), top: T.hot, topShade: tone(T.hot, T.ink, 0.3), legs: tone(T.ink, T.deep, 0.3), legsFar: T.ink, shoe: T.ink, hair: T.ink });
  const paddle = el('path', { fill: 'none', stroke: tone(T.ink, T.deep, 0.1), 'stroke-width': 1.6, 'stroke-linecap': 'round' }, pbG), blade = fill(pbG, tone(T.ink, T.deep, 0.1));
  const pbStand = gait({ kind: 'walk' }), pbLean = spring(18, 5);
  const PB_S = 0.54;

  // ---------------------------------------------------------------- the café table, the woman, the laptop
  const S = 2.3, SKIN = tone(T.warm, T.ink, 0.2), SKIN_F = tone(T.warm, T.ink, 0.38), TOP = T.sun, TOP_SH = tone(T.sun, T.warm, 0.45), PANTS = T.paper, PANTS_F = tone(T.paper, T.warm, 0.3);
  const CHAIR = tone(T.warm, T.ink, 0.25), CHAIR_D = tone(T.warm, T.ink, 0.5);
  // the whole table group is drawn at 1 : 1 and scaled up 1.5× about the feet so she fills the frame
  const tbl = g(table.g, { transform: 'translate(180 706) scale(1.5) translate(-180 -706)' });
  // floor shadows (sun behind-right → shadows fall toward the viewer, to the left)
  fill(tbl, tone(DECK, T.ink, 0.2), `M210 708 Q330 700 420 712 Q330 736 180 744 Q140 742 210 708Z`);
  // rattan chair: back hoop behind her, woven panels, legs
  const chairBack = 'M118 470 Q112 520 124 572 L140 612 L156 612 L142 570 Q134 524 140 482 Q132 470 118 470Z';
  fill(tbl, CHAIR, chairBack);
  { const weave: string[] = []; // fine cane bands, lighter than the frame, so the back reads as woven rattan
    for (let y = 474; y < 612; y += 5) weave.push(`M100 ${y} L170 ${y - 6} L170 ${y - 4} L100 ${y + 2}Z`);
    const cp = el('clipPath', { id: 'cf-chair' }, kit.defs); el('path', { d: chairBack }, cp);
    fill(g(tbl, { 'clip-path': 'url(#cf-chair)' }), tone(CHAIR, T.sun, 0.3), weave.join(' ')); }
  fill(tbl, CHAIR_D, 'M136 612 L144 612 L134 706 L128 706Z M206 612 L214 612 L226 704 L220 704Z');
  fill(tbl, CHAIR, 'M126 600 L218 600 Q222 608 216 614 L130 614 Q122 608 126 600Z');
  // legs (wide linen trousers): far leg straight down, near leg crossed over
  const legFar = el('path', { fill: 'none', stroke: PANTS_F, 'stroke-width': 26, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, tbl);
  const footFar = fill(tbl, SKIN_F);
  const legNear = el('path', { fill: 'none', stroke: PANTS, 'stroke-width': 28, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, tbl);
  const shinNear = el('path', { fill: 'none', stroke: PANTS, 'stroke-width': 21, 'stroke-linecap': 'round' }, tbl);
  const footNear = fill(tbl, SKIN), sandal = fill(tbl, T.hot);
  // table: pedestal and round top
  fill(tbl, tone(T.ink, T.deep, 0.2), 'M318 604 L326 604 L328 700 L316 700Z M290 700 Q322 692 354 700 L354 706 L290 706Z');
  fill(tbl, tone(T.paper, T.warm, 0.35), 'M236 596 L408 596 L404 606 L240 606Z');
  fill(tbl, T.paper, 'M232 590 Q320 584 412 590 L410 597 Q320 592 234 597Z');
  // things on the table: iced drink, coffee on a saucer
  fill(tbl, tone(T.sea, T.paper, 0.6), 'M352 590 L349 552 L367 552 L364 590Z');
  fill(tbl, T.warm, 'M350.5 570 L365.5 570 L364 590 L352 590Z');
  fill(tbl, tone(T.warm, T.sun, 0.5), 'M351.5 575 L364.8 575 L364.6 578 L351.7 578Z');
  fill(tbl, T.hot, 'M360 552 L362 552 L370 534 L368 533Z');
  fill(tbl, T.sea, oval(358, 554, 5, 3.4));
  fill(tbl, tone(T.paper, T.ink, 0.1), 'M378 589 Q392 586 406 589 L404 591 L380 591Z');
  fill(tbl, T.paper, 'M382 588 L383 574 L401 574 L400 588Z');
  fill(tbl, tone(T.paper, T.warm, 0.3), 'M400 577 Q408 577 407 581 Q406 585 399.6 585 L399.7 583 Q404 583 404.4 581 Q404.6 579 400 579.6Z');
  const steam = Array.from({ length: 3 }, (_, i) => ({ n: fill(tbl, T.paper), ph: i / 3 }));
  // laptop seen side-on: base, open lid tilted back toward the view, screen light on the inside edge
  fill(tbl, tone(T.paper, T.ink, 0.18), 'M232 584 L292 584 Q294 588 290 589 L234 589 Q230 587 232 584Z');
  fill(tbl, tone(T.paper, T.ink, 0.3), 'M288 586 L308 534 Q310 531 313 533 L294 588Z');
  fill(tbl, tone(T.sea, T.paper, 0.55), 'M288.6 584 L307.6 535 L309 536 L290.4 585Z');
  fill(tbl, T.sun, oval(302, 562, 2.4, 2.4));
  // the woman herself (drawn per frame)
  const wom = g(tbl);
  const armFar = [el('path', { fill: 'none', stroke: SKIN_F, 'stroke-width': 10, 'stroke-linecap': 'round' }, wom), el('path', { fill: 'none', stroke: SKIN_F, 'stroke-width': 8, 'stroke-linecap': 'round' }, wom)];
  const handFar = fill(wom, SKIN_F);
  const hairBack = fill(wom, T.ink);
  const neck = el('path', { fill: 'none', stroke: SKIN, 'stroke-width': 8.5, 'stroke-linecap': 'round' }, wom);
  const torso = fill(wom, TOP), torsoSh = fill(wom, TOP_SH);
  const head = fill(wom, SKIN), eye = fill(wom, T.ink), lip = fill(wom, T.hot), hairTop = fill(wom, T.ink), shades = fill(wom, tone(T.ink, T.deep, 0.4)), earring = fill(wom, T.paper);
  const armNear = [el('path', { fill: 'none', stroke: SKIN, 'stroke-width': 10, 'stroke-linecap': 'round' }, wom), el('path', { fill: 'none', stroke: SKIN, 'stroke-width': 8, 'stroke-linecap': 'round' }, wom)];
  const handNear = fill(wom, SKIN), bangle = fill(wom, T.sun);
  const hairS = spring(16, 3), headS = spring(30, 7), leanS = spring(20, 6), footP = pendulum(9, 1.2);

  // palm-leaf shadows dappling the boards, swaying with the breeze
  const leafSh = [[-160, 290, 0.15, 70], [-136, 260, 0.25, 64], [-178, 240, 0.1, 60]].map(([deg, len, droop, w]) => ({ n: fill(terrace.g, tone(DECK, T.ink, 0.16)), a: (deg * Math.PI) / 180, len, droop, w, s: spring(9, 2.4) }));

  // ---------------------------------------------------------------- foreground: potted plant, awning, pennants
  fill(fore.g, tone(T.hot, T.warm, 0.35), 'M-10 870 L96 870 L86 980 L0 980Z');
  fill(fore.g, tone(T.hot, T.ink, 0.25), 'M-14 862 L100 862 L100 878 L-14 878Z');
  const leaves = [[-110, 120, 0.15, 40, T.deep], [-80, 140, 0.2, 44, tone(T.deep, T.ink, 0.35)], [-55, 130, 0.35, 40, T.deep], [-135, 100, 0.1, 34, tone(T.deep, T.ink, 0.35)], [-30, 110, 0.5, 34, tone(T.deep, T.ink, 0.15)]] as const;
  const lv = leaves.map(([deg, len, droop, w, c]) => ({ n: fill(fore.g, c), a: (deg * Math.PI) / 180, len, droop, w, s: spring(12, 2.6) }));
  // pennant string, sagging, each flag on its own pendulum
  const flagCols = [T.hot, T.sun, T.sea, T.paper, T.warm];
  const flags = Array.from({ length: 13 }, (_, i) => { const u = i / 12, x = -10 + u * 560, y = 126 + Math.sin(u * Math.PI) * 46 - u * 16; return { x, y, n: fill(top.g, flagCols[i % 5]), p: pendulum(16 + (i % 3) * 3, 1.4) }; });
  const string = el('path', { fill: 'none', stroke: tone(T.ink, T.warm, 0.3), 'stroke-width': 1.4 }, top.g);
  top.g.insertBefore(string, top.g.firstChild);
  string.setAttribute('d', 'M' + flags.map((q) => `${f(q.x)} ${f(q.y)}`).join(' L'));
  // striped awning across the top with a scalloped valance
  { const st: string[] = [], st2: string[] = []; for (let x = -80, i = 0; x < W + 80; x += 30, i++) (i % 2 ? st2 : st).push(`M${x} -40 L${x + 30} -40 L${x + 30} 44 L${x} 44Z`);
    fill(top.g, T.hot, st.join(' ')); fill(top.g, T.paper, st2.join(' ')); }
  const valance = [fill(top.g, T.hot), fill(top.g, T.paper)], valS = pendulum(6, 1.2);
  fill(top.g, tone(T.hot, T.ink, 0.35), `M-80 40 L${W + 80} 40 L${W + 80} 46 L-80 46Z`);

  const cam = camera(svg, [0, 0, W, H], [26, 40, W - 60, H - 106], DUR);
  const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  return {
    draw(t: number, dt: number) {
      const u = cam(t), wind = breeze(t);
      [sky, sea, terrace, table, fore, top].forEach((l) => parallax(l.g, l.depth, u, -16, -4));
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      { const x = 70 + t * 34, y = 250 - t * 6 + planeBob.step(Math.sin(t * 1.1) * 2, dt);
        plane.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(-2 + Math.sin(t * 0.9) * 1.2)}) scale(1.35)`);
        const k = Math.abs(Math.cos(t * 41)); prop.setAttribute('d', `M25.4 ${f(-9 * (0.4 + k * 0.6))} L27 ${f(-9 * (0.4 + k * 0.6))} L27 ${f(9 * (0.4 + k * 0.6))} L25.4 ${f(9 * (0.4 + k * 0.6))}Z`); }
      gulls.forEach((b) => b.d(b.x + b.v * t, b.y + Math.sin(t * 0.8 + b.ph * 5) * 2, t / 0.6 + b.ph));
      seaBands.forEach((b) => { const pts: string[] = []; for (let x = -80; x <= W + 80; x += 30) pts.push(`${f(x)} ${f(b.y + (b.i ? Math.sin(x * 0.04 + t * 0.9 + b.i) * 1.4 : 0))}`); b.n.setAttribute('d', `M${pts.join(' L')} L${W + 80} 640 L-80 640Z`); });
      glintD(t);
      { const x = 26 + t * 5, y = 520 + sailBob.step(Math.sin(t * 1.5) * 1.8, dt); sail.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(Math.sin(t * 1.2) * 2)}) scale(0.9)`); }
      pal(t, dt, wind);

      // paddleboarder: a steady stroke cycle (reach, pull, recover), the board gliding a little faster on each pull
      { const per = 1.7, ph = (t / per + 0.15) % 1, pull = ph < 0.5, v = pull ? smooth(0, 1, ph / 0.5) : smooth(0, 1, (ph - 0.5) / 0.5);
        const x = 282 + t * 9 + Math.sin((t / per) * Math.PI * 2) * 1.2, y = 503 + Math.sin(t * 1.4) * 0.6;
        place(pbG, x, y, 1, PB_S);
        const bx = pull ? lerp(68, 26, v) : lerp(26, 68, v), by = pull ? 127 : 127 - 16 * Math.sin(Math.PI * v);
        const ln = pbLean.step(pull ? 0.32 : 0.14, dt);
        const pose = pbStand.pose(0.25, 0); pose.feet[0].ankle = [36, 118.6]; pose.feet[1].ankle = [47, 118.6]; pose.hip[1] += 2.5;
        const B: P = [48 + (bx - 46) * 0.32, 99 - ln * 8], dl = Math.hypot(B[0] - bx, B[1] - by), d: P = [(B[0] - bx) / dl, (B[1] - by) / dl];
        const Tg: P = [B[0] + d[0] * 26, B[1] + d[1] * 26];
        pbFig.draw(pose, { lean: ln, handN: B, handF: Tg, nod: 0.15 });
        paddle.setAttribute('d', `M${f(bx)} ${f(by)} L${f(Tg[0] + d[0] * 3)} ${f(Tg[1] + d[1] * 3)} M${f(Tg[0] + d[0] * 3 - 2.4)} ${f(Tg[1] + d[1] * 3 + 0.6)} l4.8 -1.2`);
        blade.setAttribute('d', oval(bx, by + 2, 1.8, 5));
        const wx0 = x - 32 * PB_S * 0, ww: string[] = [];
        ww.push(`M${f(x - 14)} ${f(y + 1.6)} q-20 2 -36 5 q16 -1 36 -3Z`, `M${f(x + 16)} ${f(y + 1)} q4 -1 8 0 q-4 1.4 -8 0.6Z`);
        if (pull) { const sx = x + (bx - 40) * PB_S; ww.push(oval(sx, y + 2.2, 2 + v * 3, 0.9 + v * 0.4)); }
        pbWake.setAttribute('d', ww.join(' ')); void wx0; }

      // the woman: types, pauses to look up at the sea around 2 s, then types again
      { const look = smooth(1.7, 2.2, t) * (1 - smooth(3.0, 3.5, t));
        const lean = leanS.step(0.2 - look * 0.12, dt);
        const HIP: P = [186, 600];
        const SH: P = [HIP[0] + Math.sin(lean) * 66, HIP[1] - Math.cos(lean) * 66];
        const R = (x: number, y: number): P => { const c = Math.cos(lean), s = Math.sin(lean); return [HIP[0] + x * c - y * s, HIP[1] + x * s + y * c]; };
        const tor = [R(-14, 2), R(-15, -30), R(-12, -60), R(-4, -66.5), R(8, -66), R(14, -58), R(17, -44), R(13, -30), R(12, -12), R(15, 2)];
        torso.setAttribute('d', smoothPath(tor as P[], true, 0.7));
        torsoSh.setAttribute('d', smoothPath([R(-14, 2), R(-15, -30), R(-12, -60), R(-6, -64), R(-7, -30), R(-6, 2)] as P[], true, 0.7));
        // legs
        const knee: P = [244, 600], ankleF: P = [250, 694];
        legFar.setAttribute('d', `M${f(HIP[0] + 4)} ${f(HIP[1] + 2)} L${f(knee[0] - 6)} ${f(knee[1] + 4)} L${f(ankleF[0])} ${f(ankleF[1] - 8)}`);
        footFar.setAttribute('d', `M${f(ankleF[0] - 6)} ${f(ankleF[1] - 4)} L${f(ankleF[0] + 8)} ${f(ankleF[1] - 2)} Q${f(ankleF[0] + 18)} ${f(ankleF[1] + 2)} ${f(ankleF[0] + 14)} ${f(ankleF[1] + 6)} L${f(ankleF[0] - 6)} ${f(ankleF[1] + 6)}Z`);
        const swingFoot = footP.step(Math.sin(t * 1.3) * 0.8, dt);
        const kn: P = [246, 590], an: P = [284 + swingFoot * 6, 652 + Math.abs(swingFoot) * 2];
        legNear.setAttribute('d', `M${f(HIP[0])} ${f(HIP[1] - 6)} L${f(kn[0])} ${f(kn[1])}`);
        shinNear.setAttribute('d', `M${f(kn[0])} ${f(kn[1])} L${f(an[0])} ${f(an[1])}`);
        const fa = Math.atan2(an[1] - kn[1], an[0] - kn[0]) - Math.PI / 2 + 0.3, c = Math.cos(fa), s = Math.sin(fa), FT = (x: number, y: number) => `${f(an[0] + x * c - y * s)} ${f(an[1] + 6 + x * s + y * c)}`;
        footNear.setAttribute('d', `M${FT(-5, -4)} L${FT(5, -2)} Q${FT(17, 4)} ${FT(14, 8)} L${FT(-4, 7)}Z`);
        sandal.setAttribute('d', `M${FT(-5, 5)} L${FT(14, 6)} L${FT(14, 9)} L${FT(-5, 9)}Z M${FT(3, -3)} L${FT(6, -2)} L${FT(9, 6)} L${FT(6, 6)}Z`);
        // head: neck, profile, hair in a low ponytail that swings in the breeze, sunglasses pushed up
        const nod = headS.step(0.12 - look * 0.32, dt);
        const NB = R(4, -64), NT = R(8, -76);
        neck.setAttribute('d', `M${f(NB[0])} ${f(NB[1])} L${f(NT[0])} ${f(NT[1])}`);
        const HC: P = [NT[0] + 3 + Math.sin(nod) * 10, NT[1] - 13 + (1 - Math.cos(nod)) * 6];
        const rotH = (x: number, y: number): string => { const cc = Math.cos(nod * 0.8), ss = Math.sin(nod * 0.8); return `${f(HC[0] + (x * cc - y * ss) * S)} ${f(HC[1] + (x * ss + y * cc) * S)}`; };
        head.setAttribute('d', headPath(0, 0, 1).replace(/(-?\d+\.\d+) (-?\d+\.\d+)/g, (_, a, b) => rotH(+a, +b)));
        hairTop.setAttribute('d', `M${rotH(4.7, -4.6)} C${rotH(3.4, -9)} ${rotH(-4, -9.8)} ${rotH(-6.2, -4.6)} C${rotH(-7.2, -1.4)} ${rotH(-6.4, 2.8)} ${rotH(-4.2, 4.8)} L${rotH(-2.2, 2.2)} C${rotH(-2.4, -0.4)} ${rotH(-1, -2.4)} ${rotH(1.2, -3.4)} C${rotH(2.6, -2.8)} ${rotH(4, -3.4)} ${rotH(4.7, -4.6)}Z`);
        const hl = hairS.step(1.2 + wind * 1.8 - look * 1.2, dt);
        hairBack.setAttribute('d', `M${rotH(-5.4, -2)} C${rotH(-9, -1)} ${rotH(-9.6 - hl * 0.4, 6)} ${rotH(-8.6 - hl, 15)} C${rotH(-8 - hl * 0.8, 17.4)} ${rotH(-6 - hl * 0.5, 16)} ${rotH(-5.4 - hl * 0.3, 12)} C${rotH(-5, 8)} ${rotH(-3.6, 4)} ${rotH(-3.2, 2)}Z`);
        eye.setAttribute('d', `M${rotH(2.2, -1.2)} Q${rotH(3.4, -2.0)} ${rotH(4.3, -1.0)} Q${rotH(3.4, -0.6)} ${rotH(2.2, -1.2)}Z M${rotH(1.8, -2.9)} Q${rotH(3.4, -3.8)} ${rotH(4.8, -2.8)} L${rotH(4.7, -2.4)} Q${rotH(3.4, -3.2)} ${rotH(1.9, -2.5)}Z`);
        lip.setAttribute('d', `M${rotH(5.5, 3.0)} L${rotH(5.9, 3.1)} L${rotH(5.4, 3.7)} L${rotH(5.7, 4.3)} L${rotH(5.0, 4.0)}Z`);
        shades.setAttribute('d', `M${rotH(-1, -7.6)} Q${rotH(2, -9.2)} ${rotH(4.6, -7.2)} L${rotH(4.4, -5.6)} Q${rotH(2, -6.4)} ${rotH(-0.6, -6)}Z`);
        earring.setAttribute('d', oval(+rotH(-0.6, 3.2).split(' ')[0], +rotH(-0.6, 3.2).split(' ')[1], 1.6, 1.6));
        // hands on the keyboard: quick, uneven key presses that stop while she looks up
        const typing = 1 - smooth(1.55, 1.8, t) * (1 - smooth(3.1, 3.4, t));
        const press = (ph: number) => { const k = t * 7.5 + ph, i = Math.floor(k), fr = k - i; return hash(i + ph * 13) > 0.35 ? Math.pow(Math.sin(fr * Math.PI), 2) : 0; };
        const drift = (ph: number) => { const k = t * 1.7 + ph, i = Math.floor(k), fr = smooth(0, 1, (k - i) / 0.4); return lerp(hash(i * 3 + ph) * 10, hash(i * 3 + 3 + ph) * 10, fr); };
        const restN: P = [252 - look * 4, 577 - look * 2], restF: P = [264 - look * 3, 576 - look * 2];
        const hN: P = [restN[0] + drift(0) * typing - 4, restN[1] + press(0) * 2.6 * typing];
        const hF: P = [restF[0] + drift(5) * typing - 4, restF[1] + press(0.5) * 2.4 * typing];
        const arm = (n: SVGElement[], hand: SVGElement, sh: P, h: P) => { const e = joint(sh, h, 33, 32, -1); n[0].setAttribute('d', `M${f(sh[0])} ${f(sh[1])} L${f(e[0])} ${f(e[1])}`); n[1].setAttribute('d', `M${f(e[0])} ${f(e[1])} L${f(h[0])} ${f(h[1])}`); hand.setAttribute('d', `M${f(h[0] - 3)} ${f(h[1] - 3.4)} Q${f(h[0] + 6)} ${f(h[1] - 4)} ${f(h[0] + 8)} ${f(h[1] + 1)} Q${f(h[0] + 4)} ${f(h[1] + 4)} ${f(h[0] - 3)} ${f(h[1] + 3.4)}Z`); return e; };
        arm(armFar, handFar, R(2, -58), hF);
        const eN = arm(armNear, handNear, R(-1, -57), hN);
        const bx = lerp(eN[0], hN[0], 0.84), by = lerp(eN[1], hN[1], 0.84);
        bangle.setAttribute('d', `M${f(bx - 1.2)} ${f(by - 4.6)} L${f(bx + 1.6)} ${f(by - 4.2)} L${f(bx + 1.2)} ${f(by + 4.6)} L${f(bx - 1.6)} ${f(by + 4.2)}Z`); }

      // steam curls off the coffee
      steam.forEach((s) => { const k = (t * 0.45 + s.ph) % 1, y0 = 570 - k * 46, sway = Math.sin(t * 1.6 + s.ph * 6) * 3 + k * 6 * wind, w = 2.6 * (1 - k * 0.6);
        s.n.setAttribute('d', `M${f(391 + sway)} ${f(y0)} q${f(-6)} -8 0 -16 q${f(6)} -8 0 -16 l${f(w)} 0.6 q${f(6)} 8 0 16 q${f(-6)} 8 0 16Z`); s.n.setAttribute('opacity', f(Math.sin(k * Math.PI) * 0.75)); });

      leafSh.forEach((q, i) => { const fl = q.s.step(wind * 0.06 + Math.sin(t * 0.7 + i) * 0.02, dt); q.n.setAttribute('d', frondPath([620, 900], q.a + fl, q.len, -q.droop * 0.3, q.w, 12)); });
      // foreground plant and pennants in the breeze
      lv.forEach((q, i) => { const fl = q.s.step(wind * 0.07 + Math.sin(t * 0.8 + i) * 0.02, dt); q.n.setAttribute('d', frondPath([44, 872], q.a + fl, q.len, q.droop, q.w, 12)); });
      flags.forEach((q, i) => { const a = q.p.step(wind * 1.6 + Math.sin(t * 2.1 + i * 0.7) * 0.8, dt) * 0.35;
        const c = Math.cos(a), s = Math.sin(a), Pt = (x: number, y: number) => `${f(q.x + x * c - y * s)} ${f(q.y + x * s + y * c)}`;
        q.n.setAttribute('d', `M${Pt(-9, 0)} L${Pt(9, 0)} L${Pt(0, 22)}Z`); });
      { const a = valS.step(wind * 0.8, dt), A: string[] = [], B: string[] = [];
        for (let x = -80, i = 0; x < W + 80; x += 30, i++) { const sw = a * 2 + Math.sin(t * 2 + i * 0.6) * 0.6; (i % 2 ? B : A).push(`M${x} 44 L${x + 30} 44 L${x + 30} 54 Q${f(x + 15 + sw)} ${f(76 + Math.abs(sw))} ${x} 54Z`); }
        valance[0].setAttribute('d', A.join(' ')); valance[1].setAttribute('d', B.join(' ')); }
      void clamp;
    },
  };
}
