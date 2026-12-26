// s09 patong: Phuket's big, lively bay seen from a hotel rooftop pool. A crescent of sand packed with
// striped umbrellas, a parasail over the bay, jet skis carving, longtails moored in the shallows, a
// tuk-tuk on the beach road, resorts on the green headland. "$150" tag at ?tag=.
import { el, pen, shape, blot, paint, limb, f, pt, PAPER } from '../../../../lib/ink.ts';
import { seeded, spring } from '../../../../lib/motion.ts';
import { W, H, SP, TANG, TURQ, TURQ_FAR, TURQ_SHALLOW, TURQ_DEEP, PAPER_HEX, SUN, camera, DUR, TAG_T, priceTag, smoothPath, sampleSmooth, oval, lerp, smooth } from '../common.ts';
import { g, clump, SAND, SAND_WET, jungleHill, palm, umbrella, lounger, sunbather, beachWalker, parasail, towBoat, jetSki, ripples, sky, cloud, gull } from './beachkit.ts';

type P = [number, number];

/** Builds the Patong picture into svg. opts.tag false leaves the price tag out; opts.cam false leaves the viewBox alone. */
export function buildPatong(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }, opts: { tag?: boolean; cam?: boolean } = {}) {
  const rnd = seeded(150);
  const HOR = 282;
  const SHORE: P[] = [[-80, 598], [40, 636], [180, 664], [320, 662], [430, 640], [510, 606], [600, 560]];
  const BACK: P[] = [[-80, 694], [40, 734], [180, 764], [320, 762], [430, 738], [510, 700], [600, 652]];
  const shorePoly = sampleSmooth(SHORE, false, 10), backPoly = sampleSmooth(BACK, false, 10);
  const at = (poly: P[], x: number) => { for (let i = 0; i < poly.length - 1; i++) { const a = poly[i], b = poly[i + 1]; if (x >= a[0] && x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return poly[poly.length - 1][1]; };
  const shoreY = (x: number) => at(shorePoly, x), backY = (x: number) => at(backPoly, x);

  sky(svg, ink.defs, 'pt-sky', HOR + 4, W, [[0, '#F8F4EB'], [0.65, '#F6EEDF'], [1, '#F2E3CB']]);
  const scene = g(svg, { filter: ink.filter });
  const L = (n: number) => Array.from({ length: n }, () => g(scene));
  const [cloudL, birdL, farL, seaL, rippleL, wakeL, boatL, hillL, sandL, umbL, peopleL, palmL, roadL, roofL, poolL, fgL] = L(16);

  const clouds = ([[330, 64, 1.1], [480, 150, 0.8], [240, 150, 0.6], [70, 190, 0.7]] as const).map(([x, y, s]) => ({ n: cloud(cloudL, rnd, s), x, y, v: 1 + rnd(0, 1) }));
  const gulls = [gull(birdL), gull(birdL)];

  // hills: a faint headland far out on the left, the big green headland on the right with resorts on its slope
  jungleHill(farL, rnd, [[-80, HOR], [-50, 262], [-10, 248], [40, 250], [90, 262], [140, HOR]], { opacity: 0.45, bumps: 14 });
  jungleHill(hillL, rnd, [[292, 604], [306, 566], [322, 528], [344, 486], [362, 452], [384, 424], [404, 390], [428, 360], [452, 330], [478, 306], [504, 286], [532, 268], [562, 256], [600, 246], [634, 252], [634, 640], [520, 640], [440, 630], [370, 618]], { shade: 'left', bumps: 38 });
  // boulders where the headland meets the water
  { const rk: string[] = []; const foot: P[] = [[288, 606], [330, 612], [370, 619], [410, 625], [450, 631], [490, 636], [530, 640]];
    for (let i = 0; i < 26; i++) { const u = i / 25, j = Math.min(foot.length - 2, Math.floor(u * (foot.length - 1))), v = u * (foot.length - 1) - j, x = lerp(foot[j][0], foot[j + 1][0], v) + rnd(-4, 4), y = lerp(foot[j][1], foot[j + 1][1], v) + rnd(-2, 3), w = rnd(7, 15);
      rk.push(`M${f(x - w / 2)} ${f(y + 2)} Q${f(x - w * 0.45)} ${f(y - w * 0.55)} ${f(x)} ${f(y - w * 0.6)} Q${f(x + w * 0.5)} ${f(y - w * 0.5)} ${f(x + w / 2)} ${f(y + 2)}Z`); }
    shape(hillL, SP * 0.6).setAttribute('d', rk.join(' ')); }
  // surf breaking along the headland's foot
  const footSurf = Array.from({ length: 9 }, () => el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round', 'stroke-width': SP * 1.1 }, hillL));
  // a few ridge shadows so the headland reads as land, not a flat sheet
  pen(hillL, SP * 0.5).setAttribute('d', 'M360 470 Q392 470 420 430 M410 520 Q450 500 470 450 M470 560 Q505 520 520 470 M450 380 Q480 370 500 330');
  const resorts: Array<[number, number, number]> = [[392, 470, 16], [430, 418, 14], [470, 376, 12], [458, 470, 18], [508, 430, 15], [500, 510, 20], [548, 470, 16], [560, 380, 12]];
  resorts.forEach(([x, y, w], i) => {
    const R = g(hillL), h = w * 0.62;
    shape(R, SP * 0.65).setAttribute('d', `M${x} ${y} L${x} ${f(y - h)} L${x + w} ${f(y - h)} L${x + w} ${y}Z`);
    paint(R, i % 2 ? TANG : TURQ_DEEP, SP * 0.5).setAttribute('d', `M${x - 2} ${f(y - h)} L${x + w / 2} ${f(y - h - w * 0.32)} L${x + w + 2} ${f(y - h)}Z`);
    pen(R, SP * 0.35).setAttribute('d', [0.3, 0.62].map((u) => `M${x + 2} ${f(y - h * u)} L${x + w - 2} ${f(y - h * u)}`).join(' '));
  });

  // sea
  el('path', { d: `M-80 ${HOR} L${W + 80} ${HOR} L${W + 80} 360 L-80 360Z`, fill: TURQ_FAR }, seaL);
  el('path', { d: `M-80 358 L${W + 80} 358 L${W + 80} 620 ` + SHORE.slice().reverse().map((p) => `L${pt(p)}`).join(' ') + ' Z', fill: TURQ }, seaL);
  pen(seaL, SP * 0.9).setAttribute('d', `M-80 ${HOR} L${W + 80} ${HOR}`);
  const shal = SHORE.map(([x, y]): P => [x, y - 30]);
  el('path', { d: smoothPath(shal, false) + ' L600 560 ' + SHORE.slice().reverse().map((p) => `L${pt(p)}`).join(' ') + 'Z', fill: TURQ_SHALLOW }, seaL);
  pen(farL, SP * 0.55).setAttribute('d', 'M168 279 L214 279 L210 284 L172 284Z M178 279 L180 273 L204 273 L206 279 M186 273 L186 269 L194 269 L194 273');
  const inSea = (x: number, y: number) => y > HOR + 3 && y < shoreY(x) - 34 && !(x > 300 && y > 640 - (x - 300) * 1.3);
  const rip = ripples(rippleL, rnd, 140, HOR + 4, 640, inSea, W);

  // longtails moored in the shallows, bows to the beach
  const moored = [[60, 612, 1], [128, 628, -1], [214, 636, 1]].map(([x, y, d]) => {
    const B = g(boatL), s = 0.42;
    shape(B, SP * 0.9 / s).setAttribute('d', 'M-94 -12 Q-20 -8 50 -12 Q80 -15 92 -34 Q97 -46 103 -55 Q108 -53 104 -46 Q99 -30 92 -13 Q84 3 62 6 L-82 6 Q-94 4 -94 -12Z');
    paint(B, TURQ_DEEP, SP * 0.6 / s).setAttribute('d', 'M-93 -10 Q-20 -6 50 -10 Q74 -12 86 -24 L88 -18 Q74 -5.5 50 -4 Q-20 -1 -92 -4Z');
    paint(B, TANG, SP * 0.5 / s).setAttribute('d', 'M91 -30 L96 -33 L98 -28 L93 -25Z M95 -38 L100 -41 L101 -36 L96 -33Z');
    shape(B, SP * 0.6 / s).setAttribute('d', 'M-40 -12 L-38 -32 L30 -32 L32 -12 M-44 -32 L36 -32');
    return { B, x, y, d, s, p: spring(12, 2) };
  });

  // sand crescent
  el('path', { d: smoothPath(SHORE, false) + ' ' + BACK.slice().reverse().map((p) => `L${pt(p)}`).join(' ') + 'Z', fill: SAND, stroke: 'currentColor', 'stroke-width': SP * 0.7 }, sandL);
  el('path', { d: smoothPath(SHORE, false) + ' ' + SHORE.slice().reverse().map(([x, y]) => `L${f(x)} ${f(y + 9)}`).join(' ') + 'Z', fill: SAND_WET }, sandL);
  const wash = el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round', 'stroke-width': SP * 1.2 }, sandL), wash2 = pen(sandL, SP * 0.4);
  const grains: string[] = []; for (let i = 0; i < 260; i++) { const x = rnd(-20, 560), y = lerp(shoreY(x) + 10, backY(x) - 2, rnd(0, 1)); grains.push(`M${f(x)} ${f(y)} l0.6 0.2`); }
  pen(sandL, SP * 0.45).setAttribute('d', grains.join(' '));

  // umbrellas: two packed rows following the crescent
  const COLS = [TANG, SUN, TURQ, TANG, PAPER_HEX, SUN, TURQ_DEEP];
  const rowsU: Array<[number, number, number]> = [];
  for (let x = -30; x < 520; x += 25) rowsU.push([x + rnd(-3, 3), 0.4, 11]);
  for (let x = -20; x < 500; x += 28) rowsU.push([x + 13 + rnd(-3, 3), 0.8, 13]);
  rowsU.forEach(([x, v, r], i) => {
    const y = lerp(shoreY(x), backY(x), v);
    if (i % 3 !== 1) lounger(umbL, x + r * 0.15, y + r * 0.35, 21);
    if (i % 4 === 0) sunbather(umbL, x + r * 0.15, y + r * 0.35, 21, [TANG, TURQ_DEEP, SUN][i % 3], (['long', 'hat', 'short'] as const)[i % 3]);
    umbrella(umbL, x, y, r, COLS[i % COLS.length], ((i % 5) - 2) * 0.03);
  });

  // people strolling the waterline (gait-solved), swimmers in the shallows
  const walkers = [
    beachWalker(peopleL, 70, 650, 1, 0.33, 0.1, { suit: TANG, bottom: 'bikini', hair: 'long' }),
    beachWalker(peopleL, 96, 655, 1, 0.34, 0.55, { suit: TURQ_DEEP, bottom: 'shorts', hair: 'short' }),
    beachWalker(peopleL, 372, 652, -1, 0.33, 0.3, { suit: SUN, bottom: 'sarong', hair: 'bun' }),
  ];
  const swimmers = [[262, 630, 0], [300, 616, 1.2], [176, 612, 2.1], [338, 628, 0.6]].map(([x, y, ph]) => ({ x, y, ph, head: el('path', { fill: PAPER_HEX, stroke: 'currentColor', 'stroke-width': SP * 0.7 }, peopleL), hair: blot(peopleL), ring: el('ellipse', { fill: 'none', stroke: PAPER_HEX, 'stroke-width': SP * 0.6 }, peopleL), b: spring(16, 3) }));

  // parasail and tow boat, two jet skis
  const flyer = parasail(boatL, 1);
  const boat = towBoat(boatL, 0.7), canopy = { x: spring(6, 4, 150), y: spring(6, 4, 150) };
  const boatWake = Array.from({ length: 14 }, () => el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round' }, wakeL));
  const skis = [jetSki(boatL, 0.95, SUN), jetSki(boatL, 0.8, TANG)];
  const sprays = skis.map(() => Array.from({ length: 16 }, () => el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round' }, wakeL)));

  // palms along the back of the beach
  const palms = [[-10, 0], [66, 1], [150, 0], [246, 1], [356, 0], [452, 1]].map(([x, i]) => { const ry = backY(x) + 6; return palm(palmL, rnd, [x, ry], [x + (i ? 10 : -8), ry - 92 - (i ? 14 : 0)], i ? 12 : -10, 8, 0.95); });

  // beach road with a tuk-tuk, then the rooftop parapet, deck and pool in the foreground
  el('path', { d: smoothPath(BACK, false) + ' ' + BACK.slice().reverse().map(([x, y]) => `L${f(x)} ${f(y + 48)}`).join(' ') + 'Z', fill: '#E9E2D2', stroke: 'currentColor', 'stroke-width': SP * 0.7 }, roadL);
  const dash = pen(roadL, SP * 0.5); dash.setAttribute('stroke-dasharray', '6 7'); dash.setAttribute('d', smoothPath(BACK.map(([x, y]): P => [x, y + 25]), false));
  const tuk = g(roadL);
  paint(tuk, TANG, SP * 0.8).setAttribute('d', 'M-14 -2 L-14 -14 Q-14 -18 -10 -18 L8 -18 Q14 -18 16 -10 L18 -2Z');
  shape(tuk, SP * 0.6).setAttribute('d', 'M-11 -15 L-2 -15 L-2 -7 L-11 -7Z M1 -15 L9 -15 L13 -8 L1 -8Z');
  [-9, 12].forEach((x) => el('circle', { cx: x, cy: 0, r: 3.4, fill: 'currentColor' }, tuk));
  blot(tuk).setAttribute('d', `${oval(6, -11, 1.8, 2)}`);
  // rooftop: parapet wall, deck, infinity pool, lounger with a reader, a cocktail
  const ROOF = 842, POOL = 878;
  // hotel garden between the road and the rooftop: frangipani crowns and flowers
  const garden = g(roadL);
  for (let x = -70; x < 610; x += rnd(16, 26)) { const top = backY(Math.min(600, x)) + 52, bot = ROOF - 14 * ((x + 80) / 700); if (bot - top < 8) continue; for (let y = top + 8; y < bot + 4; y += rnd(12, 18)) clump(garden, rnd, x + rnd(-6, 6), y, rnd(9, 15), rnd(6, 9)); }
  for (let i = 0; i < 70; i++) { const x = rnd(-60, 600), top = backY(Math.min(600, x)) + 56, bot = ROOF - 14 * ((x + 80) / 700) - 4; if (bot <= top) continue; const y = rnd(top, bot); paint(garden, i % 3 ? SUN : TANG, SP * 0.35).setAttribute('d', `M${f(x)} ${f(y)} l1.6 -1.6 l1.6 1.6 l-1.6 1.6Z`); }
  function gClump(parent: Element, cx: number, cy: number, rx: number, ry: number) { const n = shape(parent, SP * 0.55), k = 7, pts: string[] = []; for (let i = 0; i <= k; i++) { const a = (i / k) * Math.PI * 2, r = 0.85 + rnd(0, 0.25); pts.push(`${i ? 'L' : 'M'}${f(cx + Math.cos(a) * rx * r)} ${f(cy + Math.sin(a) * ry * r)}`); } n.setAttribute('d', pts.join(' ') + 'Z'); n.setAttribute('stroke-linejoin', 'round'); }
  shape(roofL, SP * 0.9).setAttribute('d', `M-80 ${ROOF} L${W + 80} ${ROOF - 14} L${W + 80} ${H + 80} L-80 ${H + 80}Z`);
  const planks: string[] = []; for (let k = 0; k < 4; k++) { const y = ROOF + 8 + k * 8; planks.push(`M-80 ${f(y)} L${W + 80} ${f(y - 14 + k * 0.4)}`); }
  pen(roofL, SP * 0.4).setAttribute('d', planks.join(' '));
  el('path', { d: `M-80 ${POOL} L${W + 80} ${POOL - 12} L${W + 80} ${H + 80} L-80 ${H + 80}Z`, fill: TURQ, stroke: 'currentColor', 'stroke-width': SP * 0.9 }, poolL);
  el('path', { d: `M-80 ${POOL + 4} L${W + 80} ${POOL - 8} L${W + 80} ${POOL - 2} L-80 ${POOL + 10}Z`, fill: TURQ_SHALLOW }, poolL);
  const poolGlints = Array.from({ length: 26 }, () => ({ x: rnd(-40, 580), y: rnd(POOL + 14, 958), l: rnd(6, 16), n: el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round', 'stroke-width': SP * 0.8 }, poolL) }));
  lounger(fgL, 402, ROOF + 26, 64, PAPER_HEX);
  const reader = g(fgL);
  {
    const s = 64 / 40, x = 402, y = ROOF + 26;
    const legs = [limb(reader, 3.2 * s, SP * 0.7), limb(reader, 3.2 * s, SP * 0.7)];
    legs[0].draw([[x + 2 * s, y - 7.2 * s], [x - 8 * s, y - 13 * s], [x - 17 * s, y - 7.4 * s]], [0.2, 0.4]);
    legs[1].draw([[x + 2 * s, y - 6.6 * s], [x - 8 * s, y - 7.6 * s], [x - 18 * s, y - 6.6 * s]], [0.2, 0.4]);
    paint(reader, TANG, SP * 0.7).setAttribute('d', `M${f(x - 1 * s)} ${f(y - 9.2 * s)} L${f(x + 9 * s)} ${f(y - 11.4 * s)} Q${f(x + 13 * s)} ${f(y - 12.4 * s)} ${f(x + 14.4 * s)} ${f(y - 10.6 * s)} L${f(x + 12 * s)} ${f(y - 6.4 * s)} L${f(x - 1 * s)} ${f(y - 6 * s)}Z`);
    el('path', { d: oval(x + 17.6 * s, y - 16.4 * s, 2.8 * s, 3.2 * s), fill: PAPER, stroke: 'currentColor', 'stroke-width': SP * 0.7 }, reader);
    paint(reader, SUN, SP * 0.6).setAttribute('d', `M${f(x + 11.6 * s)} ${f(y - 17.4 * s)} Q${f(x + 17.6 * s)} ${f(y - 20.4 * s)} ${f(x + 23.6 * s)} ${f(y - 17.4 * s)} Q${f(x + 20.6 * s)} ${f(y - 18.4 * s)} ${f(x + 20.2 * s)} ${f(y - 21.4 * s)} Q${f(x + 17.6 * s)} ${f(y - 23 * s)} ${f(x + 15 * s)} ${f(y - 21.4 * s)} Q${f(x + 14.6 * s)} ${f(y - 18.4 * s)} ${f(x + 11.6 * s)} ${f(y - 17.4 * s)}Z`);
  }
  const page = pen(fgL, SP * 0.7), bookArm = limb(fgL, 4.2, SP * 0.7);
  shape(fgL, SP * 0.7).setAttribute('d', 'M470 873 L486 871 L484 852 L472 853Z');
  paint(fgL, SUN, SP * 0.5).setAttribute('d', 'M472 860 L485 859 L484 852 L473 853Z');
  pen(fgL, SP * 0.6).setAttribute('d', 'M480 853 L488 838 M488 838 l4 -1');

  const fgPalm = palm(fgL, rnd, [586, 880], [506, 676], -18, 9, 1.35);
  // a catamaran under sail mid-bay
  const cat = g(boatL);
  shape(cat, SP * 0.8).setAttribute('d', 'M-26 0 L26 0 L22 4 L-22 4Z M-26 -5 L26 -5 L22 -1 L-22 -1Z');
  pen(cat, SP * 0.7).setAttribute('d', 'M-2 -5 L-2 -60 M-2 -14 L22 -12');
  paint(cat, PAPER_HEX, SP * 0.7).setAttribute('d', 'M0 -58 Q16 -34 20 -14 L0 -14Z');
  paint(cat, SUN, SP * 0.6).setAttribute('d', 'M-4 -54 Q-16 -34 -18 -16 L-4 -16Z');
  const catWake = Array.from({ length: 6 }, () => el('path', { fill: 'none', stroke: PAPER_HEX, 'stroke-linecap': 'round', 'stroke-width': SP * 0.8 }, wakeL));
  const tag = opts.tag === false ? null : priceTag(svg, { text: '$150', x: 268, y: 318, t0: TAG_T, rot: -4 });
  const cam = opts.cam === false ? null : camera(svg, [0, 0, W, H], [16, 26, W - 32, H - 44], DUR);

  return {
    draw(t: number, dt: number) {
      cam?.(t);
      const breeze = 0.35 + 0.15 * Math.sin(t * 0.5);
      clouds.forEach((c) => c.n.setAttribute('transform', `translate(${f(c.x + c.v * t)} ${f(c.y)})`));
      gulls[0](t, 420 - 12 * t, 214 + Math.sin(t) * 2, 0.8, 0, -1);
      gulls[1](t, 240 + 9 * t, 236, 0.6, 0.4, 1);
      rip(t);
      // wash sliding up the sand and back
      { const u = (t / 4.4 + 0.3) % 1, k = u < 0.45 ? smooth(0, 1, u / 0.45) : 1 - smooth(0, 1, (u - 0.45) / 0.55);
        wash.setAttribute('d', smoothPath(SHORE.map(([x, y]): P => [x, y - 2 + k * 7]), false));
        wash2.setAttribute('d', smoothPath(SHORE.map(([x, y], i): P => [x, y - 7 + k * 3 + Math.sin(i * 2 + t) * 0.8]), false)); }
      moored.forEach((m) => { const b = m.p.step(Math.sin(t * 1.5 + m.x) * 1.4, dt); m.B.setAttribute('transform', `translate(${m.x} ${f(m.y + b * 0.6)}) rotate(${f(b * 0.8)}) scale(${f(m.d * m.s)} ${m.s})`); });
      // tow boat heads slowly out; the canopy follows on springs
      const bx = 124 - 6 * t, by = 420 + Math.sin(t * 1.6) * 0.8;
      boat.draw(bx, by, Math.sin(t * 1.8) * 1.2);
      const cx = canopy.x.step(150 - 5 * t, dt), cy = canopy.y.step(150 - 2.4 * t, dt);
      flyer(t, dt, [cx, cy], boat.stern(bx, by));
      boatWake.forEach((w, i) => { const a = i / boatWake.length, x = bx + 18 + a * 120, spread = 2 + a * 10; w.setAttribute('d', `M${f(x)} ${f(by + 1 - spread * 0.3)} l${f(7 + a * 4)} ${f(-0.6)} M${f(x + 3)} ${f(by + 2 + spread)} l${f(8 + a * 5)} ${f(0.8)}`); w.setAttribute('stroke-width', f(SP * (1.1 - a * 0.6))); w.setAttribute('opacity', f(0.95 - a * 0.85)); });
      // jet skis carve arcs in the bay
      [[200, 528, 50, 16, 0.42, -0.6], [272, 470, 34, 11, -0.36, 2.2]].forEach(([x0, y0, rx, ry, w, a0], i) => {
        const a = a0 + w * t, x = x0 + Math.cos(a) * rx, y = y0 + Math.sin(a) * ry;
        const vx = -Math.sin(a) * rx * w, vy = Math.cos(a) * ry * w, dir: 1 | -1 = vx >= 0 ? 1 : -1, ang = Math.atan2(vy, Math.abs(vx)) * 57.3 * dir;
        skis[i].draw(x, y, ang * 0.5, dir);
        sprays[i].forEach((s, j) => { const b = j / sprays[i].length, back = 8 + b * 64, sx = x - dir * back, sy = y + 2 - vy / (Math.abs(vx) + 1) * back * dir * 0.5, sp = 2 + b * 8;
          s.setAttribute('d', `M${f(sx)} ${f(sy - sp * 0.4)} q${f(-dir * 4)} -2 ${f(-dir * 8)} 0 M${f(sx - dir * 2)} ${f(sy + sp * 0.6)} q${f(-dir * 4)} 2 ${f(-dir * 8)} 0`); s.setAttribute('stroke-width', f(SP * (1.3 - b * 0.8))); s.setAttribute('opacity', f(1 - b)); });
      });
      walkers.forEach((w) => w.draw(t, dt));
      swimmers.forEach((s) => { const b = s.b.step(Math.sin(t * 1.8 + s.ph) * 1.2, dt), y = s.y + b; s.head.setAttribute('d', oval(s.x, y - 2, 2.6, 3)); s.hair.setAttribute('d', `M${f(s.x - 2.7)} ${f(y - 2.4)} Q${f(s.x - 2.4)} ${f(y - 5.8)} ${f(s.x + 0.4)} ${f(y - 5.4)} Q${f(s.x + 2.8)} ${f(y - 5)} ${f(s.x + 2.6)} ${f(y - 2.8)} Q${f(s.x)} ${f(y - 3.8)} ${f(s.x - 2.7)} ${f(y - 2.4)}Z`); const a = ((t + s.ph) % 2.4) / 2.4; s.ring.setAttribute('cx', f(s.x)); s.ring.setAttribute('cy', f(y + 1)); s.ring.setAttribute('rx', f(5 + a * 14)); s.ring.setAttribute('ry', f(1.2 + a * 2.6)); s.ring.setAttribute('opacity', f((1 - a) * 0.85)); });
      palms.forEach((p) => p(t, dt, breeze));
      fgPalm(t, dt, breeze);
      { const x = 70 + 3 * t, y = 520 + Math.sin(t * 1.2) * 0.8; cat.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(Math.sin(t * 1.1) * 1.5)})`); catWake.forEach((w, i) => { const a = i / 6; w.setAttribute('d', `M${f(x - 28 - a * 40)} ${f(y + 2 + a * 3)} l-8 0.6`); w.setAttribute('opacity', f(0.9 - a * 0.8)); }); }
      footSurf.forEach((s, i) => { const x = 300 + i * 34, y = x < 380 ? 604 + (x - 300) * 0.15 : 616 + (x - 380) * 0.08, ph = Math.sin(t * 1.3 + i * 1.7); s.setAttribute('d', `M${f(x - 12)} ${f(y - 2 + ph)} q6 ${f(-3 - ph)} 12 0 q5 2 10 0`); s.setAttribute('opacity', f(0.6 + 0.3 * ph)); });
      { const x = 520 - 24 * t, y = backY(Math.max(-80, Math.min(600, x))) + 36; tuk.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(-1.1 1.1)`); }
      poolGlints.forEach((p, i) => { const x = p.x + Math.sin(t * 0.9 + i) * 3, y = p.y - (p.x / 540) * 12 + Math.sin(t * 1.3 + i * 2) * 0.6, w = p.l * (0.6 + 0.4 * Math.sin(t * 1.7 + i)); p.n.setAttribute('d', `M${f(x)} ${f(y)} q${f(w / 2)} -1.2 ${f(w)} 0`); });
      // the reader turns a page now and then
      { const u = smooth(1.2, 1.8, (t % 3.2)), x = 402 + 22 * 1.6, y = 868 - 26 * 1.6; bookArm.draw([[431, 851], [440, 840], [446, 830 - u * 2]], [0.2, 0.4]);
        page.setAttribute('d', `M${f(x + 6)} ${f(y - 4)} L${f(x + 14 + u * 4)} ${f(y - 12)} L${f(x + 20)} ${f(y - 4)} M${f(x + 6)} ${f(y - 4)} l0 7 l14 0 l0 -7`); }
      tag?.draw(t);
    },
  };
}

export function build(svg: SVGSVGElement, ink: { defs: SVGDefsElement; filter: string }) { return buildPatong(svg, ink); }
